import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HeartHandshake, PhoneCall } from 'lucide-react';
import { COPING_GUIDES, INDIAN_HELPLINES } from '../utils/helplines';

interface ResourcesViewProps {
  onOpenMentor: () => void;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({ onOpenMentor }) => {
  const [openGuideId, setOpenGuideId] = useState<string | null>(COPING_GUIDES[0].id);

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Support & Coping Library
          </h1>
          <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
            Verified 24×7 Indian helplines and practical grounding guides whenever you need steady footing.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMentor}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#D97706] hover:bg-[#B45309] text-white dark:bg-[#F59E0B] dark:hover:bg-[#FBBF24] dark:text-[#0B0F17] transition-colors cursor-pointer whitespace-nowrap"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Open Mentor Handoff</span>
        </button>
      </header>

      {/* Verified Helplines */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
            Verified Helplines (India)
          </h2>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Free · Confidential · Tap to call
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INDIAN_HELPLINES.map((line) => (
            <div
              key={line.id}
              className="harbor-surface rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {line.availability}
                </div>
                <h3 className="text-lg font-semibold text-[#182226] dark:text-[#ECF2F7]">
                  {line.name}
                </h3>
                <div
                  className={`font-mono text-2xl font-semibold tabular-nums ${
                    line.priority === 'urgent'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-[#0F766E] dark:text-[#2DD4BF]'
                  }`}
                >
                  {line.number}
                </div>
                <p className="text-xs text-[#526066] dark:text-[#94A3B8] leading-relaxed">
                  {line.description}
                </p>
                <div className="text-[11px] text-[#64748B] dark:text-[#7D8DA1] pt-1">
                  Languages: {line.languages}
                </div>
              </div>

              <a
                href={line.dialHref}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                  line.priority === 'urgent'
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217]'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call {line.number}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Practical Coping Guides */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
          Student Coping Guides
        </h2>

        <div className="harbor-surface rounded-3xl divide-y divide-black/8 dark:divide-white/8 overflow-hidden">
          {COPING_GUIDES.map((guide) => {
            const isOpen = openGuideId === guide.id;
            return (
              <div key={guide.id} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenGuideId(isOpen ? null : guide.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      <span>{guide.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{guide.duration}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-[#182226] dark:text-[#ECF2F7]">
                      {guide.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526066] dark:text-[#94A3B8]">
                      {guide.summary}
                    </p>
                  </div>
                  <span className="p-2 rounded-lg text-[#64748B] dark:text-[#94A3B8] shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <ol className="mt-4 pt-4 border-t border-black/8 dark:border-white/8 space-y-2.5 text-sm text-[#334155] dark:text-[#CBD5E1] list-decimal list-inside">
                    {guide.steps.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
