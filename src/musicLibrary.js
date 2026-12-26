import { useCallback, useEffect, useRef, useState } from 'react';
import { readSongMetadata } from './songMetadata';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('classic-ipod-music', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('songs', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Music storage is blocked by another tab.'));
  });
}

async function databaseAction(mode, action) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('songs', mode);
    const request = action(transaction.objectStore('songs'));
    transaction.oncomplete = () => { db.close(); resolve(request?.result); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
    transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Storage operation cancelled.')); };
  });
}

export function useMusicLibrary() {
  const [songs, setSongs] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [selected, setSelected] = useState(0);
  const [currentId, setCurrentId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [nowPlaying, setNowPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const audio = useRef(null);
  const url = useRef(null);
  const latest = useRef({ songs, currentId });
  latest.current = { songs, currentId };

  useEffect(() => {
    const player = new Audio();
    audio.current = player;
    const update = () => setProgress(Number.isFinite(player.duration) && player.duration > 0 ? player.currentTime / player.duration : 0);
    const play = () => setPlaying(true);
    const pause = () => setPlaying(false);
    const failed = () => { setPlaying(false); setError('This audio file could not be played by your browser.'); };
    const ended = () => {
      const list = latest.current.songs;
      const index = list.findIndex(s => s.id === latest.current.currentId);
      if (index >= 0 && index + 1 < list.length) playSong(list[index + 1]);
      else { setPlaying(false); setProgress(0); }
    };
    player.addEventListener('timeupdate', update);
    player.addEventListener('play', play);
    player.addEventListener('pause', pause);
    player.addEventListener('ended', ended);
    player.addEventListener('error', failed);
    let alive = true;
    databaseAction('readonly', store => store.getAll()).then(list => {
      if (alive) {
        list.sort((a, b) => a.added - b.added);
        setSongs(list.filter(s => !s.removed));
        setRemoved(list.filter(s => s.removed));
      }
    }).catch(() => { if (alive) setError('Browser music storage is unavailable.'); });
    return () => {
      alive = false;
      player.pause();
      player.removeAttribute('src');
      player.removeEventListener('timeupdate', update);
      player.removeEventListener('play', play);
      player.removeEventListener('pause', pause);
      player.removeEventListener('ended', ended);
      player.removeEventListener('error', failed);
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, []);

  // Older library entries may predate artwork extraction.
  useEffect(() => {
    const song = latest.current.songs.find(s => s.id === currentId);
    if (!song || song.coverChecked) return;
    let active = true;
    (async () => {
      const metadata = await readSongMetadata(song.file);
      if (!active) return;
      try {
        await databaseAction('readwrite', store => {
          const request = store.get(song.id);
          request.onsuccess = () => {
            if (request.result && !request.result.coverChecked)
              store.put({ ...request.result, ...metadata });
          };
        });
        if (active) setSongs(list => list.map(s => s.id === song.id && !s.coverChecked ? { ...s, ...metadata } : s));
      } catch { /* Playback still works if artwork cannot be saved. */ }
    })();
    return () => { active = false; };
  }, [currentId]);

  const playSong = useCallback((song) => {
    const player = audio.current;
    if (!player || !song) return;
    setError('');
    setNowPlaying(true);
    if (latest.current.currentId !== song.id) {
      player.pause();
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(song.file);
      player.src = url.current;
      setCurrentId(song.id);
      latest.current.currentId = song.id;
      setProgress(0);
    }
    const index = latest.current.songs.findIndex(s => s.id === song.id);
    if (index >= 0) setSelected(index + 1);
    player.play().catch(() => setError('Playback could not start. Try pressing Play again.'));
  }, []);

  const toggle = useCallback(() => {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) player.pause();
    else {
      const list = latest.current.songs;
      playSong(list.find(s => s.id === latest.current.currentId) || list[0]);
    }
  }, [playSong]);

  const skip = useCallback((direction) => {
    const list = latest.current.songs;
    if (!list.length) return;
    const index = list.findIndex(s => s.id === latest.current.currentId);
    const next = index < 0 ? 0 : Math.max(0, Math.min(list.length - 1, index + direction));
    playSong(list[next]);
  }, [playSong]);

  async function addFiles(files) {
    const valid = Array.from(files).filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac|opus|aiff)$/i.test(f.name));
    if (!valid.length) { setError('Choose an audio file such as MP3, M4A or WAV.'); return false; }
    setError('');
    try {
      const added = [];
      for (const file of valid) {
        const metadata = await readSongMetadata(file);
        added.push({ id: crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, ''),
          file, added: Date.now() + added.length, ...metadata });
      }
      await databaseAction('readwrite', store => { added.forEach(song => store.put(song)); });
      setSongs(list => [...list, ...added]);
      setSelected(latest.current.songs.length + 1);
      return true;
    } catch {
      setError('Could not save songs. Browser storage may be full or unavailable.');
      return false;
    }
  }
  const move = useCallback(direction => {
    setSelected(i => Math.max(0, Math.min(latest.current.songs.length, i + direction)));
  }, []);
  async function setSongCover(song, file) {
    if (!file?.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      setError('Choose an image smaller than 8 MB.'); return false;
    }
    try {
      const updated = { ...song, cover: file, coverChecked: true };
      await databaseAction('readwrite', store => store.put(updated));
      setSongs(list => list.map(s => s.id === song.id ? updated : s));
      setError('');
      return true;
    } catch { setError('Could not save the cover image.'); return false; }
  }
  async function removeSong(song) {
    try {
      const archived = { ...song, removed: true };
      await databaseAction('readwrite', store => store.put(archived));
      if (latest.current.currentId === song.id) {
        audio.current.pause();
        audio.current.removeAttribute('src');
        if (url.current) URL.revokeObjectURL(url.current);
        url.current = null;
        setCurrentId(null);
        setNowPlaying(false);
        setProgress(0);
      }
      setSongs(list => list.filter(s => s.id !== song.id));
      setRemoved(list => [...list, archived]);
      setSelected(0);
      return true;
    } catch { setError('Could not remove the song from the library.'); return false; }
  }
  async function restoreSong(song) {
    try {
      const restored = { ...song, removed: false };
      await databaseAction('readwrite', store => store.put(restored));
      setRemoved(list => list.filter(s => s.id !== song.id));
      setSongs(list => [...list, restored].sort((a, b) => a.added - b.added));
      return true;
    } catch { setError('Could not restore the song.'); return false; }
  }
  return { songs, removed, removeSong, restoreSong, setSongCover, selected, setSelected,
    current: songs.find(s => s.id === currentId), playing, nowPlaying, setNowPlaying,
    progress, error, addFiles, playSong, toggle, skip, move };
}
