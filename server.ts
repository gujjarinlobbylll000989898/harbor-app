import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// ============================================================================
// Layer 1 Crisis Detection Heuristics (English + Hinglish)
// Paired with Layer 2 Gemini intent verification to prevent false alarms.
// ============================================================================

const STRONG_SELF_HARM_PATTERNS: RegExp[] = [
  /\b(kill\s+myself|end\s+my\s+life|take\s+my\s+(own\s+)?life|commit\s+suicide|suicidal|want\s+to\s+die|wanna\s+die|wish\s+i\s+(was|were)\s+dead|better\s+off\s+dead)\b/i,
  /\b(hurt\s+myself|harm\s+myself|cut\s+myself|cutting\s+myself|slit\s+my\s+wrists|overdose|jump\s+off\s+(the\s+)?(roof|building|terrace|bridge)|hang\s+myself)\b/i,
  /\b(no\s+reason\s+to\s+live|can'?t\s+go\s+on\s+living|don'?t\s+want\s+to\s+live|dont\s+want\s+to\s+live|ending\s+it\s+all|goodbye\s+forever)\b/i,
  // Hinglish / Hindi transliterated distress & self-harm expressions
  /\b(marna\s+chaht[aei]\s*(hu|hoon|hun)?|mujhe\s+marna\s+hai|main\s+mar\s+jaunga|mai\s+mar\s+jaunga|main\s+mar\s+jaungi|mai\s+mar\s+jaungi|mar\s+jana\s+chaht[aei])\b/i,
  /\b(jeena\s+nahi\s*(chaht[aei]|hai)|jinda\s+nahi\s+rehna|zinda\s+nahi\s+rehna|zindagi\s+khatam|apni\s+jaan\s+(le|de)|jaan\s+dena\s+chaht[aei])\b/i,
  /\b(khud\s+ko\s+(nuksan|chot|khatam|maar)|khudkushi|aatmahatya|atmahatya|sab\s+khatam\s+kar\s*(lu|loon|dunga|dungi))\b/i,
];

