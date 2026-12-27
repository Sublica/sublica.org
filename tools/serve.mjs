import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'
const formats = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}
export function serve(port = 0) {
  const server = createServer(async (req, res) => {
    const path = req.url.split('?')[0]
    const name = path === '/' ? 'index.html' : path.slice(1)
    const type = formats[extname(name)]
    if (!type || !/^[\w.-]+$/.test(name) || !['GET', 'HEAD'].includes(req.method))
      return res.writeHead(404).end()
    try {
      const data = await readFile('dist/' + name)
      res.writeHead(200, {
        'Content-Type': type,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache',
      })
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await serve(Number(process.env.PORT || 4173))
  console.log('http://127.0.0.1:' + server.address().port + '/')
}
