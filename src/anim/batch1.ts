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

export const ANIMATED_GND = E(100, 177, 52, 9, 'url(#gSh)');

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

const starD = (cx: number, cy: number, R1: number, r1: number) => {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r1 : R1;
    p += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' ';
  }
  return p + 'Z';
};

export const BATCH1_SVG_MARKUP: Record<string, string> = {
  chair:
    R(74, 124, 10, 36, 5, 'url(#amberD)') +
    R(116, 124, 10, 36, 5, 'url(#amberD)') +
    R(61, 41, 88, 62, 18, 'url(#amberD)') +
    R(56, 36, 88, 62, 18, 'url(#amberL)') +
    R(66, 46, 68, 42, 12, 'url(#yellowL)', 'opacity=".55"') +
    face(100, 64, 0.8) +
    R(52, 110, 104, 24, 11, 'url(#amberD)') +
    R(48, 104, 104, 24, 11, 'url(#amberL)') +
    R(52, 106, 96, 8, 4, 'url(#gGloss)') +
    R(56, 128, 12, 42, 6, 'url(#amberL)') +
    R(132, 128, 12, 42, 6, 'url(#amberL)') +
    sh(74, 48, 16, 10, -18, 0.6),

  desk:
    R(52, 108, 10, 54, 5, 'url(#amberD)') +
    R(138, 108, 10, 54, 5, 'url(#amberD)') +
    P('M62,60 L106,54 L110,80 L66,86 Z', 'url(#redL)') +
    L(70, 66, 100, 61, '#fff', 3, 'opacity=".8"') +
    R(112, 68, 46, 9, 4, 'url(#yellowL)', 'transform="rotate(6 135 72)"') +
    P('M156,68 L166,73 L157,79 Z', 'url(#crustL)', 'transform="rotate(6 135 72)"') +
    R(34, 92, 140, 20, 9, 'url(#amberD)') +
    R(30, 84, 140, 22, 10, 'url(#amberL)') +
    R(36, 87, 128, 7, 4, 'url(#gGloss)') +
    R(44, 106, 13, 62, 6, 'url(#amberL)') +
    R(143, 106, 13, 62, 6, 'url(#amberL)') +
    eyes(100, 116, 24, 6) +
    sm(100, 124, 12),

  rubber:
    P('M48,92 L70,66 L172,66 L150,92 Z', 'url(#pinkL)') +
    P('M48,92 L70,66 L172,66 L150,92 Z', '#fff', 'opacity=".28"') +
    P('M150,92 L172,66 L172,120 L150,146 Z', 'url(#pinkD)') +
    R(48, 92, 102, 54, 12, 'url(#pinkL)') +
    R(48, 118, 102, 28, 10, '#FFFDF8') +
    L(62, 138, 76, 124, 'url(#skyL)', 5) +
    L(84, 138, 98, 124, 'url(#skyL)', 5) +
    L(106, 138, 120, 124, 'url(#skyL)', 5) +
    L(128, 138, 140, 126, 'url(#skyL)', 5) +
    face(99, 104, 0.72) +
    sh(90, 74, 22, 7, -16, 0.7),

  ruler:
    `<g transform="rotate(-6 100 110)">` +
    R(27, 96, 150, 42, 10, 'url(#yellowD)') +
    R(25, 90, 150, 42, 10, 'url(#yellowL)') +
    R(30, 93, 140, 8, 4, 'url(#gGloss)') +
    Array.from({ length: 11 }, (_, i) =>
      L(37 + i * 13, 90, 37 + i * 13, 90 + (i % 2 ? 10 : 16), '#7A5A00', 3, 'opacity=".7"')
    ).join('') +
    face(100, 119, 0.72) +
    `</g>`,

  notebook:
    R(58, 52, 102, 124, 12, '#F7F4EE') +
    R(48, 44, 104, 128, 14, 'url(#skyL)') +
    R(48, 44, 20, 128, 10, 'url(#skyD)') +
    [58, 80, 102, 124, 146]
      .map((y) => E(52, y, 11, 4, 'none', 'stroke="#ECEFF1" stroke-width="3.5"'))
      .join('') +
    R(74, 64, 62, 34, 8, '#FFFDF8') +
    L(82, 74, 128, 74, '#B0BEC5', 3) +
    L(82, 84, 120, 84, '#B0BEC5', 3) +
    face(104, 132, 0.82) +
    sh(120, 52, 20, 8, -12, 0.5),

  pencilcase:
    R(34, 92, 132, 66, 30, 'url(#magentaD)') +
    R(34, 84, 132, 66, 30, 'url(#magentaL)') +
    P('M40,96 Q100,78 160,96', 'none', 'stroke="#FFE082" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 6"') +
    C(160, 96, 6, 'url(#goldB)') +
    R(157, 100, 7, 14, 3, 'url(#goldL)') +
    P(starD(56, 128, 12, 5), 'url(#yellowL)') +
    face(104, 122, 0.88) +
    sh(72, 92, 22, 9, -14, 0.6),

  cat:
    P('M55,78 Q50,36 80,52 Q66,60 63,80 Z', 'url(#orangeL)') +
    P('M145,78 Q150,36 120,52 Q134,60 137,80 Z', 'url(#orangeL)') +
    P('M60,72 Q58,48 76,56 Q66,62 64,74 Z', 'url(#pinkL)') +
    P('M140,72 Q142,48 124,56 Q134,62 136,74 Z', 'url(#pinkL)') +
    C(100, 110, 54, 'url(#orangeB)') +
    R(84, 60, 8, 16, 4, 'url(#orangeD)', 'opacity=".55"') +
    R(96, 56, 8, 18, 4, 'url(#orangeD)', 'opacity=".55"') +
    R(108, 60, 8, 16, 4, 'url(#orangeD)', 'opacity=".55"') +
    eyes(100, 102, 30, 9) +
    P('M95,116 L105,116 L100,122 Z', '#E8756B') +
    P('M100,122 Q100,129 92,130 M100,122 Q100,129 108,130', 'none', `stroke="#3A2E6E" stroke-width="3" ${ST}`) +
    L(36, 104, 58, 108, '#8A5A2B', 2.5, 'opacity=".55"') +
    L(36, 116, 58, 114, '#8A5A2B', 2.5, 'opacity=".55"') +
    L(142, 108, 164, 104, '#8A5A2B', 2.5, 'opacity=".55"') +
    L(142, 114, 164, 116, '#8A5A2B', 2.5, 'opacity=".55"') +
    bl(100, 114, 62) +
    sh(78, 86, 14, 20),

  dog:
    R(38, 68, 26, 60, 13, 'url(#brownD)', 'transform="rotate(14 51 98)"') +
    R(136, 68, 26, 60, 13, 'url(#brownD)', 'transform="rotate(-14 149 98)"') +
    C(100, 108, 52, 'url(#tanB)') +
    C(116, 98, 17, '#A1795C', 'opacity=".4"') +
    E(100, 127, 24, 17, 'url(#whiteL)') +
    E(100, 120, 8, 6, '#4E3423') +
    sm(100, 130, 14) +
    R(95, 133, 10, 9, 5, '#FF8FA3') +
    eyes(100, 97, 30, 8.5) +
    C(84, 84, 3, '#7A5233') +
    C(116, 84, 3, '#7A5233') +
    bl(100, 110, 62) +
    sh(78, 84, 13, 18),

  bird:
    P('M54,120 L28,106 L36,124 L26,138 L56,134 Z', 'url(#skyD)') +
    C(100, 112, 46, 'url(#skyB)') +
    E(100, 130, 26, 19, '#E3F2FD', 'opacity=".95"') +
    `<g class="sway">` +
    E(76, 116, 16, 25, 'url(#skyL)', 'transform="rotate(20 76 116)"') +
    `</g>` +
    P('M94,62 Q90,46 100,44 Q102,54 100,64 Z', 'url(#skyD)') +
    P('M104,62 Q108,44 118,46 Q114,58 108,64 Z', 'url(#skyD)') +
    eyes(100, 98, 26, 8) +
    P('M92,110 L100,104 L108,110 L100,119 Z', 'url(#amberL)') +
    bl(100, 108, 50) +
    L(88, 158, 88, 168, '#EF8F00', 4) +
    L(112, 158, 112, 168, '#EF8F00', 4) +
    sh(80, 86, 12, 16),

  fish:
    P('M146,110 L176,90 L169,110 L176,130 Z', 'url(#orangeL)', 'stroke="#2B2350" stroke-width="2" stroke-opacity=".35"') +
    E(100, 110, 52, 38, 'url(#orangeB)') +
    P('M70,76 Q60,110 70,144 L84,144 Q76,110 84,76 Z', '#FFFDF8') +
    P('M112,78 Q106,110 112,142 L124,140 Q118,110 124,80 Z', '#FFFDF8') +
    P('M84,74 Q100,56 118,74 Z', 'url(#orangeD)') +
    E(96, 126, 10, 6, 'url(#orangeD)', 'transform="rotate(-18 96 126)"') +
    `<g class="blink">${eye(66, 100, 10)}</g>` +
    P('M46,114 Q52,117 46,121', 'none', `stroke="#3A2E6E" stroke-width="3" ${ST}`) +
    C(38, 84, 4, '#B3E5FC', 'opacity=".85" class="rise"') +
    C(32, 70, 3, '#B3E5FC', 'opacity=".7" class="rise" style="animation-delay:.8s"') +
    bl(70, 112, 32, 0.4) +
    sh(80, 88, 16, 10, -16, 0.7),

  rabbit:
    `<g transform="rotate(-8 83 59)">` +
    R(72, 26, 22, 66, 11, 'url(#whiteL)') +
    R(78, 34, 10, 48, 5, 'url(#pinkL)', 'opacity=".85"') +
    `</g><g transform="rotate(8 117 59)">` +
    R(106, 26, 22, 66, 11, 'url(#whiteL)') +
    R(112, 34, 10, 48, 5, 'url(#pinkL)', 'opacity=".85"') +
    `</g>` +
    C(100, 116, 48, 'url(#whiteB)') +
    eyes(100, 108, 28, 8.5) +
    P('M96,121 L104,121 L100,126 Z', '#F48FB1') +
    P('M100,126 L100,132 M100,132 Q94,137 89,132 M100,132 Q106,137 111,132', 'none', `stroke="#3A2E6E" stroke-width="3" ${ST}`) +
    R(94, 133, 12, 10, 3, '#FFFDF8', 'stroke="#D8D4CF" stroke-width="1.5"') +
    L(100, 133, 100, 143, '#D8D4CF', 1.5) +
    bl(100, 118, 58) +
    sh(78, 94, 13, 17),

  elephant:
    E(50, 106, 27, 35, 'url(#grayL)') +
    E(150, 106, 27, 35, 'url(#grayL)') +
    E(52, 108, 16, 23, 'url(#pinkL)', 'opacity=".5"') +
    E(148, 108, 16, 23, 'url(#pinkL)', 'opacity=".5"') +
    C(100, 104, 50, 'url(#grayB)') +
    P('M100,118 C100,142 112,152 126,148 C136,145 138,133 130,131', 'none', 'stroke="url(#grayL)" stroke-width="15" stroke-linecap="round"') +
    P('M98,118 C98,140 110,148 124,145', 'none', 'stroke="#F4F6F7" stroke-width="4" stroke-linecap="round" opacity=".55"') +
    eyes(100, 94, 30, 8.5) +
    P('M88,58 Q92,50 96,58 M98,54 Q102,46 106,54 M108,58 Q112,50 116,58', 'none', 'stroke="#8FA3AD" stroke-width="3.5" stroke-linecap="round"') +
    bl(100, 106, 62) +
    sh(78, 80, 14, 18),

  apple:
    P('M100,62 Q97,46 106,38', 'none', 'stroke="#7A5233" stroke-width="6" stroke-linecap="round"') +
    `<g class="sway">` +
    P('M104,54 Q130,34 144,50 Q130,66 104,54 Z', 'url(#greenL)') +
    `</g>` +
    P('M100,66 C70,52 40,72 42,108 C44,146 74,166 100,160 C126,166 156,146 158,108 C160,72 130,52 100,66 Z', 'url(#redB)') +
    face(100, 116, 1) +
    sh(74, 88, 15, 23),

  banana:
    P('M44,102 Q100,172 158,96', 'none', 'stroke="url(#yellowL)" stroke-width="30" stroke-linecap="round"') +
    P('M48,96 Q100,158 154,90', 'none', 'stroke="#FFF9C4" stroke-width="7" stroke-linecap="round" opacity=".8"') +
    C(44, 102, 6, 'url(#brownL)') +
    C(158, 96, 6, 'url(#brownL)') +
    face(100, 132, 0.82),

  orange:
    P('M100,62 Q98,50 104,44', 'none', 'stroke="#7A5233" stroke-width="5" stroke-linecap="round"') +
    `<g class="sway">` +
    P('M102,56 Q124,38 136,52 Q124,66 102,56 Z', 'url(#greenL)') +
    `</g>` +
    C(100, 112, 52, 'url(#orangeB)') +
    [
      [70, 90],
      [86, 74],
      [128, 84],
      [140, 110],
      [126, 142],
      [76, 140],
      [62, 118],
      [104, 158],
    ]
      .map((p) => C(p[0], p[1], 2, '#E65100', 'opacity=".35"'))
      .join('') +
    face(100, 114, 1) +
    sh(76, 88, 15, 21),

  grapes:
    P('M100,54 Q98,42 106,34', 'none', 'stroke="#7A5233" stroke-width="5" stroke-linecap="round"') +
    `<g class="sway">` +
    P('M102,52 Q128,32 140,48 Q126,64 102,52 Z', 'url(#greenL)') +
    `</g>` +
    [
      [64, 88],
      [136, 88],
      [100, 80],
      [82, 118],
      [118, 118],
      [100, 148],
      [100, 114],
    ]
      .map((p) => C(p[0], p[1], 19, 'url(#purpleB)') + sh(p[0] - 6, p[1] - 7, 6, 8, -20, 0.7))
      .join('') +
    face(100, 114, 0.62),

  watermelon:
    P('M30,96 A70,70 0 0 0 170,96 Z', 'url(#greenL)') +
    P('M38,96 A62,62 0 0 0 162,96 Z', '#C5E1A5') +
    P('M46,96 A54,54 0 0 0 154,96 Z', 'url(#redB)') +
    R(30, 90, 140, 7, 3, '#A5D6A7', 'opacity=".9"') +
    [
      [66, 110, -14],
      [134, 110, 14],
      [80, 136, -8],
      [120, 136, 8],
      [100, 146, 0],
    ]
      .map((p) => E(p[0], p[1], 3, 4.5, '#2B2350', `transform="rotate(${p[2]} ${p[0]} ${p[1]})"`))
      .join('') +
    face(100, 114, 0.8) +
    sh(70, 102, 16, 7, -10, 0.5),

  mango:
    P('M106,66 Q104,54 112,48', 'none', 'stroke="#7A5233" stroke-width="5" stroke-linecap="round"') +
    `<g class="sway">` +
    P('M108,62 Q132,44 144,58 Q130,72 108,62 Z', 'url(#greenL)') +
    `</g>` +
    E(100, 114, 56, 44, 'url(#gMango)', 'transform="rotate(-14 100 114)"') +
    E(128, 96, 24, 17, '#EF5350', 'opacity=".3" transform="rotate(-14 128 96)"') +
    face(96, 116, 0.92) +
    sh(74, 92, 15, 19, -20),

  eye:
    P('M60,64 Q100,44 140,64', 'none', 'stroke="#8D6E63" stroke-width="7" stroke-linecap="round" opacity=".85"') +
    E(100, 106, 56, 46, 'url(#gEyeW)', 'stroke="#D8D4CF" stroke-width="2"') +
    `<g class="blink">` +
    C(100, 108, 27, 'url(#skyB)') +
    C(100, 108, 13, '#171233') +
    C(90, 98, 7, '#fff') +
    C(108, 116, 4, '#fff', 'opacity=".85"') +
    `</g>` +
    L(136, 68, 146, 58, '#3A2E6E', 4) +
    L(120, 60, 126, 48, '#3A2E6E', 4) +
    L(150, 82, 162, 76, '#3A2E6E', 4) +
    P('M56,134 Q100,152 144,134', 'none', 'stroke="#D8D4CF" stroke-width="3" opacity=".7"') +
    sh(72, 84, 12, 9, -20, 0.6),

  nose:
    P('M100,54 Q128,86 132,118 Q135,148 100,150 Q65,148 68,118 Q72,86 100,54 Z', 'url(#skinB)') +
    eyes(100, 106, 26, 7.5) +
    sm(100, 120, 13) +
    E(86, 136, 7, 5, '#B96F45') +
    E(114, 136, 7, 5, '#B96F45') +
    bl(100, 114, 48) +
    sh(88, 84, 10, 16, -16),
};
