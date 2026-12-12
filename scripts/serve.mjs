import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.woff2':'font/woff2', '.txt':'text/plain', '.svg':'image/svg+xml', '.png':'image/png' }

export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    let path = req.url.split('?')[0]
    if (path === '/') path = '/index.html'
    const type = types[extname(path)]
    if (type && /^\/(fonts\/)?[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(path)) {
      try {
        const data = await readFile(new URL('../site' + path, import.meta.url))
        res.writeHead(200, { 'Content-Type':type, 'Cache-Control':'no-store' })
        return res.end(data)
      } catch { /* Handle missing assets below. */ }
    }
    res.writeHead(404).end()
  })
  await new Promise((resolve,reject) => server.once('error',reject).listen(port,'127.0.0.1',resolve))
  return { server, url:'http://127.0.0.1:' + server.address().port + '/' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await serve(Number(process.env.PORT || 4193))
  console.log(url)
}
