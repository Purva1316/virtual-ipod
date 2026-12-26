import React, { useId } from 'react';

export const charmStyles = [
  { id: 'mixed', label: 'Pastel', tint: '#c1d8d9', flower: '#83b4c9' },
  { id: 'rose', label: 'Pink', tint: '#e8b0c2', flower: '#d889a5' },
  { id: 'aqua', label: 'Aqua', tint: '#a6cfd0', flower: '#70aebd' },
  { id: 'pearl', label: 'Pearl', tint: '#e1d6c1', flower: '#c8b797' },
  { id: 'gold', label: 'Gold', tint: '#e2c68a', flower: '#c6a05b' }
];

const points = [[50,94], [32,110], [22,157], [24,212],
  [25,268], [14,309], [43,320], [66,330], [79,293], [75,241],
  [71,185], [73,123], [51,94]];
const path = 'M' + points[0].join(' ') + ' C' + points.slice(1).map(p => p.join(' ')).join(' ');

function sampleLoop() {
  const dense = [];
  for (let i = 0; i + 3 < points.length; i += 3) {
    const [a,b,c,d] = points.slice(i, i + 4);
    for (let j = 0; j <= 80; j++) {
      const t = j / 80, u = 1 - t;
      dense.push([u**3*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t**3*d[0],
        u**3*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t**3*d[1]]);
    }
  }
  const beads = [];
  let gap = 1;
  for (let i = 1; i < dense.length; i++) {
    const [a,b] = [dense[i-1], dense[i]], dx = b[0]-a[0], dy = b[1]-a[1], len = Math.hypot(dx,dy);
    if (!len) continue;
    while (gap <= len) {
      const n = beads.length, t = gap / len;
      const kind = [11, 23, 36].includes(n) ? 'flower' : [6, 18, 29, 41].includes(n)
        ? 'round' : n % 6 === 2 ? 'pearl' : 'seed';
      beads.push({ x: a[0]+dx*t, y: a[1]+dy*t, angle: Math.atan2(dy,dx)*180/Math.PI, kind, n });
      gap += kind === 'flower' ? 11 : kind === 'pearl' || kind === 'round' ? 9 : 6.5;
    }
    gap -= len;
  }
  return beads;
}
const beads = sampleLoop();

function Flower({ x, y, fill, color }) {
  return <g transform={'translate(' + x + ' ' + y + ')'}>
    {Array.from({ length: 5 }, (_, i) => <g key={i} transform={'rotate(' + i * 72 + ')'}>
      <ellipse cy="-4.7" rx="3.7" ry="4.6" fill={fill} stroke={color} strokeWidth=".45"/>
      <ellipse cx="-1" cy="-6.4" rx="1.1" ry=".7" fill="#fff" opacity=".65"/>
    </g>)}
    <circle r="2.5" fill="#e6d8b6" stroke="#b9a786" strokeWidth=".5"/>
  </g>;
}

export default function CharmArt({ variant = 'mixed' }) {
  const id = 'loop' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const style = charmStyles.find(s => s.id === variant) || charmStyles[0];
  const fill = name => 'url(#' + id + name + ')';
  return <svg viewBox="0 0 100 300" className="charm-art" aria-hidden="true">
    <defs>
      <radialGradient id={id+'glass'} cx="28%" cy="20%" r="90%">
        <stop stopColor="#fff" stopOpacity=".95"/><stop offset=".3" stopColor={style.tint} stopOpacity=".48"/>
        <stop offset=".58" stopColor="#fff" stopOpacity=".3"/><stop offset=".84" stopColor={style.tint} stopOpacity=".75"/>
        <stop offset="1" stopColor="#829694" stopOpacity=".75"/>
      </radialGradient>
      <radialGradient id={id+'pearl'} cx="29%" cy="22%" r="80%">
        <stop stopColor="#fff"/><stop offset=".28" stopColor="#f8faf5"/>
        <stop offset=".57" stopColor="#d6dfda"/><stop offset=".8" stopColor="#a6b3b1"/><stop offset="1" stopColor="#798a8d"/>
      </radialGradient>
      <radialGradient id={id+'blue'} cx="30%" cy="20%" r="85%">
        <stop stopColor="#e2f6fa"/><stop offset=".4" stopColor={style.flower} stopOpacity=".8"/>
        <stop offset="1" stopColor="#578b9d" stopOpacity=".85"/>
      </radialGradient>
      <radialGradient id={id+'pink'} cx="28%" cy="20%" r="85%">
        <stop stopColor="#ffe6ee"/><stop offset=".42" stopColor="#d99bb3" stopOpacity=".8"/>
        <stop offset="1" stopColor="#ad6687" stopOpacity=".85"/>
      </radialGradient>
      <filter id={id+'shadow'} x="-35%" y="-10%" width="180%" height="125%">
        <feDropShadow dx="1.2" dy="2" stdDeviation="1.2" floodColor="#465451" floodOpacity=".28"/>
      </filter>
    </defs>
    <g filter={fill('shadow')}>
      {/* A doubled, pale phone-strap cord and its wrapped knot. */}
      <path d="M49 43 C44 32 44 17 49 7 Q51 1 53 8 C57 18 55 32 51 43"
        fill="none" stroke="#a7aaa1" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M49 43 C44 32 44 17 49 7 Q51 1 53 8 C57 18 55 32 51 43"
        fill="none" stroke="#f5f1dd" strokeWidth="1.5" strokeLinecap="round"/>
      <g transform="translate(0 -40)">
      <rect x="46" y="78" width="9" height="12" rx="3" fill="#ded9c2" stroke="#aaa995" strokeWidth=".7"/>
      {[81,84,87].map(y => <path key={y} d={'M47 '+y+' l7 -1'} stroke="#fff8de" strokeWidth="1.1"/>)}
      {Array.from({ length: 7 }, (_, i) => {
        const x = 50 + 10 * Math.sin(i / 6 * Math.PI * 2), y = 90 + i * 2.5;
        return <circle key={i} cx={x} cy={y} r="3.2" fill="#e7d9b3" stroke="#bfb18d" strokeWidth=".5"/>;
      })}
      <path d={path} fill="none" stroke="#9ba8a0" strokeWidth="1.5"/>
      {beads.map(({x,y,angle,kind,n}) => kind === 'flower'
        ? <Flower key={n} x={x} y={y} fill={fill(n % 2 ? 'blue' : 'pink')} color="#879c9e"/>
        : kind === 'pearl' || kind === 'round' ? <g key={n}>
          <circle cx={x} cy={y} r={kind === 'round' ? 6.5 : 5.8}
            fill={fill(kind === 'pearl' ? 'pearl' : n % 2 ? 'blue' : 'pink')}
            stroke="#9ea9a6" strokeWidth=".65"/>
          <ellipse cx={x-1.7} cy={y-2.1} rx="1.8" ry="1.1" fill="#fff" opacity=".85"/>
        </g> : <g key={n} transform={'translate('+x+' '+y+') rotate('+angle+')'}>
          <rect x="-3.4" y="-3.5" width="6.8" height="7" rx="2.5" fill={fill('glass')} stroke="#9ba9a4" strokeWidth=".5"/>
          <path d="M-2 -2 Q0 -3.6 2 -2" fill="none" stroke="#fff" strokeWidth="1" opacity=".9"/>
          <path d="M-1.8 2 H1.8" stroke="#eef6f1" strokeWidth=".8"/>
        </g>)}
      </g>
    </g>
  </svg>;
}
