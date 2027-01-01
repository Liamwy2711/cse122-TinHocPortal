const { createAssistantAnswer } = require('../../lib/openai-assistant.cjs');

const maxMessages = 12;
const maxMessageLength = 2_000;
const rateWindowMs = 5 * 60 * 1000;
const rateLimit = 20;
const requestWindows = new Map();

function allowedOrigins() {
  return new Set((process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim().replace(/\/$/, ''))
    .filter(Boolean));
}

function applyCors(request, response) {
  const origin = request.headers.origin?.replace(/\/$/, '');
  if (!origin) return true;

  const host = request.headers['x-forwarded-host'] || request.headers.host;
  let sameOrigin = false;
  try {
    sameOrigin = new URL(origin).host === host;
  } catch {
    return false;
  }
  if (!sameOrigin && !allowedOrigins().has(origin)) return false;

  response.setHeader('Access-Control-Allow-Origin', origin);
  response.setHeader('Vary', 'Origin');
  response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Max-Age', '600');
  return true;
}

function isRateLimited(request) {
  const forwardedFor = request.headers['x-forwarded-for'];
  const key = typeof forwardedFor === 'string' && forwardedFor.trim()
    ? forwardedFor.split(',').at(-1).trim()
    : request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const current = requestWindows.get(key);
  if (!current || now - current.startedAt >= rateWindowMs) {
    requestWindows.set(key, { startedAt: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > rateLimit;
}

function sendError(response, statusCode, error) {
  response.status(statusCode).json({ error });
}

module.exports = async function handler(request, response) {
  if (!applyCors(request, response)) {
    sendError(response, 403, 'Nguồn truy cập này chưa được cho phép.');
    return;
  }
  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }
  if (request.method !== 'POST') {
    sendError(response, 405, 'Method not allowed');
    return;
  }
  if (isRateLimited(request)) {
    sendError(response, 429, 'Bạn đã gửi nhiều câu hỏi trong thời gian ngắn. Hãy đợi vài phút rồi thử lại.');
    return;
  }

  const messages = request.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > maxMessages) {
    sendError(response, 400, `Cuộc trò chuyện cần có từ 1 đến ${maxMessages} tin nhắn gần nhất.`);
    return;
  }

  const input = [];
  for (const message of messages) {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      sendError(response, 400, 'Định dạng tin nhắn không hợp lệ.');
      return;
    }
    const content = message.content.trim();
    if (!content || content.length > maxMessageLength) {
      sendError(response, 400, `Mỗi tin nhắn phải có nội dung và không quá ${maxMessageLength} ký tự.`);
      return;
    }
    input.push({ role: message.role, content });
  }

  try {
    const answer = await createAssistantAnswer(input);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.status(200).json({ answer });
  } catch (error) {
    sendError(response, error.statusCode || 502, error.message || 'Không gọi được OpenAI.');
  }
};
