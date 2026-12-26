import React, { useEffect, useRef } from 'react';
import { BookOpen, Bookmark, CheckCircle2, Library, Plus, Search, X } from 'lucide-react';
import { percent, sections } from './useReading';

const icons = [Library, BookOpen, CheckCircle2, Bookmark];
export function BookCover({ book }) {
  return <div className="book-cover" aria-hidden="true">
    {book.cover ? <img src={book.cover} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} /> : null}
    <div className="cover-placeholder"><span>{book.title}</span><small>{book.author}</small></div>
  </div>;
}
export function Stars({ rating = 0 }) {
  return <span className="stars" aria-label={rating + ' out of 5 stars'}>{'★'.repeat(rating) + '☆'.repeat(5 - rating)}</span>;
}
export function Progress({ book }) {
  const value = percent(book);
  return <div className="reading-progress"><div className="progress-track"><span style={{ width: value + '%' }}/></div><small>{value}%</small></div>;
}
export default function ReadingScreen({ reading }) {
  const list = useRef(null);
  const { section, cursor, filtered } = reading;
  useEffect(() => {
    const el = list.current;
    const tile = el?.children[cursor];
    if (!tile) return;
    if (tile.offsetTop < el.scrollTop) el.scrollTop = tile.offsetTop;
    else if (tile.offsetTop + tile.offsetHeight > el.scrollTop + el.clientHeight)
      el.scrollTop = tile.offsetTop + tile.offsetHeight - el.clientHeight;
  }, [cursor, section, filtered.length]);
  if (section === null) return <div className="reading-menu">
    {sections.map((name, i) => {
      const Icon = icons[i];
      return <button key={name} className={cursor === i ? 'active' : ''} onClick={() => { reading.setCursor(i); reading.enter(i); }}>
        <Icon size={14}/>{name}</button>;
    })}
  </div>;
  const grid = section === 0 || section === 3;
  return <div className="reading-view">
    {reading.searching && <div className="reading-search"><input autoFocus placeholder="Title or author" value={reading.query}
      onChange={e => reading.search(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); reading.closeSearch(); } }}/>
      <button onClick={reading.closeSearch} aria-label="Close search"><X size={12}/></button></div>}
    <div ref={list} className={grid ? 'books-grid' : 'reading-list'}>
      <button className={'add-book ' + (cursor === 0 ? 'chosen' : '')} onClick={() => reading.edit(null)}>
        <Plus size={16}/><span>Add book</span></button>
      {filtered.map((book, i) => <button key={book.id} className={'book-tile ' + (cursor === i + 1 ? 'chosen' : '')}
        onClick={() => reading.edit(book)}><BookCover book={book}/>
        <span className="book-info"><b>{book.title}</b><small>{book.author}</small>
          {section === 1 && <Progress book={book}/>}
          {section === 2 && <Stars rating={book.rating || 0}/>}</span>
      </button>)}
      {filtered.length === 0 && <span className="empty-books">{reading.query ? 'No matches' : 'No books yet'}</span>}
    </div>
  </div>;
}
export function ReadingSearchButton({ reading }) {
  if (reading.section !== 0) return null;
  return <button className="board-settings" onClick={() => reading.setSearching(true)} aria-label="Search bookshelf"><Search size={12}/></button>;
}
