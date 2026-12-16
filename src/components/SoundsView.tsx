import { useCallback, useEffect, useRef, useState } from 'react';
import type { StudentAccount } from '../types';
import {
  CloudRain, Flame, Headphones, Loader2, Music2, Pause, Play,
  Repeat, RotateCcw, RotateCw, Search, SkipBack, SkipForward, Trees, Waves,
} from 'lucide-react';

interface SoundsViewProps { account: StudentAccount; }
interface MusicTrack { trackKey: string; title: string; artist: string; thumbnail: string; durationText?: string; }
interface AmbientSound { ambientKey: 'rain' | 'ocean' | 'forest' | 'fire'; label: string; subtitle: string; colorClass: string; icon: typeof CloudRain; }

const AMBIENT_SOUNDS: AmbientSound[] = [
  { ambientKey: 'rain', label: 'Soft Rain', subtitle: 'Steady monsoon drops', colorClass: 'from-sky-500 to-cyan-500', icon: CloudRain },
  { ambientKey: 'ocean', label: 'Ocean Waves', subtitle: 'Slow coastal tide', colorClass: 'from-blue-600 to-indigo-500', icon: Waves },
  { ambientKey: 'forest', label: 'Forest Breeze', subtitle: 'Calm night air', colorClass: 'from-emerald-500 to-teal-500', icon: Trees },
  { ambientKey: 'fire', label: 'Warm Fireplace', subtitle: 'Cozy study crackle', colorClass: 'from-orange-500 to-amber-500', icon: Flame },
];

