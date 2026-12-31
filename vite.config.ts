import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: Object.fromEntries([
        '', 'work/form', 'work/aurel', 'demo/form', 'demo/aurel', 'privacy', 'terms'
      ].map((page) => [page || 'home', resolve(import.meta.dirname, page, 'index.html')]))
    }
  }
})
