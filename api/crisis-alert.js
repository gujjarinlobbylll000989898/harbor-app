export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { phone, studentName, anonId } = req.body || {};
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);

  if (cleanPhone.length !== 10) {
    return res.status(400).json({ error: 'Valid 10-digit Indian mobile number required' });
  }

  const apiKey = process.env.FAST2SMS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'FAST2SMS_API_KEY is not configured' });
  }

  const smsText = `Harbor Safety Alert: ${studentName || anonId} may be going through a difficult moment and mentioned self-harm. Please check in on them calmly. Helpline: Tele MANAS 14416.`;

  try {
    const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'q',
        message: smsText,
        language: 'english',
        numbers: cleanPhone,
      }),
    });

    const data = await response.json();
    if (!response.ok || data.return === false) {
      return res.status(502).json({ error: data.message || 'Fast2SMS request failed' });
    }

    return res.status(200).json({ ok: true, message: 'Emergency SMS sent' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
