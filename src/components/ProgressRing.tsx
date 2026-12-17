interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
}

export function ProgressRing({
  percent,
  size = 46,
  strokeWidth = 5,
  accentColor = 'var(--vi)',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      aria-label={`Kemajuan ${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EFEBFD"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={clamped >= 80 ? 'var(--gr)' : accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>
      <span
        className={`tabular-nums font-display absolute font-extrabold text-[var(--ink)] ${
          size >= 120 ? 'text-[30px]' : size > 60 ? 'text-[15px]' : 'text-[11px]'
        }`}
      >
        {clamped}%
      </span>
    </div>
  );
}
