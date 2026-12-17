import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const defaultProxyTarget = (env.VITE_API_URL || 'http://localhost:5000').replace(/\/api\/?$/, '')
  const proxyTarget = env.VITE_API_PROXY_TARGET || defaultProxyTarget

  return {
    plugins: [react()],
    build: {
      chunkSizeWarningLimit: 600,
    },
    server: {
      port: Number.parseInt(env.VITE_DEV_PORT || '3000', 10),
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/uploads': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})

