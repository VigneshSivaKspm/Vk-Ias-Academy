import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

function vkIasBackendPlugin(): Plugin {
  let cachedApiApp: ((req: never, res: never, next: () => void) => void) | null = null;

  async function getApiMiddleware() {
    if (cachedApiApp) return cachedApiApp;
    const { tsImport } = await import('tsx/esm/api');
    const mod = (await tsImport('./server/index.ts', import.meta.url)) as {
      createApiApp: () => (req: never, res: never, next: () => void) => void;
    };
    cachedApiApp = mod.createApiApp();
    return cachedApiApp;
  }

  const attachApi = (middlewares: {
    use: (fn: (req: { url?: string }, res: unknown, next: () => void) => void) => void;
  }) => {
    middlewares.use((req, res, next) => {
      const url = req.url || '';
      if (url.startsWith('/api') || url === '/sitemap.xml' || url === '/robots.txt') {
        getApiMiddleware()
          .then((apiApp) => apiApp(req as never, res as never, next))
          .catch(next);
        return;
      }
      next();
    });
  };

  return {
    name: 'vk-ias-embedded-api',
    configureServer(server) {
      if (process.env.EXTERNAL_API === 'true') return;
      attachApi(server.middlewares);
    },
    configurePreviewServer(server) {
      attachApi(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vkIasBackendPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@shared': path.resolve(import.meta.dirname, './shared'),
    },
  },
  server: {
    port: 5173,
    proxy:
      process.env.EXTERNAL_API === 'true'
        ? {
            '/api': { target: 'http://localhost:4000', changeOrigin: true },
            '/sitemap.xml': { target: 'http://localhost:4000', changeOrigin: true },
            '/robots.txt': { target: 'http://localhost:4000', changeOrigin: true },
          }
        : undefined,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-router')) {
            return 'vendor';
          }
          if (id.includes('node_modules/motion')) {
            return 'motion';
          }
          if (id.includes('node_modules/zod') || id.includes('node_modules/react-hook-form')) {
            return 'forms';
          }
        },
      },
    },
  },
});
