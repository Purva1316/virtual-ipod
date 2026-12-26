import { useCallback, useState } from 'react';

const key = 'ipod-classic-customization-v1';
const charmKey = 'ipod-classic-charm-v3';
function loadCharm() {
  try {
    const value = localStorage.getItem(charmKey);
    return value === 'none' ? null : ['mixed', 'pearl', 'rose', 'aqua', 'gold'].includes(value) ? value : 'mixed';
  } catch { return 'mixed'; }
}
export const palette = [
  ['Red', '#e53935'], ['Green', '#239b56'], ['Blue', '#2563eb'], ['Yellow', '#f4c400']
];
const defaults = () => ({ body: '#f5f5f5', wheel: '#e5e7e7', screen: '#f1f3ec', stickers: [] });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Positions use fractions of the face. Keep the screen and the entire wheel clear.
function fits(x, y, size, rotation) {
  const angle = rotation * Math.PI / 180;
  const halfX = size / 2 * (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)));
  const halfY = halfX * .625;
  const left = x - halfX, right = x + halfX, top = y - halfY, bottom = y + halfY;
  if (left < .025 || right > .975 || top < .022 || bottom > .98) return false;
  if ((top < .045 || bottom > .955) && (left < .09 || right > .91)) return false;
  if (right > .072 && left < .928 && bottom > .071 && top < .466) return false;
  const nearestX = clamp(.5, left, right), nearestY = clamp(.7595, top, bottom);
  return ((nearestX - .5) / .36) ** 2 + ((nearestY - .7595) / .225) ** 2 >= 1.02;
}
export function placeSticker(x, y, size, rotation) {
  x = clamp(x, 0, 1); y = clamp(y, 0, 1);
  if (fits(x, y, size, rotation)) return { x, y };
  let best = null, distance = Infinity;
  for (let iy = 1; iy < 100; iy++) for (let ix = 1; ix < 100; ix++) {
    const a = ix / 100, b = iy / 100;
    const d = (a - x) ** 2 + ((b - y) / .625) ** 2;
    if (d < distance && fits(a, b, size, rotation)) { best = { x: a, y: b }; distance = d; }
  }
  return best;
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (!data || !['body','wheel','screen'].every(k => /^#[0-9a-f]{6}$/i.test(data[k]))) return defaults();
    const stickers = Array.isArray(data.stickers) ? data.stickers.filter(s =>
      s && typeof s.id === 'string' && typeof s.art === 'string' &&
      Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.size) &&
      Number.isFinite(s.rotation) && s.size >= .06 && s.size <= .24 &&
      fits(s.x, s.y, s.size, s.rotation)) : [];
    return { body: data.body, wheel: data.wheel, screen: data.screen, stickers };
  } catch { return defaults(); }
}
export function useCustomization() {
  const [design, setDesign] = useState(load);
  const [charm, setCharmState] = useState(loadCharm);
  const [studio, setStudio] = useState(false);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(false);
  function setCharm(value) {
    if (value !== null && !['mixed', 'pearl', 'rose', 'aqua', 'gold'].includes(value)) return;
    setCharmState(value);
    try { localStorage.setItem(charmKey, value || 'none'); }
    catch { setMessage('Charm updated for this session. Browser storage is unavailable.'); }
  }
  function change(fn) { setDesign(fn); setDirty(true); setMessage(''); }
  function color(part, value) {
    if (['body','wheel','screen'].includes(part) && /^#[0-9a-f]{6}$/i.test(value))
      change(d => ({ ...d, [part]: value }));
  }
  function add(art, src) {
    const size = .1, position = placeSticker(.5 + (Math.random() - .5) * .35, .5, size, 0);
    if (!position) return;
    const id = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
    change(d => ({ ...d, stickers: [...d.stickers, { id, art, ...(src ? { src } : {}), ...position, size, rotation: 0 }] }));
    setSelected(id);
  }
  const update = useCallback((id, patch) => {
    setDesign(d => {
      const stickers = d.stickers.map(s => {
        if (s.id !== id) return s;
        const next = { ...s, ...patch };
        next.size = clamp(next.size, .06, .24);
        // Keep the sticker anchored while its on-device handles are used.
        if ('size' in patch || 'rotation' in patch) {
          if (fits(next.x, next.y, next.size, next.rotation)) return next;
          if ('size' in patch && next.size > s.size) {
            let low = s.size, high = next.size;
            for (let i = 0; i < 12; i++) {
              const mid = (low + high) / 2;
              if (fits(s.x, s.y, mid, s.rotation)) low = mid;
              else high = mid;
            }
            return { ...s, size: low };
          }
          return s;
        }
        const pos = placeSticker(next.x, next.y, next.size, next.rotation);
        return pos ? { ...next, ...pos } : s;
      });
      return { ...d, stickers };
    });
    setDirty(true); setMessage('');
  }, []);
  function remove(id) {
    change(d => ({ ...d, stickers: d.stickers.filter(s => s.id !== id) }));
    setSelected(null);
  }
  function reset() { change(() => defaults()); setSelected(null); setCharm('mixed'); setMessage('Defaults restored. Save to keep them.'); }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(design));
      setDirty(false); setMessage('Customization saved.');
    } catch { setMessage('Could not save. Browser storage may be unavailable.'); }
  }
  return { design, charm, setCharm, studio, setStudio, selected, setSelected, message, dirty, color, add, update, remove, reset, save };
}
