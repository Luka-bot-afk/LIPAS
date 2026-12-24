import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const legacyStatic = 'http://127.0.0.1:8080'

const legacyProxy = {
  '^/(doctype|index|landing|cesium_map|earth|earth_globe|earth_mission|mission_planning|profile|sources|mercury|mercury_globe|sun_globe)\\.html': {
    target: legacyStatic,
    changeOrigin: true,
  },
  '^/(styles|js|assets|netlify|configs|papers)/': {
    target: legacyStatic,
    changeOrigin: true,
  },
  '^/(backend|topo_map|mission_planner|remote_client)\\.js$': {
    target: legacyStatic,
    changeOrigin: true,
  },
  '^/data': { target: legacyStatic, changeOrigin: true },
  '^/api': { target: legacyStatic, changeOrigin: true },
  '^/(predict|client-token)': { target: legacyStatic, changeOrigin: true },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/lipas-3/',
  server: { proxy: legacyProxy },
  preview: { proxy: legacyProxy },
})