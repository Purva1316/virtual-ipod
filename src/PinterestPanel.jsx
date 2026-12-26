import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';

const key = 'ipod-pinterest-board';

function boardUrl(value) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || !/^(?:(?:www|in|uk|au|ca)\.)?pinterest\.(com|co\.uk|ca|com\.au|in)$/.test(url.hostname)) return null;
    const match = /^\/([a-zA-Z0-9_]+)\/([a-zA-Z0-9_-]+)\/?$/.exec(url.pathname);
    if (!match || ['pin', 'search', 'ideas', 'settings', 'business'].includes(match[1].toLowerCase())) return null;
    return 'https://www.pinterest.com/' + match[1] + '/' + match[2] + '/';
  } catch { return null; }
}

export function savedBoard() {
  try { return boardUrl(localStorage.getItem(key) || ''); } catch { return null; }
}

export default function PinterestPanel({ board, onSave, onClose }) {
  const [input, setInput] = useState(board || '');
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    const parsed = boardUrl(input);
    if (!parsed) { setError('Paste a full Pinterest board URL, such as https://www.pinterest.com/username/board-name/'); return; }
    setError('');
    setInput(parsed);
    onSave(parsed);
  }
  return <aside className="side-panel pinterest-panel" aria-label="Pinterest board viewer">
    <div className="panel-heading"><div><div className="eyebrow">Inspiration</div><h2>Pinterest board</h2></div>
      <button className="panel-close" onClick={onClose} aria-label="Close Pinterest viewer"><X size={19}/></button></div>
    <p>Paste a public Pinterest board link to save it on your iPod.</p>
    <form onSubmit={submit}>
      <label htmlFor="board-link">Board link</label>
      <div className="link-field"><input id="board-link" value={input} onChange={e => setInput(e.target.value)} placeholder="https://www.pinterest.com/…" />
        <button type="submit">Save</button></div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </form>
    {board && <>
      <a className="spotify-link" href={board} target="_blank" rel="noreferrer">Open board on Pinterest <ExternalLink size={13}/></a>
    </>}
    <small>Public boards are shown here. Private boards require access through Pinterest.</small>
  </aside>;
}
