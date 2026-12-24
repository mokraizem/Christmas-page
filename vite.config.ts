import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 650 },
  server: {
    // Windows does not send file change events into Linux containers.
    watch: { usePolling: true, interval: 300 },
  },
});
