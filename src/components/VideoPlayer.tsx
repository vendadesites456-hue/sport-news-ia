import { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { ExternalLink, Maximize2, Minimize2, Sparkles } from 'lucide-react';
import type { SupportedLanguage } from '../shared/types.ts';
import { UI_STRINGS } from '../utils/i18n.ts';
import {
  classifyVideoSource,
  getEnhancedVideoPoster,
  type YouTubeQualityPreset,
} from '../utils/videoUtils.ts';
import { ArticleImage } from './ArticleImage.tsx';

interface VideoPlayerProps {
  videoUrl: string | null;
  articleLink: string;
  imageUrl: string | null;
  fallbackImage: string;
  title: string;
  language: SupportedLanguage;
  theaterMode: boolean;
  onToggleTheaterMode: () => void;
}

interface HlsQualityOption {
  index: number; // -1 = Auto HD
  label: string;
  height: number;
}

function formatResolutionBadge(width: number, height: number): string | null {
  const maxDim = Math.max(height, Math.round((width * 9) / 16));
  if (height >= 2160 || maxDim >= 2160) return '4K UHD';
  if (height >= 1080 || width >= 1920) return '1080p FHD';
  if (height >= 720 || width >= 1280) return '720p HD';
  if (height >= 480) return `${height}p`;
  return null;
}

export function VideoPlayer({
  videoUrl,
  articleLink,
  imageUrl,
  fallbackImage,
  title,
  language,
  theaterMode,
  onToggleTheaterMode,
}: VideoPlayerProps) {
  const t = UI_STRINGS[language];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [ytQuality, setYtQuality] = useState<YouTubeQualityPreset>('hd1080');
  const [hlsLevels, setHlsLevels] = useState<HlsQualityOption[]>([]);
  const [selectedHlsLevel, setSelectedHlsLevel] = useState<number>(-1);
  const [detectedBadge, setDetectedBadge] = useState<string | null>(null);
  const [mediaFailed, setMediaFailed] = useState(false);

  const classified = useMemo(
    () => classifyVideoSource(videoUrl, articleLink, ytQuality),
    [videoUrl, articleLink, ytQuality]
  );

  const poster = useMemo(
    () => getEnhancedVideoPoster(videoUrl, imageUrl, fallbackImage, articleLink),
    [videoUrl, imageUrl, fallbackImage, articleLink]
  );

  useEffect(() => {
    setMediaFailed(false);
    setDetectedBadge(null);
    setHlsLevels([]);
    setSelectedHlsLevel(-1);
  }, [videoUrl, articleLink]);

  // Attach hls.js for adaptive .m3u8 HD streams on Chrome/Edge/Firefox/Opera/Samsung Internet,
  // or native HLS on Safari/iOS.
  useEffect(() => {
    if (classified.kind !== 'hls' || !classified.src || mediaFailed) return;
    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        capLevelToPlayerSize: false, // Allow 1080p/4K even on compact screens
        startLevel: -1,
        abrEwmaDefaultEstimate: 8_000_000, // Prefer HD bitrate from the very first segment
        maxBufferLength: 30,
      });
      hlsRef.current = hls;

      hls.loadSource(classified.src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        const levels = data.levels || [];
        if (levels.length > 0) {
          // Pick highest resolution level initially for crisp HD playback
          let bestIdx = levels.length - 1;
          let bestPixels = 0;
          const options: HlsQualityOption[] = [];
          levels.forEach((lvl, idx) => {
            const h = lvl.height || 0;
            const w = lvl.width || 0;
            if (w * h >= bestPixels) {
              bestPixels = w * h;
              bestIdx = idx;
            }
            if (h > 0 && !options.some((o) => o.height === h)) {
              options.push({
                index: idx,
                height: h,
                label: h >= 1080 ? `${h}p FHD` : h >= 720 ? `${h}p HD` : `${h}p`,
              });
            }
          });

          options.sort((a, b) => b.height - a.height);
          setHlsLevels([{ index: -1, height: 9999, label: t.videoQualityAuto }, ...options]);

          // Start on highest HD level if available
          hls.currentLevel = bestIdx;
          hls.nextLevel = bestIdx;
          setSelectedHlsLevel(bestIdx);
          const bestHeight = levels[bestIdx]?.height || 0;
          const bestWidth = levels[bestIdx]?.width || 0;
          const badge = formatResolutionBadge(bestWidth, bestHeight);
          if (badge) setDetectedBadge(badge);
        }
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_evt, data) => {
        const lvl = hls.levels[data.level];
        if (lvl) {
          const badge = formatResolutionBadge(lvl.width || 0, lvl.height || 0);
          if (badge) setDetectedBadge(badge);
        }
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else {
            hls.destroy();
            setMediaFailed(true);
          }
        }
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }

    // Native HLS (Safari macOS / iOS / iPadOS)
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = classified.src;
      return;
    }

    setMediaFailed(true);
  }, [classified.kind, classified.src, mediaFailed, t.videoQualityAuto]);

  const handleSelectHlsQuality = (levelIdx: number) => {
    setSelectedHlsLevel(levelIdx);
    const hls = hlsRef.current;
    if (hls) {
      hls.currentLevel = levelIdx;
      hls.nextLevel = levelIdx;
    }
  };

  if (classified.kind === 'none') {
    return (
      <div className="aspect-video w-full bg-neutral-950 overflow-hidden">
        <ArticleImage
          src={poster.primary}
          fallbackSrc={poster.fallback}
          alt={title}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const qualityLabel =
    detectedBadge ||
    (classified.kind === 'youtube'
      ? ytQuality === 'hd1080'
        ? '1080p HD'
        : ytQuality === 'hd720'
          ? '720p HD'
          : 'Auto HD'
      : 'HD');

  return (
    <div className="w-full bg-neutral-950">
      <div className="aspect-video w-full bg-black overflow-hidden relative">
        {classified.kind === 'youtube' || classified.kind === 'embed' ? (
          <iframe
            key={classified.src}
            src={classified.src}
            title={title}
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        ) : !mediaFailed ? (
          <video
            ref={videoRef}
            key={classified.kind === 'mp4' ? classified.src : `hls-${classified.src}`}
            src={classified.kind === 'mp4' ? classified.src : undefined}
            poster={poster.primary || poster.fallback}
            controls
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              const badge = formatResolutionBadge(v.videoWidth, v.videoHeight);
              if (badge) setDetectedBadge(badge);
            }}
            onError={() => {
              if (classified.kind === 'mp4') {
                setMediaFailed(true);
              }
            }}
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <div className="relative w-full h-full">
            <ArticleImage
              src={poster.primary}
              fallbackSrc={poster.fallback}
              alt={title}
              className="w-full h-full object-cover opacity-65"
            />
            <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/45">
              <a
                href={videoUrl || articleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg shadow-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                {t.openVideoOriginal}
              </a>
            </div>
          </div>
        )}
      </div>

      {/* HD Video Quality & Theater Controls Bar */}
      <div className="px-4 sm:px-6 py-2 bg-neutral-900 text-neutral-200 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            {qualityLabel}
          </span>

          {classified.kind === 'youtube' && (
            <label className="inline-flex items-center gap-1.5 text-neutral-400">
              <span>{t.videoQualityLabel}:</span>
              <select
                aria-label={t.videoQualityLabel}
                value={ytQuality}
                onChange={(e) => setYtQuality(e.target.value as YouTubeQualityPreset)}
                className="bg-neutral-800 border border-neutral-700 text-neutral-100 rounded px-2 py-0.5 text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="hd1080">1080p Full HD</option>
                <option value="hd720">720p HD</option>
                <option value="auto">{t.videoQualityAuto}</option>
              </select>
            </label>
          )}

          {classified.kind === 'hls' && hlsLevels.length > 1 && (
            <label className="inline-flex items-center gap-1.5 text-neutral-400">
              <span>{t.videoQualityLabel}:</span>
              <select
                aria-label={t.videoQualityLabel}
                value={selectedHlsLevel}
                onChange={(e) => handleSelectHlsQuality(Number(e.target.value))}
                className="bg-neutral-800 border border-neutral-700 text-neutral-100 rounded px-2 py-0.5 text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {hlsLevels.map((opt) => (
                  <option key={opt.index} value={opt.index}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheaterMode}
            className="hidden sm:inline-flex items-center gap-1.5 text-neutral-300 hover:text-white transition-colors font-medium"
          >
            {theaterMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{t.normalView}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{t.theaterMode}</span>
              </>
            )}
          </button>

          <a
            href={videoUrl || articleLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-emerald-400 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t.openVideoOriginal}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
