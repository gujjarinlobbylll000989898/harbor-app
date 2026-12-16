import React, { useEffect, useRef, useState } from 'react';
import {
  CloudRain,
  Waves,
  Wind,
  Play,
  Pause,
  Volume2,
  Search,
  Music,
  Loader2,
  SkipBack,
  SkipForward,
  Repeat,
  RotateCcw,
  RotateCw,
} from 'lucide-react';

type AmbientId = 'rain' | 'ocean' | 'hum';

interface AmbientTrack {
  ambientKey: AmbientId;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}

interface AudioTrack {
  videoKey: string;
  title: string;
  artist: string;
  duration: string;
  artworkUrl: string;
}

interface YTPlayerInstance {
  loadVideoById: (videoKey: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          height: string;
          width: string;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    ambientKey: 'rain',
    title: 'Gentle Rain',
    subtitle: 'Soft filtered rainfall for deep focus',
    icon: CloudRain,
    accent: 'from-sky-500/20 to-cyan-500/20 text-sky-600 dark:text-sky-300',
  },
  {
    ambientKey: 'ocean',
    title: 'Slow Ocean',
    subtitle: 'Warm rolling waves to settle your breath',
    icon: Waves,
    accent: 'from-teal-500/20 to-emerald-500/20 text-teal-600 dark:text-teal-300',
  },
  {
    ambientKey: 'hum',
    title: 'Warm Sanctuary Hum',
    subtitle: 'Low harmonic drone for quiet study',
    icon: Wind,
    accent: 'from-violet-500/20 to-fuchsia-500/20 text-violet-600 dark:text-violet-300',
  },
];

const QUICK_QUERIES = [
  'Lofi Chill Beats',
  'Arijit Singh Songs',
  'Karan Aujla',
  'Diljit Dosanjh',
  'Ambient Study Piano',
  'Hindi Acoustic',
];

