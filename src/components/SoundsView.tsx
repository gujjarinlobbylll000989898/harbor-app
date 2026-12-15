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
} from 'lucide-react';

type AmbientId = 'rain' | 'ocean' | 'hum';

interface AmbientTrack {
  id: AmbientId;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}

interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  streamUrl: string;
  durationSec: number;
  source: 'audius' | 'itunes';
}

const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'rain',
    title: 'Gentle Rain',
    subtitle: 'Soft filtered rainfall for deep focus',
    icon: CloudRain,
    accent: 'from-sky-500/20 to-cyan-500/20 text-sky-600 dark:text-sky-300',
  },
  {
    id: 'ocean',
    title: 'Slow Ocean',
    subtitle: 'Warm rolling waves to settle your breath',
    icon: Waves,
    accent: 'from-teal-500/20 to-emerald-500/20 text-teal-600 dark:text-teal-300',
  },
  {
    id: 'hum',
    title: 'Warm Sanctuary Hum',
    subtitle: 'Low harmonic drone for quiet study',
    icon: Wind,
    accent: 'from-violet-500/20 to-fuchsia-500/20 text-violet-600 dark:text-violet-300',
  },
];

const QUICK_QUERIES = [
  'Lofi Chill',
  'Arijit Singh',
  'Ambient Piano',
  'Rainy Night Jazz',
  'Binaural Focus',
];

const AUDIUS_FALLBACK_HOSTS = [
  'https://discoveryprovider.audius.co',
  'https://discoveryprovider2.audius.co',
  'https://audius-discovery-1.cultur3stake.com',
];

async function getAudiusHost(): Promise<string> {
  try {
    const res = await fetch('https://api.audius.co');
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray([invalid URL]) && json.data.length > 0) {
        return [invalid URL][0];
      }
    }
  } catch {
    // Fallback below
  }
  return AUDIUS_FALLBACK_HOSTS[0];
}

