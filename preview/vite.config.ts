import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const p = (f: string) => fileURLToPath(new URL(f, import.meta.url));

const mockApi = (): Plugin => ({
  name: 'mock-api',
  configureServer(server) {
    server.middlewares.use('/api', async (req, res) => {
      const game = await server.ssrLoadModule(
        '/@fs' + p('../src/server/core/game.ts')
      );
      const { buildState, submitGuess } = game;
      const crowd = await server.ssrLoadModule('/@fs' + p('../src/server/core/crowd.ts'));
      const userId = 't2_preview';
      const day = Number(new URL(req.url ?? '', 'http://x').searchParams.get('day')) || undefined;
      const d = day ?? game.todayNumber();
      const send = (code: number, body: unknown) => {
        res.statusCode = code;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(body));
      };
      try {
        if (req.url?.startsWith('/crowd/vote')) {
          let raw = '';
          for await (const chunk of req) raw += chunk;
          send(200, await crowd.submitCrowdVote(d, userId, JSON.parse(raw).order));
        } else if (req.url?.startsWith('/crowd')) {
          send(200, await crowd.buildCrowdState(d, userId));
        } else if (req.method === 'POST') {
          let raw = '';
          for await (const chunk of req) raw += chunk;
          send(200, await submitGuess(d, userId, JSON.parse(raw).order));
        } else {
          send(200, await buildState(d, userId));
        }
      } catch (e) {
        send(400, { status: 'error', message: String(e) });
      }
    });
  },
});

export default defineConfig({
  root: p('../src/client'),
  publicDir: p('../public'),
  plugins: [react(), tailwind(), mockApi()],
  resolve: {
    alias: {
      '@devvit/web/server': p('./mock-server.ts'),
      '@devvit/web/client': p('./mock-client.ts'),
    },
  },
  server: { port: 5173, fs: { allow: [p('..')] } },
});
