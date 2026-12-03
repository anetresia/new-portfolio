import { existsSync } from 'node:fs'
import { resolve, relative, isAbsolute } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { profile } from './src/data/profile.js'
import { projects } from './src/data/projects.js'

const publicDir = resolve('public')
const paths = [profile.portrait, profile.resume, ...projects.map(project => project.image)].filter(Boolean)
const manifestId = '\0virtual:portfolio-assets'

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [
    react(),
    {
      name: 'portfolio-assets',
      resolveId(id) {
        if (id === 'virtual:portfolio-assets') return manifestId
      },
      load(id) {
        if (id !== manifestId) return
        const assets = paths.filter(path => {
          const file = resolve(publicDir, path)
          const local = relative(publicDir, file)
          return local && !local.startsWith('..') && !isAbsolute(local) && existsSync(file)
        })
        return 'export default ' + JSON.stringify(assets)
      },
    },
  ],
})
