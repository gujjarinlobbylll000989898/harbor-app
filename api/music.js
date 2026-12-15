export default async function handler(req, res) {
  const query = String(req.query?.q || 'lofi chill beats').trim();
  if (!query) {
    return res.status(400).json({ error: 'Missing query' });
  }

  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      query + ' audio'
    )}`;
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Search upstream failed' });
    }

    const html = await response.text();
    const marker = 'var ytInitialData = ';
    const startIdx = html.indexOf(marker);
    if (startIdx === -1) {
      return res.status(200).json({ tracks: [] });
    }

    const jsonStart = startIdx + marker.length;
    const jsonEnd = html.indexOf(';</script>', jsonStart);
    if (jsonEnd === -1) {
      return res.status(200).json({ tracks: [] });
    }

    const rawData = JSON.parse(html.slice(jsonStart, jsonEnd));
    const sections =
      rawData?.contents?.twoColumnSearchResultsRenderer?.primaryContents
        ?.sectionListRenderer?.contents || [];

    const tracks = [];
    for (const section of sections) {
      const items = section?.itemSectionRenderer?.contents || [];
      for (const entry of items) {
        const video = entry?.videoRenderer;
        if (!video) continue;

        const videoKey = video?.videoId;
        const title = video?.title?.runs?.[0]?.text;
        const artist = video?.ownerText?.runs?.[0]?.text || 'YouTube Audio';
        const duration = video?.lengthText?.simpleText || 'Full';
        const thumbs = video?.thumbnail?.thumbnails || [];
        const artworkUrl = thumbs.length > 0 ? thumbs[thumbs.length - 1]?.url : '';

        // Skip livestreams without duration
        if (videoKey && title && video?.lengthText?.simpleText) {
          tracks.push({
            videoKey,
            title,
            artist,
            duration,
            artworkUrl,
          });
        }
        if (tracks.length >= 20) break;
      }
      if (tracks.length >= 20) break;
    }

    return res.status(200).json({ tracks });
  } catch (err) {
    return res.status(500).json({ error: 'Music search failed' });
  }
}
