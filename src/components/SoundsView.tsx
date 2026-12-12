import React, { useEffect, useRef, useState } from 'react';
import {
  CloudRain,
  Disc3,
  Heart,
  Loader2,
  Music,
  Pause,
  Play,
  Search,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import type { AudioTrack, FavoriteTrack, StudentAccount } from '../types';
import { loadFavoriteTracks, saveFavoriteTracks } from '../utils/storage';

interface SoundsViewProps {
  account: StudentAccount;
}

type SoundKey = 'rain' | 'ocean' | 'hum';

interface ActiveSoundGraph {
  stop: () => void;
  gainNode: GainNode;
}

const QUICK_SEARCHES = [
  'Calm Piano',
  'Lofi Study Beats',
  'Indian Flute',
  'Acoustic Chill',
  'Rainy Piano',
];

function isSafeHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('https://');
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

async function searchMusicTracks(query: string): Promise<AudioTrack[]> {
  const encoded = encodeURIComponent(query.trim());

  const [itunesRes, audiusRes] = await Promise.allSettled([
    fetch(`https://itunes.apple.com/search?term=${encoded}&media=music&limit=6`).then((r) => {
      if (!r.ok) throw new Error(`iTunes HTTP ${r.status}`);
      return r.json();
    }),
    fetch(
      `https://discoveryprovider.audius.co/v1/tracks/search?query=${encoded}&app_name=harbor`
    ).then((r) => {
      if (!r.ok) throw new Error(`Audius HTTP ${r.status}`);
      return r.json();
    }),
  ]);

  const tracks: AudioTrack[] = [];

  if (itunesRes.status === 'fulfilled' && Array.isArray(itunesRes.value?.results)) {
    for (const item of itunesRes.value.results) {
      if (isSafeHttpsUrl(item?.previewUrl) && typeof item?.trackName === 'string') {
        const artRaw = typeof item.artworkUrl100 === 'string' ? item.artworkUrl100 : '';
        const artUrl = artRaw.startsWith('https://')
          ? artRaw.replace('100x100bb', '200x200bb')
          : '';
        tracks.push({
          id: `itunes_${String(item.trackId ?? crypto.randomUUID())}`,
          title: item.trackName,
          artist: typeof item.artistName === 'string' ? item.artistName : 'Unknown Artist',
          artworkUrl: artUrl,
          audioUrl: item.previewUrl,
          source: 'itunes',
          durationSec: 30,
        });
      }
    }
  }

  if (audiusRes.status === 'fulfilled' && Array.isArray(audiusRes.value?.data)) {
    for (const item of audiusRes.value.data.slice(0, 6)) {
      if (typeof item?.id === 'string' && typeof item?.title === 'string') {
        const streamUrl = `https://discoveryprovider.audius.co/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=harbor`;
        const artCandidate =
          item?.artwork?.['150x150'] || item?.artwork?.['480x480'] || '';
        tracks.push({
          id: `audius_${item.id}`,
          title: item.title,
          artist: typeof item?.user?.name === 'string' ? item.user.name : 'Independent Artist',
          artworkUrl: isSafeHttpsUrl(artCandidate) ? artCandidate : '',
          audioUrl: streamUrl,
          source: 'audius',
          durationSec: typeof item.duration === 'number' ? item.duration : undefined,
        });
      }
    }
  }

  return tracks;
}

// ============================================================================
// Web Audio API Synthesized Soundscapes (Offline Rain / Ocean / Soft Hum)
// ============================================================================

function createNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * seconds;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.04 * white) / 1.04;
    lastOut = data[i];
    data[i] *= 2.4;
  }
  return buffer;
}