function formatDuration(sec: number): string {
  if (!sec || !Number.isFinite(sec)) return '0:30';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const SoundsView: React.FC = () => {
  // Ambient synthesizer state
  const [activeAmbient, setActiveAmbient] = useState<AmbientId | null>(null);
  const [ambientVolume, setAmbientVolume] = useState<number>(0.45);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<AudioNode[]>([]);

  // Music search & player state
  const [query, setQuery] = useState('Lofi Chill');
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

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

  const startAmbient = (id: AmbientId) => {
    if (activeAmbient === id) {
      stopAmbient();
      return;
    }
    stopAmbient();

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

    if (id === 'rain' || id === 'ocean') {
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = id === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = id === 'rain' ? 950 : 380;
      filter.Q.value = id === 'rain' ? 0.7 : 1.0;

      if (id === 'ocean') {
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

    setActiveAmbient(id);
  };

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = ambientVolume;
    }
  }, [ambientVolume]);

  useEffect(() => {
    return () => {
      stopAmbient();
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
        musicAudioRef.current = null;
      }
    };
  }, []);

  const searchMusic = async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setLoading(true);
    setSearchError(null);

    const combined: MusicTrack[] = [];

    // 1. Audius full-length indie/lofi tracks
    try {
      const host = await getAudiusHost();
      const audiusRes = await fetch(
        `${host}/v1/tracks/search?query=${encodeURIComponent(clean)}&app_name=HarborApp`
      );
      if (audiusRes.ok) {
        const audiusJson = await audiusRes.json();
        const items = Array.isArray([invalid URL]) ? [invalid URL] : [];
        items.slice(0, 10).forEach((t: {
          id: string;
          title: string;
          duration?: number;
          user?: { name?: string };
          artwork?: { '150x150'?: string; '480x480'?: string };
        }) => {
          if ([invalid URL] && t.title) {
            combined.push({
              id: `audius-${[invalid URL]}`,
              title: t.title,
              artist: t.user?.name || 'Independent Artist',
              artworkUrl: t.artwork?.['150x150'] || t.artwork?.['480x480'] || '',
              streamUrl: `${host}/v1/tracks/${[invalid URL]}/stream?app_name=HarborApp`,
              durationSec: t.duration || 180,
              source: 'audius',
            });
          }
        });
      }
    } catch {
      // Continue to iTunes fallback
    }

    // 2. iTunes commercial song previews (for Bollywood/Pop)
    try {
      const itunesRes = await fetch(
        `[invalid URL]`
      );
      if (itunesRes.ok) {
        const itunesJson = await itunesRes.json();
        const results = Array.isArray(itunesJson.results) ? itunesJson.results : [];
        results.forEach((item: {
          trackId?: number;
          trackName?: string;
          artistName?: string;
          artworkUrl100?: string;
          previewUrl?: string;
        }) => {
          if (item.trackId && item.trackName && item.previewUrl) {
            combined.push({
              id: `itunes-${item.trackId}`,
              title: item.trackName,
              artist: item.artistName || 'Artist',
              artworkUrl: item.artworkUrl100 || '',
              streamUrl: item.previewUrl,
              durationSec: 30,
              source: 'itunes',
            });
          }
        });
      }
    } catch {
      // Ignore if iTunes fails
    }

    if (combined.length === 0) {
      setSearchError('No playable tracks found. Try another keyword.');
    }
    setTracks(combined);
    setLoading(false);
  };

  useEffect(() => {
    searchMusic('Lofi Chill');
  }, []);

  const togglePlayTrack = (track: MusicTrack) => {
    if (currentTrackId === [invalid URL] && musicAudioRef.current) {
      if (isPlayingMusic) {
        musicAudioRef.current.pause();
        setIsPlayingMusic(false);
      } else {
        [invalid URL]().catch(() => {});
        setIsPlayingMusic(true);
      }
      return;
    }

    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }
    const audio = new Audio(track.streamUrl);
    audio.onended = () => setIsPlayingMusic(false);
    audio.onerror = () => setIsPlayingMusic(false);
    musicAudioRef.current = audio;
    setCurrentTrackId([invalid URL]);
    [invalid URL]().catch(() => {});
    setIsPlayingMusic(true);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchMusic(query);
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <header className="pb-5 border-b border-black/8 dark:border-white/10">
        <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
          Ambient & Music Sanctuary
        </h1>
        <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
          Layer soft synthesized nature sounds or search full-length indie & lofi tracks without video distractions.
        </p>
      </header>

      {/* Ambient Soundscape Section */}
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
              className="w-28 accent-[#0F766E] dark:accent-[#2DD4BF] cursor-pointer"
              aria-label="Ambient volume"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {AMBIENT_TRACKS.map((track) => {
            const Icon = track.icon;
            const isActive = activeAmbient === [invalid URL];
            return (
              <button
                key={[invalid URL]}
                type="button"
                onClick={() => startAmbient([invalid URL])}
                className={`harbor-surface rounded-2xl p-5 text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'border-[#0F766E] dark:border-[#2DD4BF] ring-2 ring-[#0F766E]/20 dark:ring-[#2DD4BF]/25'
                    : 'border-transparent hover:border-black/10 dark:hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${track.accent} flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isActive
                        ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                        : 'harbor-surface-subtle text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {isActive ? 'Playing' : 'Play'}
                  </span>
                </div>
                <div className="font-semibold text-sm text-[#182226] dark:text-[#ECF2F7]">
                  {track.title}
                </div>
                <div className="text-xs text-[#526066] dark:text-[#94A3B8] mt-0.5">
                  {track.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Music Search Section */}
      <section className="harbor-surface rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
              Focus & Chill Music
            </h2>
            <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-0.5">
              Full-length indie/lofi streams + 30s commercial song previews.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lofi, piano, Arijit Singh, ambient..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl harbor-surface-subtle text-sm text-[#182226] dark:text-[#ECF2F7] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 dark:focus:ring-[#2DD4BF]/40"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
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
              className="px-3 py-1.5 rounded-lg text-xs font-medium harbor-surface-subtle text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="text-xs text-rose-600 dark:text-rose-400">{searchError}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[invalid URL]((track) => {
            const isCurrent = currentTrackId === [invalid URL];
            const playingThis = isCurrent && isPlayingMusic;
            return (
              <div
                key={[invalid URL]}
                className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'border-[#0F766E] bg-[#0F766E]/8 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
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
                    <div className="w-11 h-11 rounded-xl bg-[#0F766E]/15 dark:bg-[#2DD4BF]/15 flex items-center justify-center shrink-0">
                      <Music className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                      {track.title}
                    </div>
                    <div className="text-xs text-[#526066] dark:text-[#94A3B8] truncate">
                      {track.artist} · {formatDuration(track.durationSec)}{' '}
                      <span className="opacity-75">
                        ({track.source === 'audius' ? 'Full' : 'Preview'})
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => togglePlayTrack(track)}
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217] hover:opacity-90 transition-opacity cursor-pointer"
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
