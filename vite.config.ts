import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base ('./') ensures GitHub Pages, Vercel, and Netlify all resolve
// scripts, shaders, and public/music/*.mp3 paths cleanly without 404s.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
          motion: ['framer-motion', 'lucide-react', 'zustand']
        }
      }
    }
  }
});
