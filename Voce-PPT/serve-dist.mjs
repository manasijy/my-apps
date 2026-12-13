// Dependency-free static file server for the built `dist/` folder.
// Usage: node serve-dist.mjs          (defaults to port 4173)
//        PORT=8080 node serve-dist.mjs
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')
const PORT = Number(process.env.PORT) || 4173

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

try {
  await stat(path.join(DIST, 'index.html'))
} catch {
  console.error('Cannot find dist/index.html.')
  console.error('Build the app first:  npm install && npm run build')
  process.exit(1)
}

const server = createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    let pathname = decodeURIComponent(requestUrl.pathname)
    if (pathname === '/') pathname = '/index.html'

    let filePath = path.join(DIST, pathname)
    const relative = path.relative(DIST, filePath)
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Forbidden')
      return
    }

    let info
    try {
      info = await stat(filePath)
    } catch {
      // Single-page-app fallback: serve index.html for unknown routes.
      filePath = path.join(DIST, 'index.html')
      info = await stat(filePath)
    }

    if (info.isDirectory()) {
      filePath = path.join(filePath, 'index.html')
      info = await stat(filePath)
    }

    const type = MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream'
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': info.size,
      'Cache-Control': 'no-cache',
    })
    createReadStream(filePath).pipe(res)
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(`Internal server error: ${error instanceof Error ? error.message : String(error)}`)
  }
})

server.listen(PORT, () => {
  console.log('Crystal Plasticity Model Launcher')
  console.log(`  Serving dist/ at http://localhost:${PORT}`)
  console.log('  Press Ctrl+C to stop the server.')
})
