export async function readSongMetadata(file) {
  try {
    const { parseBlob, selectCover } = await import('music-metadata');
    const { common } = await parseBlob(file, { skipCovers: false, duration: false });
    const picture = selectCover(common.picture);
    const cover = picture && /^image\/(jpeg|jpg|png|webp|gif)$/i.test(picture.format)
      ? new Blob([new Uint8Array(picture.data)], { type: picture.format }) : null;
    return { cover, artist: common.artist || '', album: common.album || '', coverChecked: true };
  } catch {
    return { cover: null, artist: '', album: '', coverChecked: true };
  }
}
