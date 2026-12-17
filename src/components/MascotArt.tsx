import { useState } from 'react';
import { Sparkles } from 'lucide-react';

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
  alt: string;
  className?: string;
  fallbackEmoji?: string;
  eager?: boolean;
}

export function PixarIllustration({
  src,
  alt,
  className = '',
  fallbackEmoji = '✨',
  eager = false,
}: PixarIllustrationProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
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

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
