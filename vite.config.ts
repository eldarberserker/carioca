import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const servidor = 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { '/ws': { target: servidor, ws: true }, '/api': servidor } },
});
