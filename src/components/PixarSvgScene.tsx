import { useId, useMemo } from 'react';
import { ANIMATED_GND, BATCH1_SVG_MARKUP } from '../anim/batch1';
import { BATCH2_SVG_MARKUP } from '../anim/batch2';
import { BATCH3_SVG_MARKUP } from '../anim/batch3';
import { PIXAR_SVG_SCENES, type SvgOp } from '../utils/pixarSvgArt';

const ANIMATED_SVG_MARKUP: Record<string, string> = {
  ...BATCH1_SVG_MARKUP,
  ...BATCH2_SVG_MARKUP,
  ...BATCH3_SVG_MARKUP,
  rect: BATCH3_SVG_MARKUP.rectangle,
};

interface PixarSvgSceneProps {
  sceneKey: string;
  alt: string;
  className?: string;
}

export function PixarSvgScene({ sceneKey, alt, className = '' }: PixarSvgSceneProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const batchMarkup = ANIMATED_SVG_MARKUP[sceneKey];
  const ops: SvgOp[] = PIXAR_SVG_SCENES[sceneKey] ?? PIXAR_SVG_SCENES._orb;

  const animDelay = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < sceneKey.length; i++) {
      hash = (hash * 31 + sceneKey.charCodeAt(i)) % 300;
    }
    return `${(hash / 100).toFixed(2)}s`;
  }, [sceneKey]);

  const animatedHtml = useMemo(
    () => (batchMarkup ? `${ANIMATED_GND}<g class="bob">${batchMarkup}</g>` : ''),
    [batchMarkup]
  );

  const defs: Array<
    | { kind: 'radial'; id: string; c1: string; c2: string; c3: string }
    | { kind: 'linear'; id: string; c1: string; c2: string }
  > = [];

  let gradCounter = 0;
  const regRadial = (c1: string, c2: string, c3: string) => {
    const id = `${uid}-r${++gradCounter}`;
    defs.push({ kind: 'radial', id, c1, c2, c3 });
    return `url(#${id})`;
  };
  const regLinear = (c1: string, c2: string) => {
    const id = `${uid}-l${++gradCounter}`;
    defs.push({ kind: 'linear', id, c1, c2 });
    return `url(#${id})`;
  };

  const renderOp = (item: SvgOp, key: string) => {
    switch (item.op) {
      case 'e':
        return (
          <g key={key}>
            <ellipse cx={item.cx} cy={item.cy + 2} rx={item.rx * 1.12} ry={item.ry * 1.2} fill="#5B4FD6" opacity="0.08" />
            <ellipse cx={item.cx} cy={item.cy} rx={item.rx} ry={item.ry} fill="#3B2F6B" opacity="0.2" />
          </g>
        );
      case 'b': {
        const fill = regRadial(item.c1, item.c2, item.c3);
        const hx = item.cx - item.r * 0.33;
        const hy = item.cy - item.r * 0.45;
        return (
          <g key={key}>
            <circle cx={item.cx} cy={item.cy} r={item.r} fill={fill} />
            <ellipse
              cx={hx}
              cy={hy}
              rx={item.r * 0.31}
              ry={item.r * 0.19}
              fill="#FFFFFF"
              opacity="0.7"
              transform={`rotate(-26 ${hx} ${hy})`}
            />
            <circle cx={item.cx + item.r * 0.3} cy={item.cy - item.r * 0.46} r={item.r * 0.09} fill="#FFFFFF" opacity="0.5" />
          </g>
        );
      }
      case 'k': {
        const fill = regLinear(item.c1, item.c2);
        return (
          <g key={key} opacity={item.opacity ?? 1}>
            <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={item.rx} fill={fill} />
            <rect
              x={item.x + 3}
              y={item.y + 3}
              width={Math.max(2, item.w - 6)}
              height={Math.max(2, Number((item.h * 0.3).toFixed(1)))}
              rx={Number((item.rx * 0.55).toFixed(1))}
              fill="#FFFFFF"
              opacity="0.3"
            />
          </g>
        );
      }
      case 'c':
        return <circle key={key} cx={item.cx} cy={item.cy} r={item.r} fill={item.fill} opacity={item.opacity ?? 1} />;
      case 'p': {
        const fill = regLinear(item.c1, item.c2);
        return <path key={key} d={item.d} fill={fill} opacity={item.opacity ?? 1} />;
      }
      case 'l':
        return (
          <path
            key={key}
            d={item.d}
            stroke={item.stroke}
            strokeWidth={item.width ?? 5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={item.opacity ?? 1}
          />
        );
      case 't': {
        const fill = regLinear(item.c1, item.c2);
        return (
          <text
            key={key}
            x={item.x}
            y={item.y}
            textAnchor="middle"
            fontFamily="Baloo 2 Variable, Baloo 2, system-ui, sans-serif"
            fontSize={item.size}
            fontWeight="800"
            fill={fill}
          >
            {item.text}
          </text>
        );
      }
      case 'f': {
        const s = item.s;
        return (
          <g key={key}>
            <circle cx={item.cx - s} cy={item.cy} r={s * 0.42} fill="#33293F" />
            <circle cx={item.cx + s} cy={item.cy} r={s * 0.42} fill="#33293F" />
            <circle cx={item.cx - s + s * 0.15} cy={item.cy - s * 0.16} r={s * 0.15} fill="#FFFFFF" />
            <circle cx={item.cx + s + s * 0.15} cy={item.cy - s * 0.16} r={s * 0.15} fill="#FFFFFF" />
            <path
              d={`M${item.cx - s * 0.55} ${item.cy + s * 0.7}q${s * 0.55} ${s * 0.58} ${s * 1.1} 0`}
              stroke="#33293F"
              strokeWidth={s * 0.2}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        );
      }
      case 'h': {
        const fill = regRadial('#FFEBD8', '#F8C6A2', '#D4906A');
        const hx = item.cx - item.r * 0.33;
        const hy = item.cy - item.r * 0.45;
        return (
          <g key={key}>
            <circle cx={item.cx} cy={item.cy} r={item.r} fill={fill} />
            <ellipse
              cx={hx}
              cy={hy}
              rx={item.r * 0.31}
              ry={item.r * 0.19}
              fill="#FFFFFF"
              opacity="0.55"
              transform={`rotate(-26 ${hx} ${hy})`}
            />
          </g>
        );
      }
      case 'r': {
        const fill = regLinear(item.c1 ?? '#6B5680', item.c2 ?? '#33293F');
        const rad = item.r;
        const d = `M${item.cx - rad} ${item.cy - 2}c0-${rad * 0.85} ${rad * 0.45}-${rad * 1.25} ${rad}-${rad * 1.25}s${rad} ${rad * 0.4} ${rad} ${rad * 1.25}c0-${rad * 0.42}-${rad * 0.45}-${rad * 0.62}-${rad}-${rad * 0.62}s-${rad} ${rad * 0.2}-${rad} ${rad * 0.62}z`;
        return <path key={key} d={d} fill={fill} />;
      }
    }
  };

  if (batchMarkup) {
    return (
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={alt}
        className={`art ${className}`}
        style={{ '--bd': animDelay } as React.CSSProperties}
      >
        <defs>
          <radialGradient id={`${uid}-bg`} cx="45%" cy="30%" r="74%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.52" stopColor="#F7F2FF" />
            <stop offset="1" stopColor="#DCD2F5" />
          </radialGradient>
          <filter id={`${uid}-sh`} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#3B2F6B" floodOpacity="0.26" />
          </filter>
        </defs>
        <circle cx="100" cy="97" r="93" fill={`url(#${uid}-bg)`} />
        <g filter={`url(#${uid}-sh)`} dangerouslySetInnerHTML={{ __html: animatedHtml }} />
      </svg>
    );
  }

  const renderedOps = ops.map((op, i) => renderOp(op, `${uid}-op-${i}`));

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={alt}
      className={`art ${className}`}
      style={{ '--bd': animDelay } as React.CSSProperties}
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="45%" cy="30%" r="74%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.52" stopColor="#F7F2FF" />
          <stop offset="1" stopColor="#DCD2F5" />
        </radialGradient>
        <filter id={`${uid}-sh`} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#3B2F6B" floodOpacity="0.3" />
        </filter>
        {defs.map((d) =>
          d.kind === 'radial' ? (
            <radialGradient key={d.id} id={d.id} cx="32%" cy="22%" r="90%">
              <stop offset="0" stopColor={d.c1} />
              <stop offset="0.36" stopColor={d.c2} />
              <stop offset="1" stopColor={d.c3} />
            </radialGradient>
          ) : (
            <linearGradient key={d.id} id={d.id} x1="0.08" y1="0" x2="0.62" y2="1">
              <stop offset="0" stopColor={d.c1} />
              <stop offset="0.46" stopColor={d.c1} />
              <stop offset="1" stopColor={d.c2} />
            </linearGradient>
          )
        )}
      </defs>
      <circle cx="100" cy="97" r="93" fill={`url(#${uid}-bg)`} />
      <g className="bob" filter={`url(#${uid}-sh)`}>{renderedOps}</g>
    </svg>
  );
}
