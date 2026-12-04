import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  // The site is served from garv999.github.io/Portfolio/, so assets need this base path.
  base: '/Portfolio/',
  plugins: [react()],
});
