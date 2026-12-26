import React from 'react';
import BeadArt from './BeadArt';

const colors = ['#ef426f', '#6d44db', '#f6ad17'];

export default function StickerArt({ art, src }) {
  if (art?.startsWith('bead:')) return <BeadArt kind={art.slice(5)}/>;
  if (src?.startsWith('data:image/svg+xml;base64,')) {
    return <img className="sticker-art" src={src} alt="" draggable={false}/>;
  }
  if (art?.startsWith('iconify:')) {
    return <img className="sticker-art" src={'/api/stickers/icon?name=' + encodeURIComponent(art.slice(8))} alt="" draggable={false}/>;
  }
  const [kind, raw] = (art || '').split(':');
  const n = Math.max(0, Math.min(2, Number(raw) || 0));
  const color = colors[n];
  let shape;
  if (kind === 'star') shape = n === 1 ? <>
    <path d="M32 4l5 19 18 9-18 5-5 23-6-22-19-6 19-9z" fill={color}/>
    <path d="M32 15v31M18 31h27" stroke="#fff5" strokeWidth="2"/>
  </> : <>
    <path d="M32 5l8 17 19 3-14 14 3 20-16-9-17 9 3-20L5 25l19-3z" fill={color}/>
    <path d="M31 14l-5 12-13 2" fill="none" stroke="#fff" opacity=".7"/>
  </>;
  else if (kind === 'heart') shape = <>
    <path d="M32 56C22 48 5 37 5 22 5 8 23 5 32 19 41 5 59 8 59 22c0 15-17 26-27 34z" fill={color}/>
    <path d="M12 23c0-7 6-11 12-9" fill="none" stroke="#fff" opacity=".8"/>
    {n === 2 && <path d="M24 33h16M32 25v16" stroke="#fff" opacity=".8"/>}
  </>;
  else if (kind === 'flower') shape = <>
    {Array.from({ length: n === 1 ? 6 : 8 }, (_, i) =>
      <ellipse key={i} cx="32" cy="15" rx="8" ry="11" fill={color} transform={'rotate(' + i * 360 / (n === 1 ? 6 : 8) + ' 32 32)'}/>)}
    <circle cx="32" cy="32" r="10" fill="#f4b400"/><circle cx="29" cy="29" r="2" fill="#fff" stroke="none"/>
  </>;
  else if (kind === 'bow') shape = <>
    <path d="M28 34L18 58l-4-9-8 2 14-22M36 34l10 24 4-9 8 2-14-22" fill={color}/>
    <path d="M29 27C16 5 4 9 5 22s13 19 25 10M35 27C48 5 60 9 59 22s-13 19-25 10" fill={color}/>
    <path d="M11 22l16 7m26-7-16 7" fill="none" opacity=".6"/><rect x="26" y="24" width="12" height="13" rx="5" fill="#d92361"/>
  </>;
  else if (kind === 'fruit') shape = n === 1 ? <>
    <path d="M9 25c1-14 18-20 28-10 11 10 6 26-5 38-8 8-25-10-23-28z" fill="#e52d42"/>
    <path d="M11 19l10 2 5-10 5 9 11-4-8 11-12-2z" fill="#279844"/>
    {[[19,32],[30,35],[20,43],[34,26]].map(([x,y]) => <ellipse key={x+','+y} cx={x} cy={y} rx="1.5" ry="3" fill="#fff1b0" stroke="none"/>)}
  </> : <>
    <path d="M32 18c-17-10-27 2-25 18s13 23 25 18c12 5 23-2 25-18S49 8 32 18z" fill={n === 0 ? '#e52d42' : '#f07818'}/>
    <path d="M32 19c-2-6-1-11 3-15m-3 12c2-10 11-13 17-10-2 8-9 12-17 10z" fill="#279844"/>
    <path d="M14 31c0-5 3-8 7-10" fill="none" stroke="#fff" opacity=".65"/>
  </>;
  else if (kind === 'butterfly') shape = <>
    <path d="M30 30C12-1 0 7 6 26c3 9 12 11 22 11C7 32 8 53 19 55c7 1 11-9 13-18C34 46 38 56 45 55c11-2 12-23-9-18 10 0 19-2 22-11C64 7 52-1 34 30z" fill={color}/>
    <path d="M12 18l14 13m26-13L38 31M18 46l9-9m19 9-9-9" fill="none" stroke="#fff" opacity=".7"/>
    <path d="M32 25v20m0-20-6-8m6 8 6-8" fill="none" strokeWidth="3"/>
  </>;
  else if (kind === 'smile') shape = <>
    <circle cx="32" cy="32" r="26" fill={n === 0 ? '#f4c400' : color}/>
    <circle cx="23" cy="26" r="2.5" fill="#594955"/><circle cx="41" cy="26" r="2.5" fill="#594955"/>
    <path d="M20 35q12 16 24 0" fill="none" strokeWidth="3"/>
    <circle cx="16" cy="34" r="3" fill="#e53935" stroke="none"/><circle cx="48" cy="34" r="3" fill="#e53935" stroke="none"/>
  </>;
  else shape = n === 0 ? <>
    <path d="M15 48C0 45 3 29 15 26c0-14 19-21 28-8 13-2 20 8 16 20-3 9-10 13-22 13z" fill="#4285e8"/>
    <path d="M16 31q4-6 10-4" fill="none" stroke="#fff"/>
  </> : n === 1 ? <>
    <path d="M42 5C12 7 3 31 17 49c12 15 33 11 42-5-19 5-34-18-17-39z" fill="#f4c400"/>
    <path d="M47 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#e53935"/>
  </> : <>
    <path d="M11 15l42 34M15 53l34-42" stroke={color} strokeWidth="5"/>
    <path d="M32 7l3 17 17 8-17 5-3 20-5-20-17-5 17-8z" fill={color}/>
  </>;
  return <svg viewBox="0 0 64 64" aria-hidden="true" className="sticker-art"
    stroke="#68566a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{shape}</svg>;
}
