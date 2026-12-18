export type YouTubeQualityPreset = 'hd1080' | 'hd720' | 'auto';

export type VideoSourceKind = 'youtube' | 'embed' | 'hls' | 'mp4' | 'none';

export interface ClassifiedVideoSource {
  kind: VideoSourceKind;
  src: string;
  youtubeId: string | null;
}

export function extractYouTubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const watchId = parsed.searchParams.get('v');
      if (watchId) return watchId.trim();
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live') &&
        segments[1]
      ) {
        return segments[1].trim();
      }
      return null;
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0]?.trim();
      return id || null;
    }
    return null;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(
  url: string,
  quality: YouTubeQualityPreset = 'hd1080'
): string | null {
  const id = extractYouTubeId(url);
  if (!id) return null;
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    hd: '1',
  });
  if (quality !== 'auto') {
    params.set('vq', quality);
  }
  return `https://www.youtube.com/embed/${encodeURIComponent(id)}?${params.toString()}`;
}

export function getYouTubeMaxResPoster(url: string | null | undefined): string | null {
  const id = extractYouTubeId(url);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/maxresdefault.jpg`;
}

export function getEnhancedVideoPoster(
  videoUrl: string | null | undefined,
  imageUrl: string | null,
  fallbackImage: string,
  articleLink?: string
): { primary: string | null; fallback: string } {
  const ytPoster =
    getYouTubeMaxResPoster(videoUrl) || getYouTubeMaxResPoster(articleLink);
  if (ytPoster) {
    return {
      primary: ytPoster,
      fallback: imageUrl || fallbackImage,
    };
  }
  return {
    primary: imageUrl,
    fallback: fallbackImage,
  };
}

export function classifyVideoSource(
  videoUrl: string | null | undefined,
  articleLink?: string,
  ytQuality: YouTubeQualityPreset = 'hd1080'
): ClassifiedVideoSource {
  const candidate = (videoUrl || '').trim();
  const ytFromVideo = candidate ? getYouTubeEmbedUrl(candidate, ytQuality) : null;
  if (ytFromVideo) {
    return {
      kind: 'youtube',
      src: ytFromVideo,
      youtubeId: extractYouTubeId(candidate),
    };
  }

  const ytFromLink = articleLink ? getYouTubeEmbedUrl(articleLink, ytQuality) : null;
  if (ytFromLink && !candidate) {
    return {
      kind: 'youtube',
      src: ytFromLink,
      youtubeId: extractYouTubeId(articleLink),
    };
  }

  if (!candidate) {
    return { kind: 'none', src: '', youtubeId: null };
  }

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();
    const pathLower = parsed.pathname.toLowerCase();

    // Vimeo -> HD 1080p embed
    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) {
        return {
          kind: 'embed',
          src: `https://player.vimeo.com/video/${id}?quality=1080p&dnt=1&title=0&byline=0`,
          youtubeId: null,
        };
      }
    }

    // Dailymotion -> embed player
    if (host.includes('dailymotion.com') || host === 'dai.ly') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const id = host === 'dai.ly' ? parts[0] : parts[parts.indexOf('video') + 1];
      if (id) {
        return {
          kind: 'embed',
          src: `https://geo.dailymotion.com/player.html?video=${encodeURIComponent(id)}`,
          youtubeId: null,
        };
      }
    }

    // Direct HLS adaptive stream (.m3u8)
    if (pathLower.endsWith('.m3u8') || parsed.searchParams.get('format') === 'm3u8') {
      return { kind: 'hls', src: candidate, youtubeId: null };
    }

    // Direct MP4 / WebM / MOV / M4V
    if (/\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(candidate)) {
      return { kind: 'mp4', src: candidate, youtubeId: null };
    }

    // Known embed URLs (vodgc, tntsports .shtml, generic /embed paths)
    if (
      pathLower.includes('/embed') ||
      pathLower.endsWith('.shtml') ||
      host.startsWith('player.') ||
      host.includes('vodgc.net')
    ) {
      return { kind: 'embed', src: candidate, youtubeId: null };
    }

    // Fox News video pages -> Fox embed player
    const foxMatch = candidate.match(/foxnews\.com\/video\/(\d+)/i);
    if (foxMatch?.[1]) {
      return {
        kind: 'embed',
        src: `https://video.foxnews.com/v/video-embed.html?video_id=${foxMatch[1]}`,
        youtubeId: null,
      };
    }

    // Default direct stream attempt
    return { kind: 'mp4', src: candidate, youtubeId: null };
  } catch {
    return { kind: 'none', src: '', youtubeId: null };
  }
}
