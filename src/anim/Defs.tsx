import { useMemo } from 'react';

const PAL: Record<string, [string, string, string, string]> = {
  red: ['#FF9E93', '#F4503E', '#C62B22', '#8E1B1B'],
  orange: ['#FFCC80', '#FB8C00', '#E65100', '#9C3D00'],
  amber: ['#FFE082', '#FFB300', '#EF8F00', '#A85400'],
  yellow: ['#FFF9C4', '#FDD835', '#F9A825', '#B77E00'],
  green: ['#B9E4B4', '#4CAF50', '#2E7D32', '#144D18'],
  lime: ['#E6EE9C', '#9CCC65', '#689F38', '#33691E'],
  teal: ['#9BE8EF', '#26C6DA', '#00838F', '#004D54'],
  sky: ['#AEDCFB', '#42A5F5', '#1565C0', '#0D3C78'],
  blue: ['#AEB8EA', '#5C6BC0', '#303F9F', '#1A237E'],
  denim: ['#9FB6E8', '#5C7BC9', '#3A5AA0', '#24386B'],
  grape: ['#C5B3F0', '#8B5CF6', '#5B32C4', '#37207E'],
  purple: ['#E1BEE7', '#AB47BC', '#7B1FA2', '#4A148C'],
  magenta: ['#FBB4D0', '#F0459C', '#C2185B', '#8A0E42'],
  pink: ['#FBD3E0', '#F48FB1', '#E0568A', '#B23A67'],
  brown: ['#DCAE78', '#A9744B', '#7A5233', '#4E3423'],
  tan: ['#F0D5B8', '#D2A679', '#A1795C', '#6D4C33'],
  crust: ['#F7CE8C', '#E8A857', '#C07A33', '#8A4E1C'],
  skin: ['#FFE3C8', '#FFC49C', '#E8A473', '#C77E4F'],
  skin2: ['#F5CBA7', '#E0AC69', '#BC8050', '#8D5524'],
  gray: ['#F4F6F7', '#C3CDD3', '#8FA3AD', '#546E7A'],
  slate: ['#CFD8DC', '#90A4AE', '#607D8B', '#37474F'],
  white: ['#FFFFFF', '#F7F4EE', '#E2DCD3', '#BFB8AE'],
  gold: ['#FFECB3', '#FFC93C', '#F59E00', '#B26A00'],
};

function buildDefsMarkup(): string {
  let d = '';
  for (const n of Object.keys(PAL)) {
    const [l, b, k, p] = PAL[n];
    d += `<radialGradient id="${n}B" cx=".36" cy=".28" r=".95"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${b}"/><stop offset=".8" stop-color="${k}"/><stop offset="1" stop-color="${p}"/></radialGradient>`;
    d += `<linearGradient id="${n}L" gradientUnits="userSpaceOnUse" x1="60" y1="30" x2="150" y2="185"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${k}"/></linearGradient>`;
    d += `<linearGradient id="${n}D" gradientUnits="userSpaceOnUse" x1="60" y1="30" x2="150" y2="185"><stop offset="0" stop-color="${k}"/><stop offset="1" stop-color="${p}"/></linearGradient>`;
  }
  d += `<radialGradient id="gSheen"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="gSh"><stop offset="0" stop-color="#3A2E6E" stop-opacity=".3"/><stop offset="1" stop-color="#3A2E6E" stop-opacity="0"/></radialGradient>
  <linearGradient id="gGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="gIris" cx=".35" cy=".3" r="1"><stop offset="0" stop-color="#5B4FC0"/><stop offset=".55" stop-color="#2B2350"/><stop offset="1" stop-color="#151030"/></radialGradient>
  <radialGradient id="gMango" cx=".38" cy=".3" r="1"><stop offset="0" stop-color="#FFECB3"/><stop offset=".4" stop-color="#FFC93C"/><stop offset=".72" stop-color="#FB8C00"/><stop offset="1" stop-color="#E65100"/></radialGradient>
  <linearGradient id="gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#B3E5FC" stop-opacity=".3"/></linearGradient>
  <radialGradient id="gEyeW" cx=".4" cy=".3" r="1"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#F4F6FB"/><stop offset="1" stop-color="#DDE4F0"/></radialGradient>`;
  return d;
}

export function SvgDefs() {
  const markup = useMemo(buildDefsMarkup, []);
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs dangerouslySetInnerHTML={{ __html: markup }} />
    </svg>
  );
}
