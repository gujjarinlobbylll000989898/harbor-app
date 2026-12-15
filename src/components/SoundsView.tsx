async function searchMusicTracks(query: string): Promise<AudioTrack[]> {
  const encoded = encodeURIComponent(query.trim());
  const host = await getAudiusHost();

  const [audiusRes, itunesRes] = await Promise.allSettled([
    fetch(`${host}/v1/tracks/search?query=${encoded}&app_name=harbor`).then((r) => {
      if (!r.ok) throw new Error(`Audius HTTP ${r.status}`);
      return r.json();
    }),
    fetch(`https://itunes.apple.com/search?term=${encoded}&media=music&limit=10`).then((r) => {
      if (!r.ok) throw new Error(`iTunes HTTP ${r.status}`);
      return r.json();
    }),
  ]);

  const tracks: AudioTrack[] = [];

  // 1. Full-length tracks from Audius first
  if (audiusRes.status === 'fulfilled' && Array.isArray(audiusRes.value?.data)) {
    for (const item of audiusRes.value.data.slice(0, 10)) {
      if (typeof item?.id === 'string' && typeof item?.title === 'string') {
        const streamUrl = `${host}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=harbor`;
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

  // 2. Popular songs fallback from iTunes (Bollywood / Pop)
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

  return tracks;
}
