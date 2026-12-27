import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// `npx vite build -c preview/vite.config.ts` makes a copy that runs without the server, for sharing by link.
const here = (f: string) => path.resolve(__dirname, f);
const relativeArt: Plugin = {
  name: 'relative-art',
  enforce: 'pre',
  transform: (code, id) => (/\/src\/.*\.(tsx?|css)$/.test(id) ? code.replace(/(["'`(])\/(bosses|faces|arena-banner|cozy-hero|dueto-logo)/g, '$1./$2') : null),
};
export default defineConfig({
  root: __dirname, base: './', publicDir: here('../public'), plugins: [relativeArt, react()],
  resolve: { alias: [
    { find: /^(express|cors)$/, replacement: here('shims.ts') },
    { find: /^node:(fs|path|crypto|url)$/, replacement: here('node.ts') },
  ] },
  build: { outDir: '../preview-dist', emptyOutDir: true, assetsInlineLimit: 0, modulePreload: false, chunkSizeWarningLimit: 3000, rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } } },
});
