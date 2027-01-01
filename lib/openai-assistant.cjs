const instructions = [
  'Bạn là trợ lý học tập của TinHocPortal. Người dùng có thể hỏi bằng câu tự nhiên về Tin học đại cương, kỹ năng số, máy tính, Internet, an toàn thông tin, Word, Excel, PowerPoint, học tập, bài tập và các chủ đề kiến thức phổ thông liên quan.',
  'Hiểu ý định dựa trên toàn bộ câu hỏi và ngữ cảnh hội thoại; không yêu cầu người dùng phải dùng từ khóa cố định.',
  'Trả lời bằng tiếng Việt, thân thiện, đúng trọng tâm và phù hợp trình độ sinh viên. Với câu hỏi hướng dẫn, trình bày từng bước và thêm ví dụ ngắn khi hữu ích.',
  'Nếu câu hỏi nằm ngoài nội dung TinHocPortal nhưng vẫn là câu hỏi kiến thức thông thường, hãy hỗ trợ ở mức phù hợp thay vì từ chối chỉ vì khác chủ đề. Nêu rõ giới hạn khi không chắc chắn hoặc khi câu hỏi cần dữ liệu mới nhất.',
  'Nếu yêu cầu thiếu dữ kiện quan trọng, hỏi lại ngắn gọn. Không bịa nguồn, kết quả, tính năng của phần mềm hoặc thông tin riêng của người dùng.'
].join(' ');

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

async function createAssistantAnswer(input) {
  if (!process.env.OPENAI_API_KEY) {
    throw Object.assign(new Error('OpenAI chưa được cấu hình.'), { statusCode: 503 });
  }

  let upstream;
  try {
    upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6-luna',
        instructions,
        input,
        max_output_tokens: 700,
        store: false
      }),
      signal: AbortSignal.timeout(45_000)
    });
  } catch (error) {
    console.error('OpenAI request error:', error.name || 'RequestError');
    throw Object.assign(new Error('Không kết nối được tới OpenAI.'), { statusCode: 502 });
  }

  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    console.error('OpenAI request failed:', upstream.status, data?.error?.code || 'unknown_error');
    throw Object.assign(new Error(upstream.status === 429
      ? 'OpenAI đang giới hạn số yêu cầu hoặc tài khoản đã hết quota.'
      : 'OpenAI từ chối yêu cầu. Hãy kiểm tra API key, quyền model và billing.'), {
      statusCode: upstream.status === 429 ? 429 : 502
    });
  }

  const answer = extractOutputText(data);
  if (!answer) {
    throw Object.assign(new Error('OpenAI chưa trả về nội dung văn bản.'), { statusCode: 502 });
  }
  return answer;
}

module.exports = { createAssistantAnswer };
