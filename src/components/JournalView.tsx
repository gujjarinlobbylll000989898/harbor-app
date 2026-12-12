import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Plus, Search, Trash2 } from 'lucide-react';
import type { JournalEntry, StudentAccount } from '../types';
import { loadJournalEntries, saveJournalEntries } from '../utils/storage';

interface JournalViewProps {
  account: StudentAccount;
}

const PROMPTS = [
  'What is one thing I handled better than I expected this week?',
  'What thought has been looping in my head today that I want to set down?',
  'Who is one person I feel safe being quiet around?',
  'If I were speaking to a close friend in my shoes, what would I tell them?',
];

export const JournalView: React.FC<JournalViewProps> = ({ account }) => {
  const [entries, setEntries] = useState<JournalEntry[]>(() =>
    loadJournalEntries(account.anonymousId)
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [search, setSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const loaded = loadJournalEntries(account.anonymousId);
    setEntries(loaded);
    setActiveId(null);
    setTitle('');
    setContent('');
  }, [account.anonymousId]);

  useEffect(() => {
    saveJournalEntries(account.anonymousId, entries);
  }, [account.anonymousId, entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q)
    );
  }, [entries, search]);

  const handleNewEntry = () => {
    setActiveId(null);
    setTitle('');
    setContent('');
  };

  const handleSelectEntry = (entry: JournalEntry) => {
    setActiveId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !title.trim()) return;

    const now = new Date().toISOString();
    const resolvedTitle =
      title.trim() ||
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });

    if (activeId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === activeId
            ? { ...item, title: resolvedTitle, content: content.trim(), updatedAt: now }
            : item
        )
      );
    } else {
      const created: JournalEntry = {
        id: crypto.randomUUID(),
        title: resolvedTitle,
        content: content.trim(),
        moodTint: 'calm',
        createdAt: now,
        updatedAt: now,
      };
      setEntries((prev) => [created, ...prev]);
      setActiveId(created.id);
      setTitle(resolvedTitle);
    }

    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (activeId === id) {
      handleNewEntry();
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Private Journal
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#526066] dark:text-[#94A3B8] mt-1">
            <Lock className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
            <span>
              Saved locally for <span className="font-mono">{account.anonymousId}</span> · Never sent to AI or mentors.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNewEntry}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Entry</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Entries List */}
        <aside className="lg:col-span-4 harbor-surface rounded-3xl p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your entries..."
              aria-label="Search journal entries"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs harbor-input"
            />
          </div>

          {filteredEntries.length === 0 ? (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] py-8 text-center">
              {entries.length === 0
                ? 'Your private pages will appear here.'
                : 'No entries match your search.'}
            </p>
          ) : (
            <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
              {filteredEntries.map((entry) => {
                const isSelected = activeId === entry.id;
                return (
                  <div
                    key={entry.id}
                    className={`rounded-xl p-3.5 border transition-all flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#0F766E]/8 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
                        : 'border-black/8 dark:border-white/8 hover:border-black/20 dark:hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectEntry(entry)}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                        {entry.title}
                      </div>
                      <p className="text-xs text-[#526066] dark:text-[#94A3B8] line-clamp-2 mt-1">
                        {entry.content}
                      </p>
                      <div className="text-[11px] text-[#64748B] dark:text-[#7D8DA1] mt-1.5 tabular-nums">
                        {new Date(entry.updatedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={`Delete entry ${entry.title}`}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Editor */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 harbor-surface rounded-3xl p-6 sm:p-7 space-y-5"
        >
          {/* Optional Gentle Prompts */}
          {!activeId && !content && (
            <div className="space-y-2 pb-4 border-b border-black/8 dark:border-white/8">
              <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                Optional reflection starters
              </div>
              <div className="flex flex-wrap gap-2">
                {PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setTitle(prompt.slice(0, 48));
                      setContent(`${prompt}\n\n`);
                    }}
                    className="text-left text-xs px-3 py-1.5 rounded-lg harbor-surface-subtle text-[#334155] dark:text-[#CBD5E1] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="journal-title" className="sr-only">
              Entry title
            </label>
            <input
              id="journal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give this page a quiet title..."
              className="w-full bg-transparent font-display text-2xl sm:text-3xl text-[#182226] dark:text-[#ECF2F7] placeholder:text-[#94A3B8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="journal-body" className="sr-only">
              Journal entry body
            </label>
            <textarea
              id="journal-body"
              rows={11}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely—no formatting rules, no audience, just space for your thoughts..."
              className="w-full p-4 rounded-2xl text-sm sm:text-[15px] leading-relaxed harbor-input resize-y min-h-[260px]"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
              {wordCount} {wordCount === 1 ? 'word' : 'words'} · Stored only on this browser
            </span>

            <button
              type="submit"
              disabled={!content.trim() && !title.trim()}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              {savedNotice ? 'Saved Locally' : activeId ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
