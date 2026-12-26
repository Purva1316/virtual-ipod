import React, { useId } from 'react';

export const beadStickers = [
  ['pearl', 'Pearl'], ['pink', 'Pink glass bead'], ['blue', 'Blue glass bead'],
  ['gold', 'Gold bead'], ['pearls', 'Pearl strand'], ['glass', 'Colorful beads'],
  ['heart', 'Heart charm'], ['star', 'Star charm'], ['crystal', 'Crystal charm'],
  ['silver-chain', 'Silver chain'], ['gold-chain', 'Gold chain'], ['bracelet', 'Beaded bracelet']
];

const shades = {
  pearl: ['#ffffff', '#fff9ed', '#ded4c8', '#9b8b83'],
  pink: ['#ffffff', '#ffc3df', '#ed5295', '#932651'],
  blue: ['#ffffff', '#adf3ff', '#3598df', '#235294'],
  gold: ['#fffde0', '#ffdf78', '#c58b24', '#80500e']
};

function Bead({ x, y, r, shade, id }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={'url(#' + id + shade + ')'} stroke={shades[shade][3]} strokeWidth=".65"/>
    <ellipse cx={x - r * .3} cy={y - r * .4} rx={r * .34} ry={r * .18}
      fill="#fff" opacity=".8" transform={'rotate(-30 ' + (x - r * .3) + ' ' + (y - r * .4) + ')'}/>
    <path d={'M' + (x + r * .1) + ' ' + (y + r * .76) + ' q' + (r * .48) + ' 0 ' + (r * .65) + ' ' + (-r * .45)}
      fill="none" stroke="#fff" opacity=".45" strokeWidth={Math.max(.7, r * .09)} strokeLinecap="round"/>
  </g>;
}

export default function BeadArt({ kind }) {
  const id = 'bead' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const bead = (x, y, r, shade, key) => <Bead key={key} x={x} y={y} r={r} shade={shade} id={id}/>;
  const chain = gold => Array.from({ length: 9 }, (_, i) => {
    const x = 9 + i * 5.7, y = 32 + 12 * Math.sin(i / 8 * Math.PI);
    return <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + (i % 2 ? -40 : 35) + ')'}>
      <ellipse rx="5.8" ry={i % 2 ? 2.6 : 3.8} fill="none" stroke={gold ? '#91600f' : '#677782'} strokeWidth="2.5"/>
      <ellipse rx="5.8" ry={i % 2 ? 2.6 : 3.8} fill="none" stroke={gold ? '#ffe49a' : '#e9f1f6'} strokeWidth="1.1"/>
    </g>;
  });
  let art;
  if (shades[kind]) art = bead(32, 32, 25, kind);
  else if (kind === 'pearls' || kind === 'glass') art = Array.from({ length: 7 }, (_, i) =>
    bead(8 + i * 8, 26 + 12 * Math.sin(i / 6 * Math.PI), 5.6,
      kind === 'pearls' ? 'pearl' : ['pink', 'blue', 'gold', 'pink', 'blue', 'gold', 'pink'][i], i));
  else if (kind === 'silver-chain' || kind === 'gold-chain') art = chain(kind === 'gold-chain');
  else if (kind === 'bracelet') art = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2;
    return bead(32 + 22 * Math.cos(a), 32 + 22 * Math.sin(a), 5.8, i % 3 === 0 ? 'pink' : 'pearl', i);
  });
  else if (kind === 'heart' || kind === 'star') art = <>
    <circle cx="32" cy="8" r="4" fill="none" stroke="#a77b2e" strokeWidth="2.5"/>
    <path d={kind === 'heart' ? 'M32 56C24 49 7 39 7 26 7 12 24 10 32 23 40 10 57 12 57 26 57 39 40 50 32 56Z'
      : 'M32 13 39 28 56 30 44 42 47 58 32 50 17 58 20 42 8 30 25 28Z'}
      fill={'url(#' + id + (kind === 'heart' ? 'pink' : 'gold') + ')'} stroke="#996e36" strokeWidth="1.4"/>
    <path d={kind === 'heart' ? 'M13 25Q16 16 24 19' : 'M31 19 27 30 16 32'}
      fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".8"/>
  </>;
  else if (kind === 'crystal') art = <>
    <circle cx="32" cy="7" r="4" fill="none" stroke="#778a99" strokeWidth="2"/>
    <path d="M17 16H47L56 31 32 58 8 31Z" fill="#8adcf2" stroke="#527f9b" strokeWidth="1.3"/>
    <path d="M17 16 23 31 8 31ZM17 16 32 16 23 31ZM32 16 47 16 41 31Z" fill="#e1faff"/>
    <path d="M23 31 32 16 41 31Z" fill="#a9e6ff"/>
    <path d="M8 31 23 31 32 58Z" fill="#53a5d7"/>
    <path d="M23 31 41 31 32 58Z" fill="#8bcdf5"/>
    <path d="M41 31 56 31 32 58Z" fill="#548ac9"/>
    <path d="M17 21 14 27" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
  </>;
  return <svg className="sticker-art" viewBox="0 0 64 64" aria-hidden="true">
    <defs>{Object.entries(shades).map(([name, colors]) => <radialGradient key={name} id={id + name} cx="32%" cy="26%" r="75%">
      {colors.map((color, i) => <stop key={color} offset={[0, 27, 68, 100][i] + '%'} stopColor={color}/>)}
    </radialGradient>)}</defs>
    {art}
  </svg>;
}
