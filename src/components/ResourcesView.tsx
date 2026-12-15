import React from 'react';
import { PhoneCall, ShieldAlert, HeartHandshake, Sparkles } from 'lucide-react';

interface ResourcesViewProps {
  onOpenMentor: () => void;
}

interface HelplineItem {
  helplineKey: string;
  name: string;
  number: string;
  dialHref: string;
  tag: string;
  description: string;
  accentBg: string;
  badgeColor: string;
}

const HELPLINES: HelplineItem[] = [
  {
    helplineKey: 'tele-manas',
    name: 'Tele MANAS (Mental Health)',
    number: '14416',
    dialHref: 'tel:14416',
    tag: '24/7 Toll-Free · 20 Languages',
    description:
      'Ministry of Health & Family Welfare ki official mental health counselling line (alt: 1-800-891-4416).',
    accentBg: 'bg-[#FFF0E8] text-[#FF5B00]',
    badgeColor: 'bg-[#FFF0E8] text-[#FF5B00]',
  },
  {
    helplineKey: 'child-helpline',
    name: 'Child Helpline (CHILDLINE)',
    number: '1098',
    dialHref: 'tel:1098',
    tag: '24/7 Toll-Free · Ages 0–18',
    description:
      'Students aur bachon ke liye immediate care, protection aur emergency rescue support (Govt. of India).',
    accentBg: 'bg-[#DBEAFE] text-[#2563EB]',
    badgeColor: 'bg-[#DBEAFE] text-[#2563EB]',
  },
  {
    helplineKey: 'women-helpline',
    name: 'Women Helpline',
    number: '181',
    dialHref: 'tel:181',
    tag: '24/7 Toll-Free · Confidential',
    description:
      'Kisi bhi distress, harassment ya safety support ke liye 24×7 toll-free madad (Police Women Distress: 1091).',
    accentBg: 'bg-[#FFE4E6] text-[#E11D48]',
    badgeColor: 'bg-[#FFE4E6] text-[#E11D48]',
  },
  {
    helplineKey: 'kiran',
    name: 'KIRAN Helpline',
    number: '1800-599-0019',
    dialHref: 'tel:18005990019',
    tag: '24/7 Toll-Free · 13 Languages',
    description:
      'Anxiety, depression aur stress ke liye Ministry of Social Justice ki free rehabilitation helpline.',
    accentBg: 'bg-[#F3E8FF] text-[#7C3AED]',
    badgeColor: 'bg-[#F3E8FF] text-[#7C3AED]',
  },
  {
    helplineKey: 'emergency-112',
    name: 'National Emergency (ERSS)',
    number: '112',
    dialHref: 'tel:112',
    tag: 'Immediate Police · Medical · Fire',
    description:
      'Kisi bhi turant physical khatre ya medical emergency mein poore India mein 112 dial karein.',
    accentBg: 'bg-[#D1FAE5] text-[#059669]',
    badgeColor: 'bg-[#D1FAE5] text-[#059669]',
  },
];

export const ResourcesView: React.FC<ResourcesViewProps> = ({ onOpenMentor }) => {
  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 pb-8">
      <header className="pb-5 border-b border-black/8 dark:border-white/10">
        <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
          Emergency Contacts & Support
        </h1>
        <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
          Verified, free, and confidential 24×7 Government of India helplines—always one tap away.
        </p>
      </header>

      {/* Helplines Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from(HELPLINES, (item) => (
          <div
            key={item.helplineKey}
            className="harbor-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${item.badgeColor}`}
                >
                  {item.tag}
                </span>
                <ShieldAlert className="w-4 h-4 text-[#64748B]" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#182226] dark:text-[#ECF2F7]">
                  {item.name}
                </h2>
                <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/10">
              <span className="font-mono text-xl font-extrabold text-[#182226] dark:text-[#ECF2F7]">
                {item.number}
              </span>
              <a
                href={item.dialHref}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:opacity-90 transition-opacity"
              >
                <PhoneCall className="w-3.5 h-3.5" /> Call Now
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* 5-4-3-2-1 Grounding + Mentor Handoff */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="harbor-surface rounded-2xl p-6 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5B00]">
            <Sparkles className="w-4 h-4" /> 60-Second Grounding (5-4-3-2-1)
          </div>
          <h3 className="text-lg font-bold text-[#182226] dark:text-[#ECF2F7]">
            Feeling overwhelmed right now?
          </h3>
          <ul className="text-xs text-[#526066] dark:text-[#94A3B8] space-y-1.5">
            <li>• Notice <strong>5 things</strong> you can see around you</li>
            <li>• Touch <strong>4 things</strong> (your desk, sleeves, notebook)</li>
            <li>• Listen for <strong>3 gentle sounds</strong> nearby</li>
            <li>• Notice <strong>2 scents</strong> in the air</li>
            <li>• Take <strong>1 slow, deep breath</strong> out</li>
          </ul>
        </div>

        <div className="harbor-surface rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED]">
              <HeartHandshake className="w-4 h-4" /> School Counsellor / Mentor
            </div>
            <h3 className="text-lg font-bold text-[#182226] dark:text-[#ECF2F7]">
              Want to talk to a real human mentor?
            </h3>
            <p className="text-xs text-[#526066] dark:text-[#94A3B8] leading-relaxed">
              Generate an anonymous handoff code and book a quiet check-in with a mentor without sharing your full chat history.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenMentor}
            className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#0F766E] text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            Go to Mentor Handoff
          </button>
        </div>
      </section>
    </div>
  );
};
