import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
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

const GRADE_OPTIONS: { value: GradeOption; label: string }[] = [
  { value: '', label: 'Prefer not to say' },
  { value: 'IX', label: 'Grade IX' },
  { value: 'X', label: 'Grade X' },
  { value: 'XI', label: 'Grade XI' },
  { value: 'XII', label: 'Grade XII' },
];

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
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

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

      if (mode === 'signin') {
        const existing = accounts.find((acc) => acc.email.toLowerCase() === trimmedEmail);
        if (!existing) {
          setError('No account found for this email on this device. Switch to Create Account to get started.');
          return;
        }
        const valid = await verifyPassword(password, existing.salt, existing.passwordHash);
        if (!valid) {
          setError('Incorrect password. Please try again.');
          return;
        }
        saveSessionEmail(existing.email);
        onAuthenticated(existing);
        return;
      }

      // Sign Up Validation
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!emergencyContactName.trim()) {
        setError('Please add an emergency or trusted contact name & relation (e.g., Meera Sharma · Mother).');
        return;
      }
      const cleanedPhone = emergencyContactPhone.replace(/[^\d+\-\s()]/g, '').trim();
      const digitsOnly = cleanedPhone.replace(/\D/g, '');
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        setError('Please enter a valid emergency contact phone number.');
        return;
      }

      if (accounts.some((acc) => acc.email.toLowerCase() === trimmedEmail)) {
        setError('An account with this email already exists on this device. Please sign in instead.');
        return;
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const anonymousId = generateAnonymousId(accounts.map((a) => a.anonymousId));

      const newAccount: StudentAccount = {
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
        createdAt: new Date().toISOString(),
      };

      saveAccounts([...accounts, newAccount]);
      saveSessionEmail(newAccount.email);
      onAuthenticated(newAccount);
    } catch {
      setError('Something went wrong while securing your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
                Talk freely under an anonymous handle like <span className="font-mono text-[#5EEAD4]">Cove_4821</span>,
                breathe through exam overwhelm, keep a private journal, or hand off safely to a mentor when you are ready.
              </p>

              <div className="pt-4 border-t border-white/15 space-y-2.5 text-xs text-[#CBD5E1]">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                  <span>
                    Your real name and trusted contact are <strong className="text-white font-semibold">never shown in chat</strong> and are stored locally with salted SHA-256 protection.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <span>
                    They are only referenced if serious self-harm risk is detected—so help is never out of reach.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Form Surface */}
        <section className="lg:col-span-7 harbor-surface rounded-3xl p-6 sm:p-9 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-black/8 dark:border-white/8">
            <div>
              <h2 className="font-display text-3xl text-[#182226] dark:text-[#ECF2F7]">
                {mode === 'signup' ? 'Create your private harbor' : 'Welcome back'}
              </h2>
              <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
                {mode === 'signup'
                  ? 'You will receive a unique anonymous ID immediately upon joining.'
                  : 'Sign in on this device to open your saved sanctuary.'}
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

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {mode === 'signup' && (
              <>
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
                        <option key={opt.label} value={opt.value} className="bg-white dark:bg-[#0F172A]">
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
              </>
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
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                    Your real name and emergency contact are <strong className="font-semibold text-[#182226] dark:text-[#ECF2F7]">never shown in chat</strong> and are only used if serious self-harm risk is detected.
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
                ? 'Securing your account...'
                : mode === 'signup'
                  ? 'Enter Harbor Anonymously'
                  : 'Sign In to Harbor'}
            </button>

            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] text-center leading-relaxed">
              Accounts are stored locally in your browser with salted SHA-256 password hashing. Need urgent support right now? Call Tele MANAS at{' '}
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
        </section>
      </main>
    </div>
  );
};