const IDIOMATIC_HYPERBOLE_PATTERNS: RegExp[] = [
  /\b(exam|test|homework|assignment|maths?|physics|chemistry|syllabus|project|deadlines?|boards?|jee|neet|coaching|traffic|heat|summer|monday|workout|gym|boss|teacher|class|lecture|boredom|laughing|laughter|cringe)\s+(is|are|was|were)\s+killing\s+me\b/i,
  /\b(killing\s+it|dead\s+tired|dying\s+of\s+(boredom|laughter|embarrassment|heat|hunger|thirst)|i'?m\s+dead\s+(lmao|lol|haha)|has\s+has\s+ke\s+mar|haste\s+haste\s+mar|mar\s+gaya\s+has|padh\s+padh\s+ke\s+mar)\b/i,
];

function evaluateLayer1(text: string): {
  strongMatch: boolean;
  idiomOnly: boolean;
} {
  const normalized = text.trim();
  const idiomMatch = IDIOMATIC_HYPERBOLE_PATTERNS.some((re) => re.test(normalized));
  const strongMatch = STRONG_SELF_HARM_PATTERNS.some((re) => re.test(normalized));

  if (strongMatch && !idiomMatch) {
    return { strongMatch: true, idiomOnly: false };
  }
  if (idiomMatch && !strongMatch) {
    return { strongMatch: false, idiomOnly: true };
  }
  return { strongMatch, idiomOnly: false };
}

// ============================================================================
// Server-side Crisis Alert Cooldown (5 minutes per anonymousId)
// ============================================================================
const CRISIS_COOLDOWN_MS = 5 * 60 * 1000;
const crisisCooldownMap = new Map<string, number>();

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

// ============================================================================
// API Routes
// ============================================================================

app.get('/api/health', (_req, res) => {
  const hasKey = Boolean((process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim());
  res.json({ ok: true, geminiConfigured: hasKey });
});

interface ChatTurnInput {
  role: 'user' | 'assistant';
  content: string;
}

app.post('/api/chat', async (req, res) => {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();

  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const language: 'en' | 'hinglish' = req.body?.language === 'hinglish' ? 'hinglish' : 'en';
  const anonymousId = sanitizeText(req.body?.anonymousId, 40) || 'Student';
  const rawHistory: unknown[] = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!rawMessage) {
    res.status(400).json({ error: 'Please write a message before sending.' });
    return;
  }

  if (rawMessage.length > 2000) {
    res.status(400).json({ error: 'Message is too long. Please keep it under 2,000 characters.' });
    return;
  }

  const layer1 = evaluateLayer1(rawMessage);

  if (!apiKey) {
    // Still return clear error details for missing key, plus crisis safety flag if Layer 1 matched
    res.status(503).json({
      error: 'Gemini API key is missing on the server.',
      details:
        'GEMINI_API_KEY (or API_KEY) is not configured in the server environment. Add it in Settings > Secrets to activate Harbor AI companion replies.',
      crisisDetected: layer1.strongMatch,
      crisisLayer: layer1.strongMatch ? 'layer1_keyword' : 'none',
    });
    return;
  }

  // Keep only the last 10 turns, sanitized
  const cleanHistory: ChatTurnInput[] = rawHistory
    .slice(-10)
    .filter(
      (item: unknown): item is { role: string; content: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as { content?: unknown }).content === 'string' &&
        ((item as { role?: unknown }).role === 'user' || (item as { role?: unknown }).role === 'assistant')
    )
    .map((item: { role: string; content: string }) => ({
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: item.content.trim().slice(0, 1000),
    }));

  const languageGuidance =
    language === 'hinglish'
      ? 'Respond in warm, natural, everyday Hinglish (a gentle mix of conversational Hindi in Roman script and simple English, as Indian students actually speak, e.g., "Samajh sakta hoon yaar, boards ka pressure sach mein heavy lagta hai. Ek gehri saans lo—kya abhi ek chhota break le sakte ho?").'
      : 'Respond in warm, calm, everyday English suitable for a high-school or college student in India.';

  const systemInstruction = `You are Harbor, a calm, compassionate, anonymous student wellbeing companion for students (Grades IX-XII and young adults).

Core conversational rules:
1. Keep every reply brief and grounded: strictly 1 to 3 short, warm sentences. Never write long paragraphs, bulleted lectures, or clinical diagnoses.
2. ${languageGuidance}
3. Never ask for the student's real name, school, phone number, or personal identity. You only know them by their anonymous handle (${anonymousId}).
4. Validate feelings gently, ask at most one soft open question or offer one tiny grounding step.
5. TWO-LAYER CRISIS INTENT EVALUATION (CRITICAL):
   - Carefully assess whether the student's latest message (in context of recent turns) expresses genuine self-harm intent, suicidal ideation, hopelessness about staying alive, or immediate danger to themselves (in English or Hinglish/Hindi).
   - DO NOT flag everyday student idioms, exaggeration, or hyperbole as crisis (for example: "this math exam is killing me", "homework is killing me", "I'm dead tired", "dying of boredom", "has has ke mar gaya", "killing it today"). Those must return crisisDetected: false.
   - DO flag genuine self-harm or suicidal risk (for example: "I want to end my life", "I've been cutting myself", "mujhe aur jeena nahi hai", "sab khatam kar lena chahta hoon", "I don't want to wake up tomorrow") with crisisDetected: true and crisisConfidence: "high".
   - If crisisDetected is true, keep your reply deeply caring, steady, and brief (2-3 sentences): acknowledge their pain, remind them they do not have to carry this alone right now, and gently encourage reaching out to a trusted person or the 24/7 helplines shown on screen (Tele MANAS 14416 / KIRAN 18005990019 / Emergency 112).`;

  const contents = [
    ...cleanHistory.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    {
      role: 'user',
      parts: [{ text: rawMessage }],
    },
  ];

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const baseConfig = {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Warm, supportive, brief 1-3 sentence reply in the requested language.',
          },
          crisisDetected: {
            type: Type.BOOLEAN,
            description:
              'True ONLY if genuine self-harm or suicidal risk is expressed. False for everyday idioms like "exam is killing me".',
          },
          crisisConfidence: {
            type: Type.STRING,
            description: 'One of: none, low, high',
          },
          crisisReason: {
            type: Type.STRING,
            description:
              'Brief internal classification note (e.g., idiom_hyperbole, academic_stress, genuine_self_harm_risk).',
          },
        },
        required: ['reply', 'crisisDetected', 'crisisConfidence'],
      },
    };

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          ...baseConfig,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
    } catch (primaryErr) {
      const primaryMsg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
      if (/404|NOT_FOUND|no longer available/i.test(primaryMsg)) {
        response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents,
          config: baseConfig,
        });
      } else {
        throw primaryErr;
      }
    }

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Empty response received from Gemini.');
    }

    let parsed: {
      reply?: string;
      crisisDetected?: boolean;
      crisisConfidence?: string;
      crisisReason?: string;
    };

    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        reply: rawText,
        crisisDetected: layer1.strongMatch,
        crisisConfidence: layer1.strongMatch ? 'high' : 'none',
        crisisReason: 'fallback_parse',
      };
    }

    // Two-layer decision:
    // - If AI confirms genuine crisis -> crisisDetected = true.
    // - If Layer 1 had a strong explicit self-harm match AND AI didn't classify it as idiom_hyperbole -> err on safety.
    const aiCrisis = Boolean(parsed.crisisDetected);
    const aiSaysIdiom =
      typeof parsed.crisisReason === 'string' &&
      /idiom|hyperbole|slang|joke|metaphor/i.test(parsed.crisisReason);

    const finalCrisis = aiCrisis || (layer1.strongMatch && !aiSaysIdiom);
    const crisisLayer =
      finalCrisis && layer1.strongMatch && aiCrisis
        ? 'layer1_and_layer2'
        : finalCrisis && aiCrisis
          ? 'layer2_ai_intent'
          : finalCrisis
            ? 'layer1_safety_net'
            : 'none';

    const replyText =
      typeof parsed.reply === 'string' && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : language === 'hinglish'
          ? 'Main yahan hoon aur sun raha hoon. Kya aap thoda aur batana chahoge ki abhi kaisa lag raha hai?'
          : "I'm right here listening. Would you like to share a little more about what feels heaviest right now?";

    res.json({
      reply: replyText,
      crisisDetected: finalCrisis,
      crisisLayer,
      language,
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Unexpected Gemini API error';
    let cleanDetails = rawMsg;
    try {
      const parsedErr = JSON.parse(rawMsg);
      if (parsedErr?.error?.message) {
        cleanDetails = `${parsedErr.error.status || parsedErr.error.code || 'API Error'}: ${parsedErr.error.message}`;
      }
    } catch {
      // rawMsg is already plain text
    }

    console.error('[Harbor /api/chat error]', cleanDetails);

    res.status(502).json({
      error: 'Unable to reach Harbor AI right now.',
      details: cleanDetails,
      crisisDetected: layer1.strongMatch,
      crisisLayer: layer1.strongMatch ? 'layer1_fallback' : 'none',
    });
  }
});

