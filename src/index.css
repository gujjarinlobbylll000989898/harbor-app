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
  ambientKey: AmbientId;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}

interface MusicTrack {
  trackKey: string;
  title: string;
  artist: string;
  artworkUrl: string;
  streamUrl: string;
  durationSec: number;
  source: 'full' | 'preview';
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
  'Lofi Chill',
  'Arijit Singh',
  'Karan Aujla',
  'Diljit Dosanjh',
  'Ambient Piano',
  'Hindi Acoustic',
];

function decodeHtml(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&');
}

function formatDuration(sec: number): string {
  if (!sec || !Number.isFinite(sec)) return '0:30';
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

  const [query, setQuery] = useState('Lofi Chill');
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [currentTrackKey, setCurrentTrackKey] = useState<string | null>(null);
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

    const fetchSaavn = async (): Promise<MusicTrack[]> => {
      const out: MusicTrack[] = [];
      const res = await fetch(
        `https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(clean)}&page=0&limit=25`
      );
      if (!res.ok) return out;
      const json = await res.json();
      const results = json?.['data']?.['results'];
      if (!Array.isArray(results)) return out;
      for (const song of results) {
        const songId = song?.['id'];
        const songName = song?.['name'];
        const downloads = song?.['downloadUrl'];
        const bestDownload =
          Array.isArray(downloads) && downloads.length > 0
            ? downloads[downloads.length - 1]?.['url']
            : '';
        const images = song?.['image'];
        const bestImg =
          Array.isArray(images) && images.length > 0
            ? images[images.length - 1]?.['url']
            : '';
        const primaryArtists = song?.['artists']?.['primary'];
        const artistNames = Array.isArray(primaryArtists)
          ? Array.from(primaryArtists, (a: { name?: string }) => a?.['name'] || '')
              .filter(Boolean)
              .join(', ')
          : 'Artist';

        if (songId && songName && bestDownload) {
          out.push({
            trackKey: `saavn-${String(songId)}`,
            title: decodeHtml(String(songName)),
            artist: decodeHtml(artistNames || 'Artist'),
            artworkUrl: String(bestImg || ''),
            streamUrl: String(bestDownload),
            durationSec: Number(song?.['duration']) || 180,
            source: 'full',
          });
        }
      }
      return out;
    };

    const fetchAudius = async (): Promise<MusicTrack[]> => {
      const out: MusicTrack[] = [];
      const res = await fetch(
        `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(clean)}&app_name=HarborApp`
      );
      if (!res.ok) return out;
      const json = await res.json();
      const items = json?.['data'];
      if (!Array.isArray(items)) return out;
      for (const item of items.slice(0, 10)) {
        const itemId = item?.['id'];
        const itemTitle = item?.['title'];
        if (itemId && itemTitle) {
          out.push({
            trackKey: `audius-${String(itemId)}`,
            title: String(itemTitle),
            artist: item?.['user']?.['name'] || 'Independent Artist',
            artworkUrl:
              item?.['artwork']?.['150x150'] ||
              item?.['artwork']?.['480x480'] ||
              '',
            streamUrl: `https://api.audius.co/v1/tracks/${String(itemId)}/stream?app_name=HarborApp`,
            durationSec: Number(item?.['duration']) || 180,
            source: 'full',
          });
        }
      }
      return out;
    };

    const fetchItunes = async (): Promise<MusicTrack[]> => {
      const out: MusicTrack[] = [];
      const itunesBase = 'https://' + 'itunes.apple.com/search';
      const res = await fetch(
        `${itunesBase}?term=${encodeURIComponent(clean)}&country=IN&media=music&limit=25`
      );
      if (!res.ok) return out;
      const json = await res.json();
      const results = json?.['results'];
      if (!Array.isArray(results)) return out;
      for (const item of results) {
        const tId = item?.['trackId'];
        const tName = item?.['trackName'];
        const pUrl = item?.['previewUrl'];
        if (tId && tName && pUrl) {
          out.push({
            trackKey: `itunes-${String(tId)}`,
            title: String(tName),
            artist: item?.['artistName'] || 'Artist',
            artworkUrl: item?.['artworkUrl100'] || '',
            streamUrl: String(pUrl),
            durationSec: 30,
            source: 'preview',
          });
        }
      }
      return out;
    };

    const [saavnRes, audiusRes, itunesRes] = await Promise.allSettled([
      fetchSaavn(),
      fetchAudius(),
      fetchItunes(),
    ]);

    const saavnTracks = saavnRes.status === 'fulfilled' ? saavnRes.value : [];
    const audiusTracks = audiusRes.status === 'fulfilled' ? audiusRes.value : [];
    const itunesTracks = itunesRes.status === 'fulfilled' ? itunesRes.value : [];

    const combined = [...saavnTracks, ...audiusTracks, ...itunesTracks];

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
    if (currentTrackKey === track.trackKey && musicAudioRef.current) {
      if (isPlayingMusic) {
        musicAudioRef.current.pause();
        setIsPlayingMusic(false);
      } else {
        musicAudioRef.current['play']().catch(() => {});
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
    setCurrentTrackKey(track.trackKey);
    audio['play']().catch(() => {});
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
          Layer soft synthesized nature sounds or listen to full-length songs without video distractions.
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
            Focus & Chill Music
          </h2>
          <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-0.5">
            Full-length Hindi, Punjabi, English & Lofi songs first, plus preview fallback.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lofi, Karan Aujla, Arijit Singh, ambient..."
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

        {searchError && (
          <div className="text-xs text-rose-600 dark:text-rose-400">{searchError}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from(tracks, (track) => {
            const isCurrent = currentTrackKey === track.trackKey;
            const playingThis = isCurrent && isPlayingMusic;
            return (
              <div
                key={track.trackKey}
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
                      {track.artist} · {formatDuration(track.durationSec)}{' '}
                      <span
                        className={
                          track.source === 'full'
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'opacity-75'
                        }
                      >
                        ({track.source === 'full' ? 'Full Song' : 'Preview'})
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
