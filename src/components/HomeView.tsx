import React from 'react';
import {
  MessageCircleHeart,
  SmilePlus,
  Wind,
  Timer,
  Headphones,
  BookHeart,
  Compass,
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AppTab, StudentAccount } from '../types';

interface HomeViewProps {
  account: StudentAccount;
  onNavigate: (tab: AppTab) => void;
}

interface ServiceCard {
  tabKey: AppTab;
  title: string;
  badge: string;
  description: string;
  cta: string;
  bannerGradient: string;
  badgeBg: string;
  imageUrl: string;
  icon: React.FC<{ className?: string }>;
}

const SERVICES: ServiceCard[] = [
  {
    tabKey: 'chat',
    title: 'Harbor AI Companion',
    badge: 'English & Hinglish',
    description:
      'Apne mann ki baat freely share karo. Tumhara real name aur contact 100% hidden rehta hai.',
    cta: 'Start Chatting',
    bannerGradient: 'from-[#FF5B00]/55 via-[#FF7A2F]/35 to-black/45',
    badgeBg: 'bg-[#FFF0E8] text-[#FF5B00]',
    imageUrl:
      'https://images.unsplash.com/photo-1618221118493-9cfa1a1c00da?auto=format&fit=crop&w=800&q=80',
    icon: MessageCircleHeart,
  },
  {
    tabKey: 'mood',
    title: 'Mood Check-In',
    badge: 'Daily Streak',
    description:
      'Roz apna mood 1-tap mein track karo aur 7-day emotional patterns dekho.',
    cta: 'Log Mood',
    bannerGradient: 'from-[#7C3AED]/55 via-[#9333EA]/35 to-black/45',
    badgeBg: 'bg-[#F3E8FF] text-[#7C3AED]',
    imageUrl:
      'https://images.unsplash.com/photo-1446031951969-354c9c482c64?auto=format&fit=crop&w=800&q=80',
    icon: SmilePlus,
  },
  {
    tabKey: 'breathe',
    title: 'Guided Breathing',
    badge: '60s Calm Reset',
    description:
      'Exam ya overthinking ke time 1 minute mein heart rate aur stress normal karo.',
    cta: 'Breathe Now',
    bannerGradient: 'from-[#0284C7]/50 via-[#38BDF8]/30 to-black/45',
    badgeBg: 'bg-[#FEF3C7] text-[#B45309]',
    imageUrl:
      'https://images.unsplash.com/photo-1534171472159-edb6d1e0b63c?auto=format&fit=crop&w=800&q=80',
    icon: Wind,
  },
  {
    tabKey: 'sounds',
    title: 'Audio Music & Calm Sounds',
    badge: 'Full Songs · No Ads',
    description:
      'Rain, ocean waves aur full-length Hindi, Punjabi, English & Lofi audio bina video distraction ke.',
    cta: 'Listen Now',
    bannerGradient: 'from-[#059669]/55 via-[#10B981]/35 to-black/45',
    badgeBg: 'bg-[#D1FAE5] text-[#059669]',
    imageUrl:
      'https://images.unsplash.com/photo-1496979551903-46e46589a88b?auto=format&fit=crop&w=800&q=80',
    icon: Headphones,
  },
  {
    tabKey: 'focus',
    title: 'Study Focus Timer',
    badge: 'Pomodoro Sprints',
    description:
      'Chhote focused study sessions lagao aur guilt-free breaks ke saath padhai karo.',
    cta: 'Start Timer',
    bannerGradient: 'from-[#2563EB]/55 via-[#3B82F6]/35 to-black/45',
    badgeBg: 'bg-[#DBEAFE] text-[#2563EB]',
    imageUrl:
      'https://images.unsplash.com/photo-1504276288612-c18c8df55e05?auto=format&fit=crop&w=800&q=80',
    icon: Timer,
  },
  {
    tabKey: 'journal',
    title: 'Private Journal',
    badge: 'Device-Only Safe',
    description:
      'Jo kisi se nahi keh sakte woh yahan likho—sirf tumhare device par save hota hai.',
    cta: 'Open Journal',
    bannerGradient: 'from-[#E11D48]/50 via-[#F43F5E]/30 to-black/45',
    badgeBg: 'bg-[#FFE4E6] text-[#E11D48]',
    imageUrl:
      'https://images.unsplash.com/photo-1717398804885-a6c22b3e5c2f?auto=format&fit=crop&w=800&q=80',
    icon: BookHeart,
  },
  {
    tabKey: 'resources',
    title: '24/7 Verified Helplines',
    badge: 'Tele MANAS · 112',
    description:
      'Govt. of India ki free, confidential mental health helplines aur quick grounding guides.',
    cta: 'View Helplines',
    bannerGradient: 'from-[#0D9488]/55 via-[#14B8A6]/35 to-black/45',
    badgeBg: 'bg-[#CCFBF1] text-[#0F766E]',
    imageUrl:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80',
    icon: Compass,
  },
  {
    tabKey: 'mentor',
    title: 'Mentor Handoff',
    badge: 'Human Support',
    description:
      'Jab AI se aage kisi counsellor ya trusted mentor se baat karni ho, yahan se connect karo.',
    cta: 'Connect Mentor',
    bannerGradient: 'from-[#4F46E5]/55 via-[#6366F1]/35 to-black/45',
    badgeBg: 'bg-[#E0E7FF] text-[#4F46E5]',
    imageUrl:
      'https://images.unsplash.com/photo-1468218457742-ee484fe2fe4c?auto=format&fit=crop&w=800&q=80',
    icon: HeartHandshake,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({ account, onNavigate }) => {
  return (
    <div className="max-w-6xl mx-auto w-full space-y-8 pb-8">
      {/* Welcome Hero Banner */}
      <section className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#FF5B00] via-[#F97316] to-[#7C3AED] text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> Welcome to Harbor
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Hey {account.anonymousId}, what do you need right now?
            </h1>
            <p className="text-sm sm:text-base text-white/90">
              Choose any tool below—whether you want to vent anonymously, calm down in 60 seconds, focus on studies, or listen to full-length music.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="px-5 py-2.5 rounded-full bg-white text-[#FF5B00] font-bold text-sm shadow-sm hover:scale-[1.02] transition-transform cursor-pointer"
            >
              Open AI Chat
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sounds')}
              className="px-5 py-2.5 rounded-full bg-black/20 hover:bg-black/30 text-white font-semibold text-sm border border-white/25 transition-colors cursor-pointer"
            >
              Play Music
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/20 flex flex-wrap items-center gap-4 text-xs text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Real name stays hidden
          </span>
          <span>·</span>
          <span>100% Free for Students (Grades IX–XII)</span>
        </div>
      </section>

      {/* Services Visual Grid with Aesthetic Photos */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-[#182226] dark:text-[#ECF2F7]">
            Explore Harbor Services
          </h2>
          <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Tap any card to start
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from(SERVICES, (service) => {
            const Icon = service.icon;
            return (
              <button
                key={service.tabKey}
                type="button"
                onClick={() => onNavigate(service.tabKey)}
                className="group harbor-surface rounded-2xl overflow-hidden text-left hover:-translate-y-1 hover:shadow-xl transition-all flex flex-col cursor-pointer"
              >
                {/* Aesthetic Photo Header */}
                <div className="relative h-32 w-full overflow-hidden bg-slate-900">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${service.bannerGradient}`}
                  />
                  <div className="relative z-10 h-full p-3.5 flex items-end justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <span
                      className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${service.badgeBg}`}
                    >
                      {service.badge}
                    </span>
                    <h3 className="text-base font-bold text-[#182226] dark:text-[#ECF2F7]">
                      {service.title}
                    </h3>
                    <p className="text-xs text-[#526066] dark:text-[#94A3B8] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-1 text-xs font-bold text-[#FF5B00]">
                    <span>{service.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
