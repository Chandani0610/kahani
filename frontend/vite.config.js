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
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react/') || id.includes('react-dom/') || id.includes('react-router-dom/')) {
                return 'vendor-react'
              }
              if (id.includes('react-icons/')) {
                return 'vendor-icons'
              }
              if (id.includes('framer-motion/')) {
                return 'vendor-motion'
              }
              if (id.includes('@heroicons/react/')) {
                return 'vendor-heroicons'
              }
              if (id.includes('@material-tailwind/')) {
                return 'vendor-tailwind'
              }
              if (id.includes('axios/')) {
                return 'vendor-axios'
              }
            }
          },
        },
      },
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