function startSoundNode(ctx: AudioContext, key: SoundKey, volume: number): ActiveSoundGraph {
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(
    Math.max(0.001, volume * 0.45),
    ctx.currentTime + 0.5
  );
  masterGain.connect(ctx.destination);

  if (key === 'rain') {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 4);
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1100;
    bandpass.Q.value = 0.65;

    const highshelf = ctx.createBiquadFilter();
    highshelf.type = 'lowpass';
    highshelf.frequency.value = 3200;

    source.connect(bandpass);
    bandpass.connect(highshelf);
    highshelf.connect(masterGain);
    source.start();

    return {
      gainNode: masterGain,
      stop: () => {
        try {
          source.stop();
          source.disconnect();
          masterGain.disconnect();
        } catch {
          // Ignore
        }
      },
    };
  }

  if (key === 'ocean') {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 5);
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 420;
    lowpass.Q.value = 1.2;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.55;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 0.35;

    lfo.connect(lfoGain);
    lfoGain.connect(waveGain.gain);

    source.connect(lowpass);
    lowpass.connect(waveGain);
    waveGain.connect(masterGain);

    source.start();
    lfo.start();

    return {
      gainNode: masterGain,
      stop: () => {
        try {
          source.stop();
          lfo.stop();
          source.disconnect();
          lfo.disconnect();
          masterGain.disconnect();
        } catch {
          // Ignore
        }
      },
    };
  }

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const osc1Gain = ctx.createGain();
  const osc2Gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc1.type = 'sine';
  osc1.frequency.value = 136.1;
  osc2.type = 'triangle';
  osc2.frequency.value = 204.15;

  osc1Gain.gain.value = 0.45;
  osc2Gain.gain.value = 0.12;

  filter.type = 'lowpass';
  filter.frequency.value = 340;

  osc1.connect(osc1Gain);
  osc2.connect(osc2Gain);
  osc1Gain.connect(filter);
  osc2Gain.connect(filter);
  filter.connect(masterGain);

  osc1.start();
  osc2.start();

  return {
    gainNode: masterGain,
    stop: () => {
      try {
        osc1.stop();
        osc2.stop();
        osc1.disconnect();
        osc2.disconnect();
        masterGain.disconnect();
      } catch {
        // Ignore
      }
    },
  };
}

const SOUND_CARDS: {
  key: SoundKey;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: 'rain',
    title: 'Steady Rain',
    description: 'Soft window rainfall to soften background noise while studying.',
    icon: CloudRain,
  },
  {
    key: 'ocean',
    title: 'Ocean Swell',
    description: 'Slow rolling surf cadence that pairs naturally with deep breathing.',
    icon: Waves,
  },
  {
    key: 'hum',
    title: 'Soft Hum',
    description: 'Warm low harmonic resonance for quiet grounding and rest.',
    icon: Wind,
  },
];