const QUICK_TAGS = ['Lofi Study Beats', 'Hindi Lofi Calm', 'Punjabi Chill', 'Bollywood Acoustic', 'Piano Sleep'];
const DEFAULT_TRACKS: MusicTrack[] = [
  { trackKey: 'jfKfPfyJRdk', title: 'Lofi Hip Hop Radio - Beats to Relax/Study', artist: 'Lofi Girl', thumbnail: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg', durationText: 'LIVE' },
  { trackKey: '5qap5aO4i9A', title: 'Chill Study Beats & Midnight Focus', artist: 'Harbor Calm', thumbnail: 'https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg' },
];

const fmt = (sec: number) => (!Number.isFinite(sec) || sec < 0 ? '0:00' : `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`);

export function SoundsView({ account }: SoundsViewProps) {
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<MusicTrack[]>(DEFAULT_TRACKS);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMsg, setSearchMsg] = useState<string | null>(null);
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(null);
  const [activeAmbient, setActiveAmbient] = useState<AmbientSound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);

  const ytRef = useRef<Record<string, (...a: unknown[]) => unknown> | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodeRef = useRef<AudioNode | null>(null);
  const repeatRef = useRef(false);
  const trackRef = useRef<MusicTrack | null>(null);
  const listRef = useRef<MusicTrack[]>(DEFAULT_TRACKS);

  useEffect(() => { repeatRef.current = isRepeat; }, [isRepeat]);
  useEffect(() => { trackRef.current = activeTrack; }, [activeTrack]);
  useEffect(() => { listRef.current = tracks; }, [tracks]);

  const stopAmbient = useCallback(() => {
    try { nodeRef.current?.disconnect(); } catch { /* ignore */ }
    nodeRef.current = null;
  }, []);

  const startAmbient = useCallback((s: AmbientSound) => {
    stopAmbient();
    const Ctx = window.AudioContext || (window as unknown as Record<string, typeof AudioContext>)['webkitAudioContext'];
    if (!Ctx) return;
    if (!ctxRef.current) ctxRef.current = new Ctx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < ch.length; i += 1) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      ch[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = s.ambientKey === 'rain' ? 1200 : s.ambientKey === 'ocean' ? 500 : s.ambientKey === 'forest' ? 850 : 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(flt);
    flt.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    nodeRef.current = gain;
  }, [stopAmbient]);

  const playTrack = useCallback((track: MusicTrack) => {
    stopAmbient();
    setActiveAmbient(null);
    setActiveTrack(track);
    setCurrentTime(0);
    setTotalDuration(0);
    setIsPlaying(true);
    if (ytRef.current?.['loadVideoById']) {
      ytRef.current['loadVideoById'](track.trackKey);
      ytRef.current['playVideo']?.();
    }
  }, [stopAmbient]);

  const skipTrack = useCallback((dir: 1 | -1) => {
    const list = listRef.current;
    if (!list.length) return;
    const idx = trackRef.current ? list.findIndex((t) => t.trackKey === trackRef.current?.trackKey) : -1;
    playTrack(list[idx === -1 ? 0 : (idx + dir + list.length) % list.length]);
  }, [playTrack]);

  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    const init = () => {
      const YT = win['YT'] as Record<string, unknown> | undefined;
      if (!YT?.['Player'] || ytRef.current) return;
      const Ctor = YT['Player'] as new (id: string, o: Record<string, unknown>) => Record<string, (...a: unknown[]) => unknown>;
      ytRef.current = new Ctor('harbor-yt-audio-box', {
        height: '1', width: '1', videoId: DEFAULT_TRACKS[0].trackKey,
        playerVars: { autoplay: 0, controls: 0, playsinline: 1 },
        events: {
          onStateChange: (ev: Record<string, number>) => {
            if (ev['data'] === 0) {
              if (repeatRef.current && ytRef.current) { ytRef.current['seekTo'](0, true); ytRef.current['playVideo'](); }
              else skipTrack(1);
            }
          },
        },
      });
    };
    if (win['YT']) init();
    else {
      win['onYouTubeIframeAPIReady'] = init;
      if (!document.getElementById('harbor-yt-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'harbor-yt-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }
  }, [skipTrack]);

  useEffect(() => {
    if (!activeTrack || !isPlaying) return;
    const t = window.setInterval(() => {
      if (ytRef.current?.['getCurrentTime']) setCurrentTime(Number(ytRef.current['getCurrentTime']()) || 0);
      if (ytRef.current?.['getDuration']) {
        const d = Number(ytRef.current['getDuration']()) || 0;
        if (d > 0) setTotalDuration(d);
      }
    }, 500);
    return () => window.clearInterval(t);
  }, [activeTrack, isPlaying]);

  const togglePlay = useCallback(() => {
    if (activeAmbient) {
      if (isPlaying) { stopAmbient(); setIsPlaying(false); }
      else { startAmbient(activeAmbient); setIsPlaying(true); }
      return;
    }
    if (!activeTrack) { if (listRef.current.length) playTrack(listRef.current[0]); return; }
    if (isPlaying) { ytRef.current?.['pauseVideo']?.(); setIsPlaying(false); }
    else { ytRef.current?.['playVideo']?.(); setIsPlaying(true); }
  }, [activeAmbient, activeTrack, isPlaying, playTrack, startAmbient, stopAmbient]);

  useEffect(() => {
    const title = activeTrack?.title ?? activeAmbient?.label ?? null;
    const artist = activeTrack?.artist ?? activeAmbient?.subtitle ?? null;
    window.dispatchEvent(new CustomEvent('harbor-audio-state', { detail: title && artist ? { title, artist, isPlaying } : null }));
  }, [activeTrack, activeAmbient, isPlaying, account]);

  useEffect(() => {
    const onCmd = (ev: Event) => {
      const cmd = (ev as CustomEvent<'toggle' | 'next'>).detail;
      if (cmd === 'toggle') togglePlay();
      if (cmd === 'next') skipTrack(1);
    };
    window.addEventListener('harbor-audio-command', onCmd);
    return () => window.removeEventListener('harbor-audio-command', onCmd);
  }, [togglePlay, skipTrack]);

  const seekTo = (sec: number) => {
    setCurrentTime(sec);
    ytRef.current?.['seekTo']?.(sec, true);
  };

  const handleSearch = async (qStr: string) => {
    const q = qStr.trim();
    if (!q) return;
    setIsSearching(true);
    setSearchMsg(null);
    try {
      const res = await fetch(`/api/music?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      const raw = (Array.isArray(json['tracks']) && json['tracks']) || (Array.isArray(json['results']) && json['results']) || (Array.isArray(json['items']) && json['items']) || (Array.isArray(json['data']) && json['data']) || (Array.isArray(json) ? json : []);
      const mapped = Array.from(raw, (it: Record<string, string>) => {
        const vid = it['videoKey'] || it['videoId'] || it['id'] || it['trackKey'] || '';
        return { trackKey: vid, title: it['title'] || it['name'] || 'Untitled', artist: it['artist'] || it['channel'] || 'YouTube Audio', thumbnail: it['thumbnail'] || it['artworkUrl'] || `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`, durationText: it['duration'] };
      }).filter((t) => Boolean(t.trackKey));
      if (mapped.length) setTracks(mapped);
      else setSearchMsg('Koi matching song nahi mila — koi aur keyword try karo.');
    } catch {
      setSearchMsg('Search load nahi ho paya — dubara try karo.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div id="harbor-yt-audio-box" className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden" />
      <div className="harbor-surface rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-br from-orange-50/70 via-white to-violet-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF5B00] to-[#7C3AED] flex items-center justify-center text-white shadow-md overflow-hidden shrink-0">
            {activeTrack ? <img src={activeTrack.thumbnail} alt={activeTrack.title} className="w-full h-full object-cover" /> : <Headphones className="w-7 h-7" />}
          </div>
          <div className="flex-1 min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-1">
              {activeAmbient ? 'Ambient Soundscape' : 'Audio-Only • Background Ready'}
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">{activeTrack?.title ?? activeAmbient?.label ?? 'Select a song or calm sound'}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{activeTrack?.artist ?? activeAmbient?.subtitle ?? 'Plays smoothly across tabs'}</p>
          </div>
        </div>
        {activeTrack && (
          <div className="space-y-1.5">
            <input type="range" min={0} max={totalDuration || 100} value={Math.min(currentTime, totalDuration || 100)} onChange={(e) => seekTo(Number(e.currentTarget.value))} className="w-full accent-[#FF5B00] cursor-pointer h-1.5 rounded-lg" />
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{fmt(currentTime)}</span>
              <span>{totalDuration > 0 ? fmt(totalDuration) : activeTrack.durationText || 'LIVE'}</span>
            </div>
          </div>
        )}
        <div className="flex items-center justify-center sm:justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => skipTrack(-1)} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center"><SkipBack className="w-4 h-4" /></button>
            <button type="button" onClick={() => seekTo(Math.max(0, currentTime - 10))} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center"><RotateCcw className="w-4 h-4" /></button>
            <button type="button" onClick={togglePlay} className="w-12 h-12 rounded-2xl bg-[#FF5B00] text-white flex items-center justify-center shadow-lg">{isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
            <button type="button" onClick={() => seekTo(Math.min(totalDuration || currentTime + 10, currentTime + 10))} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center"><RotateCw className="w-4 h-4" /></button>
            <button type="button" onClick={() => skipTrack(1)} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center"><SkipForward className="w-4 h-4" /></button>
          </div>
          <button type="button" onClick={() => setIsRepeat((r) => !r)} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border ${isRepeat ? 'bg-[#FF5B00] text-white border-[#FF5B00]' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}>
            <Repeat className="w-3.5 h-3.5" /><span>{isRepeat ? 'Repeat On' : 'Repeat Off'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from(AMBIENT_SOUNDS, (s) => {
          const IconComp = s.icon;
          const active = activeAmbient?.ambientKey === s.ambientKey && isPlaying;
          return (
            <button key={s.ambientKey} type="button" onClick={() => { ytRef.current?.['pauseVideo']?.(); setActiveTrack(null); setActiveAmbient(s); startAmbient(s); setIsPlaying(true); }} className={`p-4 rounded-3xl border text-left transition-all ${active ? `bg-gradient-to-br ${s.colorClass} text-white border-transparent shadow-lg` : 'harbor-surface border-slate-200/80 dark:border-slate-800/80'}`}>
              <IconComp className={`w-5 h-5 mb-2 ${active ? 'text-white' : 'text-[#FF5B00]'}`} />
              <div className="font-bold text-sm">{s.label}</div>
              <div className={`text-[11px] mt-0.5 ${active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'}`}>{s.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div className="harbor-surface rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(query); }} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="text" value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Search Hindi, Punjabi, English ya Lofi songs..." className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm" />
          </div>
          <button type="submit" disabled={isSearching} className="px-5 py-3 rounded-2xl bg-[#FF5B00] text-white font-bold text-sm">{isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {Array.from(QUICK_TAGS, (tag) => (
            <button key={tag} type="button" onClick={() => { setQuery(tag); handleSearch(tag); }} className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{tag}</button>
          ))}
        </div>
        {searchMsg && <p className="text-xs font-semibold text-amber-600">{searchMsg}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {Array.from(tracks, (track) => {
            const cur = activeTrack?.trackKey === track.trackKey;
            return (
              <button key={track.trackKey} type="button" onClick={() => playTrack(track)} className={`flex items-center gap-3 p-3 rounded-2xl border text-left ${cur ? 'bg-orange-50/80 dark:bg-orange-950/30 border-[#FF5B00]' : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/60'}`}>
                <img src={track.thumbnail} alt={track.title} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{track.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{track.artist}</p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-[#FF5B00] shadow-sm shrink-0">
                  {cur && isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Music2 className="w-3.5 h-3.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
