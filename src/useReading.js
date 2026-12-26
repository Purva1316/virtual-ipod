import { useCallback, useEffect, useMemo, useState } from 'react';

const storageKey = 'ipod-reading-corner-v1';
export const sections = ['My Bookshelf', 'Currently Reading', 'Finished Books', 'TBR'];
export const statuses = ['tbr', 'reading', 'finished'];
export const statusLabels = { tbr: 'TBR', reading: 'Currently Reading', finished: 'Finished Books' };
export const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
export function percent(book) {
  return book.total > 0 ? Math.min(100, Math.max(0, Math.round(book.current / book.total * 100))) : 0;
}
function loadBooks() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value) ? value.filter(b => b && typeof b.id === 'string' && typeof b.title === 'string' && statuses.includes(b.status)) : [];
  } catch { return []; }
}

export function useReading(openEditor) {
  const [books, setBooks] = useState(loadBooks);
  const [section, setSection] = useState(null);
  const [cursor, setCursor] = useState(0);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [storageError, setStorageError] = useState('');
  const filtered = useMemo(() => {
    if (section === null) return [];
    const term = query.trim().toLowerCase();
    return books.filter(b => (section === 0 || b.status === ['','reading','finished','tbr'][section]) &&
      (!term || (b.title + ' ' + b.author).toLowerCase().includes(term)));
  }, [books, section, query]);
  useEffect(() => {
    if (section !== null) setCursor(i => Math.min(i, filtered.length));
  }, [section, filtered.length]);
  function persist(next) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setBooks(next); setStorageError(''); return true;
    } catch {
      setStorageError('Could not save. Browser storage may be full. Try a smaller cover.');
      return false;
    }
  }
  function save(book) {
    const next = books.some(b => b.id === book.id) ? books.map(b => b.id === book.id ? book : b) : [...books, book];
    return persist(next);
  }
  function remove(id) { return persist(books.filter(b => b.id !== id)); }
  const move = useCallback(direction => {
    setCursor(i => Math.max(0, Math.min(section === null ? 3 : filtered.length, i + direction)));
  }, [section, filtered.length]);
  const select = useCallback(() => {
    if (section === null) { setSection(cursor); setCursor(0); setQuery(''); }
    else {
      const book = cursor ? filtered[cursor - 1] : null;
      openEditor(book || null, ['tbr','reading','finished','tbr'][section]);
    }
  }, [section, cursor, filtered, openEditor]);
  function enter(i) { setSection(i); setCursor(0); setQuery(''); }
  function edit(book) {
    openEditor(book, ['tbr','reading','finished','tbr'][section ?? 0]);
  }
  const closeSearch = useCallback(() => { setSearching(false); setQuery(''); setCursor(0); }, []);
  const back = useCallback(() => {
    if (searching) { closeSearch(); return true; }
    if (section === null) { setCursor(0); return false; }
    setSection(null); setCursor(section); setQuery(''); return true;
  }, [searching, closeSearch, section]);
  function search(value) { setQuery(value); setCursor(0); }
  return { books, section, cursor, setCursor, filtered, query, search, searching, setSearching, closeSearch, enter, edit,
    move, select, back, save, remove, storageError, openEditor };
}
