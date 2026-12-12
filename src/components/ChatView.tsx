import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Send,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ChatMessage,
  CrisisAlertResponse,
  LanguageMode,
  StudentAccount,
} from '../types';
import {
  loadChatHistory,
  saveChatHistory,
} from '../utils/storage';
import { CrisisBanner } from './CrisisBanner';

interface ChatViewProps {
  account: StudentAccount;
  language: LanguageMode;
  onChangeLanguage: (lang: LanguageMode) => void;
  onOpenMentor: () => void;
}

const STARTER_PROMPTS: Record<LanguageMode, string[]> = {
  en: [
    'I feel really overwhelmed about upcoming exams and cannot focus.',
    'Everyone around me seems to have it figured out except me.',
    'My mind will not slow down tonight—can we talk for a minute?',
    'This physics syllabus is killing me today, honestly.',
  ],
  hinglish: [
    'Exams ka pressure bahut zyada lag raha hai, focus hi nahi ho raha.',
    'Aaj bahut heavy feel ho raha hai, kuch share karna tha.',
    'Neend nahi aa rahi, dimaag mein bas thoughts chal rahe hain.',
    'Aaj maths ka syllabus sach mein jaan le raha hai yaar.',
  ],
};

const CRISIS_EMAIL_COOLDOWN_MS = 30 * 60 * 1000;
const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const EMAILJS_SERVICE_ID = 'service_a61o3z9';
const EMAILJS_TEMPLATE_ID = 'template_62rvyh7';
const EMAILJS_USER_ID = 'XKa-Vlvm-j3raKghZ';

