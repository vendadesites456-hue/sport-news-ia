import { useEffect, useRef, useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface ArticleImageProps {
  src: string | null;
  fallbackSrc: string;
  alt: string;
  className?: string;
}

export function ArticleImage({ src, fallbackSrc, alt, className = '' }: ArticleImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'placeholder'>(
    src ? 'primary' : 'fallback'
  );
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setStage(src ? 'primary' : 'fallback');
  }, [src, fallbackSrc]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setStage((prev) => (prev === 'primary' ? 'fallback' : 'placeholder'));
    }
  }, [stage, src, fallbackSrc]);

  if (stage === 'placeholder') {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-neutral-200 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gamepad2 className="w-8 h-8 mb-2 opacity-60" />
        <span className="text-xs font-medium text-center line-clamp-2 max-w-[22ch]">{alt}</span>
      </div>
    );
  }

  const activeSrc = stage === 'primary' && src ? src : fallbackSrc;

  return (
    <img
      ref={imgRef}
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => {
        if (stage === 'primary') {
          setStage('fallback');
        } else {
          setStage('placeholder');
        }
      }}
      className={className}
    />
  );
}