function formatSeconds(sec: number): string {
  if (!sec || !Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const SoundsView: React.FC = () => {
  const [activeAmbient, setActiveAmbient] = useState<AmbientId | null>(null);
  const [ambientVolume, setAmbientVolume] = useState<number>(0.45);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);

  const [query, setQuery] = useState('Lofi Chill Beats');
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [playerReady, setPlayerReady] = useState(false);

  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const isRepeatRef = useRef(isRepeat);
  const tracksRef = useRef(tracks);
  const currentTrackRef = useRef(currentTrack);

  useEffect(() => {
    isRepeatRef.current = isRepeat;
  }, [isRepeat]);

  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  const playTrackItem = (track: AudioTrack) => {
    if (!ytPlayerRef.current || !playerReady) return;
    setCurrentTrack(track);
    setCurrentTime(0);
    setTotalDuration(0);
    ytPlayerRef.current.loadVideoById(track.videoKey);
    ytPlayerRef.current.playVideo();
    setIsPlaying(true);
  };

  // Load hidden YouTube Audio-Only Player
  useEffect(() => {
    const initPlayer = () => {
      if (!window.YT?.Player || ytPlayerRef.current) return;
      ytPlayerRef.current = new window.YT.Player('harbor-yt-audio-box', {
        height: '1',
        width: '1',
        playerVars: {
          autoplay: 0,
          controls: 0,
          playsinline: 1,
        },
        events: {
          onReady: () => setPlayerReady(true),
          onStateChange: (ev) => {
            const stateCode = ev?.['data'];
            if (stateCode === 1) {
              setIsPlaying(true);
              const dur = ytPlayerRef.current?.getDuration?.() || 0;
              if (dur > 0) setTotalDuration(dur);
            } else if (stateCode === 2) {
              setIsPlaying(false);
            } else if (stateCode === 0) {
              // Song ended: repeat same song or auto-play next
              if (isRepeatRef.current && ytPlayerRef.current) {
                ytPlayerRef.current.seekTo(0, true);
                ytPlayerRef.current.playVideo();
                setCurrentTime(0);
                setIsPlaying(true);
              } else if (tracksRef.current.length > 0 && currentTrackRef.current && ytPlayerRef.current) {
                const idx = tracksRef.current.findIndex(
                  (t) => t.videoKey === currentTrackRef.current?.videoKey
                );
                const nextIdx = idx >= 0 ? (idx + 1) % tracksRef.current.length : 0;
                const nextSong = tracksRef.current[nextIdx];
                if (nextSong) {
                  setCurrentTrack(nextSong);
                  setCurrentTime(0);
                  setTotalDuration(0);
                  ytPlayerRef.current.loadVideoById(nextSong.videoKey);
                  ytPlayerRef.current.playVideo();
                  setIsPlaying(true);
                }
              } else {
                setIsPlaying(false);
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
      if (!document.getElementById('yt-iframe-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'yt-iframe-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }

    return () => {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore
        }
        ytPlayerRef.current = null;
      }
    };
  }, []);

  // Poll progress bar every 500ms while playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      if (!ytPlayerRef.current) return;
      const cur = ytPlayerRef.current.getCurrentTime?.() || 0;
      const dur = ytPlayerRef.current.getDuration?.() || 0;
      setCurrentTime(cur);
      if (dur > 0) setTotalDuration(dur);
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const stopAmbient = () => {
    activeNodesRef.current.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioBufferSourceNode).stop === 'function') {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    });
    activeNodesRef.current = [];
    setActiveAmbient(null);
  };

  const startAmbient = (ambientKey: AmbientId) => {
    if (activeAmbient === ambientKey) {
      stopAmbient();
      return;
    }
    stopAmbient();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = ambientVolume;
    masterGain.connect(ctx.destination);
    gainNodeRef.current = masterGain;

    if (ambientKey === 'rain' || ambientKey === 'ocean') {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const channelData = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        channelData[i] = lastOut * 3.2;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = ambientKey === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = ambientKey === 'rain' ? 950 : 380;
      filter.Q.value = ambientKey === 'rain' ? 0.7 : 1.0;

      if (ambientKey === 'ocean') {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.12;
        lfoGain.gain.value = 220;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        activeNodesRef.current.push(lfo, lfoGain);
      }

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();
      activeNodesRef.current.push(noise, filter, masterGain);
    } else {
      const freqs = [110, 164.81, 220];
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        oscGain.gain.value = 0.12;
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        activeNodesRef.current.push(osc, oscGain);
      });
      activeNodesRef.current.push(masterGain);
    }

    setActiveAmbient(ambientKey);
  };

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = ambientVolume;
    }
  }, [ambientVolume]);

  useEffect(() => {
    return () => {
      stopAmbient();
    };
  }, []);

  const searchMusic = async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setLoading(true);
    setSearchError(null);

    try {
      const res = await fetch(`/api/music?q=${encodeURIComponent(clean)}`);
      if (!res.ok) throw new Error('Search failed');
      const json = await res.json();
      const found: AudioTrack[] = Array.isArray(json?.['tracks']) ? json['tracks'] : [];
      if (found.length === 0) {
        setSearchError('No songs found. Try another keyword.');
      }
      setTracks(found);
    } catch {
      setSearchError('Could not load songs right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchMusic('Lofi Chill Beats');
  }, []);

  const togglePlayTrack = (track: AudioTrack) => {
    if (!ytPlayerRef.current || !playerReady) return;

    if (currentTrack?.videoKey === track.videoKey) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
      }
      return;
    }

    playTrackItem(track);
  };

  const handleSkipTrack = (direction: -1 | 1) => {
    if (tracks.length === 0 || !currentTrack) return;
    const idx = tracks.findIndex((t) => t.videoKey === currentTrack.videoKey);
    const nextIdx =
      idx >= 0
        ? (idx + direction + tracks.length) % tracks.length
        : 0;
    const target = tracks[nextIdx];
    if (target) playTrackItem(target);
  };

  const handleSeek = (nextSec: number) => {
    if (!ytPlayerRef.current || !playerReady) return;
    const clamped = Math.max(0, Math.min(nextSec, totalDuration || nextSec));
    setCurrentTime(clamped);
    ytPlayerRef.current.seekTo(clamped, true);
  };

  const handleJump = (deltaSec: number) => {
    handleSeek(currentTime + deltaSec);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchMusic(query);
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      {/* Hidden 1px YouTube Audio-Only Engine */}
      <div className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden">
        <div id="harbor-yt-audio-box" />
      </div>

      <header className="pb-5 border-b border-black/8 dark:border-white/10">
        <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
          Ambient & Music Sanctuary
        </h1>
        <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
          Audio-only full songs & calm soundscapes that keep playing across all tabs.
        </p>
      </header>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
            Built-in Calm Sounds
          </h2>
          <div className="flex items-center gap-3 text-xs text-[#475569] dark:text-[#94A3B8]">
            <Volume2 className="w-4 h-4" />
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={ambientVolume}
              onChange={(e) => setAmbientVolume(Number(e.target.value))}
              className="w-28 accent-[#FF5B00] cursor-pointer"
              aria-label="Ambient volume"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {AMBIENT_TRACKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeAmbient === item.ambientKey;
            return (
              <button
                key={item.ambientKey}
                type="button"
                onClick={() => startAmbient(item.ambientKey)}
                className={`harbor-surface rounded-2xl p-5 text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'border-[#0F766E] ring-2 ring-[#FF5B00]/20'
                    : 'border-transparent hover:border-black/10 dark:hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isActive
                        ? 'bg-[#0F766E] text-white'
                        : 'harbor-surface-subtle text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {isActive ? 'Playing' : 'Play'}
                  </span>
                </div>
                <div className="font-semibold text-sm text-[#182226] dark:text-[#ECF2F7]">
                  {item.title}
                </div>
                <div className="text-xs text-[#526066] dark:text-[#94A3B8] mt-0.5">
                  {item.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="harbor-surface rounded-3xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
            Full-Length Audio Music
          </h2>
          <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-0.5">
            Search any Hindi, Punjabi, English, or Lofi song — scrub, skip, and loop seamlessly.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Karan Aujla, Arijit Singh, Lofi, English..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl harbor-surface-subtle text-sm text-[#182226] dark:text-[#ECF2F7] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#FF5B00]/40"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {QUICK_QUERIES.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setQuery(tag);
                searchMusic(tag);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium harbor-surface-subtle text-[#334155] dark:text-[#CBD5E1] hover:text-[#FF5B00] transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Aesthetic Now Playing Deck with Seek, Skip & Repeat */}
        {currentTrack && (
          <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-[#FFF4EC] via-[#FFFFFF] to-[#F5F3FF] dark:from-[#1E1B2E] dark:via-[#111827] dark:to-[#0F172A] border border-[#FF5B00]/25 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative shrink-0">
                  {currentTrack.artworkUrl ? (
                    <img
                      src={currentTrack.artworkUrl}
                      alt={currentTrack.title}
                      className={`w-14 h-14 rounded-2xl object-cover shadow-md transition-transform duration-500 ${
                        isPlaying ? 'scale-105' : 'scale-100'
                      }`}
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-[#FF5B00]/15 flex items-center justify-center">
                      <Music className="w-6 h-6 text-[#FF5B00]" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF5B00]">
                      {isPlaying ? 'Now Playing' : 'Paused'}
                    </span>
                    {isPlaying && (
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-2 bg-[#FF5B00] rounded-full animate-pulse" />
                        <span className="w-0.5 h-3 bg-[#7C3AED] rounded-full animate-pulse" />
                        <span className="w-0.5 h-1.5 bg-[#FF5B00] rounded-full animate-pulse" />
                      </span>
                    )}
                  </div>
                  <div className="text-base font-bold text-[#182226] dark:text-[#ECF2F7] truncate">
                    {currentTrack.title}
                  </div>
                  <div className="text-xs text-[#526066] dark:text-[#94A3B8] truncate">
                    {currentTrack.artist}
                  </div>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center justify-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSkipTrack(-1)}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#334155] dark:text-[#CBD5E1] cursor-pointer"
                  title="Previous track"
                  aria-label="Previous track"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleJump(-10)}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#334155] dark:text-[#CBD5E1] cursor-pointer"
                  title="Rewind 10 seconds"
                  aria-label="Rewind 10 seconds"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => togglePlayTrack(currentTrack)}
                  className="w-11 h-11 rounded-full flex items-center justify-center bg-[#0F766E] text-white shadow-md hover:scale-105 transition-transform cursor-pointer"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleJump(10)}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#334155] dark:text-[#CBD5E1] cursor-pointer"
                  title="Forward 10 seconds"
                  aria-label="Forward 10 seconds"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSkipTrack(1)}
                  className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#334155] dark:text-[#CBD5E1] cursor-pointer"
                  title="Next track"
                  aria-label="Next track"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsRepeat((prev) => !prev)}
                  className={`p-2 rounded-full transition-colors cursor-pointer ${
                    isRepeat
                      ? 'bg-[#FF5B00]/15 text-[#FF5B00]'
                      : 'hover:bg-black/5 dark:hover:bg-white/10 text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                  title={isRepeat ? 'Repeat ON' : 'Repeat OFF'}
                  aria-label="Toggle repeat song"
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Track Progress / Seek Slider */}
            <div className="flex items-center gap-3 text-xs font-mono text-[#526066] dark:text-[#94A3B8]">
              <span className="w-10 text-right">{formatSeconds(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={totalDuration > 0 ? totalDuration : 100}
                step={1}
                value={currentTime}
                onChange={(e) => handleSeek(Number(e.target.value))}
                className="flex-1 h-1.5 accent-[#FF5B00] cursor-pointer"
                aria-label="Seek song position"
              />
              <span className="w-10">
                {totalDuration > 0 ? formatSeconds(totalDuration) : currentTrack.duration}
              </span>
            </div>
          </div>
        )}

        {searchError && (
          <div className="text-xs text-rose-600 dark:text-rose-400">{searchError}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from(tracks, (track) => {
            const isCurrent = currentTrack?.videoKey === track.videoKey;
            const playingThis = isCurrent && isPlaying;
            return (
              <div
                key={track.videoKey}
                className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'border-[#0F766E] bg-[#FF5B00]/8'
                    : 'border-black/8 dark:border-white/10 harbor-surface-subtle'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {track.artworkUrl ? (
                    <img
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-[#FF5B00]/15 flex items-center justify-center shrink-0">
                      <Music className="w-5 h-5 text-[#FF5B00]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                      {track.title}
                    </div>
                    <div className="text-xs text-[#526066] dark:text-[#94A3B8] truncate">
                      {track.artist} · {track.duration} ·{' '}
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        Full Audio
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => togglePlayTrack(track)}
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-[#0F766E] text-white hover:opacity-90 transition-opacity cursor-pointer"
                  aria-label={playingThis ? 'Pause track' : 'Play track'}
                >
                  {playingThis ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
