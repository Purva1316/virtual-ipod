import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';

export default function MusicPanel({ onClose, onAdd, music }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function add(files) {
    if (!files.length || busy) return;
    setBusy(true);
    setError('');
    const success = await onAdd(files);
    setBusy(false);
    if (success) onClose();
    else setError('Could not save these files. Choose audio files and check available browser storage.');
  }
  return <aside className="side-panel music-panel" aria-label="Upload songs">
    <div className="panel-heading"><div><div className="eyebrow">Local library</div><h2>Add songs</h2></div>
      <button className="panel-close" onClick={onClose} aria-label="Close upload panel"><X size={19}/></button></div>
    <p>Choose audio files from your device. Your songs stay in this browser.</p>
    <label className="upload-zone" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}>
      <Upload size={22}/><strong>{busy ? 'Saving songs…' : 'Choose audio files'}</strong>
      <span>MP3, M4A, WAV, OGG or FLAC</span>
      <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.opus,.aiff" multiple disabled={busy}
        onChange={e => { add(e.target.files); e.target.value = ''; }} />
    </label>
    {error && <p className="field-error" role="alert">{error}</p>}
    {!!music.songs.length && <div className="library-manage"><strong>Library</strong>
      {music.songs.map(song => <div key={song.id}><span>{song.title}</span>
        <label className="cover-upload">Cover
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label={'Set cover for ' + song.title}
            onChange={e => { if (e.target.files[0]) music.setSongCover(song, e.target.files[0]); e.target.value = ''; }}/>
        </label>
        <button onClick={() => music.removeSong(song)}>Remove</button></div>)}
    </div>}
    {!!music.removed.length && <div className="library-manage"><strong>Removed songs</strong>
      {music.removed.map(song => <div key={song.id}><span>{song.title}</span><button onClick={() => music.restoreSong(song)}>Restore</button></div>)}
    </div>}
    {music.error && <p className="field-error" role="status">{music.error}</p>}
    <small>You can add a cover if your song has no embedded artwork. Playback support depends on your browser.</small>
  </aside>;
}
