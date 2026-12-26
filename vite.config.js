import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pinterestPlugin } from './server/pinterest.js';
import { stickerPlugin } from './server/stickers.js';

export default defineConfig({ plugins: [react(), pinterestPlugin(), stickerPlugin()] });
