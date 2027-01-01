import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { createAssistantAnswer } = require('./lib/openai-assistant.cjs');
const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT || '3000', 10);
const host = process.env.HOST || '127.0.0.1';
const model = process.env.OPENAI_MODEL || 'gpt-6-luna';
const maxBodyBytes = 16_000;
const maxMessages = 12;
const maxMessageLength = 2_000;
const rateWindowMs = 5 * 60 * 1000;
const rateLimit = 20;
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://127.0.0.1:5500,http://localhost:5500')
    .split(',')
    .map(origin => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
);
const requestWindows = new Map();
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(JSON.stringify(body));
}

function applyCors(request, response) {
  const origin = request.headers.origin?.replace(/\/$/, '');
  if (!origin) return true;
  if (!allowedOrigins.has(origin)) return false;

  response.setHeader('Access-Control-Allow-Origin', origin);
  response.setHeader('Vary', 'Origin');
  response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Max-Age', '600');
  return true;
}

function getRequestIp(request) {
  const forwardedFor = request.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    return forwardedFor.split(',').at(-1).trim();
  }
  return request.socket.remoteAddress || 'unknown';
}

function isRateLimited(request) {
  const now = Date.now();
  const key = getRequestIp(request);
  const current = requestWindows.get(key);
  if (!current || now - current.startedAt >= rateWindowMs) {
    requestWindows.set(key, { startedAt: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > rateLimit;
}

function sendRateLimit(response) {
  sendJson(response, 429, { error: 'Bạn đã gửi nhiều câu hỏi trong thời gian ngắn. Hãy đợi vài phút rồi thử lại.' });
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;

    request.setEncoding('utf8');
    request.on('data', chunk => {
      size += Buffer.byteLength(chunk);
      if (size > maxBodyBytes) {
        reject(Object.assign(new Error('Request body is too large'), { statusCode: 413 }));
        request.destroy();
        return;
      }
      body += chunk;
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { statusCode: 400 }));
      }
    });
    request.on('error', reject);
  });
}

async function handleChat(request, response) {
  if (request.method !== 'POST') {
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    sendJson(response, 503, { error: 'OpenAI chưa được cấu hình. Hãy thêm OPENAI_API_KEY vào tệp .env.' });
    return;
  }

  if (isRateLimited(request)) {
    sendRateLimit(response);
    return;
  }

  let payload;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    if (!response.headersSent && !response.destroyed) {
      sendJson(response, error.statusCode || 400, { error: error.statusCode === 413 ? 'Tin nhắn gửi lên quá lớn.' : 'Dữ liệu gửi lên không hợp lệ.' });
    }
    return;
  }

  const messages = payload?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > maxMessages) {
    sendJson(response, 400, { error: `Cuộc trò chuyện cần có từ 1 đến ${maxMessages} tin nhắn gần nhất.` });
    return;
  }

  const input = [];
  for (const message of messages) {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      sendJson(response, 400, { error: 'Định dạng tin nhắn không hợp lệ.' });
      return;
    }
    const content = message.content.trim();
    if (!content || content.length > maxMessageLength) {
      sendJson(response, 400, { error: `Mỗi tin nhắn phải có nội dung và không quá ${maxMessageLength} ký tự.` });
      return;
    }
    input.push({ role: message.role, content });
  }

  try {
    const answer = await createAssistantAnswer(input);
    sendJson(response, 200, { answer });
  } catch (error) {
    sendJson(response, error.statusCode || 502, { error: error.message || 'Không gọi được OpenAI.' });
  }
}

async function handleStatic(request, response, pathname) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  const relativePath = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  if (relativePath.split(/[\\/]/).some(part => part.startsWith('.'))) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }

  const filePath = path.resolve(projectRoot, relativePath);
  if (!filePath.startsWith(projectRoot + path.sep)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  const contentType = contentTypes[path.extname(filePath).toLowerCase()];
  if (!contentType) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }

  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}

const server = createServer(async (request, response) => {
  let pathname;
  try {
    pathname = new URL(request.url, 'http://localhost').pathname;
  } catch {
    sendJson(response, 400, { error: 'URL không hợp lệ.' });
    return;
  }

  if (pathname === '/healthz' && request.method === 'GET') {
    sendJson(response, 200, { status: 'ok' });
    return;
  }

  if (pathname === '/api/ai/chat') {
    if (!applyCors(request, response)) {
      sendJson(response, 403, { error: 'Nguồn truy cập này chưa được cho phép.' });
      return;
    }
    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();
      return;
    }
    await handleChat(request, response);
    return;
  }
  await handleStatic(request, response, pathname);
});

server.listen(port, host, () => {
  console.log(`TinHocPortal đang chạy tại http://${host}:${port}`);
  console.log(`OpenAI model: ${model}`);
});
