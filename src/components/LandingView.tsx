import { useEffect, useState } from 'react';
import {
  Activity, ArrowRight, Compass, Headphones, HeartHandshake, Languages,
  MessageCircleHeart, Moon, PhoneCall, Pin, ShieldAlert, ShieldCheck,
  Snowflake, Sparkles, Sun, Wind,
} from 'lucide-react';

interface LandingViewProps {
  onEnter: () => void;
}

const MOODS = [
  { key: 'stressed', emoji: '😰', label: 'Stressed', plan: '60s Exam Reset breathing → 15m Focus sprint → Rain Lofi track.' },
  { key: 'racing', emoji: '🌀', label: 'Racing', plan: '5-4-3-2-1 Grounding → write in Private Journal → chat with AI Companion.' },
  { key: 'tired', emoji: '😴', label: 'Tired', plan: '4-7-8 Deep Calm → drink water → take a 10m break with ambient waves.' },
  { key: 'calm', emoji: '😌', label: 'Calm', plan: 'Start a 25m Deep Focus sprint and pin 2 quests on your Notice Board.' },
  { key: 'ready', emoji: '🔥', label: 'Ready', plan: 'Set a Custom Focus Timer and keep your calm streak glowing today.' },
];

const FEATURES = [
  { icon: MessageCircleHeart, tint: 'bg-orange-500/15 text-[#FF5B00]', title: 'Harbor AI Companion', desc: 'Confidential English & Hinglish conversations with zero judgment and instant grounding.' },
  { icon: Snowflake, tint: 'bg-sky-500/15 text-sky-400', title: 'Focus Timer', desc: 'Watch an isometric ice cube gradually melt across custom study sprints from 1 to 180 minutes.' },
  { icon: Activity, tint: 'bg-violet-500/15 text-violet-400', title: '7-Day Mood Color Wave', desc: 'One-tap check-ins visualize emotional patterns across study, exam, family, and sleep tags.' },
  { icon: Wind, tint: 'bg-amber-500/15 text-amber-400', title: 'Aurora Breathing Studio', desc: 'Box Breathing, 4-7-8 Deep Calm, and a 60-second Exam Reset paced by a soft glowing orb.' },
  { icon: Headphones, tint: 'bg-emerald-500/15 text-emerald-400', title: 'Background Calm Audio', desc: 'Rain, ocean waves, and full-length Lofi, Hindi, Punjabi & English audio across tabs.' },
  { icon: Pin, tint: 'bg-rose-500/15 text-rose-400', title: 'Notice Board & Quests', desc: 'Gentle daily tasks earn Calm Stars, achievement badges, and custom self-rewards.' },
];

const HELPLINES = [
  { name: 'Tele MANAS (Mental Health)', num: '14416', tag: '24/7 Toll-Free · 20 Languages', badge: 'bg-[#FFF0E8] text-[#FF5B00]', desc: 'Official mental health counseling helpline by Ministry of Health & Family Welfare (alt: 1-800-891-4416).' },
  { name: 'Child Helpline (CHILDLINE)', num: '1098', tag: '24/7 Toll-Free · Ages 0–18', badge: 'bg-[#DBEAFE] text-[#2563EB]', desc: 'Immediate care, protection, and emergency rescue support for children and students (Govt. of India).' },
  { name: 'Women Helpline', num: '181', tag: '24/7 Toll-Free · Confidential', badge: 'bg-[#FFE4E6] text-[#E11D48]', desc: '24×7 toll-free assistance for distress, harassment, or safety support (Police Women Distress: 1091).' },
  { name: 'KIRAN Helpline', num: '1800-599-0019', tag: '24/7 Toll-Free · 13 Languages', badge: 'bg-[#F3E8FF] text-[#7C3AED]', desc: 'Free rehabilitation helpline for anxiety, depression, and stress by Ministry of Social Justice.' },
  { name: 'National Emergency (ERSS)', num: '112', tag: 'Immediate Police · Medical · Fire', badge: 'bg-[#D1FAE5] text-[#059669]', desc: 'Dial 112 anywhere in India for any immediate physical danger or medical emergency.' },
];

