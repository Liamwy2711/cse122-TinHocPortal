import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

function extractOutputText(data) {
  if (typeof data.output_text === 'string') return data.output_text.trim();

  return (data.output || [])
    .filter(item => item.type === 'message')
    .flatMap(item => item.content || [])
    .filter(item => item.type === 'output_text' && typeof item.text === 'string')
    .map(item => item.text)
    .join('\n')
    .trim();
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
    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        instructions: [
          'Bạn là trợ lý học tập của TinHocPortal. Người dùng có thể hỏi bằng câu tự nhiên về Tin học đại cương, kỹ năng số, máy tính, Internet, an toàn thông tin, Word, Excel, PowerPoint, học tập, bài tập và các chủ đề kiến thức phổ thông liên quan.',
          'Hiểu ý định dựa trên toàn bộ câu hỏi và ngữ cảnh hội thoại; không yêu cầu người dùng phải dùng từ khóa cố định.',
          'Trả lời bằng tiếng Việt, thân thiện, đúng trọng tâm và phù hợp trình độ sinh viên. Với câu hỏi hướng dẫn, trình bày từng bước và thêm ví dụ ngắn khi hữu ích.',
          'Nếu câu hỏi nằm ngoài nội dung TinHocPortal nhưng vẫn là câu hỏi kiến thức thông thường, hãy hỗ trợ ở mức phù hợp thay vì từ chối chỉ vì khác chủ đề. Nêu rõ giới hạn khi không chắc chắn hoặc khi câu hỏi cần dữ liệu mới nhất.',
          'Nếu yêu cầu thiếu dữ kiện quan trọng, hỏi lại ngắn gọn. Không bịa nguồn, kết quả, tính năng của phần mềm hoặc thông tin riêng của người dùng.'
        ].join(' '),
        input,
        max_output_tokens: 700,
        store: false
      }),
      signal: AbortSignal.timeout(45_000)
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('OpenAI request failed:', upstream.status, data?.error?.code || 'unknown_error');
      sendJson(response, upstream.status === 429 ? 429 : 502, {
        error: upstream.status === 429
          ? 'OpenAI đang giới hạn số yêu cầu. Hãy đợi một chút rồi thử lại.'
          : 'Không gọi được OpenAI. Hãy kiểm tra API key, model và kết nối mạng.'
      });
      return;
    }

    const answer = extractOutputText(data);
    if (!answer) {
      sendJson(response, 502, { error: 'OpenAI chưa trả về nội dung văn bản. Hãy thử hỏi lại.' });
      return;
    }
    sendJson(response, 200, { answer });
  } catch (error) {
    console.error('OpenAI request error:', error.name || 'RequestError');
    sendJson(response, 502, { error: 'Không kết nối được tới OpenAI. Hãy kiểm tra mạng rồi thử lại.' });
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
