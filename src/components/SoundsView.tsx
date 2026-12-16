import { useCallback, useEffect, useRef, useState } from 'react';
import type { StudentAccount } from '../types';
import {
  CloudRain,
  Flame,
  Headphones,
  Loader2,
  Music2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Search,
  SkipBack,
  SkipForward,
  Trees,
  Waves,
} from 'lucide-react';

interface SoundsViewProps {
  account: StudentAccount;
}

interface MusicTrack {
  trackKey: string;
  title: string;
  artist: string;
  thumbnail: string;
  durationText?: string;
}

interface AmbientSound {
  ambientKey: 'rain' | 'ocean' | 'forest' | 'fire';
  label: string;
  subtitle: string;
  colorClass: string;
  icon: typeof CloudRain;
}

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

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function SoundsView({ account }: SoundsViewProps) {
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<MusicTrack[]>(DEFAULT_TRACKS);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(null);
  const [activeAmbient, setActiveAmbient] = useState<AmbientSound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);

  const ytPlayerRef = useRef<Record<string, (...args: unknown[]) => unknown> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientNodeRef = useRef<AudioNode | null>(null);
  const isRepeatRef = useRef(false);
  const activeTrackRef = useRef<MusicTrack | null>(null);
  const tracksRef = useRef<MusicTrack[]>(DEFAULT_TRACKS);

  useEffect(() => { isRepeatRef.current = isRepeat; }, [isRepeat]);
  useEffect(() => { activeTrackRef.current = activeTrack; }, [activeTrack]);
  useEffect(() => { tracksRef.current = tracks; }, [tracks]);

  const stopAmbientAudio = useCallback(() => {
    if (ambientNodeRef.current) {
      try { ambientNodeRef.current.disconnect(); } catch { /* ignore */ }
      ambientNodeRef.current = null;
    }
  }, []);

  const startAmbientAudio = useCallback((sound: AmbientSound) => {
    stopAmbientAudio();
    const AudioCtx = window.AudioContext || (window as unknown as Record<string, typeof AudioContext>)['webkitAudioContext'];
    if (!AudioCtx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      channel[i] = lastOut * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = sound.ambientKey === 'rain' ? 1200 : sound.ambientKey === 'ocean' ? 500 : sound.ambientKey === 'forest' ? 850 : 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    ambientNodeRef.current = gain;
  }, [stopAmbientAudio]);

  const playTrack = useCallback((track: MusicTrack) => {
    stopAmbientAudio();
    setActiveAmbient(null);
    setActiveTrack(track);
    setCurrentTime(0);
    setTotalDuration(0);
    setIsPlaying(true);
    const player = ytPlayerRef.current;
    if (player && typeof player['loadVideoById'] === 'function') {
      player['loadVideoById'](track.trackKey);
      if (typeof player['playVideo'] === 'function') player['playVideo']();
    }
  }, [stopAmbientAudio]);

  const handleSkipTrack = useCallback((direction: 1 | -1) => {
    const list = tracksRef.current;
    if (list.length === 0) return;
    const current = activeTrackRef.current;
    const idx = current ? list.findIndex((t) => t.trackKey === current.trackKey) : -1;
    const nextIdx = idx === -1 ? 0 : (idx + direction + list.length) % list.length;
    playTrack(list[nextIdx]);
  }, [playTrack]);

  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    const initPlayer = () => {
      const YT = win['YT'] as Record<string, unknown> | undefined;
      if (!YT || !YT['Player'] || ytPlayerRef.current) return;
      const PlayerCtor = YT['Player'] as new (el: string, opts: Record<string, unknown>) => Record<string, (...args: unknown[]) => unknown>;
      ytPlayerRef.current = new PlayerCtor('harbor-yt-audio-box', {
        height: '1',
        width: '1',
        videoId: DEFAULT_TRACKS[0].trackKey,
        playerVars: { autoplay: 0, controls: 0, playsinline: 1 },
        events: {
          onStateChange: (ev: Record<string, number>) => {
            if (ev['data'] === 0) {
              if (isRepeatRef.current && ytPlayerRef.current) {
                ytPlayerRef.current['seekTo'](0, true);
                ytPlayerRef.current['playVideo']();
              } else {
                handleSkipTrack(1);
              }
            }
          },
        },
      });
    };
    if (win['YT']) initPlayer();
    else {
      win['onYouTubeIframeAPIReady'] = initPlayer;
      if (!document.getElementById('harbor-yt-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'harbor-yt-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }
  }, [handleSkipTrack]);

  useEffect(() => {
    if (!activeTrack || !isPlaying) return;
    const interval = window.setInterval(() => {
      const player = ytPlayerRef.current;
      if (!player) return;
      if (typeof player['getCurrentTime'] === 'function') setCurrentTime(Number(player['getCurrentTime']()) || 0);
      if (typeof player['getDuration'] === 'function') {
        const dur = Number(player['getDuration']()) || 0;
        if (dur > 0) setTotalDuration(dur);
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [activeTrack, isPlaying]);

  const handleTogglePlay = useCallback(() => {
    if (activeAmbient) {
      if (isPlaying) { stopAmbientAudio(); setIsPlaying(false); }
      else { startAmbientAudio(activeAmbient); setIsPlaying(true); }
      return;
    }
    const player = ytPlayerRef.current;
    if (!activeTrack) {
      if (tracksRef.current.length > 0) playTrack(tracksRef.current[0]);
      return;
    }
    if (isPlaying) {
      if (player && typeof player['pauseVideo'] === 'function') player['pauseVideo']();
      setIsPlaying(false);
    } else {
      if (player && typeof player['playVideo'] === 'function') player['playVideo']();
      setIsPlaying(true);
    }
  }, [activeAmbient, activeTrack, isPlaying, playTrack, startAmbientAudio, stopAmbientAudio]);

  useEffect(() => {
    const title = activeTrack ? activeTrack.title : activeAmbient ? activeAmbient.label : null;
    const artist = activeTrack ? activeTrack.artist : activeAmbient ? activeAmbient.subtitle : null;
    window.dispatchEvent(new CustomEvent('harbor-audio-state', { detail: title && artist ? { title, artist, isPlaying } : null }));
  }, [activeTrack, activeAmbient, isPlaying, account]);

  useEffect(() => {
    const onCmd = (event: Event) => {
      const cmd = (event as CustomEvent<'toggle' | 'next'>).detail;
      if (cmd === 'toggle') handleTogglePlay();
      if (cmd === 'next') handleSkipTrack(1);
    };
    window.addEventListener('harbor-audio-command', onCmd);
    return () => window.removeEventListener('harbor-audio-command', onCmd);
  }, [handleTogglePlay, handleSkipTrack]);

  const handleSeek = (nextTime: number) => {
    setCurrentTime(nextTime);
    const player = ytPlayerRef.current;
    if (player && typeof player['seekTo'] === 'function') player['seekTo'](nextTime, true);
  };

  const handleJump = (delta: number) => {
    handleSeek(Math.max(0, Math.min(totalDuration || currentTime + 10, currentTime + delta)));
  };

  const handleSearch = async (searchQuery: string) => {
    const q = searchQuery.trim();
    if (!q) return;
    setIsSearching(true);
    setSearchMessage(null);
    try {
      const res = await fetch(`/api/music?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      const rawList =
        (Array.isArray(json['tracks']) && json['tracks']) ||
        (Array.isArray(json['results']) && json['results']) ||
        (Array.isArray(json['items']) && json['items']) ||
        (Array.isArray(json['data']) && json['data']) ||
        (Array.isArray(json) ? json : []);

      const mapped: MusicTrack[] = Array.from(rawList, (item: Record<string, string>) => {
        const vid = item['videoId'] || item['id'] || item['trackKey'] || '';
        return {
