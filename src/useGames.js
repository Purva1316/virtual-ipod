import { useCallback, useEffect, useState } from 'react';

export const gameNames = ['Snake', 'Tic-tac-toe', 'Match Pairs'];
const W = 12, H = 6;
const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const winner = cells => {
  for (const [a,b,c] of lines) if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) return cells[a];
  return cells.every(Boolean) ? 'Draw' : null;
};
const newSnake = () => ({ body: [[4, 3], [3, 3], [2, 3]], dir: 0, queued: 0, food: [8, 3], score: 0, running: false, over: false });
function foodSpot(body) {
  const spots = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!body.some(([a,b]) => a === x && b === y)) spots.push([x,y]);
  return spots[Math.floor(Math.random() * spots.length)] || null;
}
function tick(s) {
  if (!s.running) return s;
  const dir = s.queued, [dx,dy] = directions[dir];
  const head = [s.body[0][0] + dx, s.body[0][1] + dy];
  const eating = s.food && head[0] === s.food[0] && head[1] === s.food[1];
  const occupied = eating ? s.body : s.body.slice(0, -1);
  if (head[0] < 0 || head[0] >= W || head[1] < 0 || head[1] >= H ||
      occupied.some(([x,y]) => x === head[0] && y === head[1])) return { ...s, running: false, over: true };
  const body = [head, ...s.body];
  if (!eating) body.pop();
  const food = eating ? foodSpot(body) : s.food;
  return { ...s, body, dir, food, score: s.score + (eating ? 1 : 0), running: !!food, over: !food };
}
function newMatch() {
  const cards = ['●','●','★','★','◆','◆','♥','♥'];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { cards, flipped: [], matched: [] };
}

export function useGames() {
  const [game, setGame] = useState(null);
  const [cursor, setCursor] = useState(0);
  const [snake, setSnake] = useState(newSnake);
  const [board, setBoard] = useState(() => Array(9).fill(''));
  const [match, setMatch] = useState(newMatch);
  useEffect(() => {
    if (game !== 0 || !snake.running) return;
    const timer = setInterval(() => setSnake(tick), 320);
    return () => clearInterval(timer);
  }, [game, snake.running]);
  useEffect(() => {
    if (game !== 2 || match.flipped.length !== 2) return;
    const timer = setTimeout(() => setMatch(m => {
      const [a,b] = m.flipped;
      return { ...m, flipped: [], matched: m.cards[a] === m.cards[b] ? [...m.matched, a, b] : m.matched };
    }), 700);
    return () => clearTimeout(timer);
  }, [game, match.flipped]);
  const start = useCallback(i => {
    setGame(i); setCursor(0); setSnake(newSnake()); setBoard(Array(9).fill('')); setMatch(newMatch());
  }, []);
  const turn = useCallback(dir => {
    setSnake(s => {
      if ((dir + 2) % 4 === s.dir || s.queued !== s.dir) return s;
      return { ...s, queued: dir };
    });
  }, []);
  const move = useCallback(direction => {
    if (game === 0) setSnake(s => ({ ...s, queued: (s.dir + (direction > 0 ? 1 : 3)) % 4 }));
    else setCursor(i => Math.max(0, Math.min((game === null ? 3 : game === 1 ? 9 : 8) - 1, i + direction)));
  }, [game]);
  const key = useCallback(keyName => {
    if (game === 1 || game === 2) {
      const columns = game === 1 ? 3 : 4;
      const rows = game === 1 ? 3 : 2;
      const delta = { ArrowRight: [1,0], ArrowLeft: [-1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[keyName];
      if (!delta) return false;
      setCursor(i => {
        const x = i % columns + delta[0], y = Math.floor(i / columns) + delta[1];
        return x < 0 || x >= columns || y < 0 || y >= rows ? i : y * columns + x;
      });
      return true;
    }
    if (game !== 0) return false;
    const dir = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 }[keyName];
    if (dir === undefined) return false;
    turn(dir);
    return true;
  }, [game, turn]);
  const choose = useCallback(i => {
    setCursor(i);
    if (game === null) { start(i); return; }
    if (game === 1) {
      setBoard(previous => {
        if (winner(previous)) return Array(9).fill('');
        if (previous[i]) return previous;
        const next = [...previous]; next[i] = 'X';
        if (winner(next)) return next;
        const empty = next.map((v,n) => v ? -1 : n).filter(n => n >= 0);
        const winning = mark => empty.find(n => { const test = [...next]; test[n] = mark; return winner(test) === mark; });
        const cpu = winning('O') ?? winning('X') ?? (empty.includes(4) ? 4 : empty[0]);
        if (cpu !== undefined) next[cpu] = 'O';
        return next;
      });
    }
    if (game === 2) setMatch(m => {
      if (m.matched.length === 8) return newMatch();
      if (m.flipped.length >= 2 || m.flipped.includes(i) || m.matched.includes(i)) return m;
      return { ...m, flipped: [...m.flipped, i] };
    });
  }, [game, start]);
  const select = useCallback(() => {
    if (game === 0) setSnake(s => s.over ? { ...newSnake(), running: true } : { ...s, running: !s.running });
    else choose(cursor);
  }, [game, cursor, choose]);
  const back = useCallback(() => {
    if (game === null) { setCursor(0); return false; }
    setGame(null); setCursor(game); return true;
  }, [game]);
  return { game, cursor, snake, board, match, move, select, back, key, choose, result: winner(board) };
}
