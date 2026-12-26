import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Trash2, X } from 'lucide-react';

import CharmArt, { charmStyles as styles } from './CharmArt';

export function CharmOptions({ charm, setCharm }) {
  return <div className="charm-options">
    <div className="charm-choices">{styles.map(style => <button key={style.id}
      aria-pressed={charm === style.id} onClick={() => setCharm(style.id)}>
      <CharmArt variant={style.id}/><span>{style.label}</span>
    </button>)}</div>
    <button className="charm-action" onClick={() => setCharm(charm ? null : 'mixed')}>
      {charm ? <Trash2 size={14}/> : <Plus size={14}/>} {charm ? 'Remove charm' : 'Add charm'}
    </button>
  </div>;
}

export default function BeadedCharm({ charm, setCharm }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const [swing, setSwing] = useState(false);
  const button = useRef(null);
  const menu = useRef(null);
  useEffect(() => {
    if (!open) return;
    menu.current?.focus();
    const close = () => setOpen(false);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => { window.removeEventListener('resize', close); window.removeEventListener('scroll', close, true); };
  }, [open]);
  if (!charm) return null;
  function click() {
    const r = button.current.getBoundingClientRect();
    setPosition({ left: Math.max(8, Math.min(window.innerWidth - 210, r.right + 8)),
      top: Math.max(8, Math.min(window.innerHeight - 210, r.top)) });
    setSwing(false);
    requestAnimationFrame(() => setSwing(true));
    setOpen(true);
  }
  function close() { setOpen(false); button.current?.focus(); }
  return <div className="charm-control">
    <button ref={button} className={'charm-trigger ' + (swing ? 'charm-swing' : '')}
      onAnimationEnd={() => setSwing(false)} onClick={click} aria-label="Beaded charm options" aria-expanded={open}>
      <CharmArt variant={charm}/>
    </button>
    {open && createPortal(<div className="charm-overlay" onClick={close}>
      <div ref={menu} tabIndex={-1} className="charm-popover" role="dialog" aria-label="Charm options"
        style={position} onClick={e => e.stopPropagation()}
        onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') close(); }}>
        <div className="charm-popover-heading"><strong>Beaded charm</strong>
          <button onClick={close} aria-label="Close charm options"><X size={15}/></button></div>
        <CharmOptions charm={charm} setCharm={value => { setCharm(value); if (!value) setOpen(false); }}/>
      </div>
    </div>, document.body)}
  </div>;
}