export function LandingView({ onEnter }: LandingViewProps) {
  const [dark, setDark] = useState(true);
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');
  const [sec, setSec] = useState(4);
  const [moodKey, setMoodKey] = useState('');

  useEffect(() => {
    if (!breathing) return;
    const t = window.setInterval(() => {
      setSec((p) => {
        if (p > 1) return p - 1;
        setPhase((ph) => (ph === 'in' ? 'hold' : ph === 'hold' ? 'out' : 'in'));
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [breathing]);

  const activeMood = MOODS.find((m) => m.key === moodKey);
  const orbScale = !breathing ? 'scale-100' : phase === 'out' ? 'scale-90' : 'scale-110';

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors">
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#FAF7F2]/80 dark:bg-[#090D16]/75 border-b border-slate-200/70 dark:border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#FF5B00] to-[#FF8A3D] text-white flex items-center justify-center shadow-lg"><Compass className="w-5 h-5" /></span>
              <span className="text-xl font-extrabold tracking-tight">Harbor</span>
            </div>
            <div className="flex items-center gap-2.5">
              <a href="#emergency" className="hidden sm:inline text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#FF5B00] mr-2">Helplines</a>
              <button type="button" onClick={() => setDark((d) => !d)} aria-label="Toggle theme" className="w-10 h-10 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center">
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button type="button" onClick={onEnter} className="px-4 py-2.5 rounded-xl bg-[#FF5B00] hover:bg-[#e55200] text-white text-xs sm:text-sm font-bold shadow-lg">Enter Free</button>
            </div>
          </div>
        </header>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#FF5B00]/25 bg-[#FF5B00]/10 text-xs font-semibold text-[#FF5B00]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />100% Anonymous • Zero Ads • Made for Students (IX–XII)
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06]">
              Where students <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF5B00] via-amber-400 to-rose-400">breathe easy</span> before the storm.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              A calm, private wellbeing space for exam stress, late-night overthinking, and focus sprints—with English &amp; Hinglish AI chat, zero real names, and verified Indian helplines one tap away.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button type="button" onClick={onEnter} className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-[#FF5B00] hover:bg-[#e55200] text-white font-bold text-sm sm:text-base shadow-xl">
                <span>Enter Anonymously (Free)</span><ArrowRight className="w-4 h-4" />
              </button>
              <a href="#emergency" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl border border-slate-300 dark:border-white/15 font-bold text-sm sm:text-base">
                <PhoneCall className="w-4 h-4 text-[#FF5B00]" /><span>Emergency Helplines</span>
              </a>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" />No real name required</span>
              <span className="inline-flex items-center gap-1.5"><Languages className="w-4 h-4 text-indigo-400" />English &amp; Hinglish chat</span>
              <span className="inline-flex items-center gap-1.5"><HeartHandshake className="w-4 h-4 text-rose-400" />Human mentor handoff</span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Try Harbor Live</span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FF5B00]/15 text-[#FF5B00]">{breathing ? 'Live • Box 4-4-4' : 'Interactive Preview'}</span>
            </div>
            <div className="flex justify-center py-3">
              <button type="button" onClick={() => { setBreathing((b) => !b); setPhase('in'); setSec(4); }} className="relative w-40 h-40 flex items-center justify-center focus:outline-none">
                <span className={`absolute w-36 h-36 rounded-full bg-sky-400/25 blur-2xl transition-transform duration-1000 ${orbScale}`} />
                <span className={`relative w-28 h-28 rounded-full bg-gradient-to-br from-sky-400 via-cyan-400 to-indigo-500 shadow-2xl flex flex-col items-center justify-center text-white transition-transform duration-1000 ${orbScale}`}>
                  <span className="text-2xl font-extrabold tabular-nums">{sec}s</span>
                  <span className="text-[10px] font-semibold uppercase">{!breathing ? 'Tap to Breathe' : phase === 'in' ? 'Breathe In' : phase === 'hold' ? 'Hold' : 'Breathe Out'}</span>
                </span>
              </button>
            </div>
            <div className="space-y-3 border-t border-slate-200/70 dark:border-white/10 pt-4">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">How are you feeling right now?</p>
              <div className="grid grid-cols-5 gap-1.5">
                {MOODS.map((m) => (
                  <button key={m.key} type="button" onClick={() => setMoodKey(m.key)} className={`flex flex-col items-center gap-1 py-2.5 rounded-2xl border transition-all ${moodKey === m.key ? 'border-[#FF5B00] bg-[#FF5B00]/15' : 'border-slate-200 dark:border-white/10'}`}>
                    <span className="text-lg">{m.emoji}</span><span className="text-[10px] font-semibold">{m.label}</span>
                  </button>
                ))}
              </div>
              <div className="rounded-2xl bg-[#FF5B00]/10 border border-[#FF5B00]/25 px-4 py-3 text-xs leading-relaxed">
                {activeMood ? `Recommended ritual: ${activeMood.plan}` : "Tap a mood above to preview Harbor's instant 3-step calm ritual."}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5B00]">Inside Harbor</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Every calm tool students actually use.</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-3xl p-6 border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 space-y-3">
                  <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${f.tint}`}><Icon className="w-5 h-5" /></span>
                  <h3 className="text-lg font-bold">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="emergency" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="pb-4 border-b border-slate-200/70 dark:border-white/10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Emergency Contacts &amp; Support</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Verified, free, and confidential 24×7 Government of India helplines—always one tap away.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {HELPLINES.map((h) => (
              <div key={h.num} className="rounded-3xl p-5 border border-slate-200 dark:border-white/10 bg-white/75 dark:bg-slate-900/65 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between"><span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${h.badge}`}>{h.tag}</span><ShieldAlert className="w-4 h-4 text-slate-400" /></div>
                  <h3 className="text-lg font-bold">{h.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{h.desc}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-white/10">
                  <span className="font-mono text-xl font-extrabold">{h.num}</span>
                  <a href={`tel:${h.num.replace(/-/g, '')}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#FF5B00] text-white"><PhoneCall className="w-3.5 h-3.5" />Call Now</a>
                </div>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-5 pt-2">
            <div className="rounded-3xl p-6 border border-slate-200 dark:border-white/10 bg-white/75 dark:bg-slate-900/65 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5B00]"><Sparkles className="w-4 h-4" />60-Second Grounding (5-4-3-2-1)</div>
              <h3 className="text-lg font-bold">Feeling overwhelmed right now?</h3>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                <li>• Notice <strong>5 things</strong> you can see around you</li>
                <li>• Touch <strong>4 things</strong> (your desk, sleeves, notebook)</li>
                <li>• Listen for <strong>3 gentle sounds</strong> nearby</li>
                <li>• Notice <strong>2 scents</strong> in the air</li>
                <li>• Take <strong>1 slow, deep breath</strong> out</li>
              </ul>
            </div>
            <div className="rounded-3xl p-6 border border-slate-200 dark:border-white/10 bg-white/75 dark:bg-slate-900/65 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400"><HeartHandshake className="w-4 h-4" />School Counsellor / Mentor</div>
                <h3 className="text-lg font-bold">Want to talk to a real human mentor?</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">Generate an anonymous handoff code and book a quiet check-in without sharing your full chat history.</p>
              </div>
              <button type="button" onClick={onEnter} className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#0F766E] text-white">Go to Mentor Handoff</button>
            </div>
          </div>
        </section>

        <footer className="border-t border-slate-200/70 dark:border-white/10 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          Harbor — Wellbeing support tool, not a substitute for professional medical diagnosis or emergency care.
        </footer>
      </div>
    </div>
  );
}
