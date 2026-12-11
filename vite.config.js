import { defineConfig } from 'vite';

// base: './' にすると GitHub Pages（/tosenkyo/ の下）でもそのまま動く
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1000 },
});
