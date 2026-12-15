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
    bannerGradient: 'from-[#FF5B00] via-[#FF7A2F] to-[#FB923C]',
    badgeBg: 'bg-[#FFF0E8] text-[#FF5B00]',
    icon: MessageCircleHeart,
  },
  {
    tabKey: 'mood',
    title: 'Mood Check-In',
    badge: 'Daily Streak',
    description:
      'Roz apna mood 1-tap mein track karo aur 7-day emotional patterns dekho.',
    cta: 'Log Mood',
    bannerGradient: 'from-[#7C3AED] via-[#9333EA] to-[#C084FC]',
    badgeBg: 'bg-[#F3E8FF] text-[#7C3AED]',
    icon: SmilePlus,
  },
  {
    tabKey: 'breathe',
    title: 'Guided Breathing',
    badge: '60s Calm Reset',
    description:
      'Exam ya overthinking ke time 1 minute mein heart rate aur stress normal karo.',
    cta: 'Breathe Now',
    bannerGradient: 'from-[#F59E0B] via-[#FBBF24] to-[#FDE047]',
    badgeBg: 'bg-[#FEF3C7] text-[#B45309]',
    icon: Wind,
  },
  {
    tabKey: 'sounds',
    title: 'Audio Music & Calm Sounds',
    badge: 'Full Songs · No Ads',
    description:
      'Rain, ocean waves aur full-length Hindi, Punjabi, English & Lofi audio bina video distraction ke.',
    cta: 'Listen Now',
    bannerGradient: 'from-[#059669] via-[#10B981] to-[#34D399]',
    badgeBg: 'bg-[#D1FAE5] text-[#059669]',
    icon: Headphones,
  },
  {
    tabKey: 'focus',
    title: 'Study Focus Timer',
    badge: 'Pomodoro Sprints',
    description:
      'Chhote focused study sessions lagao aur guilt-free breaks ke saath padhai karo.',
    cta: 'Start Timer',
    bannerGradient: 'from-[#2563EB] via-[#3B82F6] to-[#38BDF8]',
    badgeBg: 'bg-[#DBEAFE] text-[#2563EB]',
    icon: Timer,
  },
  {
    tabKey: 'journal',
    title: 'Private Journal',
    badge: 'Device-Only Safe',
    description:
      'Jo kisi se nahi keh sakte woh yahan likho—sirf tumhare device par save hota hai.',
    cta: 'Open Journal',
    bannerGradient: 'from-[#E11D48] via-[#F43F5E] to-[#FB7185]',
    badgeBg: 'bg-[#FFE4E6] text-[#E11D48]',
    icon: BookHeart,
  },
  {
    tabKey: 'resources',
    title: '24/7 Verified Helplines',
    badge: 'Tele MANAS · 112',
    description:
      'Govt. of India ki free, confidential mental health helplines aur quick grounding guides.',
    cta: 'View Helplines',
    bannerGradient: 'from-[#0D9488] via-[#14B8A6] to-[#2DD4BF]',
    badgeBg: 'bg-[#CCFBF1] text-[#0F766E]',
    icon: Compass,
  },
  {
    tabKey: 'mentor',
    title: 'Mentor Handoff',
    badge: 'Human Support',
    description:
      'Jab AI se aage kisi counsellor ya trusted mentor se baat karni ho, yahan se connect karo.',
    cta: 'Connect Mentor',
    bannerGradient: 'from-[#4F46E5] via-[#6366F1] to-[#818CF8]',
    badgeBg: 'bg-[#E0E7FF] text-[#4F46E5]',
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

      {/* Services Visual Grid */}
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
                {/* Illustrated Visual Card Header */}
                <div
                  className={`relative h-28 bg-gradient-to-br ${service.bannerGradient} p-4 flex items-center justify-center overflow-hidden`}
                >
                  <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/15" />
                  <div className="absolute -left-5 -bottom-5 w-24 h-24 rounded-full bg-black/10" />
                  <div className="w-14 h-14 rounded-2xl bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                    <Icon className="w-7 h-7" />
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
