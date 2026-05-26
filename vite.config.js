import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],

    // Explicit entry point — fixes the "could not auto-determine entry point" warning
    root: '.',
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: { main: './index.html' }
      }
    },

    // Pre-bundle known deps so Vite doesn't warn on first load
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-router-dom', 'date-fns']
    },

    server: {
      port: 3000,
      proxy: {
        // All /api/jira/* calls are forwarded to Atlassian with auth added here
        // This keeps the API token out of the browser entirely during local dev
        '/api/jira': {
          target: 'https://api.atlassian.com',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/api\/jira/, ''),
          configure(proxy) {
            proxy.on('proxyReq', proxyReq => {
              const email = env.VITE_JIRA_EMAIL || ''
              const token = env.VITE_JIRA_API_TOKEN || ''
              if (email && token) {
                const creds = Buffer.from(`${email}:${token}`).toString('base64')
                proxyReq.setHeader('Authorization', `Basic ${creds}`)
              }
              proxyReq.setHeader('Accept', 'application/json')
            })
          }
        }
      }
    }
  }
})
