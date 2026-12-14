// Serve only the public app files, even when started inside a working checkout.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const types = {
  html: 'text/html',
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  wasm: 'application/wasm',
  task: 'application/octet-stream',
  txt: 'text/plain',
}
const port = Number(process.env.PORT || 8000)
createServer(async (req, res) => {
  const path = req.url.split('?')[0].slice(1) || 'index.html'
  const type = types[path.split('.').pop()]
  if (type && /^(index\.html|styles\.css|app\.js|(?:assets|src)\/(?:[\w-]+\/)*[\w.-]+)$/.test(path)) {
    try {
      const file = await readFile(new URL(path, import.meta.url))
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
      res.end(file)
      return
    } catch {
      /* file unavailable */
    }
  }
  res.writeHead(404).end()
}).listen(port, '127.0.0.1', () => console.log('AirCanvas ready at http://127.0.0.1:' + port))
