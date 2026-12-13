import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { exec } from 'node:child_process'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('./dist', import.meta.url)))
const PORT = Number(process.env.PORT ?? process.argv[2] ?? 4173)
const HOST = process.env.HOST ?? '127.0.0.1'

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
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
}

function openBrowser(url) {
  const cmd =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`
  exec(cmd, () => {})
}

async function send(res, status, filePath) {
  try {
    const data = await readFile(filePath)
    res.writeHead(status, {
      'Content-Type': MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })
    res.end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('404 Not Found')
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    let pathname = decodeURIComponent(url.pathname)
    if (pathname === '/' || pathname === '') pathname = '/index.html'

    const safe = normalize(pathname).replace(/^([/\\])+/, '')
    let target = join(ROOT, safe)
    if (!target.startsWith(ROOT)) {
      res.writeHead(403)
      res.end('Forbidden')
      return
    }

    let info = null
    try {
      info = await stat(target)
    } catch {
      info = null
    }

    if (info && info.isDirectory()) target = join(target, 'index.html')

    try {
      const fileInfo = await stat(target)
      if (!fileInfo.isFile()) throw new Error('not a file')
      await send(res, 200, target)
      return
    } catch {
      await send(res, 200, join(ROOT, 'index.html'))
    }
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('500 Internal Server Error')
  }
})

server.listen(PORT, HOST, () => {
  const url = `http://${HOST}:${PORT}/`
  console.log(`GSFE MD Explorer running at ${url}`)
  console.log('Press Ctrl+C to stop.')
  if (process.env.NO_OPEN !== '1') openBrowser(url)
})
