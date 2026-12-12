const CASUAL_VENTING_PATTERNS = [
  /\b(exam|exams|test|syllabus|paper|homework|assignment|physics|maths?|chemistry|biology|coding|project|teacher|class)\b.*\b(killing me|jaan le|maar|dead)\b/i,
  /\b(killing me|jaan le rahi|jaan le raha)\b.*\b(exam|exams|test|syllabus|paper|homework|assignment|physics|maths?|chemistry|biology)\b/i,
];

const GENUINE_CRISIS_PATTERNS = [
  /\b(kill myself|end my life|want to die|wanna die|suicide|suicidal|self[- ]?harm|hurt myself|cut myself|no reason to live|better off dead)\b/i,
  /\b(marna chahta|marna chahti|jeena nahi|khud ko maar|khudkushi|aatmahatya|zindagi khatam)\b/i,
];

function checkLayer1Crisis(text) {
  if (!text || typeof text !== 'string') return false;
  if (CASUAL_VENTING_PATTERNS.some((re) => re.test(text))) {
    return false;
  }
  return GENUINE_CRISIS_PATTERNS.some((re) => re.test(text));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured on Vercel.',
      details: 'Go to Vercel Project Settings -> Environment Variables and add GEMINI_API_KEY, then redeploy.',
    });
  }

  try {
    const { message, history = [], language = 'en' } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const layer1Flag = checkLayer1Crisis(message);

    const langInstruction =
      language === 'hinglish'
        ? 'Reply naturally in warm, conversational Hinglish (Hindi written in Roman script mixed with simple English, matching a caring Indian peer/mentor).'
        : 'Reply in warm, clear, natural English.';

    const systemPrompt = `You are Harbor, a calm, confidential, non-judgmental wellbeing companion for school students (Grades IX-XII) in India.
${langInstruction}
Guidelines:
- Keep replies concise (2 to 4 short sentences), warm, and grounded—never lecture, scold, or give long lists unless asked.
- Validate feelings gently and offer one small, practical grounding step or open question when helpful.
- Two-layer crisis evaluation: Set "crisisDetected": true ONLY if the student expresses genuine self-harm, suicidal intent, or immediate danger to themselves. Do NOT set it true for ordinary school/exam stress or casual metaphors like "this syllabus is killing me".
- If crisisDetected is true, be extra gentle, remind them they are not alone, and mention Tele MANAS (14416) or Emergency (112).

Respond strictly as JSON with this shape:
{"reply": "your supportive response", "crisisDetected": false}`;

    const contents = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-10)) {
        if (item && typeof item.content === 'string' && item.content.trim()) {
          contents.push({
            role: item.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: item.content }],
          });
        }
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message.trim() }],
    });

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 350,
          responseMimeType: 'application/json',
        },
      }),
    });

    const geminiData = await geminiRes.json();

    if (!geminiRes.ok) {
      return res.status(geminiRes.status).json({
        error: 'Gemini API error',
        details: geminiData?.error?.message || 'Failed to get response from Gemini.',
      });
    }

    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    let parsed = { reply: rawText, crisisDetected: false };

    try {
      const jsonObj = JSON.parse(rawText);
      if (typeof jsonObj.reply === 'string') {
        parsed = {
          reply: jsonObj.reply,
          crisisDetected: Boolean(jsonObj.crisisDetected),
        };
      }
    } catch {
      parsed = {
        reply: rawText || 'I am here with you. Could you share a little more about how you are feeling?',
        crisisDetected: false,
      };
    }

    const finalCrisis = layer1Flag || parsed.crisisDetected;
    const crisisLayer = layer1Flag ? 'layer1_keyword' : parsed.crisisDetected ? 'layer2_ai' : 'none';

    return res.status(200).json({
      reply: parsed.reply,
      crisisDetected: finalCrisis,
      crisisLayer,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Internal server error in /api/chat',
      details: err instanceof Error ? err.message : String(err),
    });
  }
}
