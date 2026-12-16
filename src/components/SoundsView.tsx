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
  {
    trackKey: 'jfKfPfyJRdk',
    title: 'Lofi Hip Hop Radio - Beats to Relax/Study',
    artist: 'Lofi Girl',
    thumbnail: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    durationText: 'LIVE',
  },
  {
    trackKey: '5qap5aO4i9A',
    title: 'Chill Study Beats & Midnight Focus',
    artist: 'Harbor Calm',
    thumbnail: 'https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg',
  },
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

  useEffect(() => {
    isRepeatRef.current = isRepeat;
  }, [isRepeat]);

  useEffect(() => {
    activeTrackRef.current = activeTrack;
  }, [activeTrack]);

  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  const stopAmbientAudio = useCallback(() => {
    if (ambientNodeRef.current) {
      try {
        ambientNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      ambientNodeRef.current = null;
    }
  }, []);

  const startAmbientAudio = useCallback(
    (sound: AmbientSound) => {
      stopAmbientAudio();
      const AudioCtx = window.AudioContext || (window as unknown as Record<string, typeof AudioContext>)['webkitAudioContext'];
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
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
      filter.frequency.value =
        sound.ambientKey === 'rain' ? 1200 : sound.ambientKey === 'ocean' ? 500 : sound.ambientKey === 'forest' ? 850 : 420;

      const gain = ctx.createGain();
      gain.gain.value = 0.25;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      ambientNodeRef.current = gain;
    },
    [stopAmbientAudio]
  );

  const playTrack = useCallback(
    (track: MusicTrack) => {
      stopAmbientAudio();
      setActiveAmbient(null);
      setActiveTrack(track);
      setCurrentTime(0);
      setTotalDuration(0);
      setIsPlaying(true);

      const player = ytPlayerRef.current;
      if (player && typeof player['loadVideoById'] === 'function') {
        player['loadVideoById'](track.trackKey);
        if (typeof player['playVideo'] === 'function') {
          player['playVideo']();
        }
      }
    },
    [stopAmbientAudio]
  );

  const handleSkipTrack = useCallback(
    (direction: 1 | -1) => {
      const list = tracksRef.current;
      if (list.length === 0) return;
      const current = activeTrackRef.current;
      const idx = current ? list.findIndex((t) => t.trackKey === current.trackKey) : -1;
      const nextIdx = idx === -1 ? 0 : (idx + direction + list.length) % list.length;
      playTrack(list[nextIdx]);
    },
    [playTrack]
  );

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

    if (win['YT']) {
      initPlayer();
    } else {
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
      if (typeof player['getCurrentTime'] === 'function') {
        const cur = Number(player['getCurrentTime']()) || 0;
        setCurrentTime(cur);
      }
      if (typeof player['getDuration'] === 'function') {
        const dur = Number(player['getDuration']()) || 0;
        if (dur > 0) setTotalDuration(dur);
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [activeTrack, isPlaying]);

  const handleTogglePlay = useCallback(() => {
    if (activeAmbient) {
      if (isPlaying) {
        stopAmbientAudio();
        setIsPlaying(false);
      } else {
        startAmbientAudio(activeAmbient);
        setIsPlaying(true);
      }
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
    window.dispatchEvent(
      new CustomEvent('harbor-audio-state', {
        detail: title && artist ? { title, artist, isPlaying } : null,
      })
    );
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
    if (player && typeof player['seekTo'] === 'function') {
      player['seekTo'](nextTime, true);
    }
  };

  const handleJump = (delta: number) => {
    const target = Math.max(0, Math.min(totalDuration || currentTime + 10, currentTime + delta));
    handleSeek(target);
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
          trackKey: vid,
          title: item['title'] || item['name'] || 'Untitled Track',
          artist: item['artist'] || item['channel'] || item['author'] || 'YouTube Audio',
          thumbnail:
            item['thumbnail'] ||
            item['artworkUrl'] ||
            (vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg'),
          durationText: item['duration'] || item['durationText'],
        };
      }).filter((t) => Boolean(t.trackKey));

      if (mapped.length > 0) {
        setTracks(mapped);
      } else {
        setSearchMessage('Koi matching song nahi mila — koi aur keyword try karo.');
      }
    } catch {
      setSearchMessage('Search load nahi ho paya — thodi der mein dubara try karo.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectAmbient = (sound: AmbientSound) => {
    const player = ytPlayerRef.current;
    if (player && typeof player['pauseVideo'] === 'function') {
      player['pauseVideo']();
    }
    setActiveTrack(null);
    setActiveAmbient(sound);
    startAmbientAudio(sound);
    setIsPlaying(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div id="harbor-yt-audio-box" className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden" />

      <div className="harbor-surface rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-br from-orange-50/70 via-white to-violet-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF5B00] to-[#7C3AED] flex items-center justify-center text-white shadow-md overflow-hidden shrink-0">
            {activeTrack ? (
              <img src={activeTrack.thumbnail} alt={activeTrack.title} className="w-full h-full object-cover" />
            ) : (
              <Headphones className="w-7 h-7" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-1">
              {activeAmbient ? 'Ambient Soundscape' : 'Audio-Only • Background Ready'}
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {activeTrack ? activeTrack.title : activeAmbient ? activeAmbient.label : 'Select a song or calm sound'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {activeTrack ? activeTrack.artist : activeAmbient ? activeAmbient.subtitle : 'Plays smoothly even when you switch tabs'}
            </p>
          </div>
        </div>

        {activeTrack && (
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={totalDuration || 100}
              value={Math.min(currentTime, totalDuration || 100)}
              onChange={(e) => handleSeek(Number(e.currentTarget.value))}
              className="w-full accent-[#FF5B00] cursor-pointer h-1.5 rounded-lg"
            />
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{formatSeconds(currentTime)}</span>
              <span>{totalDuration > 0 ? formatSeconds(totalDuration) : activeTrack.durationText || 'LIVE'}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center sm:justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSkipTrack(-1)}
              className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title="Previous Track"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleJump(-10)}
              className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title="Rewind 10s"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="w-12 h-12 rounded-2xl bg-[#FF5B00] hover:bg-[#e55200] text-white flex items-center justify-center shadow-lg shadow-orange-500/25 transition-all"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="
