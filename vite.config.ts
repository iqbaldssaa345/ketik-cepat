import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dual-mode HTML bridge:
// On disk, index.html & ketik.html point to the latest hashed ./assets/kk-app-*.js so Apache (AppServ)
// serves fresh cache-busted builds directly without stale browser HTTP cache.
// Whenever Vite runs (`pnpm dev` OR `pnpm build`), this pre-hook restores /src/main.tsx as the live entry point.
function dualStaticAndVitePlugin(): Plugin {
  return {
    name: 'kk-dual-static-vite',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (html.includes('./assets/kk-app')) {
          return html
            .replace(/<link rel="stylesheet"[^>]*href="\.\/assets\/kk-app[^"]*\.css"[^>]*>\s*/g, '')
            .replace(/<script type="module"[^>]*src="\.\/assets\/kk-app[^"]*\.js"[^>]*><\/script>\s*/g, '')
            .replace('</body>', '  <script type="module" src="/src/main.tsx"></script>\n</body>');
        }
        return html;
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [dualStaticAndVitePlugin(), react(), tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/kk-app-[hash].js',
        chunkFileNames: 'assets/kk-[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'assets/kk-app-[hash].css';
          }
          return 'assets/[name][extname]';
        }
      }
    }
  }
});
