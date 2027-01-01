import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import type { GradeOption, StudentAccount, ThemeMode } from '../types';
import { generateAnonymousId, generateSalt, hashPassword, verifyPassword } from '../utils/crypto';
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

export const AuthScreen: React.FC<AuthScreenProps> = ({ theme, onToggleTheme, onAuthenticated }) => {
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
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleGuestEnter = async () => {
    setError('');
    setSubmitting(true);
    try {
      const accounts = loadAccounts();
      const guestEmail = 'guest@harbor.local';
      const existingGuest = accounts.find((a) => a.email.toLowerCase() === guestEmail);
      if (existingGuest) {
        saveSessionEmail(existingGuest.email);
        onAuthenticated(existingGuest);
        return;
      }
      const salt = generateSalt();
      const passwordHash = await hashPassword(crypto.randomUUID(), salt);
      const anonymousId = generateAnonymousId(accounts.map((a) => a.anonymousId));
      const guestAccount: StudentAccount = {
        id: crypto.randomUUID(),
        anonymousId,
        fullName: 'Anonymous Student',
        grade: '',
        school: '',
        email: guestEmail,
        salt,
        passwordHash,
        emergencyContactName: '',
        emergencyContactPhone: '',
        emergencyEmail: '',
        createdAt: new Date().toISOString(),
      };
      saveAccounts([...accounts, guestAccount]);
      saveSessionEmail(guestAccount.email);
      onAuthenticated(guestAccount);
    } finally {
      setSubmitting(false);
    }
  };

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
        const existing = accounts.find((a) => a.email.toLowerCase() === trimmedEmail);
        if (!existing) {
          setError('No account found for this email on this device. Switch to Create Account or continue anonymously.');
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

      if (!fullName.trim()) {
        setError('Please enter your name or a nickname.');
        return;
      }
      if (accounts.some((a) => a.email.toLowerCase() === trimmedEmail)) {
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
        emergencyContactPhone: emergencyContactPhone.trim(),
        emergencyEmail: emergencyEmail.trim().toLowerCase(),
        createdAt: new Date().toISOString(),
      };
      saveAccounts([...accounts, newAccount]);
      saveSessionEmail(newAccount.email);
      onAuthenticated(newAccount);
    } catch {
      setError('Could not complete sign-in. Please try again or continue anonymously.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen harbor-canvas flex flex-col">
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-8">
        <span className="font-display text-2xl sm:text-3xl tracking-tight text-[#182226] dark:text-[#ECF2F7] whitespace-nowrap shrink-0">Harbor</span>
        <button type="button" onClick={onToggleTheme} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium harbor-surface text-[#334155] dark:text-[#CBD5E1] cursor-pointer" aria-label="Toggle color theme">
          {theme === 'dark' ? (<><Sun className="w-4 h-4 text-[#F59E0B]" /><span>Warm Paper</span></>) : (<><Moon className="w-4 h-4 text-[#0F766E]" /><span>Midnight Aurora</span></>)}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 pb-12 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <section className="lg:col-span-5 flex flex-col justify-between rounded-3xl overflow-hidden relative min-h-[300px] lg:min-h-[600px] bg-[#0F172A] border border-black/10 dark:border-white/10">
          {!imgFailed ? (
            <img src={ARTWORK_URL} alt="Calm twilight coastal harbor" referrerPolicy="no-referrer" onError={() => setImgFailed(true)} className="absolute inset-0 w-full h-full object-cover scale-[1.1] object-center" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1220] via-[#102530] to-[#1C1F2B]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B12]/95 via-[#09101C]/55 to-[#070B12]/35" />
          <div className="relative z-10 p-7 sm:p-9 flex flex-col justify-between h-full text-white">
            <div className="text-xs font-medium tracking-wide text-[#99F6E4]">Anonymous Student Wellbeing · Grades IX–XII</div>
            <div className="space-y-4 mt-12 lg:mt-0">
              <h1 className="font-display text-4xl sm:text-5xl leading-[1.08] tracking-tight text-white">A quiet place to land when everything feels loud.</h1>
              <p className="text-sm text-[#D8E3EC] max-w-md">Talk freely under an anonymous handle like <span className="font-mono text-[#5EEAD4]">Cove_4821</span>, breathe through exam overwhelm, and keep a private journal.</p>
              <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-[#CBD5E1]">
                <div className="flex items-start gap-2.5"><ShieldCheck className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" /><span>Your real name is <strong className="text-white">never shown in chat</strong> and passwords stay hashed locally.</span></div>
                <div className="flex items-start gap-2.5"><Lock className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" /><span>Zero ads. Free 24/7 Indian helplines always one tap away.</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 harbor-surface rounded-3xl p-6 sm:p-9 flex flex-col justify-center space-y-6">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FF5B00]/12 via-orange-50/40 to-teal-50/40 dark:from-[#FF5B00]/15 dark:via-slate-900 dark:to-teal-950/30 border border-[#FF5B00]/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#182226] dark:text-[#ECF2F7] flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-[#FF5B00]" />Instant Anonymous Access</p>
              <p className="text-xs text-[#526066] dark:text-[#94A3B8]">No email or OTP needed — jump right in with a private handle.</p>
            </div>
            <button type="button" onClick={() => void handleGuestEnter()} disabled={submitting} className="px-5 py-3 rounded-xl bg-[#FF5B00] hover:bg-[#e55200] text-white text-xs font-bold shadow-lg whitespace-nowrap cursor-pointer disabled:opacity-60">
              Continue Anonymously
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#182226] dark:text-[#ECF2F7]">{mode === 'signup' ? 'Or create a local account' : 'Welcome back'}</h2>
              <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-1">Instant sign-in on this device — no email OTP delay.</p>
            </div>
            <div className="inline-flex p-1 rounded-xl harbor-surface-subtle shrink-0 self-start">
              <button type="button" onClick={() => { setMode('signup'); setError(''); }} className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${mode === 'signup' ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#071318]' : 'text-[#526066] dark:text-[#94A3B8]'}`}>Create Account</button>
              <button type="button" onClick={() => { setMode('signin'); setError(''); }} className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${mode === 'signin' ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#071318]' : 'text-[#526066] dark:text-[#94A3B8]'}`}>Sign In</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Name or Nickname <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span></label>
                  <input id="auth-fullname" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Aarav Verma" className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input" />
                </div>
                <div>
                  <label htmlFor="auth-grade" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Grade <span className="font-normal text-[#64748B]">(optional)</span></label>
                  <select id="auth-grade" value={grade} onChange={(e) => setGrade(e.target.value as GradeOption)} className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input">
                    {GRADE_OPTIONS.map((opt) => (<option key={opt.label} value={opt.value} className="bg-white dark:bg-[#0F172A]">{opt.label}</option>))}
                  </select>
                </div>
                <div>
                  <label htmlFor="auth-school" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">School <span className="font-normal text-[#64748B]">(optional)</span></label>
                  <input id="auth-school" type="text" value={school} onChange={(e) => setSchool(e.target.value)} placeholder="School name" className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Email <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span></label>
                <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@example.com" className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input" />
              </div>
              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Password <span className="text-[#0F766E] dark:text-[#2DD4BF]">*</span></label>
                <div className="relative">
                  <input id="auth-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" className="w-full pl-3.5 pr-11 py-2.5 rounded-xl text-sm harbor-input" />
                  <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#64748B] cursor-pointer" aria-label="Toggle password">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="pt-3 border-t border-black/8 dark:border-white/8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="auth-em-name" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Trusted Contact <span className="font-normal text-[#64748B]">(optional)</span></label>
                  <input id="auth-em-name" type="text" value={emergencyContactName} onChange={(e) => setEmergencyContactName(e.target.value)} placeholder="Mother / Counsellor" className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input" />
                </div>
                <div>
                  <label htmlFor="auth-em-phone" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Contact Phone <span className="font-normal text-[#64748B]">(optional)</span></label>
                  <input id="auth-em-phone" type="tel" value={emergencyContactPhone} onChange={(e) => setEmergencyContactPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono harbor-input" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="auth-em-email" className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5">Contact Email <span className="font-normal text-[#64748B]">(optional)</span></label>
                  <input id="auth-em-email" type="email" value={emergencyEmail} onChange={(e) => setEmergencyEmail(e.target.value)} placeholder="parent@example.com" className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input" />
                </div>
              </div>
            )}

            {error && <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300">{error}</div>}

            <button type="submit" disabled={submitting} className="w-full py-3 px-6 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors disabled:opacity-60 cursor-pointer">
              {submitting ? 'Opening Harbor...' : mode === 'signup' ? 'Create Account & Enter' : 'Sign In & Enter'}
            </button>

            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] text-center">
              Need urgent support? Call Tele MANAS <a href="tel:14416" className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] underline">14416</a> or Emergency <a href="tel:112" className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] underline">112</a>.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
};
