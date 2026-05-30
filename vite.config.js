import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), react()],

  resolve: {
    alias: {
      // 1. Your source shortcut
      '@': path.resolve(__dirname, './src'),

      // 2. STABILITY FIX: Hard locks all modules to your primary React installation
      'react': path.resolve(__dirname, './node_modules/react'),
      'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
    },
  },

  server: {
    port: 5173,
    host: true,
    
    // 3. HMR STABILIZATION: Keeps the dev socket layer alive 
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173,
    },

    proxy: {
      '/api': {
        target:       'http://localhost:5000',
        changeOrigin: true,
        secure:       false,
        ws:           false, // Prevents proxy from stealing dev websocket handshakes
      },
    },
  },

  preview: {
    port: 4173,
    // Note: preview handles SPA routing natively; no manual fallback key is required here.
  },
});