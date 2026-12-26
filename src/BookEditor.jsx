import React, { useState } from 'react';
import { X } from 'lucide-react';
import { BookCover, Progress } from './ReadingScreen';
import { percent, statusLabels, statuses, today } from './useReading';

async function coverFromFile(file) {
  if (!file?.type.startsWith('image/')) throw new Error('Choose an image file.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 300 / bitmap.width, 450 / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', .75);
}

export default function BookEditor({ book, defaultStatus, reading, onClose }) {
  const [draft, setDraft] = useState(() => book ? { ...book } : {
    id: crypto.randomUUID(), title: '', author: '', cover: '', status: defaultStatus,
    current: 0, total: 100, rating: 0, review: '', completed: defaultStatus === 'finished' ? today() : ''
  });
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const update = (key, value) => setDraft(d => ({ ...d, [key]: value }));
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { update('cover', await coverFromFile(file)); setError(''); }
    catch { setError('Could not read that cover image. Try another file.'); }
    e.target.value = '';
  }
  function save(status = draft.status) {
    const total = Number(draft.total), current = Number(draft.current);
    if (!draft.title.trim() || !draft.author.trim()) { setError('Enter a title and author.'); return; }
    if (!Number.isInteger(total) || total < 1 || !Number.isInteger(current) || current < 0 || current > total) {
      setError('Enter a positive total and a current page between 0 and the total.'); return;
    }
    if (draft.cover && !/^data:image\/(jpeg|png|webp);base64,/i.test(draft.cover) && !/^https?:\/\//i.test(draft.cover)) {
      setError('Use an http or https cover URL, or upload an image.'); return;
    }
    const saved = { ...draft, title: draft.title.trim(), author: draft.author.trim(), total,
      current: status === 'finished' ? total : current, status,
      completed: status === 'finished' ? draft.completed || today() : '' };
    if (reading.save(saved)) onClose();
  }
  function submit(e) { e.preventDefault(); save(); }
  return <aside className="side-panel reading-editor" aria-label="Book editor">
    <div className="panel-heading"><div><div className="eyebrow">Reading Corner</div><h2>{book ? 'Edit book' : 'Add book'}</h2></div>
      <button className="panel-close" onClick={onClose} aria-label="Close book editor"><X size={19}/></button></div>
    <form onSubmit={submit}>
      <label>Title<input autoFocus value={draft.title} onChange={e => update('title', e.target.value)} required /></label>
      <label>Author<input value={draft.author} onChange={e => update('author', e.target.value)} required /></label>
      <div className="cover-edit"><BookCover book={{ ...draft, title: draft.title || 'Book cover' }}/>
        <div><label>Cover URL<input value={draft.cover?.startsWith('data:') ? '' : draft.cover || ''} placeholder="https://…" onChange={e => update('cover', e.target.value)}/></label>
        <label>Or upload cover<input type="file" accept="image/*" onChange={upload}/></label></div></div>
      <label>Collection<select value={draft.status} onChange={e => update('status', e.target.value)}>
        {statuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></label>
      <div className="page-fields">
        <label>Current page<input type="number" min="0" max={draft.total} value={draft.current} onChange={e => update('current', e.target.value)}/></label>
        <label>Total pages<input type="number" min="1" value={draft.total} onChange={e => update('total', e.target.value)}/></label>
      </div>
      <Progress book={{ current: Number(draft.current), total: Number(draft.total) }}/>
      {draft.status === 'finished' && <>
        <label>Completion date<input type="date" value={draft.completed || ''} onChange={e => update('completed', e.target.value)}/></label>
        <div className="rating-field"><span>Rating</span><div>{[1,2,3,4,5].map(n => <button key={n} type="button"
          aria-label={n + ' stars'} aria-pressed={draft.rating === n} onClick={() => update('rating', n)}>{n <= draft.rating ? '★' : '☆'}</button>)}</div></div>
        <label>Personal review<textarea value={draft.review || ''} onChange={e => update('review', e.target.value)} rows="3"/></label>
      </>}
      {(error || reading.storageError) && <p className="field-error" role="alert">{error || reading.storageError}</p>}
      <div className="editor-actions"><button type="submit" className="primary-action">Save book</button>
        {draft.status === 'tbr' && <button type="button" onClick={() => save('reading')}>Start reading</button>}
        {draft.status === 'reading' && <button type="button" onClick={() => save('finished')}>Mark finished</button>}
      </div>
    </form>
    {book && <div className="delete-book">{confirmDelete ? <>
      <span>Delete this book?</span><button onClick={() => { if (reading.remove(book.id)) onClose(); }}>Confirm delete</button>
      <button onClick={() => setConfirmDelete(false)}>Cancel</button></> :
      <button onClick={() => setConfirmDelete(true)}>Delete book</button>}</div>}
    {draft.status === 'finished' && <small>{percent({ current: Number(draft.current), total: Number(draft.total) })}% recorded</small>}
  </aside>;
}
