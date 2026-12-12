import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { GradeOption, StudentAccount, ThemeMode } from '../types';
import {
  generateAnonymousId,
  generateSalt,
  hashPassword,
  verifyPassword,
} from '../utils/crypto';
import { loadAccounts, saveAccounts, saveSessionEmail } from '../utils/storage';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onAuthenticated: (account: StudentAccount) => void;
}

const ARTWORK_URL = '/src/assets/images/harbor_aurora_horizon_1797007394732.jpg';

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const EMAILJS_SERVICE_ID = 'service_a61o3z9';
const EMAILJS_OTP_TEMPLATE_ID = 'template_uw9wh7w';
const EMAILJS_USER_ID = 'XKa-Vlvm-j3raKghZ';

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 3;
const OTP_RESEND_COOLDOWN_SEC = 30;

const GRADE_OPTIONS: { value: GradeOption; label: string }[] = [
  { value: '', label: 'Prefer not to say' },
  { value: 'IX', label: 'Grade IX' },
  { value: 'X', label: 'Grade X' },
  { value: 'XI', label: 'Grade XI' },
  { value: 'XII', label: 'Grade XII' },
];

interface PendingOtpChallenge {
  code: string;
  email: string;
  expiresAt: number;
  attemptsRemaining: number;
  flow: 'signin' | 'signup';
  account: StudentAccount;
}

