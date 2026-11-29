import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import externalGlobals from 'rollup-plugin-external-globals';
import path from 'node:path';
import { buildCodex } from './scripts/codex/build';

const root = __dirname;

/**
 * Serves /codex.json in dev (rebuilt on every content change) and emits it as
 * a file next to index.html in production. Validation errors fail the build.
 */
function codexPlugin(): Plugin {
  let cache: string | null = null;
  const compile = (strict: boolean) => {
    const { codex, errors, warnings } = buildCodex(root);
    for (const w of warnings) console.warn(`[codex] warn  ${w}`);
    if (errors.length) {
      const msg = `[codex] ${errors.length} content error(s):\n  ` + errors.join('\n  ');
      if (strict) throw new Error(msg);
      console.error(msg);
    }
    return JSON.stringify(codex);
  };
  return {
    name: 'eskar-codex',
    configureServer(server) {
      server.watcher.add(path.join(root, 'content'));
      server.watcher.on('all', (_evt, file) => {
        if (file.includes(`${path.sep}content${path.sep}`)) {
          cache = null;
          server.ws.send({ type: 'full-reload' });
        }
      });
      server.middlewares.use((req, res, next) => {
        if (!req.url?.split('?')[0].endsWith('/codex.json')) return next();
        cache ??= compile(false);
        res.setHeader('Content-Type', 'application/json');
        res.end(cache);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'codex.json', source: compile(true) });
    },
  };
}

/**
 * Artifact builds (ESKAR_CDN=1) load React from cdnjs as pinned UMD builds instead
 * of bundling it. The default build is fully self-contained.
 */
const CDN = process.env.ESKAR_CDN === '1';

const REACT_CDN = [
  'https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js',
];

function reactFromCdn(): Plugin {
  return {
    name: 'eskar-react-cdn',
    apply: () => CDN,
    transformIndexHtml() {
      return REACT_CDN.map((src) => ({ tag: 'script', attrs: { src, crossorigin: 'anonymous' }, injectTo: 'head' as const }));
    },
  };
}

export default defineConfig(() => ({
  base: './',
  plugins: [react({ jsxRuntime: 'classic' }), codexPlugin(), reactFromCdn()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      external: CDN ? ['react', 'react-dom', 'react-dom/client'] : [],
      plugins: CDN ? [externalGlobals({ react: 'React', 'react-dom': 'ReactDOM', 'react-dom/client': 'ReactDOM' })] : [],
      output: {
        entryFileNames: 'app.js',
        assetFileNames: (info) => (info.names?.[0]?.endsWith('.css') ? 'app.css' : '[name][extname]'),
      },
    },
  },
}));
