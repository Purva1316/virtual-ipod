import { useCallback, useEffect, useRef, useState } from 'react';

export function useNavigation(count, music, pinterest, games, reading, openStudio, customization) {
  const [index, setIndex] = useState(0);
  const [page, setPage] = useState(null);
  const move = useCallback(direction => {
    if (page === 0) {
      if (music.nowPlaying && music.current) music.skip(direction);
      else music.move(direction);
      return;
    }
    if (page === 1) { pinterest.move(direction); return; }
    if (page === 2) { games.move(direction); return; }
    if (page === 3) { reading.move(direction); return; }
    if (page !== null) {
      const next = Math.max(0, Math.min(count - 1, page + direction));
      setPage(next);
      setIndex(next);
    } else setIndex(i => Math.max(0, Math.min(count - 1, i + direction)));
  }, [count, page, music.move, music.nowPlaying, music.current, music.skip, pinterest.move, games.move, reading.move]);
  const select = useCallback(() => {
    if (page === null && index === 4) openStudio();
    else if (page === null) setPage(index);
    else if (page === 0) music.select();
    else if (page === 1) pinterest.select();
    else if (page === 2) games.select();
    else if (page === 3) reading.select();
  }, [page, index, music.select, pinterest.select, games.select, reading.select, openStudio]);
  const back = useCallback(() => {
    if (page === null && customization.studio) { customization.setStudio(false); return; }
    if (page === 0 && music.nowPlaying) { music.setNowPlaying(false); return; }
    if (page === 1 && pinterest.back()) return;
    if (page === 2 && games.back()) return;
    if (page === 3 && reading.back()) return;
    setPage(null);
  }, [page, music.nowPlaying, music.setNowPlaying, pinterest.back, games.back, reading.back, customization.studio, customization.setStudio]);
  const toggle = useCallback(() => {
    if (page === 2) { if (games.game === 0) games.select(); }
    else music.toggle();
  }, [page, games.game, games.select, music.toggle]);
  const lastWheel = useRef(0);
  const wheelMove = useCallback(direction => {
    const now = Date.now();
    if (now - lastWheel.current < 100) return;
    lastWheel.current = now;
    move(direction);
  }, [move]);
  useEffect(() => {
    function onKey(e) {
      if (e.target.closest('input, textarea, select, [contenteditable], .side-panel, .studio-panel, .sticker-layer, .studio-trigger, .charm-control, .charm-overlay')) return;
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button')) return;
      if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Enter', 'Escape', ' '].includes(e.key)) {
        e.preventDefault();
        if (page === 2 && e.key.startsWith('Arrow') && games.key(e.key)) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') move(1);
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') move(-1);
        else if (e.key === 'Enter') select();
        else if (e.key === 'Escape') back();
        else toggle();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, select, back, toggle, page, games.key]);
  const skip = direction => page === 0 ? music.skip(direction) : move(direction);
  return { index, setIndex, page, playing: page === 2 ? games.game === 0 && games.snake.running : music.playing, move, skip, back, select, toggle, wheelMove, openStudio };
}