function generateSixDigitOtp(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  const num = 100000 + (buf[0] % 900000);
  return String(num);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function sendOtpEmail(toEmail: string, otpCode: string): Promise<void> {
  const res = await fetch(EMAILJS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_OTP_TEMPLATE_ID,
      user_id: EMAILJS_USER_ID,
      template_params: {
        to_email: toEmail,
        otp_code: otpCode,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    console.error('[Harbor Email OTP] EmailJS request failed:', {
      status: res.status,
      statusText: res.statusText,
      body: errText,
    });
    throw new Error(
      errText
        ? `Could not send verification email (${res.status}): ${errText}`
        : `Could not send verification email (HTTP ${res.status}).`
    );
  }
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  theme,
  onToggleTheme,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [fullName, setFullName] = useState('');
  const [grade, setGrade] = useState<GradeOption>('');
  const [school, setSchool] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [emergencyEmail, setEmergencyEmail] = useState('');
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // In-memory Email OTP challenge state (never persisted to storage)
  const [pendingOtp, setPendingOtp] = useState<PendingOtpChallenge | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [resendCooldownSec, setResendCooldownSec] = useState(0);
  const [expiryRemainingSec, setExpiryRemainingSec] = useState(0);
  const [resending, setResending] = useState(false);

  // Countdown timers for resend cooldown (30s) and OTP expiry (5m)
  useEffect(() => {
    if (!pendingOtp) {
      setResendCooldownSec(0);
      setExpiryRemainingSec(0);
      return;
    }

    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((pendingOtp.expiresAt - Date.now()) / 1000));
      setExpiryRemainingSec(remaining);
    };

    updateRemaining();
    const interval = window.setInterval(() => {
      updateRemaining();
      setResendCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [pendingOtp]);

  const handleSubmitCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const accounts = loadAccounts();
      let candidateAccount: StudentAccount;

      if (mode === 'signin') {
        const existing = accounts.find((acc) => acc.email.toLowerCase() === trimmedEmail);
        if (!existing) {
          setError(
            'No account found for this email on this device. Switch to Create Account to get started.'
          );
          return;
        }
        const valid = await verifyPassword(password, existing.salt, existing.passwordHash);
        if (!valid) {
          setError('Incorrect password. Please try again.');
          return;
        }
        candidateAccount = existing;
      } else {
        // Sign Up Validation
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          return;
        }
        if (!emergencyContactName.trim()) {
          setError(
            'Please add an emergency or trusted contact name & relation (e.g., Meera Sharma · Mother).'
          );
          return;
        }
        const cleanedPhone = emergencyContactPhone.replace(/[^\d+\-\s()]/g, '').trim();
        const digitsOnly = cleanedPhone.replace(/\D/g, '');
        if (digitsOnly.length < 7 || digitsOnly.length > 15) {
          setError('Please enter a valid emergency contact phone number.');
          return;
        }

        const trimmedEmergencyEmail = emergencyEmail.trim().toLowerCase();
        if (
          !trimmedEmergencyEmail ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmergencyEmail)
        ) {
          setError('Please enter a valid Emergency / Parent email address.');
          return;
        }

        if (accounts.some((acc) => acc.email.toLowerCase() === trimmedEmail)) {
          setError(
            'An account with this email already exists on this device. Please sign in instead.'
          );
          return;
        }

        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);
        const anonymousId = generateAnonymousId(accounts.map((a) => a.anonymousId));

        candidateAccount = {
          id: crypto.randomUUID(),
          anonymousId,
          fullName: fullName.trim(),
          grade,
          school: school.trim(),
          email: trimmedEmail,
          salt,
          passwordHash,
          emergencyContactName: emergencyContactName.trim(),
          emergencyContactPhone: cleanedPhone,
          emergencyEmail: trimmedEmergencyEmail,
          createdAt: new Date().toISOString(),
        };
      }

      // Generate and email 6-digit OTP before completing login / account creation
      const otpCode = generateSixDigitOtp();
      await sendOtpEmail(trimmedEmail, otpCode);

      setPendingOtp({
        code: otpCode,
        email: trimmedEmail,
        expiresAt: Date.now() + OTP_EXPIRY_MS,
        attemptsRemaining: OTP_MAX_ATTEMPTS,
        flow: mode,
        account: candidateAccount,
      });
      setOtpInput('');
      setResendCooldownSec(OTP_RESEND_COOLDOWN_SEC);
      setInfoNotice(`We sent a 6-digit verification code to ${trimmedEmail}.`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not send verification email. Please check your connection and try again.';
      console.error('[Harbor Email OTP] Error starting verification:', err);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingOtp) return;
    setError('');
    setInfoNotice('');

    const cleanedCode = otpInput.replace(/\D/g, '').trim();
    if (cleanedCode.length !== 6) {
      setError('Please enter the 6-digit verification code from your email.');
      return;
    }

    if (Date.now() > pendingOtp.expiresAt) {
      setError('This OTP has expired after 5 minutes. Click Resend OTP to get a fresh code.');
      return;
    }

    if (pendingOtp.attemptsRemaining <= 0) {
      setError('Maximum 3 attempts reached for this code. Click Resend OTP to request a new code.');
      return;
    }

    if (!constantTimeEqual(cleanedCode, pendingOtp.code)) {
      const nextAttempts = pendingOtp.attemptsRemaining - 1;
      setPendingOtp((prev) => (prev ? { ...prev, attemptsRemaining: nextAttempts } : null));
      setOtpInput('');
      if (nextAttempts <= 0) {
        setError(
          'Incorrect code. Maximum 3 attempts reached—please click Resend OTP to receive a new code.'
        );
      } else {
        setError(
          `Incorrect verification code. ${nextAttempts} ${nextAttempts === 1 ? 'attempt' : 'attempts'} remaining.`
        );
      }
      return;
    }

    // OTP matched! Complete signup or signin cleanly and clear OTP from memory.
    const verifiedAccount = pendingOtp.account;
    if (pendingOtp.flow === 'signup') {
      const existingAccounts = loadAccounts();
      if (!existingAccounts.some((acc) => acc.email.toLowerCase() === verifiedAccount.email)) {
        saveAccounts([...existingAccounts, verifiedAccount]);
      }
    }

    saveSessionEmail(verifiedAccount.email);
    setPendingOtp(null);
    setOtpInput('');
    onAuthenticated(verifiedAccount);
  };

  const handleResendOtp = async () => {
    if (!pendingOtp || resendCooldownSec > 0 || resending) return;
    setError('');
    setInfoNotice('');
    setResending(true);

    try {
      const freshOtp = generateSixDigitOtp();
      await sendOtpEmail(pendingOtp.email, freshOtp);
      setPendingOtp((prev) =>
        prev
          ? {
              ...prev,
              code: freshOtp,
              expiresAt: Date.now() + OTP_EXPIRY_MS,
              attemptsRemaining: OTP_MAX_ATTEMPTS,
            }
          : null
      );
      setOtpInput('');
      setResendCooldownSec(OTP_RESEND_COOLDOWN_SEC);
      setInfoNotice(`A new 6-digit verification code has been sent to ${pendingOtp.email}.`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not resend verification code right now. Please try again.';
      console.error('[Harbor Email OTP] Resend failed:', err);
      setError(msg);
    } finally {
      setResending(false);
    }
  };

  const handleCancelOtp = () => {
    setPendingOtp(null);
    setOtpInput('');
    setError('');
    setInfoNotice('');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen harbor-canvas flex flex-col">
      {/* Minimal Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-8">
        <span className="font-display text-2xl sm:text-3xl tracking-tight text-[#182226] dark:text-[#ECF2F7] whitespace-nowrap shrink-0">
          Harbor
        </span>
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium harbor-surface text-[#334155] dark:text-[#CBD5E1] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-[#F59E0B]" />
              <span>Warm Paper</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#0F766E]" />
              <span>Midnight Aurora</span>
            </>
          )}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 pb-12 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Editorial Sanctuary Panel */}
        <section className="lg:col-span-5 flex flex-col justify-between rounded-3xl overflow-hidden relative min-h-[340px] lg:min-h-[680px] bg-[#0F172A] border border-black/10 dark:border-white/10">
          {!imgFailed ? (
            <img
              src={ARTWORK_URL}
              alt="Calm twilight coastal harbor beneath soft teal aurora light"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover scale-[1.1] object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1220] via-[#102530] to-[#1C1F2B]" />
          )}

          {/* Measured contrast scrim for crisp legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B12]/95 via-[#09101C]/55 to-[#070B12]/35" />

          <div className="relative z-10 p-7 sm:p-9 flex flex-col justify-between h-full text-white">
            <div className="text-xs font-medium tracking-wide text-[#99F6E4]">
              Anonymous Student Wellbeing · Grades IX–XII
            </div>

            <div className="space-y-5 mt-16 lg:mt-0">
              <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] tracking-tight text-white">
                A quiet place to land when everything feels loud.
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#D8E3EC] max-w-md">
                Talk freely under an anonymous handle like{' '}
                <span className="font-mono text-[#5EEAD4]">Cove_4821</span>, breathe through exam
                overwhelm, keep a private journal, or hand off safely to a mentor when you are ready.
              </p>

              <div className="pt-4 border-t border-white/15 space-y-2.5 text-xs text-[#CBD5E1]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                  <span>
                    Your real name and trusted contact are{' '}
                    <strong className="text-white font-semibold">never shown in chat</strong> and
                    are stored locally with salted SHA-256 protection.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <span>
                    They are only referenced if serious self-harm risk is detected—so help is never
                    out of reach.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Form Surface */}
        <section className="lg:col-span-7 harbor-surface rounded-3xl p-6 sm:p-9 flex flex-col justify-center">
          {pendingOtp ? (
            /* Step 2: Email OTP Verification View */
            <div className="space-y-6">
              <div className="pb-5 border-b border-black/8 dark:border-white/8 space-y-2">
                <button
                  type="button"
                  onClick={handleCancelOtp}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit {pendingOtp.flow === 'signup' ? 'account details' : 'sign-in details'}</span>
                </button>

                <div className="flex items-center gap-3 pt-1">
                  <div className="w-10 h-10 rounded-xl bg-[#0F766E]/12 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-3xl text-[#182226] dark:text-[#ECF2F7] leading-tight">
                      Verify your email
                    </h2>
                    <p className="text-xs sm:text-sm text-[#526066] dark:text-[#94A3B8]">
                      Enter the 6-digit code sent to{' '}
                      <strong className="font-semibold text-[#182226] dark:text-[#ECF2F7]">
                        {pendingOtp.email}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-5" noValidate>
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <label
                      htmlFor="auth-otp-input"
                      className="font-semibold text-[#334155] dark:text-[#CBD5E1]"
                    >
                      6-Digit Verification Code
                    </label>
                    <span className="font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {expiryRemainingSec > 0
                        ? `Expires in ${formatTimer(expiryRemainingSec)}`
                        : 'Code expired'}
                    </span>
                  </div>

                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-otp-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      autoFocus
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl font-mono text-xl tracking-[0.35em] text-center harbor-input tabular-nums"
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span>
                      {pendingOtp.attemptsRemaining}{' '}
                      {pendingOtp.attemptsRemaining === 1 ? 'attempt' : 'attempts'} remaining
                    </span>
                    <span>Check spam/junk if not seen in 30s</span>
                  </div>
                </div>

                {infoNotice && (
                  <div className="p-3.5 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12 border border-[#0F766E]/25 dark:border-[#2DD4BF]/25 text-xs sm:text-sm text-[#0F766E] dark:text-[#5EEAD4]">
                    {infoNotice}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                  >
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={
                      otpInput.length !== 6 ||
                      expiryRemainingSec <= 0 ||
                      pendingOtp.attemptsRemaining <= 0
                    }
                    className="flex-1 py-3 px-6 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  >
                    Verify OTP
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleResendOtp()}
                    disabled={resendCooldownSec > 0 || resending}
                    className="py-3 px-5 rounded-xl text-sm font-semibold border border-black/12 dark:border-white/12 text-[#334155] dark:text-[#CBD5E1] hover:bg-black/5 dark:hover:bg-white/5 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
                    <span className="tabular-nums">
                      {resending
                        ? 'Sending...'
                        : resendCooldownSec > 0
                          ? `Resend OTP (${resendCooldownSec}s)`
                          : 'Resend OTP'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Step 1: Sign In / Create Account Form */
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-black/8 dark:border-white/8">
                <div>
                  <h2 className="font-display text-3xl text-[#182226] dark:text-[#ECF2F7]">
                    {mode === 'signup' ? 'Create your private harbor' : 'Welcome back'}
                  </h2>
                  <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
                    {mode === 'signup'
                      ? 'You will verify your email with a quick 6-digit OTP and receive a unique anonymous ID.'
                      : 'Sign in on this device with your password and a 6-digit email OTP.'}
                  </p>
                </div>

                <div
                  className="inline-flex p-1 rounded-xl harbor-surface-subtle shrink-0 self-start"
                  role="tablist"
                  aria-label="Account mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#071318]'
                        : 'text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signin'}
                    onClick={() => {
                      setMode('signin');
                      setError('');
                    }}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      mode === 'signin'
                        ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#071318]'
                        : 'text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmitCredentials} className="mt-6 space-y-5" noValidate>
                {mode === 'signup' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="auth-fullname"
                        className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                      >
                        Full Name <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span>
                      </label>
                      <input
                        id="auth-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aarav Verma"
                        autoComplete="name"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-grade"
                        className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                      >
                        Grade <span className="font-normal text-[#64748B]">(optional)</span>
                      </label>
                      <select
                        id="auth-grade"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value as GradeOption)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
                      >
                        {GRADE_OPTIONS.map((opt) => (
                          <option
                            key={opt.label}
                            value={opt.value}
                            className="bg-white dark:bg-[#0F172A]"
                          >
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-school"
                        className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                      >
                        School <span className="font-normal text-[#64748B]">(optional)</span>
                      </label>
                      <input
                        id="auth-school"
                        type="text"
                        value={school}
                        onChange={(e) => setSchool(e.target.value)}
                        placeholder="Delhi Public School"
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                    >
                      Email <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span>
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      autoComplete="email"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                    >
                      Password <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        required
                        className="w-full pl-3.5 pr-11 py-2.5 rounded-xl text-sm harbor-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#64748B] hover:text-[#182226] dark:hover:text-[#ECF2F7] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {mode === 'signup' && (
                  <div className="pt-4 border-t border-black/8 dark:border-white/8 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7]">
                        Safety & Trusted Contact
                      </h3>
                      <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                        Your real name and emergency contact are{' '}
                        <strong className="font-semibold text-[#182226] dark:text-[#ECF2F7]">
                          never shown in chat
                        </strong>{' '}
                        and are only used if serious self-harm risk is detected.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="auth-emergency-name"
                          className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                        >
                          Emergency / Trusted Contact Name & Relation{' '}
                          <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span>
                        </label>
                        <input
                          id="auth-emergency-name"
                          type="text"
                          value={emergencyContactName}
                          onChange={(e) => setEmergencyContactName(e.target.value)}
                          placeholder="Meera Verma (Mother)"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="auth-emergency-phone"
                          className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                        >
                          Emergency Contact Phone Number{' '}
                          <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span>
                        </label>
                        <input
                          id="auth-emergency-phone"
                          type="tel"
                          value={emergencyContactPhone}
                          onChange={(e) => setEmergencyContactPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          autoComplete="tel"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono harbor-input"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="auth-emergency-email"
                          className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                        >
                          Emergency / Parent Email{' '}
                          <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span>
                        </label>
                        <input
                          id="auth-emergency-email"
                          type="email"
                          value={emergencyEmail}
                          onChange={(e) => setEmergencyEmail(e.target.value)}
                          placeholder="parent.or.guardian@example.com"
                          autoComplete="email"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? 'Sending verification OTP...'
                    : mode === 'signup'
                      ? 'Send Verification OTP'
                      : 'Continue with Email OTP'}
                </button>

                <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] text-center leading-relaxed">
                  Accounts are stored locally in your browser with salted SHA-256 password hashing.
                  Need urgent support right now? Call Tele MANAS at{' '}
                  <a
                    href="tel:14416"
                    className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] underline underline-offset-2"
                  >
                    14416
                  </a>{' '}
                  or Emergency{' '}
                  <a
                    href="tel:112"
                    className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] underline underline-offset-2"
                  >
                    112
                  </a>
                  .
                </p>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
};
