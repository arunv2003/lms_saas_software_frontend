import { defineConfig, createLogger, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const logger = createLogger();
const originalError = logger.error;
logger.error = (msg, options) => {
  // Suppress benign WebSocket proxy aborts/resets caused by browser page reload or tab navigation
  if (
    typeof msg === 'string' &&
    (msg.includes('ECONNABORTED') || msg.includes('ECONNRESET') || msg.includes('EPIPE'))
  ) {
    return;
  }
  originalError(msg, options);
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_BACKEND_URL || env.BACKEND_URL || 'http://127.0.0.1:5001';

  return {
    customLogger: logger,
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        },
        '/socket.io': {
          target,
          ws: true,
          changeOrigin: true,
        },
        '/uploads': {
          target,
          changeOrigin: true,
        },
      },
    },
  };
});


