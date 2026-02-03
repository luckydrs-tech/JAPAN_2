import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const TO_EMAIL = 'luckydrsdrs@gmail.com';

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export default async function handler(req, res) {
  const origin = req.headers.origin;

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  if (!process.env.RESEND_API_KEY) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    return res.status(500).json({
      message: 'RESEND_API_KEY가 설정되지 않았습니다. Vercel 환경 변수를 확인해 주세요.',
    });
  }

  try {
    const { name = '', phone = '', email = '' } = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

    const html = `
      <h2>일본어 단어 맞추기 - 참가자 정보</h2>
      <p><strong>이름:</strong> ${name || '-'}</p>
      <p><strong>전화번호:</strong> ${phone || '-'}</p>
      <p><strong>이메일:</strong> ${email || '-'}</p>
    `;

    const { data, error } = await resend.emails.send({
      from: 'Japanese Quiz <onboarding@resend.dev>',
      to: [TO_EMAIL],
      subject: '[일본어 퀴즈] 참가자 정보 제출',
      html,
    });

    if (error) {
      res.setHeader('Access-Control-Allow-Origin', origin || '*');
      return res.status(400).json({ message: error.message || '이메일 전송 실패' });
    }

    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    return res.status(200).json({ message: '전송되었습니다.', id: data?.id });
  } catch (err) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    return res.status(500).json({
      message: err.message || '서버 오류가 발생했습니다.',
    });
  }
}
