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

const lash = (x: number, y: number, g = 27, r = 8.5) =>
  L(x - g / 2 - r, y - r * 1.4, x - g / 2 - r - 4, y - r * 1.4 - 4, '#3A2E6E', 2.4) +
  L(x + g / 2 + r, y - r * 1.4, x + g / 2 + r + 4, y - r * 1.4 - 4, '#3A2E6E', 2.4);

const spark = (x: number, y: number, s: number, o = 1) =>
  P(
    `M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z`,
    '#fff',
    `opacity="${o}" class="twinkle"`
  );

const grin = (x: number, y: number, w = 18) =>
  P(`M${x - w / 2} ${y} Q${x} ${y + w * 0.85} ${x + w / 2} ${y} Z`, '#7A1F3D') +
  E(x, y + w * 0.32, w * 0.24, w * 0.14, '#FF8FA3');

export const BATCH2_SVG_MARKUP: Record<string, string> = {
  ear:
    P(
      'M100,40 Q158,40 160,96 Q161,142 124,158 Q96,168 88,148 Q83,133 98,128 Q116,121 118,98 Q119,76 102,74 Q86,72 86,56 Q86,40 100,40 Z',
      'url(#skinB)'
    ) +
    P(
      'M104,74 Q136,78 134,104 Q132,130 112,140',
      'none',
      'stroke="#E29B6C" stroke-width="8" stroke-linecap="round" opacity=".85"'
    ) +
    sh(120, 58, 16, 10, -20, 0.7) +
    E(102, 148, 9, 6, 'url(#gSheen)', 'opacity=".7"') +
    spark(58, 66, 7) +
    spark(150, 140, 6, 0.8),

  mouth:
    P('M42,102 Q68,76 100,90 Q132,76 158,102 Q132,148 100,148 Q68,148 42,102 Z', 'url(#redL)') +
    P('M54,104 Q100,96 146,104 Q126,138 100,138 Q74,138 54,104 Z', '#8E1B3B') +
    P('M60,104 Q100,98 140,104 L138,114 Q100,108 62,114 Z', '#FFFDF8') +
    E(100, 131, 20, 10, '#FF8FA3') +
    E(78, 88, 14, 7, '#fff', 'opacity=".5" transform="rotate(-15 78 88)"') +
    spark(150, 72, 6, 0.9),

  hand:
    `<g class="wave">` +
    R(63, 58, 17, 54, 8, 'url(#skinL)') +
    R(82, 48, 17, 64, 8, 'url(#skinL)') +
    R(101, 52, 17, 60, 8, 'url(#skinL)') +
    R(120, 62, 16, 50, 8, 'url(#skinL)') +
    R(42, 96, 18, 44, 9, 'url(#skinL)', 'transform="rotate(24 51 118)"') +
    R(60, 92, 80, 62, 26, 'url(#skinL)') +
    face(100, 116, 0.85) +
    R(56, 146, 88, 20, 10, 'url(#skyL)') +
    sh(78, 102, 12, 9, -18, 0.6) +
    `</g>`,

  foot:
    E(100, 120, 44, 44, 'url(#skinB)') +
    C(62, 76, 15, 'url(#skinB)') +
    C(86, 66, 11, 'url(#skinB)') +
    C(106, 63, 10, 'url(#skinB)') +
    C(124, 66, 9, 'url(#skinB)') +
    C(140, 74, 8, 'url(#skinB)') +
    sh(58, 70, 6, 5, -20, 0.8) +
    face(100, 126, 0.9) +
    P('M64,132 Q70,146 84,152', 'none', 'stroke="#E29B6C" stroke-width="3" opacity=".5"'),

  mother:
    R(56, 148, 88, 26, 13, 'url(#magentaL)') +
    C(100, 92, 48, 'url(#brownL)') +
    C(100, 46, 16, 'url(#brownB)') +
    E(58, 108, 8, 16, 'url(#brownL)') +
    E(142, 108, 8, 16, 'url(#brownL)') +
    C(100, 106, 44, 'url(#skinB)') +
    C(58, 124, 4, 'url(#goldB)') +
    C(142, 124, 4, 'url(#goldB)') +
    face(100, 106, 0.95) +
    lash(100, 106, 26, 8) +
    sh(78, 86, 12, 15),

  father:
    R(56, 148, 88, 26, 13, 'url(#skyL)') +
    P('M92,148 L100,160 L108,148 Z', '#FFFDF8') +
    C(100, 90, 47, '#4E3423') +
    C(100, 106, 44, 'url(#skin2B)') +
    R(80, 92, 14, 5, 2.5, '#4E3423') +
    R(106, 92, 14, 5, 2.5, '#4E3423') +
    eyes(100, 104, 28, 8) +
    P('M100,122 Q92,117 85,123 Q92,128 100,124 Q108,128 115,123 Q108,117 100,122 Z', '#4E3423') +
    sm(100, 132, 12) +
    bl(100, 112, 46) +
    sh(78, 86, 12, 15),

  sister:
    R(56, 148, 88, 26, 13, 'url(#yellowL)') +
    C(52, 96, 15, 'url(#brownL)') +
    C(148, 96, 15, 'url(#brownL)') +
    P('M42,80 L62,80 L52,92 Z', 'url(#magentaL)') +
    C(52, 82, 4, 'url(#magentaD)') +
    P('M138,80 L158,80 L148,92 Z', 'url(#magentaL)') +
    C(148, 82, 4, 'url(#magentaD)') +
    C(100, 92, 47, 'url(#brownL)') +
    C(100, 106, 44, 'url(#skinB)') +
    face(100, 106, 0.95) +
    lash(100, 106, 26, 8) +
    grin(100, 122, 14) +
    sh(78, 86, 12, 15),

  brother:
    R(56, 148, 88, 26, 13, 'url(#greenL)') +
    C(100, 92, 46, '#5D4037') +
    E(58, 104, 7, 12, '#5D4037') +
    E(142, 104, 7, 12, '#5D4037') +
    C(100, 106, 44, 'url(#skinB)') +
    P('M56,86 Q56,48 100,48 Q144,48 144,86 Z', 'url(#redL)') +
    E(100, 88, 50, 10, 'url(#redD)') +
    C(100, 48, 6, 'url(#redD)') +
    eyes(100, 106, 28, 8) +
    [
      [80, 116],
      [88, 120],
      [112, 120],
      [120, 116],
    ]
      .map((p) => C(p[0], p[1], 1.6, '#C77E4F'))
      .join('') +
    grin(100, 122, 16) +
    sh(78, 60, 14, 9, -14, 0.6),

  grandmother:
    R(56, 148, 88, 26, 13, 'url(#purpleL)') +
    [72, 86, 100, 114, 128].map((x) => C(x, 152, 3, '#FFFDF8')).join('') +
    C(100, 90, 48, '#CFD8DC') +
    C(100, 44, 15, 'url(#grayB)') +
    C(100, 106, 44, 'url(#skinB)') +
    eyes(100, 104, 28, 6) +
    C(86, 104, 12, 'none', 'stroke="#B26A00" stroke-width="3.5"') +
    C(114, 104, 12, 'none', 'stroke="#B26A00" stroke-width="3.5"') +
    L(98, 104, 102, 104, '#B26A00', 3.5) +
    sm(100, 124, 14) +
    bl(100, 116, 48) +
    sh(78, 86, 12, 15),

  grandfather:
    R(56, 148, 88, 26, 13, 'url(#tealL)') +
    E(58, 98, 10, 18, '#CFD8DC') +
    E(142, 98, 10, 18, '#CFD8DC') +
    C(100, 106, 44, 'url(#skin2B)') +
    R(78, 90, 15, 4, 2, '#B0BEC5') +
    R(107, 90, 15, 4, 2, '#B0BEC5') +
    eyes(100, 104, 28, 6) +
    R(72, 94, 27, 21, 9, 'none', 'stroke="#607D8B" stroke-width="3.5"') +
    R(101, 94, 27, 21, 9, 'none', 'stroke="#607D8B" stroke-width="3.5"') +
    L(99, 103, 101, 103, '#607D8B', 3.5) +
    P('M100,124 Q90,119 82,126 Q91,131 100,127 Q109,131 118,126 Q110,119 100,124 Z', '#CFD8DC') +
    sm(100, 134, 11) +
    sh(78, 80, 12, 13),

  bread:
    C(70, 88, 26, 'url(#crustL)') +
    C(100, 82, 28, 'url(#crustL)') +
    C(130, 88, 26, 'url(#crustL)') +
    R(38, 88, 124, 66, 24, 'url(#crustL)') +
    P('M62,72 Q70,64 80,70 M92,64 Q100,58 110,64 M122,72 Q130,64 140,70', 'none', 'stroke="#F7CE8C" stroke-width="5" stroke-linecap="round"') +
    face(100, 120, 1) +
    sh(70, 96, 14, 10, -16, 0.6),

  milk:
    P('M100,52 L142,84 L156,74 L114,44 Z', 'url(#whiteD)') +
    P('M142,84 L156,74 L156,160 L142,170 Z', '#E2DCD3') +
    P('M58,84 L100,52 L142,84 Z', 'url(#whiteL)') +
    L(100, 52, 100, 84, '#D8D4CF', 3) +
    R(94, 40, 20, 10, 3, 'url(#skyL)') +
    R(58, 84, 84, 86, 8, 'url(#whiteL)') +
    P('M100,92 Q110,106 110,113 A10,10 0 0 1 90,113 Q90,106 100,92 Z', 'url(#skyB)') +
    face(100, 128, 0.72) +
    P('M58,148 Q80,140 100,148 Q120,156 142,148 L142,164 Q100,172 58,164 Z', 'url(#skyL)') +
    sh(76, 96, 10, 14, -14, 0.7),

  egg:
    P(
      'M38,112 Q34,82 66,76 Q84,54 116,64 Q152,56 158,88 Q178,108 156,130 Q146,154 112,148 Q76,160 54,142 Q36,134 38,112 Z',
      'url(#whiteL)',
      'stroke="#E7E2DA" stroke-width="2"'
    ) +
    C(104, 106, 30, 'url(#yellowB)') +
    face(104, 108, 0.78) +
    sh(94, 94, 8, 11, -20) +
    sh(56, 92, 10, 7, -16, 0.6),

  rice:
    P('M84,56 Q80,46 86,38', 'none', 'stroke="#B0BEC5" stroke-width="4" stroke-linecap="round" opacity=".6" class="steam"') +
    P('M100,52 Q96,42 102,34', 'none', 'stroke="#B0BEC5" stroke-width="4" stroke-linecap="round" opacity=".6" class="steam" style="animation-delay:.5s"') +
    P('M116,56 Q112,46 118,38', 'none', 'stroke="#B0BEC5" stroke-width="4" stroke-linecap="round" opacity=".6" class="steam" style="animation-delay:1s"') +
    E(100, 108, 58, 10, 'url(#redD)') +
    C(76, 92, 20, 'url(#whiteL)') +
    C(100, 84, 22, 'url(#whiteL)') +
    C(124, 92, 20, 'url(#whiteL)') +
    R(56, 92, 88, 20, 10, 'url(#whiteL)') +
    [
      [76, 84, -20],
      [100, 74, 10],
      [122, 86, 25],
      [88, 96, -10],
      [112, 96, 15],
    ]
      .map((p) => E(p[0], p[1], 4, 2, '#E7E2DA', `transform="rotate(${p[2]} ${p[0]} ${p[1]})"`))
      .join('') +
    P('M42,108 L158,108 Q156,156 100,160 Q44,156 42,108 Z', 'url(#redL)') +
    P('M50,124 Q100,134 150,124 L148,138 Q100,148 52,138 Z', '#FFFDF8', 'opacity=".95"') +
    eyes(100, 130, 24, 6) +
    sm(100, 138, 11) +
    R(88, 158, 24, 8, 4, 'url(#redD)') +
    sh(64, 116, 10, 6, -10, 0.5),

  cake:
    P('M62,112 L138,112 L130,164 L70,164 Z', 'url(#magentaL)') +
    [74, 87, 100, 113, 126].map((x) => L(x, 114, x - 2, 162, 'url(#magentaD)', 3, 'opacity=".5"')).join('') +
    C(78, 106, 22, 'url(#whiteL)') +
    C(122, 106, 22, 'url(#whiteL)') +
    C(100, 100, 30, 'url(#whiteL)') +
    C(100, 78, 22, 'url(#whiteL)') +
    C(100, 60, 14, 'url(#whiteL)') +
    ([
      [80, 96, '#F0459C', -20],
      [118, 92, '#42A5F5', 30],
      [96, 70, '#4CAF50', 15],
      [110, 106, '#FFB020', -35],
      [86, 80, '#8B5CF6', 40],
    ] as Array<[number, number, string, number]>)
      .map((s) => R(s[0], s[1], 3, 8, 1.5, s[2], `transform="rotate(${s[3]} ${s[0]} ${s[1]})"`))
      .join('') +
    C(100, 44, 10, 'url(#redB)') +
    P('M100,36 Q102,28 108,26', 'none', 'stroke="#7A5233" stroke-width="3.5" stroke-linecap="round"') +
    face(100, 138, 0.78) +
    sh(86, 68, 10, 8, -20, 0.8),

  water:
    P('M64,62 L136,62 L128,164 L72,164 Z', 'url(#gGlass)', 'stroke="#90CAF9" stroke-width="3" stroke-opacity=".8"') +
    P('M68,92 L132,92 L126,160 L74,160 Z', 'url(#skyB)', 'opacity=".85"') +
    E(100, 92, 32, 7, '#E1F5FE', 'opacity=".9"') +
    R(84, 100, 20, 20, 5, '#fff', 'opacity=".45" transform="rotate(12 94 110)"') +
    C(112, 132, 4, '#E1F5FE', 'opacity=".8" class="rise"') +
    C(90, 146, 3, '#E1F5FE', 'opacity=".7" class="rise" style="animation-delay:.9s"') +
    face(100, 128, 0.82) +
    sh(78, 74, 7, 12, -8, 0.8),

  ball:
    C(100, 108, 54, 'url(#whiteB)') +
    P('M100,54 Q58,108 100,162 Q78,108 100,54 Z', 'url(#redL)') +
    P('M100,54 Q142,108 100,162 Q122,108 100,54 Z', 'url(#skyL)') +
    P('M100,54 Q86,108 100,162 Q114,108 100,54 Z', 'url(#yellowL)') +
    E(100, 57, 10, 5, 'url(#whiteL)') +
    face(100, 110, 0.9) +
    sh(76, 84, 14, 20, -24, 0.75),

  teddybear:
    C(68, 62, 15, 'url(#brownL)') +
    C(132, 62, 15, 'url(#brownL)') +
    C(68, 62, 8, '#E8C39E') +
    C(132, 62, 8, '#E8C39E') +
    E(66, 138, 11, 16, 'url(#brownL)', 'transform="rotate(20 66 138)"') +
    E(134, 138, 11, 16, 'url(#brownL)', 'transform="rotate(-20 134 138)"') +
    E(80, 166, 13, 9, 'url(#brownL)') +
    E(120, 166, 13, 9, 'url(#brownL)') +
    E(100, 144, 32, 26, 'url(#brownB)') +
    E(100, 148, 18, 15, '#E8C39E') +
    P('M100,152 C94,147 90,143 91,139 C92,135 97,135 100,139 C103,135 108,135 109,139 C110,143 106,147 100,152 Z', 'url(#redL)') +
    C(100, 86, 38, 'url(#brownB)') +
    E(100, 99, 16, 12, '#E8C39E') +
    E(100, 94, 6, 4.5, '#4E3423') +
    sm(100, 102, 10) +
    eyes(100, 82, 24, 7) +
    bl(100, 92, 48) +
    sh(80, 66, 11, 14),

  doll:
    C(62, 52, 12, 'url(#orangeL)') +
    C(138, 52, 12, 'url(#orangeL)') +
    C(100, 64, 32, 'url(#orangeL)') +
    L(78, 110, 64, 126, '#FFC49C', 9) +
    L(122, 110, 136, 126, '#FFC49C', 9) +
    P('M100,94 L138,158 Q100,168 62,158 Z', 'url(#magentaL)') +
    [
      [88, 130],
      [112, 130],
      [100, 148],
      [78, 150],
      [122, 150],
    ]
      .map((p) => C(p[0], p[1], 3, '#fff', 'opacity=".85"'))
      .join('') +
    E(86, 166, 10, 6, 'url(#magentaD)') +
    E(114, 166, 10, 6, 'url(#magentaD)') +
    C(100, 72, 28, 'url(#skinB)') +
    E(100, 96, 12, 5, '#FFFDF8') +
    P('M90,40 L100,46 L90,52 Z', 'url(#magentaL)') +
    P('M110,40 L100,46 L110,52 Z', 'url(#magentaL)') +
    C(100, 46, 3.5, 'url(#magentaD)') +
    face(100, 74, 0.68) +
    lash(100, 74, 18, 5.8) +
    sh(86, 60, 8, 10),

  kite:
    P('M48,102 Q30,140 40,176', 'none', 'stroke="#B0BEC5" stroke-width="2.5" stroke-dasharray="4 6" class="dash"') +
    `<g class="sway">` +
    P('M100,162 Q120,176 108,190', 'none', 'stroke="url(#grapeL)" stroke-width="4" stroke-linecap="round"') +
    P('M106,170 L118,166 L114,178 Z', 'url(#magentaL)') +
    P('M104,184 L116,182 L110,193 Z', 'url(#skyL)') +
    `</g>` +
    P('M100,42 L100,162 L48,102 Z', 'url(#redL)') +
    P('M100,42 L152,102 L100,162 Z', 'url(#yellowL)') +
    L(100, 42, 100, 162, '#fff', 3, 'opacity=".55"') +
    L(48, 102, 152, 102, '#fff', 3, 'opacity=".55"') +
    face(100, 100, 0.85) +
    spark(140, 56, 7, 0.9),
};
