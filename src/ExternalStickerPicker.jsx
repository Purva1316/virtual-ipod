import React, { useEffect, useState } from 'react';
import { Search, Shuffle } from 'lucide-react';

const iconUrl = name => '/api/stickers/icon?name=' + encodeURIComponent(name);
const label = name => name.replace(/-/g, ' ');

function readDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(new Blob([blob], { type: 'image/svg+xml' }));
  });
}

export default function ExternalStickerPicker({ onAdd }) {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [names, setNames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/stickers?query=' + encodeURIComponent(query), { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setNames(data.names || []); setLoading(false); })
      .catch(e => {
        if (e.name !== 'AbortError') {
          setNames([]); setLoading(false); setError('Could not load stickers. Try again.');
        }
      });
    return () => controller.abort();
  }, [query, revision]);

  async function select(name) {
    if (adding) return;
    setAdding(name); setError('');
    try {
      const response = await fetch(iconUrl(name));
      if (!response.ok) throw new Error();
      const data = await readDataUrl(await response.blob());
      onAdd('iconify:' + name, data);
    } catch { setError('Could not add this sticker. Try again.'); }
    finally { setAdding(''); }
  }

  function search(e) {
    e.preventDefault();
    setQuery(input.trim()); setRevision(n => n + 1);
  }

  return <>
    <div className="sticker-heading"><h3>Stickers</h3>
      <button className="shuffle-stickers" onClick={() => setRevision(n => n + 1)}><Shuffle size={13}/> Shuffle</button></div>
    <form className="sticker-search" onSubmit={search}>
      <input value={input} onChange={e => setInput(e.target.value)} placeholder="Search stickers" aria-label="Search external stickers" maxLength={60}/>
      <button aria-label="Search stickers" type="submit"><Search size={15}/></button>
    </form>
    {loading ? <p className="studio-tip" role="status">Loading stickers…</p> :
      <div className="sticker-grid">{names.map(name => <button key={name} disabled={!!adding}
        onClick={() => select(name)} aria-label={'Add ' + label(name)} title={label(name)}>
        <img className="sticker-art" src={iconUrl(name)} alt="" draggable={false}/>
      </button>)}</div>}
    {!loading && !names.length && !error && <p className="studio-tip">No stickers found. Try another search.</p>}
    {error && <p className="studio-tip" role="status">{error}</p>}
  </>;
}
