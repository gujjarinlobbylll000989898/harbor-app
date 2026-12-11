import React, { useEffect, useState } from 'react';
import { Check, Copy, EyeOff, ShieldCheck } from 'lucide-react';
import type { MentorHandoffRecord, StudentAccount } from '../types';
import { loadMentorHandoffs, saveMentorHandoffs } from '../utils/storage';

interface MentorHandoffViewProps {
  account: StudentAccount;
}

const TOPICS = [
  'Exam & Academic Pressure',
  'Feeling Overwhelmed / Low',
  'Sleep & Exhaustion',
  'Peer or Family Expectations',
  'Just Need Someone to Listen',
];

const WINDOWS = ['Today after school', 'Tomorrow morning', 'This week (flexible)', 'As soon as possible'];

export const MentorHandoffView: React.FC<MentorHandoffViewProps> = ({ account }) => {
  const [records, setRecords] = useState<MentorHandoffRecord[]>(() =>
    loadMentorHandoffs(account.anonymousId)
  );
  const [topic, setTopic] = useState(TOPICS[0]);
  const [preferredWindow, setPreferredWindow] = useState(WINDOWS[0]);
  const [generalNote, setGeneralNote] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState<MentorHandoffRecord | null>(null);

  useEffect(() => {
    setRecords(loadMentorHandoffs(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveMentorHandoffs(account.anonymousId, records);
  }, [account.anonymousId, records]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const noteText = generalNote.trim();
    if (!noteText) return;

    const code = `HND-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: MentorHandoffRecord = {
      id: crypto.randomUUID(),
      referenceCode: code,
      anonymousId: account.anonymousId,
      topic,
      preferredWindow,
      generalNote: noteText,
      createdAt: new Date().toISOString(),
    };

    setRecords((prev) => [record, ...prev]);
    setJustSubmitted(record);
    setGeneralNote('');
  };

  const handleCopySummary = async (record: MentorHandoffRecord) => {
    const summary = [
      `Harbor Mentor Handoff (${record.referenceCode})`,
      `Anonymous ID: ${record.anonymousId}`,
      `Topic: ${record.topic}`,
      `Preferred Time: ${record.preferredWindow}`,
      `General Note: ${record.generalNote}`,
      `(No chat transcript, journal entries, or real identity attached.)`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedId(record.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <header className="pb-5 border-b border-black/8 dark:border-white/8">
        <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
          Mentor Handoff
        </h1>
        <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1 max-w-2xl">
          Ready to speak with a school counselor or mentor? Prepare an anonymous handoff slip that shares only your Anonymous ID and a short general note—never your chat transcript.
        </p>
      </header>

      {/* Privacy Guarantee Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="harbor-surface rounded-2xl p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <div className="font-semibold text-[#182226] dark:text-[#ECF2F7]">What IS shared</div>
            <p className="text-[#526066] dark:text-[#94A3B8] leading-relaxed">
              Your Anonymous ID (<span className="font-mono">{account.anonymousId}</span>), general topic, preferred check-in window, and only the short note you write below.
            </p>
          </div>
        </div>

        <div className="harbor-surface rounded-2xl p-5 flex items-start gap-3">
          <EyeOff className="w-5 h-5 text-[#D97706] dark:text-[#F59E0B] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <div className="font-semibold text-[#182226] dark:text-[#ECF2F7]">What is NEVER shared</div>
            <p className="text-[#526066] dark:text-[#94A3B8] leading-relaxed">
              Your AI chat transcript, Private Journal pages, mood history, real name, email, and emergency contact stay completely private.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Handoff Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 harbor-surface rounded-3xl p-6 sm:p-7 space-y-5"
        >
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
            Prepare Anonymous Handoff
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-2">
              General Topic
            </label>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    topic === item
                      ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                      : 'harbor-surface-subtle text-[#475569] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="handoff-window"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Preferred Time to Connect
            </label>
            <select
              id="handoff-window"
              value={preferredWindow}
              onChange={(e) => setPreferredWindow(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
            >
              {WINDOWS.map((w) => (
                <option key={w} value={w} className="bg-white dark:bg-[#0F172A]">
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="handoff-note"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              General Note for Your Mentor
            </label>
            <textarea
              id="handoff-note"
              rows={4}
              maxLength={400}
              required
              value={generalNote}
              onChange={(e) => setGeneralNote(e.target.value)}
              placeholder="Example: I have been feeling overwhelmed with upcoming exams and would like a quiet 15-minute check-in this week."
              className="w-full p-3.5 rounded-2xl text-sm harbor-input resize-none"
            />
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-1 text-right tabular-nums">
              {generalNote.length} / 400
            </div>
          </div>

          {/* Transparent Live Preview */}
          <div className="harbor-surface-subtle rounded-2xl p-4 space-y-2 text-xs">
            <div className="font-semibold text-[#182226] dark:text-[#ECF2F7]">
              Exact Handoff Preview
            </div>
            <div className="text-[#475569] dark:text-[#CBD5E1] space-y-1">
              <div>
                <span className="text-[#64748B] dark:text-[#94A3B8]">Anonymous ID:</span>{' '}
                <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  {account.anonymousId}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] dark:text-[#94A3B8]">Topic:</span> {topic}
              </div>
              <div>
                <span className="text-[#64748B] dark:text-[#94A3B8]">Preferred Window:</span>{' '}
                {preferredWindow}
              </div>
              <div>
                <span className="text-[#64748B] dark:text-[#94A3B8]">Note:</span>{' '}
                {generalNote.trim() || 'Your short note will appear here...'}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#7D8DA1] pt-1">
                Chat transcript attached: None · Identity attached: Anonymous ID only
              </div>
            </div>
          </div>

          {justSubmitted && (
            <div className="p-3.5 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12 border border-[#0F766E]/25 dark:border-[#2DD4BF]/30 text-xs sm:text-sm text-[#0F766E] dark:text-[#5EEAD4]">
              Handoff slip <span className="font-mono font-semibold">{justSubmitted.referenceCode}</span> created. You can copy and share this summary with your counselor whenever you feel ready.
            </div>
          )}

          <button
            type="submit"
            disabled={!generalNote.trim()}
            className="w-full py-3 px-6 rounded-xl text-sm font-semibold bg-[#D97706] hover:bg-[#B45309] text-white dark:bg-[#F59E0B] dark:hover:bg-[#FBBF24] dark:text-[#0B0F17] transition-colors disabled:opacity-45 cursor-pointer"
          >
            Create Anonymous Handoff Slip
          </button>
        </form>

        {/* Saved Handoff History */}
        <aside className="lg:col-span-5 harbor-surface rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7] pb-3 border-b border-black/8 dark:border-white/8">
            Your Handoff Slips
          </h2>

          {records.length === 0 ? (
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8] py-8 text-center">
              No handoff slips yet. Create one whenever you want to invite a mentor in on your own terms.
            </p>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-2xl p-4 border border-black/8 dark:border-white/8 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                      {rec.referenceCode} · {rec.anonymousId}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopySummary(rec)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#526066] dark:text-[#CBD5E1] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                    >
                      {copiedId === rec.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-xs font-medium text-[#182226] dark:text-[#ECF2F7]">
                    {rec.topic} · {rec.preferredWindow}
                  </div>
                  <p className="text-xs text-[#526066] dark:text-[#94A3B8] leading-relaxed">
                    {rec.generalNote}
                  </p>
                  <div className="text-[11px] text-[#64748B] dark:text-[#7D8DA1] tabular-nums">
                    Created{' '}
                    {new Date(rec.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    at{' '}
                    {new Date(rec.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
