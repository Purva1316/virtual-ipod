import React, { useState } from 'react';
import { RotateCcw, Save, Trash2, X } from 'lucide-react';
import StickerArt from './StickerArt';
import ExternalStickerPicker from './ExternalStickerPicker';
import { palette } from './useCustomization';
import { CharmOptions } from './BeadedCharm';

const parts = [['body','Body'], ['wheel','Click wheel'], ['screen','Screen']];
function ColorControls({ customization }) {
  const [part, setPart] = useState('body');
  const { design, color } = customization;
  return <section className="studio-section">
    <h3>Device colors</h3>
    <div className="studio-tabs">{parts.map(([id, label]) => <button key={id}
      aria-pressed={part === id} onClick={() => setPart(id)}>{label}</button>)}</div>
    <div className="swatch-grid">{palette.map(([label, value]) => <button key={label}
      aria-pressed={design[part].toLowerCase() === value} onClick={() => color(part, value)}>
      <span className="swatch" style={{ background: value }}/><small>{label}</small></button>)}</div>
    <label className="custom-color">Custom color <span>{design[part].toUpperCase()}</span>
      <input type="color" value={design[part]} onChange={e => color(part, e.target.value)} aria-label={'Custom ' + part + ' color'}/></label>
  </section>;
}
function StickerControls({ customization }) {
  const { design, selected, setSelected, add, remove } = customization;
  const active = design.stickers.find(s => s.id === selected);
  return <section className="studio-section">
    <ExternalStickerPicker onAdd={add}/>
    {!!design.stickers.length && <div className="placed-stickers">
      {design.stickers.map((s, i) => <button key={s.id} aria-label={'Select sticker ' + (i + 1)}
        aria-pressed={selected === s.id} onClick={() => setSelected(s.id)}><StickerArt art={s.art} src={s.src}/></button>)}
    </div>}
    {active && <div className="sticker-settings">
      <button className="remove-sticker" onClick={() => remove(active.id)}><Trash2 size={14}/> Delete sticker</button>
    </div>}
  </section>;
}
export default function CustomizationStudio({ customization }) {
  const [tab, setTab] = useState('colors');
  return <aside className="studio-panel" aria-label="iPod Customization Studio">
    <div className="panel-heading"><div><h2>Customize</h2></div>
      <button className="panel-close" onClick={() => customization.setStudio(false)} aria-label="Close studio"><X size={19}/></button></div>
    <div className="studio-tabs main-tabs">
      <button aria-pressed={tab === 'colors'} onClick={() => setTab('colors')}>Colors</button>
      <button aria-pressed={tab === 'stickers'} onClick={() => setTab('stickers')}>Stickers</button>
      <button aria-pressed={tab === 'charm'} onClick={() => setTab('charm')}>Charm</button>
    </div>
    {tab === 'colors' ? <ColorControls customization={customization}/> : tab === 'stickers'
      ? <StickerControls customization={customization}/> : <section className="studio-section">
        <h3>Beaded charm</h3><CharmOptions charm={customization.charm} setCharm={customization.setCharm}/>
      </section>}
    <div className="studio-actions">
      <button onClick={customization.reset}><RotateCcw size={15}/> Reset to Default</button>
      <button className="studio-save" onClick={customization.save}><Save size={15}/> Save</button>
    </div>
    <p className="studio-tip" role="status">{customization.message || (customization.dirty ? 'Unsaved changes' : 'Changes preview live on your iPod.')}</p>
  </aside>;
}
