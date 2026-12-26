import { useCallback, useEffect, useState } from 'react';

export function pinImage(image) {
  return '/api/pinterest/image?url=' + encodeURIComponent(image);
}

export function usePinterestBoard(board, openSettings) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setData(null);
    setError('');
    setSelected(0);
    setExpanded(false);
    if (!board) return;
    const controller = new AbortController();
    fetch('/api/pinterest/board?path=' + encodeURIComponent(new URL(board).pathname), { signal: controller.signal })
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load this board.');
        return result;
      })
      .then(setData)
      .catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, [board, attempt]);
  const move = useCallback(direction => {
    setSelected(i => Math.max(0, Math.min((data?.pins.length || 1) - 1, i + direction)));
  }, [data]);
  const select = useCallback(() => {
    if (!board) openSettings();
    else if (error) setAttempt(n => n + 1);
    else if (data?.pins.length) setExpanded(v => !v);
  }, [board, error, data, openSettings]);
  const back = useCallback(() => {
    if (expanded) { setExpanded(false); return true; }
    return false;
  }, [expanded]);
  const openPin = i => { setSelected(i); setExpanded(true); };
  return { data, error, selected, expanded, move, select, back, openPin, setSelected, openSettings };
}