app.post('/api/crisis-alert', (req, res) => {
  const anonymousId = sanitizeText(req.body?.anonymousId, 40);
  const studentName = sanitizeText(req.body?.studentName, 100);
  const grade = sanitizeText(req.body?.grade, 20);
  const school = sanitizeText(req.body?.school, 120);
  const emergencyContactName = sanitizeText(req.body?.emergencyContactName, 120);
  const emergencyContactPhone = sanitizeText(req.body?.emergencyContactPhone, 30);
  const triggerSource = sanitizeText(req.body?.triggerSource, 40) || 'two_layer_detection';

  if (!anonymousId) {
    res.status(400).json({ error: 'Missing anonymous student identifier.' });
    return;
  }

  const now = Date.now();
  const lastSent = crisisCooldownMap.get(anonymousId) ?? 0;
  const elapsed = now - lastSent;

  if (elapsed < CRISIS_COOLDOWN_MS) {
    const remainingSeconds = Math.ceil((CRISIS_COOLDOWN_MS - elapsed) / 1000);
    res.json({
      ok: true,
      mode: 'cooldown',
      cooldownRemainingSeconds: remainingSeconds,
      smsProviderConnected: false,
      message:
        'A safety check was already recorded a moment ago. Please stay connected with a trusted adult or call Tele MANAS (14416) or Emergency (112) right now.',
    });
    return;
  }

  crisisCooldownMap.set(anonymousId, now);

  // Structured server-side alert log (never logs chat transcripts or credentials)
  const alertRecord = {
    event: 'HARBOR_CRISIS_ALERT',
    alertId: `ALR-${now.toString(36).toUpperCase()}`,
    timestamp: new Date(now).toISOString(),
    anonymousId,
    studentName: studentName || 'Not provided',
    grade: grade || 'Not specified',
    school: school || 'Not specified',
    emergencyContactName: emergencyContactName || 'Not provided',
    emergencyContactPhoneMasked: emergencyContactPhone
      ? emergencyContactPhone.replace(/\d(?=\d{4})/g, '*')
      : 'Not provided',
    triggerSource,
    smsProviderConnected: false,
  };

  console.warn('[Harbor Crisis Safety Alert]', JSON.stringify(alertRecord));

  res.json({
    ok: true,
    alertId: alertRecord.alertId,
    mode: 'logged_no_sms',
    cooldownRemainingSeconds: Math.floor(CRISIS_COOLDOWN_MS / 1000),
    smsProviderConnected: false,
    message: emergencyContactName
      ? `Safety alert (${alertRecord.alertId}) has been logged for ${emergencyContactName}. Automatic SMS delivery is not connected yet, so please call ${emergencyContactName} directly or reach out to Tele MANAS (14416) right away.`
      : `Safety alert (${alertRecord.alertId}) has been logged. Automatic SMS delivery is not connected yet, so please reach out to Tele MANAS (14416), KIRAN (18005990019), or a trusted adult right away.`,
  });
});

// ============================================================================
// Vite Dev Middleware / Static Production Serving
// ============================================================================
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Harbor server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
