import { readFile, mkdir, writeFile } from 'node:fs/promises'
const read = path => readFile('site/' + path, 'utf8')
const base64 = async path => (await readFile('site/' + path)).toString('base64')
let html = await read('index.html')
let css = await read('style.css')
for (const font of ['sans','serif','italic']) {
  const path = 'fonts/' + font + '.woff2'
  css = css.replace(path, 'data:font/woff2;base64,' + await base64(path))
}
// The release is one file. Keep imports single-line and modules in dependency order.
const js = (await Promise.all(['core','daily','code','write','print','merge','editor','app'].map(name => read(name + '.js'))))
  .join('\n').replace(/^import .*$/gm,'').replace(/^export /gm,'')
const licenses = await Promise.all(['DM-Sans','Instrument-Serif'].map(name => read('fonts/' + name + '-OFL.txt')))
const logo = 'data:image/svg+xml;base64,' + await base64('icon.svg')
html = html.replaceAll('icon.svg', logo)
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="app.js"></script>',
    () => '<script type="module">\n' + js.replaceAll('icon.svg', logo) + '\n</script>')
  .replace('</body>', () => '<!--\n' + licenses.join('\n') + '\n-->\n</body>')
const license = await readFile('LICENSE','utf8')
html = html.replace('</head>', () => '<!--\n' + license + '\n-->\n</head>')
await mkdir('dist', { recursive:true })
await writeFile('dist/replyprint.html', html)
console.log('dist/replyprint.html · ' + Buffer.byteLength(html) + ' bytes')
