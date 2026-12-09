// import react from '@vitejs/plugin-react'
// import { defineConfig, loadEnv } from 'vite'

// // https://vite.dev/config/
// export default defineConfig(({ mode }) => {
//   const env = loadEnv(mode, process.cwd(), '')
//   const prefix = env.VITE_API_PREFIX || ''

//   return {
//     plugins: [react()],
//     // Dev only: forward legacy API calls to the backend so the browser sees one origin (session cookie is sent).
//     server: env.VITE_PROXY_TARGET
//       ? { proxy: { [`${prefix}/qlPro`]: { target: env.VITE_PROXY_TARGET, changeOrigin: true } } }
//       : undefined,
//   }
// })
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const prefix = env.VITE_API_PREFIX || ''

  // Legacy backend route groups the Quality-Process module calls.
  // '/login' must be proxied too so the session cookie is set on the dev origin (localhost:5173).
  const proxiedRoutes = ['/qlPro', '/ComplaintRoutes', '/global', '/login']
  const proxy = Object.fromEntries(
    proxiedRoutes.map((route) => [`${prefix}${route}`, { target: env.VITE_PROXY_TARGET, changeOrigin: true }])
  )

  return {
    plugins: [react()],
    // Dev only: forward legacy API calls to the backend so the browser sees one origin (session cookie is sent).
    server: env.VITE_PROXY_TARGET ? { proxy } : undefined,
  }
})