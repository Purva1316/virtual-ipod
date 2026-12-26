import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BatteryFull, BookOpen, ChevronRight, Disc3, Gamepad2, Music2, Pin, Play, Pause, SkipBack, SkipForward, Settings2, Palette } from 'lucide-react';
import { useNavigation } from './navigation';
import MusicPanel from './MusicPanel';
import { useMusicLibrary } from './musicLibrary';
import NowPlaying from './NowPlaying';
import PinterestPanel, { savedBoard } from './PinterestPanel';
import { pinImage, usePinterestBoard } from './usePinterestBoard';
import { useGames } from './useGames';
import GamesScreen, { gameCaption } from './GamesScreen';
import { useReading, sections } from './useReading';
import ReadingScreen, { ReadingSearchButton } from './ReadingScreen';
import BookEditor from './BookEditor';
import { useCustomization } from './useCustomization';
import CustomizationStudio from './CustomizationStudio';
import StickerLayer from './StickerLayer';
import BeadedCharm from './BeadedCharm';

const items = [
  { label: 'Music', icon: Music2, description: 'Your local music library.' },
  { label: 'Pinterest', icon: Pin, description: 'Your inspiration boards.' },
  { label: 'Games', icon: Gamepad2, description: 'Your games will live here.' },
  { label: 'Reading Corner', icon: BookOpen, description: 'Your reading collection will live here.' },
  { label: 'Customize', icon: Palette, description: 'Personalize your iPod.' }
];

function useClock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  return time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function MusicScreen({ music, onOpenMusic }) {
  const list = useRef(null);
  useEffect(() => {
    const row = list.current?.children[music.selected];
    if (row) {
      if (row.offsetTop < list.current.scrollTop) list.current.scrollTop = row.offsetTop;
      else if (row.offsetTop + row.offsetHeight > list.current.scrollTop + list.current.clientHeight)
        list.current.scrollTop = row.offsetTop + row.offsetHeight - list.current.clientHeight;
    }
  }, [music.selected, music.songs.length]);
  if (music.nowPlaying && music.current) return <NowPlaying music={music}/>;
  return <div className="music-screen">
    <div className="music-list" ref={list}>
      <button className={'song-row ' + (music.selected === 0 ? 'active' : '')} onClick={onOpenMusic}>＋ Add songs</button>
      {music.songs.map((song, i) => <button key={song.id}
        className={'song-row ' + (music.selected === i + 1 ? 'active' : '')}
        onClick={() => music.playSong(song)}><Music2 size={12}/><span>{song.title}</span></button>)}
    </div>
    {music.error && <div className="music-error" role="status">{music.error}</div>}
  </div>;
}

function PinterestScreen({ pinterest, board }) {
  const grid = useRef(null);
  const { data, error, selected, expanded } = pinterest;
  useEffect(() => {
    const container = grid.current;
    const tile = container?.children[selected];
    if (!tile) return;
    if (tile.offsetTop < container.scrollTop) container.scrollTop = tile.offsetTop;
    else if (tile.offsetTop + tile.offsetHeight > container.scrollTop + container.clientHeight)
      container.scrollTop = tile.offsetTop + tile.offsetHeight - container.clientHeight;
  }, [selected, expanded, data]);
  if (!board) return <div className="detail"><Pin size={22}/><strong>Pinterest</strong>
    <button className="screen-action" onClick={pinterest.openSettings}>Add board</button></div>;
  if (error) return <div className="detail"><span>{error}</span>
    <button className="screen-action" onClick={pinterest.select}>Retry</button></div>;
  if (!data) return <div className="detail" role="status">Loading board…</div>;
  if (!data.pins.length) return <div className="detail">No public pins found.</div>;
  if (expanded) return <div className="pin-expanded">
    <img src={pinImage(data.pins[selected].image)} alt={'Pin ' + (selected + 1)} />
    <a href={'https://www.pinterest.com/pin/' + encodeURIComponent(data.pins[selected].id) + '/'}
      target="_blank" rel="noreferrer" aria-label="Open this pin on Pinterest">↗</a>
  </div>;
  return <div className="pin-screen-grid" ref={grid} aria-label="Board pins">
    {data.pins.map((pin, i) => <button key={pin.id} className={selected === i ? 'pin-selected' : ''}
      onClick={() => pinterest.openPin(i)} aria-label={'View pin ' + (i + 1)}>
      <img src={pinImage(pin.image)} alt="" />
    </button>)}
  </div>;
}

