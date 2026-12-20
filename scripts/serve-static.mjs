// Serves the prerendered output (.output/public) over HTTP for tests and local preview.
// Usage: node scripts/serve-static.mjs [port]   (default 4173). Run `pnpm generate` first.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'

const root = resolve('.output/public')
if (!existsSync(root)) {
  console.error('No .output/public found. Run `pnpm generate` first.')
  process.exit(1)
}
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
}

// The response headers Vercel adds in production (vercel.json), so tests run with the same
// security headers (Content-Security-Policy included) as the live site.
const vercelHeaders = Object.fromEntries(
  (JSON.parse(readFileSync(resolve('vercel.json'), 'utf8')).headers ?? [])
    .flatMap((rule) => rule.headers)
    .map(({ key, value }) => [key, value]),
)

const handler = async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost')
    let file = normalize(join(root, decodeURIComponent(url.pathname)))
    if (!file.startsWith(root)) { res.writeHead(403).end(); return }
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html')
    const body = await readFile(file)
    res.writeHead(200, { ...vercelHeaders, 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body)
  }
  catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found')
  }
}

// Listen on both loopback addresses: on Windows (and some macOS setups) "localhost" resolves to ::1 first.
let listening = 0
for (const host of ['127.0.0.1', '::1']) {
  createServer(handler)
    .on('error', (err) => { if (host === '127.0.0.1') throw err })
    .listen(port, host, () => {
      if (++listening === 1) console.log(`Serving ${root}\n  http://localhost:${port}\n  http://127.0.0.1:${port}`)
    })
}
