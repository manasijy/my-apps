#!/usr/bin/env node
/**
 * Dependency-free static server for the built dist/ folder.
 * Uses only Node.js built-ins (http, fs, path, url). No npm install needed.
 *
 *   node serve-dist.mjs            → http://localhost:4173
 *   PORT=8080 node serve-dist.mjs   → http://localhost:8080
 *   HOST=0.0.0.0 node serve-dist.mjs→ listen on all interfaces
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'dist')
const port = Number(process.env.PORT || 4173)
const host = process.env.HOST || '127.0.0.1'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error(`No dist/index.html found at ${root}. Run "npm run build" first.`)
  process.exit(1)
}

const server = http.createServer((request, response) => {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname)
  } catch {
    response.writeHead(400).end('Bad request')
    return
  }
  if (pathname === '/') pathname = '/index.html'
  const target = path.resolve(root, '.' + pathname)
  if (target !== root && !target.startsWith(root + path.sep)) {
    response.writeHead(403).end('Forbidden')
    return
  }
  fs.readFile(target, (error, data) => {
    if (error) {
      // SPA fallback: unknown extension-less paths serve index.html.
      if (!path.extname(target)) {
        fs.readFile(path.join(root, 'index.html'), (fallbackError, html) => {
          if (fallbackError) response.writeHead(404).end('Not found')
          else response.writeHead(200, { 'Content-Type': MIME['.html'] }).end(html)
        })
        return
      }
      response.writeHead(404).end('Not found')
      return
    }
    response.writeHead(200, {
      'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })
    response.end(data)
  })
})

server.listen(port, host, () => {
  console.log(`Tensile analysis app: http://${host}:${port}/`)
  console.log(`Serving ${root}  (Ctrl+C to stop)`)
})