function Screen({ nav, onOpenMusic, music, pinterest, board, games, reading }) {
  const time = useClock();
  const SelectedIcon = items[nav.index].icon;
  const PageIcon = nav.page === null ? null : items[nav.page].icon;
  return <section className="screen-bezel" aria-label="iPod display">
    <div className="lcd">
      <div className="status"><strong>iPod</strong><span>{time}</span><BatteryFull size={19} strokeWidth={1.8} aria-label="Battery full" /></div>
      {nav.page === null ? <div className="screen-content">
        <div className="menu-list" role="menu" aria-label="Main menu">
          {items.map(({ label, icon: Icon }, i) => <button key={label} role="menuitem" className={'menu-item ' + (i === nav.index ? 'active' : '')}
            onClick={() => {
              if (i === 4) { nav.setIndex(i); nav.openStudio(); }
              else if (i === nav.index) nav.select();
              else nav.setIndex(i);
            }}>
            <Icon size={13} strokeWidth={2.2} /><span>{label}</span>{i === nav.index && <ChevronRight size={12} />}
          </button>)}
        </div>
        <div className="preview" aria-hidden="true"><div className="record"><div className="record-core"><SelectedIcon size={24} strokeWidth={1.6} /></div></div><span>{items[nav.index].label}</span></div>
      </div> : nav.page === 0 ? <MusicScreen music={music} onOpenMusic={onOpenMusic} />
      : nav.page === 1 ? <PinterestScreen pinterest={pinterest} board={board} />
      : nav.page === 2 ? <GamesScreen games={games} /> : <ReadingScreen reading={reading} />}
      <div className="screen-bottom"><span>{nav.page === null ? 'Main Menu' : nav.page === 0 && music.current ? music.current.title : nav.page === 1 ? pinterest.data?.name || 'Pinterest' : nav.page === 2 ? gameCaption(games) : reading.section === null ? 'Reading Corner' : sections[reading.section]}</span>
        {nav.page === 1 && <button className="board-settings" onClick={pinterest.openSettings} aria-label="Board settings"><Settings2 size={12}/></button>}
        {nav.page === 3 && <ReadingSearchButton reading={reading}/>}
        {nav.playing && <Play size={10} fill="currentColor" />}</div>
    </div>
  </section>;
}

