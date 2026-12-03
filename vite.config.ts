import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so dist/ deploys to GitHub Pages sub-paths or Vercel unchanged.
export default defineConfig({
  base: './',
  plugins: [react()],
});
