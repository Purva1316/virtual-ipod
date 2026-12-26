import React, { useEffect, useState } from 'react';
import { Disc3, Pause, Play } from 'lucide-react';

function Cover({ song }) {
  const [image, setImage] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    if (!(song.cover instanceof Blob)) { setImage(null); return; }
    const url = URL.createObjectURL(song.cover);
    setImage({ blob: song.cover, url });
    return () => URL.revokeObjectURL(url);
  }, [song.cover]);
  return image && image.blob === song.cover && !failed
    ? <img src={image.url} alt="Album cover" onError={() => setFailed(true)}/>
    : <div className="cover-fallback" aria-label="No cover art"><Disc3 size="65%" strokeWidth={1.3}/></div>;
}

export default function NowPlaying({ music }) {
  const song = music.current;
  if (!song) return null;
  return <div className="now-playing">
    <div className="now-cover"><Cover song={song}/></div>
    <div className="now-info">
      <span className="now-label">Now Playing</span>
      <strong title={song.title}>{song.title}</strong>
      {song.artist && <span title={song.artist}>{song.artist}</span>}
      {song.album && <span title={song.album}>{song.album}</span>}
      <button className="now-toggle" onClick={music.toggle} aria-label={music.playing ? 'Pause song' : 'Play song'}>
        {music.playing ? <Pause size={12} fill="currentColor"/> : <Play size={12} fill="currentColor"/>}
      </button>
    </div>
    <div className="now-progress" role="progressbar" aria-label="Song progress" aria-valuemin={0}
      aria-valuemax={100} aria-valuenow={Math.round(music.progress * 100)}>
      <span style={{ width: Math.min(100, Math.max(0, music.progress * 100)) + '%' }}/>
    </div>
    <button className="now-back" onClick={() => music.setNowPlaying(false)}>Songs</button>
  </div>;
}