function ClickWheel({ nav }) {
  const wheel = useRef(null);
  const gesture = useRef(null);
  useEffect(() => {
    const el = wheel.current;
    function onWheel(e) {
      e.preventDefault();
      if (e.deltaY || e.deltaX) nav.wheelMove((e.deltaY || e.deltaX) > 0 ? 1 : -1);
    }
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [nav.wheelMove]);
  function angle(e) {
    const r = wheel.current.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
  }
  function start(e) {
    if (e.target.closest('button')) return;
    gesture.current = { angle: angle(e), distance: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e) {
    if (!gesture.current) return;
    const a = angle(e);
    let delta = a - gesture.current.angle;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    gesture.current.angle = a;
    gesture.current.distance += delta;
    if (Math.abs(gesture.current.distance) > 0.48) {
      nav.move(gesture.current.distance > 0 ? 1 : -1);
      gesture.current.distance = 0;
    }
  }
  return <div className="wheel" ref={wheel} onPointerDown={start} onPointerMove={drag}
    onPointerUp={() => { gesture.current = null; }} onPointerCancel={() => { gesture.current = null; }}>
    <button className="wheel-menu" onClick={nav.back} aria-label="Menu">MENU</button>
    <button className="wheel-prev" onClick={() => nav.skip(-1)} aria-label="Previous"><SkipBack size={19} fill="currentColor" /></button>
    <button className="wheel-next" onClick={() => nav.skip(1)} aria-label="Next"><SkipForward size={19} fill="currentColor" /></button>
    <button className="wheel-play" onClick={nav.toggle} aria-label={nav.playing ? 'Pause' : 'Play'}><Play size={13} fill="currentColor" /><Pause size={13} fill="currentColor" /></button>
    <button className="wheel-select" onClick={nav.select} aria-label="Select highlighted item" />
  </div>;
}

function lightInk(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722 < 145 ? '#f5f6f7' : '#252a2d';
}
function Device({ nav, onOpenMusic, music, pinterest, board, games, reading, customization }) {
  const { body, wheel, screen } = customization.design;
  return <div className="device-shell" style={{ '--body-color': body, '--wheel-color': wheel, '--screen-color': screen,
    '--wheel-ink': lightInk(wheel), '--screen-ink': lightInk(screen) }}><div className="device-face">
    <StickerLayer customization={customization}/>
    <Screen nav={nav} onOpenMusic={onOpenMusic} music={music} pinterest={pinterest} board={board} games={games} reading={reading} />
    <ClickWheel nav={nav} />
  </div><BeadedCharm charm={customization.charm} setCharm={customization.setCharm}/></div>;
}

export default function App() {
  const [panelOpen, setPanelOpen] = useState(null);
  const [board, setBoard] = useState(savedBoard);
  const [editing, setEditing] = useState(null);
  const customization = useCustomization();
  useEffect(() => { if (panelOpen) customization.setStudio(false); }, [panelOpen, customization.setStudio]);
  const music = useMusicLibrary();
  const games = useGames();
  const openMusic = useCallback(() => setPanelOpen('music'), []);
  const openPinterest = useCallback(() => setPanelOpen('pinterest'), []);
  const openEditor = useCallback((book, status) => {
    setEditing({ book, status });
    setPanelOpen('reading');
  }, []);
  const reading = useReading(openEditor);
  const pinterest = usePinterestBoard(board, openPinterest);
  function saveBoard(url) {
    setBoard(url);
    try { localStorage.setItem('ipod-pinterest-board', url); } catch { /* Storage may be unavailable. */ }
  }
  const selectMusic = useCallback(() => {
    if (music.nowPlaying && music.current) music.toggle();
    else if (music.selected === 0) openMusic();
    else if (music.songs[music.selected - 1]) music.playSong(music.songs[music.selected - 1]);
  }, [music.nowPlaying, music.current, music.toggle, music.selected, music.songs, music.playSong, openMusic]);
  const openStudio = useCallback(() => {
    setPanelOpen(null);
    customization.setStudio(true);
  }, [customization.setStudio]);
  const nav = useNavigation(items.length, { ...music, select: selectMusic }, pinterest, games, reading, openStudio, customization);
  return <main className={'stage ' + (customization.studio ? 'studio-open' : '')}>
    <header className="site-header"><div className="brand"><span className="brand-mark"><Disc3 size={19} strokeWidth={1.7} /></span><span>iPod <b>Classic</b></span></div></header>
    <div className="device-position"><Device nav={nav} onOpenMusic={openMusic} music={music} pinterest={pinterest} board={board} games={games} reading={reading} customization={customization} /></div>
    {customization.studio && <div onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); customization.setStudio(false); } }}>
      <CustomizationStudio customization={customization}/></div>}
    {panelOpen && <div onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setPanelOpen(null); } }}>
      {panelOpen === 'music' && <MusicPanel onAdd={music.addFiles} onClose={() => setPanelOpen(null)} music={music} />}
      {panelOpen === 'pinterest' && <PinterestPanel board={board} onSave={saveBoard} onClose={() => setPanelOpen(null)} />}
      {panelOpen === 'reading' && editing && <BookEditor key={editing.book?.id || 'new'} book={editing.book}
        defaultStatus={editing.status} reading={reading} onClose={() => setPanelOpen(null)} />}
    </div>}
  </main>;
}
