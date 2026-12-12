import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { pathToFileURL } from 'node:url'

const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.jpg':'image/jpeg', '.mp4':'video/mp4',
  '.woff2':'font/woff2', '.txt':'text/plain', '.svg':'image/svg+xml', '.png':'image/png' }

export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    let path = req.url.split('?')[0]
    if (path === '/') path = '/index.html'
    const type = types[extname(path)]
    if (type && /^\/(fonts\/)?[a-zA-Z0-9-]+\.[a-z0-9]+$/.test(path)) {
      try {
        const data = await readFile(new URL('../site' + path, import.meta.url))
        const headers = { 'Content-Type':type, 'Cache-Control':'no-store', 'Content-Length':data.length }
        if (type === 'video/mp4') {
          headers['Accept-Ranges'] = 'bytes'
          const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
          if (range && req.method === 'GET') {
            const start = Number(range[1])
            const end = Math.min(data.length - 1, range[2] ? Number(range[2]) : Infinity)
            if (start > end) return res.writeHead(416, { 'Content-Range':'bytes */' + data.length }).end()
            headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + data.length
            headers['Content-Length'] = end - start + 1
            return res.writeHead(206, headers).end(data.subarray(start,end + 1))
          }
        }
        return res.writeHead(200, headers).end(data)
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
