import React, { useEffect, useRef, useState } from 'react';
import {
  CloudRain,
  Heart,
  Play,
  Square,
  Trash2,
  Volume2,
  Waves,
  Wind,
} from 'lucide-react';
import type { FavoriteTrack, StudentAccount } from '../types';
import { CURATED_YOUTUBE_STREAMS } from '../utils/helplines';
import { loadFavoriteTracks, saveFavoriteTracks } from '../utils/storage';

interface SoundsViewProps {
  account: StudentAccount;
}

type SoundKey = 'rain' | 'ocean' | 'hum';

interface ActiveSoundGraph {
  stop: () => void;
  gainNode: GainNode;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a strict 11-character YouTube video ID from:
 * - youtube.com/watch?v=... (incl. m.youtube.com, music.youtube.com)
 * - youtu.be/...
 * - youtube.com/shorts/...
 * - youtube.com/embed/... or youtube.com/live/...
 * - raw 11-character video ID
 */
function extractYouTubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let urlToParse = trimmed;
  if (!/^https?:\/\//i.test(urlToParse)) {
    urlToParse = `https://${urlToParse}`;
  }

  try {
    const parsed = new URL(urlToParse);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
    }

    const isYouTubeHost =
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com';

    if (isYouTubeHost) {
      const vParam = parsed.searchParams.get('v') ?? '';
      if (YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live')
      ) {
        return YOUTUBE_ID_REGEX.test(segments[1]) ? segments[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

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

  // YouTube Player + Favorites State
  const [currentTrack, setCurrentTrack] = useState<{
    videoId: string;
    title: string;
    subtitle: string;
  }>({
    videoId: CURATED_YOUTUBE_STREAMS[0].videoId,
    title: CURATED_YOUTUBE_STREAMS[0].title,
    subtitle: CURATED_YOUTUBE_STREAMS[0].subtitle,
  });
  const [urlInput, setUrlInput] = useState('');
  const [customTitleInput, setCustomTitleInput] = useState('');
  const [urlError, setUrlError] = useState('');
  const [favorites, setFavorites] = useState<FavoriteTrack[]>(() =>
    loadFavoriteTracks(account.anonymousId)
  );

  const audioCtxRef = useRef<AudioContext | null>(null);
  const graphsRef = useRef<Partial<Record<SoundKey, ActiveSoundGraph>>>({});

  useEffect(() => {
    setFavorites(loadFavoriteTracks(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveFavoriteTracks(account.anonymousId, favorites);
  }, [account.anonymousId, favorites]);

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
    };
  }, []);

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

  const stopAll = () => {
    (Object.keys(graphsRef.current) as SoundKey[]).forEach((k) => {
      graphsRef.current[k]?.stop();
      delete graphsRef.current[k];
    });
    setActive({ rain: false, ocean: false, hum: false });
  };

  const handlePlayCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');
    const parsedId = extractYouTubeVideoId(urlInput);
    if (!parsedId) {
      setUrlError(
        'Please paste a valid YouTube link (youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/...) or an 11-character video ID.'
      );
      return;
    }

    const label = customTitleInput.trim() || `YouTube Track (${parsedId})`;
    setCurrentTrack({
      videoId: parsedId,
      title: label,
      subtitle: `Video ID: ${parsedId}`,
    });
    setUrlInput('');
    setCustomTitleInput('');
  };

  const isCurrentFavorite = favorites.some((f) => f.videoId === currentTrack.videoId);

  const handleToggleFavorite = () => {
    if (isCurrentFavorite) {
      setFavorites((prev) => prev.filter((f) => f.videoId !== currentTrack.videoId));
    } else {
      const nextTrack: FavoriteTrack = {
        id: crypto.randomUUID(),
        videoId: currentTrack.videoId,
        title: currentTrack.title,
        addedAt: new Date().toISOString(),
      };
      setFavorites((prev) => [nextTrack, ...prev]);
    }
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const anyPlaying = active.rain || active.ocean || active.hum;
  const embedSrc = `https://www.youtube.com/embed/${currentTrack.videoId}?rel=0&modestbranding=1`;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Calm Sounds
          </h1>
          <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
            Blend built-in Web Audio soundscapes or play any YouTube study music track and save your favorites.
          </p>
        </div>

        {anyPlaying && (
          <button
            type="button"
            onClick={stopAll}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-black/15 dark:border-white/15 text-[#182226] dark:text-[#ECF2F7] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Stop All Mixer Sounds</span>
          </button>
        )}
      </header>

      {/* Web Audio Mixer */}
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

      {/* YouTube Music & Custom URL Player */}
      <section className="harbor-surface rounded-3xl p-6 sm:p-7 space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl text-[#182226] dark:text-[#ECF2F7]">
            YouTube Music & Study Streams
          </h2>
          <p className="text-xs sm:text-sm text-[#526066] dark:text-[#94A3B8] leading-relaxed">
            Paste any YouTube watch link, short link, Shorts URL, or 11-character video ID below—or choose a verified calm preset. Note: some copyrighted tracks block embedding; if a video will not load, try another link or the offline mixer above.
          </p>
        </div>

        {/* Custom YouTube URL / Video ID Form */}
        <form onSubmit={handlePlayCustomUrl} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-6">
              <label htmlFor="yt-url-input" className="sr-only">
                Paste any YouTube URL or Video ID
              </label>
              <input
                id="yt-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (urlError) setUrlError('');
                }}
                placeholder="Paste any YouTube URL or Video ID (e.g., youtu.be/n61ULEU7CO0)"
                className="w-full px-4 py-2.5 rounded-xl text-sm harbor-input"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="yt-title-input" className="sr-only">
                Optional track label
              </label>
              <input
                id="yt-title-input"
                type="text"
                value={customTitleInput}
                onChange={(e) => setCustomTitleInput(e.target.value)}
                maxLength={60}
                placeholder="Track name (optional, for favorites)"
                className="w-full px-4 py-2.5 rounded-xl text-sm harbor-input"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full min-h-[42px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                <span>Play</span>
              </button>
            </div>
          </div>

          {urlError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {urlError}
            </p>
          )}
        </form>

        {/* Verified Calm Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mr-1">
            Calm presets:
          </span>
          {CURATED_YOUTUBE_STREAMS.map((stream) => {
            const selected = currentTrack.videoId === stream.videoId;
            return (
              <button
                key={stream.id}
                type="button"
                onClick={() => {
                  setUrlError('');
                  setCurrentTrack({
                    videoId: stream.videoId,
                    title: stream.title,
                    subtitle: stream.subtitle,
                  });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                    : 'harbor-surface-subtle text-[#475569] dark:text-[#CBD5E1] hover:text-[#182226] dark:hover:text-white'
                }`}
              >
                {stream.title}
              </button>
            );
          })}
        </div>

        {/* Embedded Player */}
        <div className="space-y-3">
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black/85 border border-black/10 dark:border-white/10">
            <iframe
              key={currentTrack.videoId}
              src={embedSrc}
              title={currentTrack.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#526066] dark:text-[#94A3B8] min-w-0">
              <strong className="text-[#182226] dark:text-[#ECF2F7] text-sm">
                {currentTrack.title}
              </strong>
              <span aria-hidden="true"> · </span>
              <span>{currentTrack.subtitle}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                isCurrentFavorite
                  ? 'border-[#D97706] bg-[#F59E0B]/12 text-[#B45309] dark:border-[#F59E0B] dark:text-[#FBBF24]'
                  : 'border-black/12 dark:border-white/12 text-[#475569] dark:text-[#CBD5E1] hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${isCurrentFavorite ? 'fill-current' : ''}`}
              />
              <span>{isCurrentFavorite ? 'Saved in Favorites' : 'Save to Favorites'}</span>
            </button>
          </div>
        </div>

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
              Click &ldquo;Save to Favorites&rdquo; on any track above to build your personal study and calm playlist.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {favorites.map((track) => {
                const isPlayingTrack = currentTrack.videoId === track.videoId;
                return (
                  <div
                    key={track.id}
                    className={`rounded-xl p-3 border flex items-center justify-between gap-2 transition-colors ${
                      isPlayingTrack
                        ? 'border-[#0F766E] bg-[#0F766E]/8 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
                        : 'border-black/8 dark:border-white/8'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentTrack({
                          videoId: track.videoId,
                          title: track.title,
                          subtitle: `Saved favorite · ${track.videoId}`,
                        })
                      }
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg harbor-surface-subtle flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
                        <Play className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                          {track.title}
                        </div>
                        <div className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8] truncate">
                          {track.videoId}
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