export const SoundsView: React.FC<SoundsViewProps> = ({ account }) => {
  // Offline Ambient Mixer state
  const [active, setActive] = useState<Record<SoundKey, boolean>>({
    rain: false,
    ocean: false,
    hum: false,
  });
  const [volumes, setVolumes] = useState<Record<SoundKey, number>>({
    rain: 0.65,
    ocean: 0.6,
    hum: 0.5,
  });
  const audioCtxRef = useRef<AudioContext | null>(null);
  const graphsRef = useRef<Partial<Record<SoundKey, ActiveSoundGraph>>>({});

  // Audio-Only Music Search & HTML5 Player state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<AudioTrack[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlayingTrack, setIsPlayingTrack] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playerVolume, setPlayerVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackError, setPlaybackError] = useState('');
  const [failedArtIds, setFailedArtIds] = useState<Record<string, boolean>>({});

  const [favorites, setFavorites] = useState<FavoriteTrack[]>(() =>
    loadFavoriteTracks(account.anonymousId)
  );

  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setFavorites(loadFavoriteTracks(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveFavoriteTracks(account.anonymousId, favorites);
  }, [account.anonymousId, favorites]);

  // Sync HTML5 audio volume & mute
  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.volume = isMuted ? 0 : playerVolume;
  }, [playerVolume, isMuted]);

  // Cleanup Web Audio synthesizer and HTML5 audio on unmount
  useEffect(() => {
    return () => {
      (Object.keys(graphsRef.current) as SoundKey[]).forEach((k) => {
        graphsRef.current[k]?.stop();
      });
      graphsRef.current = {};
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, []);

  const ensureAudioContext = (): AudioContext | null => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const toggleSound = (key: SoundKey) => {
    if (active[key]) {
      graphsRef.current[key]?.stop();
      delete graphsRef.current[key];
      setActive((prev) => ({ ...prev, [key]: false }));
      return;
    }

    const ctx = ensureAudioContext();
    if (!ctx) return;

    graphsRef.current[key] = startSoundNode(ctx, key, volumes[key]);
    setActive((prev) => ({ ...prev, [key]: true }));
  };

  const handleVolumeChange = (key: SoundKey, nextVol: number) => {
    setVolumes((prev) => ({ ...prev, [key]: nextVol }));
    const graph = graphsRef.current[key];
    const ctx = audioCtxRef.current;
    if (graph && ctx) {
      graph.gainNode.gain.setTargetAtTime(Math.max(0.001, nextVol * 0.45), ctx.currentTime, 0.08);
    }
  };

  const stopAllMixer = () => {
    (Object.keys(graphsRef.current) as SoundKey[]).forEach((k) => {
      graphsRef.current[k]?.stop();
      delete graphsRef.current[k];
    });
    setActive({ rain: false, ocean: false, hum: false });
  };

  // Search handler
  const runSearch = async (termToSearch?: string) => {
    const q = (termToSearch ?? searchQuery).trim();
    if (!q) return;

    if (termToSearch) setSearchQuery(termToSearch);
    setSearchError('');
    setIsSearching(true);
    setHasSearched(true);

    try {
      const results = await searchMusicTracks(q);
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError('No streamable tracks found for that search. Try another song or artist name.');
      }
    } catch (err) {
      console.error('[Harbor Music Search] Failed:', err);
      setSearchError('Could not reach the music catalog right now. Please try again in a moment.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectTrack = (track: AudioTrack) => {
    setPlaybackError('');
    const el = audioElRef.current;

    if (currentTrack?.id === track.id && el) {
      if (isPlayingTrack) {
        el.pause();
      } else {
        void el.play().catch((err) => {
          console.error('[Harbor Audio] Playback failed:', err);
          setPlaybackError('Could not play this track stream. Try another track from the list.');
        });
      }
      return;
    }

    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(track.durationSec ?? 0);

    if (el) {
      el.src = track.audioUrl;
      el.currentTime = 0;
      el.volume = isMuted ? 0 : playerVolume;
      void el.play().catch((err) => {
        console.error('[Harbor Audio] Playback failed:', err);
        setPlaybackError('This track stream could not be loaded right now. Try another track.');
        setIsPlayingTrack(false);
      });
    }
  };

  const handleTogglePlayPause = () => {
    const el = audioElRef.current;
    if (!el || !currentTrack) return;
    if (isPlayingTrack) {
      el.pause();
    } else {
      setPlaybackError('');
      void el.play().catch((err) => {
        console.error('[Harbor Audio] Resume failed:', err);
        setPlaybackError('Could not resume playback right now.');
      });
    }
  };

  const handleSeek = (nextTime: number) => {
    const el = audioElRef.current;
    if (!el) return;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const isCurrentFavorite = currentTrack
    ? favorites.some((f) => f.id === currentTrack.id)
    : false;

  const handleToggleFavorite = (track: AudioTrack) => {
    const exists = favorites.some((f) => f.id === track.id);
    if (exists) {
      setFavorites((prev) => prev.filter((f) => f.id !== track.id));
    } else {
      const nextFav: FavoriteTrack = {
        ...track,
        addedAt: new Date().toISOString(),
      };
      setFavorites((prev) => [nextFav, ...prev]);
    }
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const anyMixerPlaying = active.rain || active.ocean || active.hum;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      {/* Hidden native audio engine (audio-only, zero video) */}
      <audio
        ref={audioElRef}
        preload="metadata"
        onPlay={() => setIsPlayingTrack(true)}
        onPause={() => setIsPlayingTrack(false)}
        onEnded={() => setIsPlayingTrack(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onError={() => {
          setIsPlayingTrack(false);
          setPlaybackError('This audio stream is unavailable right now. Please try another track.');
        }}
      />

      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Calm Sounds
          </h1>
          <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
            Blend built-in offline soundscapes or search and play audio-only music without video distractions.
          </p>
        </div>

        {anyMixerPlaying && (
          <button
            type="button"
            onClick={stopAllMixer}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-black/15 dark:border-white/15 text-[#182226] dark:text-[#ECF2F7] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Stop All Mixer Sounds</span>
          </button>
        )}
      </header>

      {/* Web Audio Offline Ambient Mixer */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
            Offline Ambient Mixer
          </h2>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Layer any combination together
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SOUND_CARDS.map((card) => {
            const Icon = card.icon;
            const isPlaying = active[card.key];
            const vol = volumes[card.key];

            return (
              <div
                key={card.key}
                className={`rounded-3xl p-6 transition-all flex flex-col justify-between gap-5 ${
                  isPlaying
                    ? 'harbor-surface ring-1 ring-[#0F766E]/50 dark:ring-[#2DD4BF]/50'
                    : 'harbor-surface'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isPlaying
                          ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                          : 'harbor-surface-subtle text-[#0F766E] dark:text-[#2DD4BF]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSound(card.key)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isPlaying
                          ? 'bg-[#0F766E]/12 text-[#0F766E] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
                          : 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                      }`}
                    >
                      {isPlaying ? 'Stop' : 'Play'}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-[#182226] dark:text-[#ECF2F7]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#526066] dark:text-[#94A3B8] mt-1 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5" />
                      Volume
                    </span>
                    <span className="font-mono tabular-nums">{Math.round(vol * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={vol}
                    aria-label={`${card.title} volume`}
                    onChange={(e) => handleVolumeChange(card.key, Number(e.target.value))}
                    className="w-full accent-[#0F766E] dark:accent-[#2DD4BF] cursor-pointer"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Audio-Only Music Search & Player */}
      <section className="harbor-surface rounded-3xl p-6 sm:p-7 space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl text-[#182226] dark:text-[#ECF2F7]">
            Audio Music Search
          </h2>
          <p className="text-xs sm:text-sm text-[#526066] dark:text-[#94A3B8] leading-relaxed">
            Search any song, artist, or mood to listen distraction-free—audio only, no videos. Results include full independent tracks (Audius) and 30-second song previews (iTunes).
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch();
          }}
          className="space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="music-search-input" className="sr-only">
                Search songs or artists
              </label>
              <input
                id="music-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any song or artist (e.g., Calm Piano, Lofi, Arijit Singh)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm harbor-input"
              />
            </div>

            <button
              type="submit"
              disabled={!searchQuery.trim() || isSearching}
              className="min-h-[42px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{isSearching ? 'Searching...' : 'Search'}</span>
            </button>
          </div>

          {/* Quick Calm Suggestions */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Try:</span>
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => void runSearch(term)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium harbor-surface-subtle text-[#475569] dark:text-[#CBD5E1] hover:text-[#182226] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {term}
              </button>
            ))}
          </div>
        </form>

        {/* Active Audio Player Bar */}
        {currentTrack && (
          <div className="harbor-surface-subtle rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-black/10 dark:bg-white/10 shrink-0 flex items-center justify-center">
                  {currentTrack.artworkUrl && !failedArtIds[currentTrack.id] ? (
                    <img
                      src={currentTrack.artworkUrl}
                      alt={currentTrack.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedArtIds((prev) => ({ ...prev, [currentTrack.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Disc3
                      className={`w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF] ${
                        isPlayingTrack ? 'animate-spin' : ''
                      }`}
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                    {currentTrack.title}
                  </div>
                  <div className="text-xs text-[#526066] dark:text-[#94A3B8] truncate mt-0.5">
                    <span>{currentTrack.artist}</span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {currentTrack.source === 'audius' ? 'Audius Full Track' : 'iTunes Preview'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleTogglePlayPause}
                  aria-label={isPlayingTrack ? 'Pause track' : 'Play track'}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isPlayingTrack ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleFavorite(currentTrack)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    isCurrentFavorite
                      ? 'border-[#D97706] bg-[#F59E0B]/12 text-[#B45309] dark:border-[#F59E0B] dark:text-[#FBBF24]'
                      : 'border-black/12 dark:border-white/12 text-[#475569] dark:text-[#CBD5E1] hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isCurrentFavorite ? 'fill-current' : ''}`} />
                  <span>{isCurrentFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>
              </div>
            </div>

            {/* Progress Bar + Volume Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-8 flex items-center gap-2.5">
                <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#94A3B8] w-9 text-right shrink-0">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 30}
                  step={0.5}
                  value={Math.min(currentTime, duration > 0 ? duration : 30)}
                  aria-label="Track progress"
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="flex-1 accent-[#0F766E] dark:accent-[#2DD4BF] cursor-pointer"
                />
                <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#94A3B8] w-9 shrink-0">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="sm:col-span-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  aria-label={isMuted ? 'Unmute player' : 'Mute player'}
                  className="p-1.5 rounded-lg text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  {isMuted || playerVolume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : playerVolume}
                  aria-label="Music player volume"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setPlayerVolume(v);
                    if (v > 0 && isMuted) setIsMuted(false);
                  }}
                  className="flex-1 accent-[#0F766E] dark:accent-[#2DD4BF] cursor-pointer"
                />
              </div>
            </div>

            {playbackError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {playbackError}
              </p>
            )}
          </div>
        )}

        {/* Search Results Grid */}
        {searchError && (
          <p role="alert" className="text-xs sm:text-sm text-rose-600 dark:text-rose-400">
            {searchError}
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Matching Tracks ({searchResults.length})
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {searchResults.map((track) => {
                const isSelected = currentTrack?.id === track.id;
                const isFav = favorites.some((f) => f.id === track.id);

                return (
                  <div
                    key={track.id}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-3 transition-all ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#0F766E]/8 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
                        : 'border-black/8 dark:border-white/8 hover:border-black/20 dark:hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTrack(track)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-black/8 dark:bg-white/8 shrink-0 flex items-center justify-center">
                        {track.artworkUrl && !failedArtIds[track.id] ? (
                          <img
                            src={track.artworkUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedArtIds((prev) => ({ ...prev, [track.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                          {track.title}
                        </div>
                        <div className="text-xs text-[#526066] dark:text-[#94A3B8] truncate">
                          {track.artist}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-[#7D8DA1] mt-0.5 tabular-nums">
                          {track.source === 'audius' ? 'Full Track' : '30s Preview'}
                          {track.durationSec ? ` · ${formatTime(track.durationSec)}` : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectTrack(track)}
                        aria-label={
                          isSelected && isPlayingTrack
                            ? `Pause ${track.title}`
                            : `Play ${track.title}`
                        }
                        className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center bg-[#0F766E]/10 text-[#0F766E] dark:bg-[#2DD4BF]/14 dark:text-[#2DD4BF] hover:bg-[#0F766E] hover:text-white dark:hover:bg-[#2DD4BF] dark:hover:text-[#061217] transition-colors cursor-pointer"
                      >
                        {isSelected && isPlayingTrack ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(track)}
                        aria-label={
                          isFav
                            ? `Remove ${track.title} from favorites`
                            : `Save ${track.title} to favorites`
                        }
                        className={`min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                          isFav
                            ? 'text-[#D97706] dark:text-[#F59E0B]'
                            : 'text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!hasSearched && !currentTrack && (
          <div className="text-xs text-[#64748B] dark:text-[#94A3B8] py-2">
            Search above or pick a quick mood like <strong className="font-medium text-[#182226] dark:text-[#ECF2F7]">Calm Piano</strong> or <strong className="font-medium text-[#182226] dark:text-[#ECF2F7]">Lofi Study Beats</strong> to start listening.
          </div>
        )}

        {/* Your Favorite Tracks (Persisted in localStorage) */}
        <div className="pt-5 border-t border-black/8 dark:border-white/8 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7]">
              Your Favorite Tracks ({favorites.length})
            </h3>
            <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              Saved locally for {account.anonymousId}
            </span>
          </div>

          {favorites.length === 0 ? (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Tap the heart icon on any track to save it to your personal calm playlist.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {favorites.map((track) => {
                const isSelected = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    className={`rounded-xl p-3 border flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#0F766E]/8 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
                        : 'border-black/8 dark:border-white/8'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTrack(track)}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-lg overflow-hidden harbor-surface-subtle flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
                        {track.artworkUrl && !failedArtIds[track.id] ? (
                          <img
                            src={track.artworkUrl}
                            alt={track.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedArtIds((prev) => ({ ...prev, [track.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : isSelected && isPlayingTrack ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                          {track.title}
                        </div>
                        <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                          {track.artist} · {track.source === 'audius' ? 'Full Track' : 'Preview'}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(track.id)}
                      aria-label={`Remove ${track.title} from favorites`}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
