import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const root = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(root, '..')
const cesiumBuild = path.join(root, 'node_modules/cesium/Build/Cesium')
const BASE = '/lipas-3/'

const DASHBOARD_FILES = ['doctype.html', 'backend.js', 'topo_map.js', 'remote_client.js', 'styles', 'js', 'assets']
const CESIUM_DIRS = ['Cesium.js', 'Workers', 'ThirdParty', 'Assets', 'Widgets']

const mounts: { prefix: string; dir: string; allow: string[] }[] = [
  { prefix: `${BASE}cesium/`, dir: cesiumBuild, allow: CESIUM_DIRS },
  { prefix: `${BASE}dashboard/`, dir: repo, allow: DASHBOARD_FILES },
]

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
}

async function craftTrack(req: { url?: string }, res: import('node:http').ServerResponse, next: () => void) {
  const url = (req.url ?? '').split('?')[0]
  if (url !== `${BASE}api/craft-track` && url !== '/api/craft-track') return next()
  try {
    const load = new Function('specifier', 'return import(specifier)') as (
      specifier: string,
    ) => Promise<{ handler: () => Promise<{ statusCode: number; headers: Record<string, string>; body: string }> }>
    const mod = await load(new URL('../netlify/functions/horizons.mjs', import.meta.url).href)
    const out = await mod.handler()
    res.statusCode = out.statusCode
    for (const [k, v] of Object.entries(out.headers)) res.setHeader(k, String(v))
    res.end(out.body)
  } catch (e) {
    res.statusCode = 502
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: e instanceof Error ? e.message : 'track failed' }))
  }
}

/** Serves Cesium's static assets and the LIPAS dashboard from inside this app. */
function bundledStatics(): Plugin {
  const serve = (req: { url?: string }, res: import('node:http').ServerResponse, next: () => void) => {
    const url = decodeURIComponent((req.url ?? '').split('?')[0])
    for (const m of mounts) {
      if (!url.startsWith(m.prefix)) continue
      const rel = url.slice(m.prefix.length)
      if (!m.allow.includes(rel.split('/')[0])) break
      const file = path.resolve(m.dir, rel)
      if (!file.startsWith(m.dir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) break
      res.setHeader('Content-Type', MIME[path.extname(file)] ?? 'application/octet-stream')
      fs.createReadStream(file).pipe(res)
      return
    }
    next()
  }
  return {
    name: 'lipas-bundled-statics',
    configureServer(server) {
      server.middlewares.use(serve)
      server.middlewares.use(craftTrack)
    },
    configurePreviewServer(server) {
      server.middlewares.use(craftTrack)
    },
    writeBundle(options) {
      const out = options.dir ?? path.join(root, 'dist')
      for (const m of mounts) {
        const target = path.join(out, m.prefix.slice(BASE.length))
        for (const name of m.allow) {
          const src = path.join(m.dir, name)
          if (fs.existsSync(src)) fs.cpSync(src, path.join(target, name), { recursive: true })
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), bundledStatics()],
  base: BASE,
})
