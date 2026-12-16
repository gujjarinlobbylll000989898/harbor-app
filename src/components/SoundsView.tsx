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
    flt.frequency.value = s.ambientKey === 'rain' ? 1200 : s.ambientKey ===