export const ChatView: React.FC<ChatViewProps> = ({
  account,
  language,
  onChangeLanguage,
  onOpenMentor,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadChatHistory(account.anonymousId)
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<{ title: string; details?: string } | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showCrisisBanner, setShowCrisisBanner] = useState(false);
  const [crisisAlertStatus, setCrisisAlertStatus] = useState<CrisisAlertResponse | null>(null);
  const [sendingAlert, setSendingAlert] = useState(false);

  const lastCrisisAlertRef = useRef<number>(0);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setMessages(loadChatHistory(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveChatHistory(account.anonymousId, messages);
  }, [account.anonymousId, messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, showCrisisBanner]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const speakText = (id: string, text: string, lang: LanguageMode) => {
    if (!speechSupported) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'hinglish' ? 'en-IN' : 'en-US';
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const triggerCrisisAlert = async () => {
    setShowCrisisBanner(true);

    const emergencyEmail = (account.emergencyEmail || '').trim();
    if (!emergencyEmail) {
      console.error('[Harbor Crisis Email] No emergency email saved on this student profile.');
      setCrisisAlertStatus({
        ok: false,
        mode: 'missing_email',
        message:
          'No emergency email is saved on this profile yet. Please call your trusted contact or reach out directly to Tele MANAS (14416) or Emergency (112).',
        recordedAt: new Date().toISOString(),
      });
      return;
    }

    const sessionKey = `harbor_crisis_email_sent_at_${account.anonymousId}`;
    let lastSentAt = lastCrisisAlertRef.current;
    try {
      const stored = sessionStorage.getItem(sessionKey);
      if (stored) {
        const parsed = Number(stored);
        if (Number.isFinite(parsed) && parsed > lastSentAt) {
          lastSentAt = parsed;
        }
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    const now = Date.now();
    const elapsed = now - lastSentAt;
    if (lastSentAt > 0 && elapsed < CRISIS_EMAIL_COOLDOWN_MS) {
      const remainingSeconds = Math.ceil((CRISIS_EMAIL_COOLDOWN_MS - elapsed) / 1000);
      setCrisisAlertStatus((prev) => ({
        ok: true,
        mode: 'cooldown',
        cooldownRemainingSeconds: remainingSeconds,
        message:
          prev?.mode === 'email_sent'
            ? prev.message
            : `A safety alert email was already sent to ${account.emergencyContactName || emergencyEmail} during this session. Please stay connected with a trusted person or call Tele MANAS (14416) right now.`,
        recordedAt: new Date(lastSentAt).toISOString(),
      }));
      return;
    }

    setSendingAlert(true);
    try {
      const res = await fetch(EMAILJS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_USER_ID,
          template_params: {
            to_email: emergencyEmail,
            student_name: account.fullName || account.anonymousId,
            anon_id: account.anonymousId,
          },
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('[Harbor Crisis Email] EmailJS request failed:', {
          status: res.status,
          statusText: res.statusText,
          body: errText,
        });
        setCrisisAlertStatus({
          ok: false,
          mode: 'error',
          message:
            'We could not deliver the automatic email notification right now. Please call your trusted contact directly or dial Tele MANAS (14416) or Emergency (112).',
          recordedAt: new Date().toISOString(),
        });
        return;
      }

      lastCrisisAlertRef.current = now;
      try {
        sessionStorage.setItem(sessionKey, String(now));
      } catch {
        // Ignore
      }

      setCrisisAlertStatus({
        ok: true,
        mode: 'email_sent',
        cooldownRemainingSeconds: Math.floor(CRISIS_EMAIL_COOLDOWN_MS / 1000),
        message: `A discreet safety alert email has been sent to ${account.emergencyContactName || 'your trusted contact'} (${emergencyEmail}). You do not have to carry this alone—please consider calling them or Tele MANAS (14416) right now.`,
        recordedAt: new Date(now).toISOString(),
      });
    } catch (err) {
      console.error('[Harbor Crisis Email] Network error sending EmailJS alert:', err);
      setCrisisAlertStatus({
        ok: false,
        mode: 'error',
        message:
          'We could not reach the email alert service right now. Please call your trusted contact directly or dial Tele MANAS (14416), KIRAN (18005990019), or Emergency (112).',
        recordedAt: new Date().toISOString(),
      });
    } finally {
      setSendingAlert(false);
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isLoading) return;

    setApiError(null);
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
      language,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const historyPayload = messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          language,
          anonymousId: account.anonymousId,
        }),
      });

      const rawBody = await res.text();
      let data: {
        reply?: string;
        crisisDetected?: boolean;
        crisisLayer?: string;
        error?: string;
        details?: string;
      } = {};

      if (rawBody) {
        try {
          data = JSON.parse(rawBody);
        } catch {
          console.error('[Harbor Chat Error] Non-JSON response from /api/chat:', {
            status: res.status,
            preview: rawBody.slice(0, 240),
          });
          setApiError({
            title: `Unexpected server response (HTTP ${res.status})`,
            details:
              'The chat endpoint returned an unexpected response instead of JSON. Please refresh the preview or check server logs.',
          });
          return;
        }
      }

      if (data?.crisisDetected) {
        void triggerCrisisAlert();
      }

      if (!res.ok) {
        console.error('[Harbor Chat Error]', {
          status: res.status,
          error: data?.error,
          details: data?.details,
        });
        setApiError({
          title: data?.error || `Harbor AI request failed (HTTP ${res.status})`,
          details: data?.details || 'Please check your server logs or Gemini API key in Settings > Secrets.',
        });
        return;
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.reply || '',
        timestamp: new Date().toISOString(),
        crisisFlag: Boolean(data.crisisDetected),
        language,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (autoSpeak && speechSupported) {
        speakText(assistantMessage.id, assistantMessage.content, language);
      }
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.error('[Harbor Chat Error] Request failed:', err);
      setApiError({
        title: 'Could not connect to Harbor AI.',
        details: reason || 'Network error while contacting the chat service.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    setMessages([]);
    setApiError(null);
    setShowCrisisBanner(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-3.5rem)] max-w-4xl mx-auto w-full">
      {/* Header Row */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8 shrink-0">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7] leading-tight">
            Harbor Companion
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#526066] dark:text-[#94A3B8] mt-1">
            <span>
              Chatting anonymously as{' '}
              <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                {account.anonymousId}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Real name & contact stay hidden</span>
          </div>
        </div>

        {/* Controls: Language Toggle, Voice Read-Aloud, Clear */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex p-1 rounded-xl harbor-surface-subtle"
            role="group"
            aria-label="Conversation language"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                  : 'text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hinglish')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                language === 'hinglish'
                  ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                  : 'text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
              }`}
            >
              Hinglish
            </button>
          </div>

          {speechSupported && (
            <button
              type="button"
              onClick={() => {
                if (autoSpeak) {
                  window.speechSynthesis.cancel();
                  setSpeakingId(null);
                }
                setAutoSpeak((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                autoSpeak
                  ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                  : 'border-black/10 dark:border-white/10 text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
              }`}
              title="Automatically read AI replies aloud"
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Read Aloud</span>
            </button>
          )}

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-black/10 dark:border-white/10 text-[#64748B] hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap cursor-pointer"
              title="Clear conversation history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </header>

      {/* Crisis Safety Banner (Appears immediately when genuine self-harm risk is detected) */}
      {showCrisisBanner && (
        <div className="mt-4 shrink-0">
          <CrisisBanner
            account={account}
            alertStatus={crisisAlertStatus}
            sendingAlert={sendingAlert}
            onDismiss={() => setShowCrisisBanner(false)}
            onOpenMentor={onOpenMentor}
          />
        </div>
      )}

      {/* Conversation Stream */}
      <div className="flex-1 overflow-y-auto py-6 space-y-5 pr-1">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center max-w-2xl mx-auto py-6 space-y-6">
            <div className="space-y-2">
              <p className="font-display text-2xl sm:text-3xl text-[#182226] dark:text-[#ECF2F7]">
                {language === 'hinglish'
                  ? 'Aaj mann mein kya chal raha hai?'
                  : 'What has been sitting heavy on your mind today?'}
              </p>
              <p className="text-sm text-[#526066] dark:text-[#94A3B8] leading-relaxed">
                {language === 'hinglish'
                  ? 'Yahan bina kisi judgement ke baat kar sakte ho. Replies hamesha short, warm aur supportive rahenge.'
                  : 'Speak openly at your own pace. Replies stay calm, warm, and brief—never lectures, and your real identity stays private.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STARTER_PROMPTS[language].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="text-left p-4 rounded-2xl harbor-surface hover:border-[#0F766E]/45 dark:hover:border-[#2DD4BF]/45 transition-all text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#64748B] dark:text-[#94A3B8] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
              <span>
                Two-layer safety understands everyday phrases like &ldquo;this exam is killing me&rdquo; without false alarms, while surfacing verified 24×7 Indian helplines immediately if genuine self-harm risk is detected.
              </span>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const timeLabel = new Date(msg.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed ${
                    isUser
                      ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217] rounded-br-md'
                      : 'harbor-surface text-[#182226] dark:text-[#ECF2F7] rounded-bl-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                <div className="mt-1.5 px-1 flex items-center gap-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  <span>{isUser ? account.anonymousId : 'Harbor'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{timeLabel}</span>
                  {!isUser && speechSupported && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => speakText(msg.id, msg.content, msg.language || language)}
                        className="inline-flex items-center gap-1 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{speakingId === msg.id ? 'Stop' : 'Listen'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex flex-col items-start">
            <div className="harbor-surface rounded-2xl rounded-bl-md px-4 py-3.5 text-sm text-[#526066] dark:text-[#94A3B8]">
              {language === 'hinglish' ? 'Harbor soch raha hai...' : 'Harbor is listening...'}
            </div>
          </div>
        )}

        {apiError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3 text-sm"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-rose-800 dark:text-rose-200">{apiError.title}</div>
              {apiError.details && (
                <p className="text-xs text-rose-700/90 dark:text-rose-300/90 leading-relaxed">
                  {apiError.details}
                </p>
              )}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="pt-3 border-t border-black/8 dark:border-white/8 shrink-0"
      >
        <div className="flex items-end gap-2.5">
          <label htmlFor="harbor-chat-input" className="sr-only">
            Message Harbor companion
          </label>
          <textarea
            id="harbor-chat-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={
              language === 'hinglish'
                ? 'Jo mann mein hai likho... (Enter to send)'
                : 'Write whatever is on your mind... (Enter to send)'
            }
            className="flex-1 resize-none px-4 py-3 rounded-2xl text-sm harbor-input min-h-[48px] max-h-32"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="min-h-[48px] px-5 rounded-2xl font-semibold text-sm bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center gap-2 transition-colors disabled:opacity-45 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
};
