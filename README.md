# iPod Classic

A responsive virtual iPod built with React, Vite, JavaScript and CSS.

## Run locally

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Use `npm run build` for a production build.

## Add and play songs

1. Open **Music** and select **Add songs**.
2. Choose one or more audio files, or drag them onto the upload area.
3. Select a song in the iPod's Music list to play it.

Songs are stored locally in the browser's IndexedDB. They remain available on later visits in the same browser and origin, subject to browser storage limits and clearing site data. Files are not uploaded to a server. Audio format support depends on the browser.

Use the wheel to highlight songs, the center button to select, and play/pause to control playback. Previous and Next skip tracks while in Music. Songs advance automatically when playback ends. Arrow keys navigate, Enter selects, Escape returns, and Space toggles playback. Other sections remain placeholders.

Open **Add songs** to remove songs from the library or restore removed songs. Removed songs remain in browser storage until site data is cleared.

## Pinterest board

Open **Pinterest → Add board**, paste the full URL of a public board, and select **Save**. The link is stored in this browser. Pins appear directly on the iPod screen. Rotate the wheel to browse, press the center button to enlarge a pin, and press MENU to return. Use the settings icon in the screen footer to change the board. Private boards and shortened pin.it links are unsupported.

The local Vite server reads the anonymous public board page and serves its thumbnails. This uses Pinterest's page data format, which may change. It requires internet access and a running Vite server (`npm run dev` or `npm run preview`). A static-only deployment needs an equivalent server endpoint. The gallery displays the pins returned in the initial public page.

## Games

Open **Games** to play Snake, Tic-tac-toe or Match Pairs. Use the wheel or arrow keys to navigate and the center button or Enter to select. In Snake, use arrow keys to steer or rotate the wheel to turn. Play/Pause pauses Snake. MENU or Escape returns to the game list and then to the main menu. The game boards also support clicking.

## Reading Corner

Open **Reading Corner** to browse My Bookshelf, Currently Reading, Finished Books and TBR. Use the wheel or arrow keys to navigate and select **Add book** to open the editor. Select a book to edit or delete it. Covers can be uploaded or supplied by URL. The bookshelf search matches titles and authors.

The editor supports page counts, reading status, completion dates, star ratings and reviews. **Start reading** moves a TBR book into Currently Reading. **Mark finished** moves a reading book into Finished Books. Edit a finished book to add its rating and review.

Books and progress are stored in LocalStorage for this browser and site origin. Clearing site data removes them. Uploaded covers are resized before saving to reduce storage usage.

## Customization Studio

Select **Customize** in the main menu or header. The Colors tab changes the body, click wheel and screen independently using red, green, blue, yellow or a custom picker. The Stickers tab shows a mixed selection of vivid stickers. Select **Shuffle** for another selection. Add stickers, drag them on the live device, and adjust their size and rotation in the panel. Select a placed sticker to delete it. Stickers are kept away from the screen and click wheel.

Select **Save** to store the design in LocalStorage. **Reset to Default** restores the preview; select Save to keep the reset after refreshing.
