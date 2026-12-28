import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies root static assets and src/assets into dist/ so both GitHub Pages
      // root deployments and Vite production builds resolve every image cleanly.
      {
        name: 'copy-static-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          const srcAssets = path.resolve(__dirname, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, path.resolve(distDir, 'src/assets'), {recursive: true, force: true});
          }
          const rootAssets = [
            'images',
            'favicon.png',
            'ruben-services-centered.webp',
            'ruben-services-lawn.webp',
            'turf-tracer-wide.jpg',
            'CNAME',
            '.nojekyll',
          ];
          for (const asset of rootAssets) {
            const from = path.resolve(__dirname, asset);
            if (fs.existsSync(from)) {
              fs.cpSync(from, path.resolve(distDir, asset), {recursive: true, force: true});
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
