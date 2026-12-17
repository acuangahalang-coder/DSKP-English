import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { PixarSvgScene } from './PixarSvgScene';

export function WaveBackdrop() {
  return (
    <svg
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-55"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 620C220 560 380 700 620 660s420-180 820-120v360H0z"
        fill="#FFFFFF"
        opacity="0.35"
      />
      <path
        d="M0 720C260 660 460 800 760 750s460-140 680-90v250H0z"
        fill="#FFFFFF"
        opacity="0.3"
      />
    </svg>
  );
}

export function StarArt({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="star-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset="1" stopColor="#FFB13C" />
        </linearGradient>
      </defs>
      <path
        d="m60 16 13 27 30 4-22 21 6 30-27-15-27 15 6-30-22-21 30-4z"
        fill="url(#star-grad)"
      />
      <circle cx="50" cy="56" r="4" fill="#3B2F4C" />
      <circle cx="70" cy="56" r="4" fill="#3B2F4C" />
      <path
        d="M52 66q8 7 16 0"
        stroke="#3B2F4C"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="42" cy="64" r="4.6" fill="#FF9EBB" opacity="0.65" />
      <circle cx="78" cy="64" r="4.6" fill="#FF9EBB" opacity="0.65" />
    </svg>
  );
}

interface PixarIllustrationProps {
  src: string;
  svgKey?: string;
  fallbackSrc?: string;
  fallbackSvgKey?: string;
  alt: string;
  className?: string;
  fallbackEmoji?: string;
  eager?: boolean;
}

type FallbackStage = 'primary' | 'fallbackSrc' | 'fallbackSvg' | 'emoji';

export function PixarIllustration({
  src,
  svgKey,
  fallbackSrc,
  fallbackSvgKey,
  alt,
  className = '',
  fallbackEmoji = '✨',
  eager = false,
}: PixarIllustrationProps) {
  const [stage, setStage] = useState<FallbackStage>('primary');

  useEffect(() => {
    setStage('primary');
  }, [src, svgKey, fallbackSrc, fallbackSvgKey]);

  if (svgKey) {
    return (
      <div className={`grid place-items-center bg-[#F3EEFF] ${className}`}>
        <PixarSvgScene sceneKey={svgKey} alt={alt} className="h-full w-full" />
      </div>
    );
  }

  const activeSrc =
    stage === 'primary' ? src : stage === 'fallbackSrc' ? (fallbackSrc ?? '') : '';

  const resolvedSvgFallback = fallbackSvgKey ?? svgKey;

  if (!activeSrc || stage === 'fallbackSvg' || stage === 'emoji') {
    if (stage !== 'emoji' && resolvedSvgFallback) {
      return (
        <div className={`grid place-items-center bg-[#F3EEFF] ${className}`}>
          <PixarSvgScene sceneKey={resolvedSvgFallback} alt={alt} className="h-full w-full" />
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid place-items-center bg-gradient-to-br from-[#EDE9FE] via-[#FFF0E1] to-[#E6F3FE] text-3xl ${className}`}
      >
        <span aria-hidden="true" className="flex flex-col items-center gap-1">
          <span>{fallbackEmoji}</span>
          <Sparkles className="h-4 w-4 text-[var(--vi)]" />
        </span>
      </div>
    );
  }

  const isFluentPng = /_3d(?:_default)?\.png$/i.test(activeSrc);
  const keepTransparent = className.includes('bg-transparent');
  const fitClass = isFluentPng
    ? `object-contain ${keepTransparent ? '' : 'p-1.5 bg-[#F6F2FF]'} drop-shadow-[0_6px_8px_rgba(43,35,80,0.22)]`
    : 'object-cover';

  const handleError = () => {
    if (stage === 'primary' && fallbackSrc) {
      setStage('fallbackSrc');
    } else if (resolvedSvgFallback) {
      setStage('fallbackSvg');
    } else {
      setStage('emoji');
    }
  };

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={handleError}
      className={`${fitClass} ${className}`}
    />
  );
}

interface WordStageShowcaseProps {
  src: string;
  svgKey?: string;
  fallbackSrc?: string;
  fallbackSvgKey?: string;
  alt: string;
  fallbackEmoji?: string;
  size?: 'lg' | 'md';
}

export function WordStageShowcase({
  src,
  svgKey,
  fallbackSrc,
  fallbackSvgKey,
  alt,
  fallbackEmoji = '✨',
  size = 'lg',
}: WordStageShowcaseProps) {
  const sizeClass =
    size === 'lg'
      ? 'w-[204px] sm:w-[244px]'
      : 'w-[152px] sm:w-[176px]';

  return (
    <div
      data-testid="word-stage-showcase"
      className={`relative mx-auto mb-3.5 grid aspect-square place-items-center ${sizeClass}`}
    >
      {/* Glowing pastel circular stage ring */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F1EBFF 58%, #DED4FA 100%)',
          boxShadow:
            'inset 0 -10px 26px rgb(124 111 240 / 0.16), 0 18px 40px -18px rgb(90 76 180 / 0.46)',
        }}
      >
        <div className="absolute inset-[9px] rounded-full border-2 border-dashed border-[#7C6FF0]/22" />
      </div>

      {/* Floating sparkles matching study stage */}
      <span
        aria-hidden="true"
        className="animate-sparkle-float pointer-events-none absolute top-[10%] -left-1 z-20 text-lg sm:text-xl select-none"
      >
        ✨
      </span>
      <span
        aria-hidden="true"
        className="animate-sparkle-float pointer-events-none absolute -right-0.5 bottom-[14%] z-20 text-lg sm:text-xl select-none"
        style={{ animationDelay: '-2.5s' }}
      >
        ⭐
      </span>

      {/* Circular 3D Disney Pixar / Fluent 3D / Animated SVG Word Illustration */}
      <div className="animate-stage-bob relative z-10 h-[84%] w-[84%] overflow-hidden rounded-full bg-gradient-to-b from-white to-[#F3EEFF] shadow-[0_8px_22px_-10px_rgb(90_76_180_/_0.35)] ring-4 ring-white/85">
        <PixarIllustration
          src={src}
          svgKey={svgKey}
          fallbackSrc={fallbackSrc}
          fallbackSvgKey={fallbackSvgKey}
          alt={alt}
          fallbackEmoji={fallbackEmoji}
          eager
          className="h-full w-full rounded-full"
        />
      </div>
    </div>
  );
}
