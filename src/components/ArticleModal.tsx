import { useEffect, useState } from 'react';
import {
  BellPlus,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { MODALITY_MAP, type NewsArticle, type SupportedLanguage } from '../shared/types.ts';
import { formatFullDate } from '../utils/formatters.ts';
import { UI_STRINGS } from '../utils/i18n.ts';
import { ArticleImage } from './ArticleImage.tsx';

interface ArticleModalProps {
  article: NewsArticle | null;
  language: SupportedLanguage;
  isSaved: boolean;
  hasKeywordAlert: boolean;
  translatedTitle?: string;
  translatedDescription?: string;
  isTranslating?: boolean;
  showingOriginal?: boolean;
  onToggleOriginal?: () => void;
  onClose: () => void;
  onToggleSave: (article: NewsArticle) => void;
  onAddKeywordAlert: (keyword: string) => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : null;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}?rel=0` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function ArticleModal({
  article,
  language,
  isSaved,
  hasKeywordAlert,
  translatedTitle,
  translatedDescription,
  isTranslating = false,
  showingOriginal = false,
  onToggleOriginal,
  onClose,
  onToggleSave,
  onAddKeywordAlert,
}: ArticleModalProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = UI_STRINGS[language];

  useEffect(() => {
    setVideoFailed(false);
    setCopied(false);
  }, [article?.id]);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const hasTranslation = Boolean(translatedTitle);
  const displayTitle =
    hasTranslation && !showingOriginal ? translatedTitle! : article.title;
  const displayDescription =
    hasTranslation && !showingOriginal && translatedDescription
      ? translatedDescription
      : article.description;

  const modalityMeta = MODALITY_MAP[article.modality];
  const youtubeEmbed = article.videoUrl
    ? getYouTubeEmbedUrl(article.videoUrl)
    : getYouTubeEmbedUrl(article.link);

  const shareText = `${displayTitle} — ArenaPress`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${article.link}`)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(article.link)}`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: displayTitle,
          text: displayDescription,
          url: article.link,
        });
        return;
      } catch {
        // User canceled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(article.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(article.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#131922] border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#131922]/95 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 truncate">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {modalityMeta.label[language]}
            </span>
            <span aria-hidden="true">·</span>
            <span>{article.competitionTag}</span>
            {article.videoUrl && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-blue-700 dark:text-blue-400">{t.videoBadge}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.sourceName}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModalAria}
            className="p-2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="aspect-video w-full bg-neutral-950 overflow-hidden">
          {youtubeEmbed ? (
            <iframe
              src={youtubeEmbed}
              title={displayTitle}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : article.videoUrl && !videoFailed ? (
            <video
              key={article.videoUrl}
              src={article.videoUrl}
              poster={article.imageUrl || article.fallbackImage}
              controls
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <ArticleImage
              src={article.imageUrl}
              fallbackSrc={article.fallbackImage}
              alt={displayTitle}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
              <span>{article.sourceName}</span>
              <span aria-hidden="true">·</span>
              <span>{formatFullDate(article.pubDate, language)}</span>
              {article.country.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{article.country[0]}</span>
                </>
              )}
              {(isTranslating || hasTranslation) && (
                <>
                  <span aria-hidden="true">·</span>
                  {isTranslating && !hasTranslation ? (
                    <span className="font-sans text-blue-700 dark:text-blue-400">
                      {t.translatingLabel}
                    </span>
                  ) : onToggleOriginal ? (
                    <button
                      type="button"
                      onClick={onToggleOriginal}
                      className="font-sans text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      {showingOriginal
                        ? t.viewTranslated
                        : `${t.translatedTag} · ${t.viewOriginal}`}
                    </button>
                  ) : null}
                </>
              )}
            </div>

            <h2
              id="article-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold leading-tight text-neutral-950 dark:text-neutral-50 text-balance"
            >
              {displayTitle}
            </h2>
          </div>

          <p className="text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
            {displayDescription}
          </p>

          {/* Actions & Social Share */}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(article)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'border-emerald-700 bg-emerald-700/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isSaved ? t.savedFavorite : t.saveFavorite}
              </button>

              <button
                type="button"
                disabled={hasKeywordAlert}
                onClick={() => onAddKeywordAlert(article.competitionTag)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  hasKeywordAlert
                    ? 'border-neutral-200 dark:border-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-default'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <BellPlus className="w-3.5 h-3.5" />
                {hasKeywordAlert
                  ? `${t.activeAlertCompetition}: ${article.competitionTag}`
                  : `${t.followCompetition} ${article.competitionTag}`}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {t.shareWhatsApp}
              </a>

              <a
                href={xShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-3.5 h-3.5" />
                X / Social
              </a>

              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t.linkCopied : t.copyLink}
              </button>

              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  type="button"
                  onClick={() => void handleNativeShare()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {t.shareMore}
                </button>
              )}
            </div>

            <div className="flex justify-end">
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {t.readSource}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
