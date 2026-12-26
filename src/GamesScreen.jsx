import React from 'react';
import { Gamepad2, Grid3X3, Spline } from 'lucide-react';
import { gameNames } from './useGames';

const icons = [Spline, Grid3X3, Gamepad2];
export function gameCaption(games) {
  if (games.game === null) return 'Games';
  if (games.game === 0) return 'Score ' + games.snake.score;
  if (games.game === 1) return games.result || 'Your turn · X';
  return 'Pairs ' + games.match.matched.length / 2 + '/4';
}

export default function GamesScreen({ games }) {
  if (games.game === null) return <div className="games-menu">
    {gameNames.map((name, i) => {
      const Icon = icons[i];
      return <button key={name} className={games.cursor === i ? 'active' : ''}
        onClick={() => games.choose(i)}><Icon size={14}/><span>{name}</span></button>;
    })}
  </div>;
  if (games.game === 0) {
    const s = games.snake;
    return <div className="snake-screen">
      <svg viewBox="0 0 192 96" role="img" aria-label={'Snake, score ' + s.score}>
        <defs><pattern id="snake-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#cad5c8" strokeWidth=".7"/>
        </pattern></defs>
        <rect width="192" height="96" fill="#e5eddf"/><rect width="192" height="96" fill="url(#snake-grid)"/>
        {s.body.map(([x,y], i) => <rect key={x + ',' + y} x={x*16+1} y={y*16+1} width="14" height="14" rx="3" fill={i ? '#48795c' : '#244f39'}/>)}
        {s.food && <circle cx={s.food[0]*16+8} cy={s.food[1]*16+8} r="5" fill="#c25c43"/>}
      </svg>
      {!s.running && <button className="snake-start" onClick={games.select}>{s.over ? 'Game over · Replay' : 'Play'}</button>}
    </div>;
  }
  if (games.game === 1) return <div className="tic-screen">
    <div className="tic-grid">{games.board.map((mark, i) => <button key={i}
      className={games.cursor === i ? 'chosen' : ''} onClick={() => games.choose(i)}
      aria-label={'Square ' + (i + 1) + (mark ? ', ' + mark : '')}>{mark}</button>)}</div>
    {games.result && <button className="game-replay" onClick={games.select}>Replay</button>}
  </div>;
  return <div className="match-screen">
    <div className="match-grid">{games.match.cards.map((card, i) => {
      const visible = games.match.flipped.includes(i) || games.match.matched.includes(i);
      return <button key={i} className={(games.cursor === i ? 'chosen ' : '') + (games.match.matched.includes(i) ? 'matched' : '')}
        onClick={() => games.choose(i)} aria-label={'Card ' + (i + 1) + (visible ? ', ' + card : ', hidden')}>{visible ? card : '?'}</button>;
    })}</div>
    {games.match.matched.length === 8 && <button className="game-replay" onClick={games.select}>Replay</button>}
  </div>;
}
