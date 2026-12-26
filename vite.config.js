import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import analyzeHandler from './api/analyze.js';

function localApiPlugin() {
  return {
    name: 'local-api-analyze',
    configureServer(server) {
      server.middlewares.use('/api/analyze', async (req, res) => {
        // Parse JSON body for POST requests so the handler matches Vercel's runtime
        if (req.method === 'POST') {
          let raw = '';
          req.on('data', (chunk) => {
            raw += chunk;
            if (raw.length > 10 * 1024 * 1024) {
              req.destroy();
            }
          });
          req.on('end', async () => {
            try {
              req.body = raw ? JSON.parse(raw) : {};
            } catch {
              req.body = null;
            }
            const wrappedRes = {
              status(code) {
                res.statusCode = code;
                return wrappedRes;
              },
              setHeader(name, value) {
                res.setHeader(name, value);
                return wrappedRes;
              },
              json(payload) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(payload));
              },
              end(payload) {
                res.end(payload);
              },
            };
            await analyzeHandler(req, wrappedRes);
          });
          return;
        }

        const wrappedRes = {
          status(code) {
            res.statusCode = code;
            return wrappedRes;
          },
          setHeader(name, value) {
            res.setHeader(name, value);
            return wrappedRes;
          },
          json(payload) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(payload));
          },
          end(payload) {
            res.end(payload);
          },
        };
        await analyzeHandler(req, wrappedRes);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Expose GEMINI_* vars to server-side dev middleware only (never via VITE_ prefix)
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
    process.env.GEMINI_MODEL = env.GEMINI_MODEL;
  }

  return {
    plugins: [react(), localApiPlugin()],
    server: {
      port: 5173,
    },
  };
});
