import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 3000 },
  preview: { port: 4173 },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900 // three.js + Photo Sphere Viewer
  }
});
