const C = (x: number, y: number, r: number, f: string, a = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const E = (x: number, y: number, rx: number, ry: number, f: string, a = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
const R = (x: number, y: number, w: number, h: number, r: number, f: string, a = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
const P = (d: string, f: string, a = '') => `<path d="${d}" fill="${f}" ${a}/>`;
const L = (x1: number, y1: number, x2: number, y2: number, s: string, w: number, a = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${a}/>`;
const ST = 'stroke-linecap="round" stroke-linejoin="round"';

const sh = (x: number, y: number, rx: number, ry: number, rot = -24, o = 0.85) =>
  E(x, y, rx, ry, 'url(#gSheen)', `transform="rotate(${rot} ${x} ${y})" opacity="${o}"`);

const eye = (x: number, y: number, r: number) =>
  E(x, y, r * 0.92, r * 1.12, '#fff') +
  C(x, y + r * 0.08, r * 0.6, 'url(#gIris)') +
  C(x - r * 0.2, y - r * 0.22, r * 0.2, '#fff') +
  C(x + r * 0.24, y + r * 0.2, r * 0.1, '#fff', 'opacity=".9"');

const eyes = (x: number, y: number, g = 27, r = 8.5) =>
  `<g class="blink">${eye(x - g / 2, y, r)}${eye(x + g / 2, y, r)}</g>`;

const sm = (x: number, y: number, w = 16) =>
  P(`M${x - w / 2} ${y} Q${x} ${y + w * 0.62} ${x + w / 2} ${y}`, 'none', `stroke="#3A2E6E" stroke-width="3.4" ${ST}`);

const bl = (x: number, y: number, g = 44, o = 0.5) =>
  E(x - g / 2, y, 6, 3.5, '#FF7FA9', `opacity="${o}"`) +
  E(x + g / 2, y, 6, 3.5, '#FF7FA9', `opacity="${o}"`);

const face = (x: number, y: number, s = 1) =>
  eyes(x, y, 27 * s, 8.5 * s) + sm(x, y + 15 * s, 16 * s) + bl(x, y + 7 * s, 44 * s);

const spark = (x: number, y: number, s: number, o = 1) =>
  P(
    `M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`,
    '#fff',
    `opacity="${o}" class="twinkle"`
  );

const starD = (cx: number, cy: number, R1: number, r1: number) => {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r1 : R1;
    p += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' ';
  }
  return p + 'Z';
};

export const BATCH3_SVG_MARKUP: Record<string, string> = {
  robot:
    L(100, 44, 100, 28, 'url(#slateL)', 4) +
    C(100, 24, 7, 'url(#redB)', 'class="glowp"') +
    R(64, 44, 72, 50, 14, 'url(#skyL)') +
    C(60, 69, 5, 'url(#goldB)') +
    C(140, 69, 5, 'url(#goldB)') +
    R(74, 56, 52, 26, 10, '#171233') +
    `<g class="blink">` +
    C(88, 66, 7, '#7DF9FF') +
    C(112, 66, 7, '#7DF9FF') +
    `</g>` +
    P('M92,74 Q100,80 108,74', 'none', 'stroke="#7DF9FF" stroke-width="3" stroke-linecap="round"') +
    R(42, 104, 14, 40, 7, 'url(#skyD)') +
    R(144, 104, 14, 40, 7, 'url(#skyD)') +
    C(49, 150, 8, 'url(#slateB)') +
    C(151, 150, 8, 'url(#slateB)') +
    R(58, 100, 84, 58, 16, 'url(#blueL)') +
    R(74, 112, 52, 30, 9, '#E3F2FD', 'opacity=".95"') +
    C(86, 127, 5, 'url(#redB)') +
    C(100, 127, 5, 'url(#yellowB)') +
    C(114, 127, 5, 'url(#greenB)') +
    R(74, 158, 20, 14, 6, 'url(#slateL)') +
    R(106, 158, 20, 14, 6, 'url(#slateL)') +
    sh(78, 52, 14, 7, -12, 0.6),

  toycar:
    R(30, 92, 16, 7, 3, 'url(#redD)') +
    L(38, 99, 42, 106, 'url(#redD)', 4) +
    P(
      'M34,124 Q34,106 54,104 L64,102 Q76,80 100,80 Q124,80 134,102 L150,106 Q166,110 166,126 Q166,138 152,138 L48,138 Q34,138 34,124 Z',
      'url(#redL)'
    ) +
    R(76, 86, 48, 22, 9, '#B3E5FC') +
    L(100, 86, 100, 108, '#C62B22', 4) +
    `<g class="blink">` +
    C(88, 98, 5, '#2B2350') +
    C(112, 98, 5, '#2B2350') +
    `</g>` +
    C(86, 95, 1.8, '#fff') +
    C(110, 95, 1.8, '#fff') +
    sm(100, 122, 17) +
    C(160, 116, 5, 'url(#yellowB)') +
    C(40, 116, 5, 'url(#yellowB)') +
    C(64, 138, 15, '#2B2350') +
    C(64, 138, 7, '#B0BEC5') +
    C(64, 138, 2.5, '#607D8B') +
    C(136, 138, 15, '#2B2350') +
    C(136, 138, 7, '#B0BEC5') +
    C(136, 138, 2.5, '#607D8B') +
    sh(80, 86, 12, 6, -10, 0.7),

  circle: C(100, 108, 56, 'url(#redB)') + face(100, 110, 1) + sh(76, 84, 16, 22),

  square:
    R(48, 56, 104, 104, 22, 'url(#skyD)') +
    R(48, 48, 104, 104, 22, 'url(#skyL)') +
    R(56, 54, 88, 14, 7, 'url(#gGloss)') +
    face(100, 104, 1) +
    sh(74, 72, 14, 10, -18, 0.7),

  triangle:
    P('M100,55 Q110,55 116,67 L154,137 Q160,149 146,149 L54,149 Q40,149 46,137 L84,67 Q90,55 100,55 Z', 'url(#greenD)') +
    P('M100,48 Q110,48 116,60 L154,130 Q160,142 146,142 L54,142 Q40,142 46,130 L84,60 Q90,48 100,48 Z', 'url(#greenL)') +
    face(100, 112, 0.92) +
    sh(84, 76, 10, 14, -28, 0.7),

  star:
    P(
      starD(100, 112, 56, 26),
      'url(#goldD)',
      'stroke="url(#goldD)" stroke-width="13" stroke-linejoin="round" paint-order="stroke"'
    ) +
    P(
      starD(100, 105, 56, 26),
      'url(#goldL)',
      'stroke="url(#goldL)" stroke-width="13" stroke-linejoin="round" paint-order="stroke"'
    ) +
    face(100, 102, 0.92) +
    sh(78, 78, 12, 9, -20, 0.8) +
    spark(152, 60, 7, 0.9),

  heart:
    P('M100,158 C64,130 42,104 46,80 C50,58 80,54 100,78 C120,54 150,58 154,80 C158,104 136,130 100,158 Z', 'url(#magentaD)') +
    P('M100,152 C64,124 42,98 46,74 C50,52 80,48 100,72 C120,48 150,52 154,74 C158,98 136,124 100,152 Z', 'url(#magentaL)') +
    face(100, 96, 0.92) +
    sh(72, 72, 13, 10, -24, 0.8),

  rectangle:
    R(28, 80, 144, 72, 18, 'url(#orangeD)') +
    R(28, 72, 144, 72, 18, 'url(#orangeL)') +
    R(36, 78, 128, 13, 6, 'url(#gGloss)') +
    face(100, 110, 0.95) +
    sh(56, 90, 12, 9, -16, 0.7),

  shirt:
    P('M62,58 L82,48 Q100,60 118,48 L138,58 L156,86 L136,100 L136,152 Q100,162 64,152 L64,100 L44,86 Z', 'url(#skyL)') +
    P('M82,48 Q100,64 118,48 Q100,74 82,48 Z', '#E3F2FD') +
    L(64, 100, 64, 92, 'url(#skyD)', 3, 'opacity=".5"') +
    L(136, 100, 136, 92, 'url(#skyD)', 3, 'opacity=".5"') +
    face(100, 110, 0.92) +
    P(starD(76, 134, 9, 4), 'url(#goldL)') +
    sh(76, 66, 12, 8, -16, 0.6),

  hat:
    P('M52,108 Q52,52 100,52 Q148,52 148,108 Z', 'url(#redL)') +
    P(
      'M100,52 Q88,78 86,108 M100,52 Q112,78 114,108',
      'none',
      'stroke="url(#redD)" stroke-width="3" opacity=".45"'
    ) +
    C(100, 52, 7, 'url(#redD)') +
    E(104, 112, 60, 13, 'url(#redD)') +
    E(104, 109, 52, 7, '#fff', 'opacity=".22"') +
    face(100, 86, 0.88) +
    sh(74, 68, 12, 9, -18, 0.65),

  shoes:
    P(
      'M40,132 Q40,102 68,100 L92,96 Q106,94 118,106 L146,116 Q164,120 162,136 L162,142 L40,142 Z',
      'url(#skyL)'
    ) +
    P('M120,106 Q160,118 162,136 L162,142 L120,142 Z', '#E3F2FD') +
    R(44, 94, 26, 14, 7, 'url(#skyD)') +
    L(84, 102, 102, 108, '#fff', 4) +
    L(80, 110, 100, 116, '#fff', 4) +
    L(78, 118, 98, 124, '#fff', 4) +
    P('M56,130 Q100,136 128,122', 'none', 'stroke="#fff" stroke-width="5" opacity=".85" stroke-linecap="round"') +
    R(36, 140, 130, 16, 8, 'url(#whiteL)') +
    L(42, 148, 160, 148, 'url(#redL)', 4) +
    P(starD(56, 116, 8, 3.5), 'url(#goldL)') +
    sh(66, 104, 10, 6, -12, 0.6),

  socks:
    `<g transform="rotate(10 130 100)" opacity=".95">` +
    R(112, 52, 34, 64, 12, 'url(#tealL)') +
    P('M112,104 L146,104 L146,116 Q146,136 126,138 Q108,140 106,124 Q105,112 112,110 Z', 'url(#tealL)') +
    R(110, 46, 38, 16, 8, 'url(#whiteL)') +
    `</g>` +
    R(62, 48, 36, 68, 13, 'url(#magentaL)') +
    P('M62,104 L98,104 L98,118 Q98,140 76,142 Q56,144 54,126 Q53,112 62,110 Z', 'url(#magentaL)') +
    R(62, 60, 36, 10, 5, '#fff', 'opacity=".9"') +
    R(62, 80, 36, 10, 5, '#fff', 'opacity=".9"') +
    R(58, 42, 44, 18, 9, 'url(#whiteL)') +
    L(66, 44, 66, 58, '#D8D4CF', 2) +
    L(76, 44, 76, 58, '#D8D4CF', 2) +
    L(86, 44, 86, 58, '#D8D4CF', 2) +
    L(96, 44, 96, 58, '#D8D4CF', 2) +
    face(80, 104, 0.6) +
    sh(70, 120, 7, 9, -16, 0.6),

  dress:
    C(74, 58, 12, 'url(#magentaL)') +
    C(126, 58, 12, 'url(#magentaL)') +
    P('M76,54 L124,54 L130,92 Q158,148 146,156 Q100,168 54,156 Q42,148 70,92 Z', 'url(#magentaL)') +
    E(100, 54, 24, 8, '#FCE4EC') +
    R(70, 88, 60, 12, 6, '#fff', 'opacity=".92"') +
    [
      [80, 116],
      [120, 116],
      [100, 146],
      [70, 142],
      [130, 142],
    ]
      .map((p) => C(p[0], p[1], 3.5, '#fff', 'opacity=".85"'))
      .join('') +
    face(100, 122, 0.88) +
    sh(82, 70, 10, 8, -16, 0.6),

  trousers:
    R(56, 62, 88, 44, 12, 'url(#denimL)') +
    R(56, 96, 40, 62, 12, 'url(#denimL)') +
    R(104, 96, 40, 62, 12, 'url(#denimL)') +
    R(56, 52, 88, 20, 9, 'url(#denimD)') +
    C(100, 62, 4, 'url(#goldB)') +
    P('M62,76 Q74,86 86,78 M114,78 Q126,86 138,76', 'none', 'stroke="#9FB6E8" stroke-width="3" opacity=".8"') +
    R(56, 146, 40, 12, 6, '#9FB6E8') +
    R(104, 146, 40, 12, 6, '#9FB6E8') +
    L(92, 110, 92, 152, 'url(#denimD)', 2.5, 'opacity=".4"') +
    L(108, 110, 108, 152, 'url(#denimD)', 2.5, 'opacity=".4"') +
    face(100, 92, 0.78) +
    sh(70, 70, 10, 6, -12, 0.5),

  car:
    P(
      'M32,126 Q32,108 50,106 L60,104 Q70,78 100,78 Q130,78 140,104 L152,106 Q168,110 168,126 Q168,140 154,140 L46,140 Q32,140 32,126 Z',
      'url(#skyL)'
    ) +
    R(72, 84, 56, 24, 10, '#E1F5FE') +
    L(100, 84, 100, 108, 'url(#skyD)', 4) +
    `<g class="blink">` +
    C(86, 96, 5, '#2B2350') +
    C(114, 96, 5, '#2B2350') +
    `</g>` +
    C(84, 93, 1.8, '#fff') +
    C(112, 93, 1.8, '#fff') +
    sm(100, 124, 16) +
    C(162, 116, 5, 'url(#yellowB)') +
    C(38, 116, 5, 'url(#yellowB)') +
    R(106, 116, 11, 4, 2, '#E1F5FE') +
    C(62, 140, 16, '#2B2350') +
    C(62, 140, 8, '#CFD8DC') +
    C(62, 140, 3, '#78909C') +
    C(138, 140, 16, '#2B2350') +
    C(138, 140, 8, '#CFD8DC') +
    C(138, 140, 3, '#78909C') +
    sh(78, 84, 12, 6, -10, 0.7),

  bus:
    L(44, 80, 32, 74, 'url(#slateL)', 4) +
    R(24, 64, 10, 15, 4, 'url(#skyD)') +
    L(156, 80, 168, 74, 'url(#slateL)', 4) +
    R(166, 64, 10, 15, 4, 'url(#skyD)') +
    R(70, 38, 60, 16, 8, 'url(#whiteL)') +
    C(84, 46, 3, 'url(#redB)') +
    C(100, 46, 3, 'url(#yellowB)') +
    C(116, 46, 3, 'url(#greenB)') +
    R(44, 48, 112, 112, 22, 'url(#yellowL)') +
    R(50, 52, 100, 14, 7, '#fff', 'opacity=".5"') +
    R(56, 68, 88, 44, 12, '#B3E5FC') +
    R(60, 71, 80, 10, 5, '#fff', 'opacity=".5"') +
    `<g class="blink">` +
    C(80, 92, 7, '#2B2350') +
    C(120, 92, 7, '#2B2350') +
    `</g>` +
    C(77, 88, 2.4, '#fff') +
    C(117, 88, 2.4, '#fff') +
    P('M84,124 Q100,135 116,124', 'none', 'stroke="#3A2E6E" stroke-width="4" stroke-linecap="round"') +
    C(60, 132, 8, 'url(#goldB)') +
    C(140, 132, 8, 'url(#goldB)') +
    R(48, 146, 104, 14, 7, 'url(#slateL)') +
    R(52, 158, 24, 12, 6, '#2B2350') +
    R(124, 158, 24, 12, 6, '#2B2350') +
    bl(100, 116, 76, 0.4),

  bicycle:
    C(58, 128, 26, 'none', 'stroke="#2B2350" stroke-width="7"') +
    C(142, 128, 26, 'none', 'stroke="#2B2350" stroke-width="7"') +
    L(58, 104, 58, 152, '#B0BEC5', 2.5) +
    L(36, 116, 80, 140, '#B0BEC5', 2.5) +
    L(36, 140, 80, 116, '#B0BEC5', 2.5) +
    L(142, 104, 142, 152, '#B0BEC5', 2.5) +
    L(120, 116, 164, 140, '#B0BEC5', 2.5) +
    L(120, 140, 164, 116, '#B0BEC5', 2.5) +
    C(58, 128, 4, 'url(#slateB)') +
    C(142, 128, 4, 'url(#slateB)') +
    L(58, 128, 96, 92, 'url(#magentaL)', 7) +
    L(96, 92, 104, 128, 'url(#magentaL)', 7) +
    L(58, 128, 104, 128, 'url(#magentaL)', 7) +
    L(104, 128, 134, 88, 'url(#magentaL)', 7) +
    L(134, 88, 142, 128, 'url(#magentaL)', 7) +
    L(96, 92, 134, 88, 'url(#magentaL)', 7) +
    L(96, 92, 90, 76, 'url(#slateL)', 5) +
    R(76, 68, 28, 10, 5, '#2B2350') +
    L(134, 88, 140, 74, 'url(#slateL)', 5) +
    R(130, 66, 20, 8, 4, '#2B2350', 'transform="rotate(-12 140 70)"') +
    C(136, 70, 4, 'url(#goldB)') +
    C(104, 128, 9, '#2B2350') +
    L(104, 128, 115, 141, 'url(#slateL)', 4) +
    R(110, 138, 15, 6, 3, 'url(#slateL)') +
    spark(100, 58, 6, 0.8),

  train:
    C(56, 40, 10, '#CFD8DC', 'opacity=".85" class="steam"') +
    C(66, 28, 7, '#CFD8DC', 'opacity=".6" class="steam" style="animation-delay:.6s"') +
    C(76, 18, 5, '#CFD8DC', 'opacity=".45" class="steam" style="animation-delay:1.2s"') +
    R(48, 52, 18, 30, 5, 'url(#slateD)') +
    R(108, 52, 60, 12, 6, 'url(#redD)') +
    R(112, 58, 52, 72, 12, 'url(#redL)') +
    R(120, 66, 36, 26, 8, '#B3E5FC') +
    R(34, 84, 92, 46, 22, 'url(#skyL)') +
    R(58, 84, 10, 46, 5, 'url(#skyD)', 'opacity=".5"') +
    R(88, 84, 10, 46, 5, 'url(#skyD)', 'opacity=".5"') +
    C(40, 107, 21, '#ECEFF1', 'stroke="#B0BEC5" stroke-width="2"') +
    `<g class="blink">${eye(33, 102, 5.5)}${eye(47, 102, 5.5)}</g>` +
    sm(40, 112, 9) +
    P('M28,132 L46,132 L38,152 L20,152 Z', 'url(#amberL)') +
    C(52, 138, 14, '#2B2350') +
    C(52, 138, 6, '#B0BEC5') +
    C(84, 138, 14, '#2B2350') +
    C(84, 138, 6, '#B0BEC5') +
    C(132, 138, 17, '#2B2350') +
    C(132, 138, 7, '#B0BEC5') +
    L(52, 142, 84, 142, '#B0BEC5', 4) +
    sh(70, 90, 14, 7, -10, 0.6),

  boat:
    P(
      'M28,162 Q40,154 52,162 Q64,170 76,162',
      'none',
      'stroke="url(#skyL)" stroke-width="5" stroke-linecap="round" opacity=".8" class="sway"'
    ) +
    P(
      'M92,164 Q104,156 116,164 Q128,172 140,164 Q152,156 164,164',
      'none',
      'stroke="url(#skyL)" stroke-width="5" stroke-linecap="round" opacity=".8" class="sway" style="animation-delay:.7s"'
    ) +
    L(100, 118, 100, 40, '#8D6E63', 6) +
    P('M104,46 L104,112 L152,112 Q140,70 104,46 Z', 'url(#whiteL)') +
    `<g class="sway">` +
    P('M100,40 L124,46 L100,54 Z', 'url(#magentaL)') +
    `</g>` +
    P('M34,118 L166,118 L148,152 Q100,160 52,152 Z', 'url(#redL)') +
    P('M40,128 L160,128 L156,136 L44,136 Z', '#fff', 'opacity=".92"') +
    C(118, 144, 4, '#FFFDF8', 'opacity=".9"') +
    C(138, 142, 4, '#FFFDF8', 'opacity=".9"') +
    face(74, 138, 0.62) +
    sh(60, 122, 14, 5, -6, 0.6),

  aeroplane:
    P(
      'M14,116 L44,116',
      'none',
      'stroke="#B3E5FC" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9" opacity=".85" class="dash"'
    ) +
    P('M96,96 L74,64 Q72,58 80,62 L118,92 Z', 'url(#skyD)') +
    P('M44,96 L30,66 Q28,60 36,64 L58,92 Z', 'url(#magentaL)') +
    P('M40,104 Q40,92 56,92 L128,92 Q160,94 166,110 Q160,126 128,128 L56,128 Q40,128 40,116 Z', 'url(#whiteL)') +
    P('M132,94 Q158,96 164,108 L132,106 Z', 'url(#skyB)') +
    `<g class="blink">` +
    C(148, 100, 4.5, '#2B2350') +
    `</g>` +
    C(146, 98, 1.5, '#fff') +
    P('M142,118 Q150,123 158,116', 'none', 'stroke="#3A2E6E" stroke-width="3" stroke-linecap="round"') +
    C(78, 106, 5, '#90CAF9', 'stroke="#fff" stroke-width="2"') +
    C(96, 106, 5, '#90CAF9', 'stroke="#fff" stroke-width="2"') +
    C(114, 106, 5, '#90CAF9', 'stroke="#fff" stroke-width="2"') +
    P('M92,110 L64,148 Q60,154 68,152 L116,124 Z', 'url(#skyL)') +
    R(96, 132, 26, 13, 6.5, 'url(#slateL)') +
    E(96, 138, 4, 6, '#37474F') +
    sh(70, 96, 16, 5, -6, 0.7),
};
