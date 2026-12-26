import React, { useRef } from 'react';
import { Maximize2, RotateCw } from 'lucide-react';
import StickerArt from './StickerArt';

const angle = (x, y, cx, cy) => Math.atan2(y - cy, x - cx) * 180 / Math.PI;
const distance = (x, y, cx, cy) => Math.hypot(x - cx, y - cy);
const wrapAngle = value => ((value + 180) % 360 + 360) % 360 - 180;

function StickerHandle({ mode, sticker, update }) {
  const gesture = useRef(null);
  function down(e) {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.parentElement.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    gesture.current = {
      pointer: e.pointerId, cx, cy, size: sticker.size, rotation: sticker.rotation,
      distance: Math.max(1, distance(e.clientX, e.clientY, cx, cy)),
      angle: angle(e.clientX, e.clientY, cx, cy)
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    e.stopPropagation();
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    if (mode === 'resize') {
      update(sticker.id, { size: g.size * distance(e.clientX, e.clientY, g.cx, g.cy) / g.distance });
    } else {
      update(sticker.id, { rotation: wrapAngle(g.rotation + angle(e.clientX, e.clientY, g.cx, g.cy) - g.angle) });
    }
  }
  function end(e) {
    e.stopPropagation();
    gesture.current = null;
  }
  function keyDown(e) {
    e.stopPropagation();
    const direction = ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 :
      ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 0;
    if (!direction) return;
    e.preventDefault();
    if (mode === 'resize') update(sticker.id, { size: sticker.size + direction * (e.shiftKey ? .02 : .005) });
    else update(sticker.id, { rotation: wrapAngle(sticker.rotation + direction * (e.shiftKey ? 15 : 5)) });
  }
  const Icon = mode === 'resize' ? Maximize2 : RotateCw;
  return <button type="button" className={'sticker-handle sticker-handle-' + mode}
    aria-label={mode === 'resize' ? 'Resize sticker' : 'Rotate sticker'}
    title={mode === 'resize' ? 'Drag to resize' : 'Drag to rotate'}
    onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
    onClick={e => e.stopPropagation()} onKeyDown={keyDown}><Icon size={12}/></button>;
}

export default function StickerLayer({ customization }) {
  const drag = useRef(null);
  const { design, studio, selected, setSelected, update } = customization;
  function down(e, sticker) {
    if (!studio) return;
    e.preventDefault();
    setSelected(sticker.id);
    const rect = e.currentTarget.parentElement.getBoundingClientRect();
    drag.current = { id: sticker.id, pointer: e.pointerId,
      dx: (e.clientX - rect.left) / rect.width - sticker.x,
      dy: (e.clientY - rect.top) / rect.height - sticker.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag.current || drag.current.pointer !== e.pointerId) return;
    const rect = e.currentTarget.parentElement.getBoundingClientRect();
    update(drag.current.id, { x: (e.clientX - rect.left) / rect.width - drag.current.dx,
      y: (e.clientY - rect.top) / rect.height - drag.current.dy });
  }
  return <div className={'sticker-layer ' + (studio ? 'editing-stickers' : '')}>
    {design.stickers.map((s, i) => {
      const active = studio && selected === s.id;
      return <div key={s.id} className={'device-sticker ' + (active ? 'selected-sticker' : '')}
        style={{ left: s.x * 100 + '%', top: s.y * 100 + '%', width: s.size * 100 + '%',
          transform: 'translate(-50%, -50%) rotate(' + s.rotation + 'deg)' }}
        role={studio ? 'group' : undefined} tabIndex={studio ? 0 : undefined}
        aria-label={studio ? 'Sticker ' + (i + 1) : undefined}
        onPointerDown={e => down(e, s)} onPointerMove={move}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onKeyDown={e => { if (!studio || e.target !== e.currentTarget) return; e.stopPropagation();
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(s.id); }
          const d = { ArrowLeft: [-.01,0], ArrowRight: [.01,0], ArrowUp: [0,-.00625], ArrowDown: [0,.00625] }[e.key];
          if (d) { e.preventDefault(); setSelected(s.id); update(s.id, { x: s.x + d[0], y: s.y + d[1] }); }
        }}>
        <StickerArt art={s.art} src={s.src}/>
        {active && <>
          <StickerHandle mode="rotate" sticker={s} update={update}/>
          <StickerHandle mode="resize" sticker={s} update={update}/>
        </>}
      </div>;
    })}
  </div>;
}
