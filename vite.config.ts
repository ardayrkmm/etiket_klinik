import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import fs from 'node:fs';
import path from 'node:path';

function offlineAssetsManifestPlugin(): Plugin {
  return {
    name: 'offline-assets-manifest',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, 'dist');
      const assetsDir = path.join(distDir, 'assets');
      const urls: string[] = ['/index.html', '/manifest.webmanifest'];
      if (fs.existsSync(assetsDir)) {
        for (const file of fs.readdirSync(assetsDir)) {
          urls.push(`/assets/${file}`);
        }
      }
      fs.writeFileSync(path.join(distDir, 'sw-assets.json'), JSON.stringify(urls, null, 2));
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    offlineAssetsManifestPlugin(),
    ...(mode === 'https' ? [basicSsl()] : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
}));
