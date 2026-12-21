import { defineConfig } from 'vite'
import path from 'path'
import { resolve } from 'path'

const rootPages = ['sigurdsasiatiskeribbe']

const servePagesAtRoot = {
  name: 'serve-pages-at-root',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = decodeURIComponent(req.url)
      if (rootPages.some(page => path === `/${page}` || path.startsWith(`/${page}/`))) req.url = '/bursdag' + req.url
      next()
    })
  }
}

export default defineConfig({
  envDir: '..',
  plugins: [servePagesAtRoot],
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../shared')
    }
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        year: resolve(__dirname, '2026/index.html'),
        ribbe: resolve(__dirname, 'sigurdsasiatiskeribbe/index.html')
      }
    }
  },
  base: '/bursdag/'
})
