// Replace a single, explicitly delimited region. Never infer ownership from a heading.
const startMark = '<!-- replyprint:start -->'
const endMark = '<!-- replyprint:end -->'
const reserved = /<!--\s*replyprint\s*:/i

export async function readMarkdown(file) {
  if (file.size > 1024 * 1024) throw Error('size')
  const bytes = await file.arrayBuffer()
  // Treat a leading BOM as content so a round-trip preserves it.
  const source = new TextDecoder('utf-8', { fatal:true, ignoreBOM:true }).decode(bytes)
  if (source.includes('\0')) throw Error('encoding')
  return source
}

export function copyName(name) {
  return name.replace(/(?:\.replyprint)?\.md$/i, '') + '.replyprint.md'
}

// Check line boundaries and common Markdown fences before touching the source.
// Slice the original string, keeping even mixed line endings outside the region.
function region(text) {
  let from, to, fence
  if (text.includes('\0')) throw Error('encoding')
  for (const match of text.matchAll(/[^\r\n]*(?:\r\n|\r|\n|$)/g)) {
    const line = match[0].replace(/[\n\r]+$/, '')
    const delimiter = /^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line)
    if (delimiter) {
      const [, run, tail] = delimiter
      if (!fence) fence = run
      else if (run.startsWith(fence) && !tail.trim()) fence = undefined
    }
    if (!reserved.test(line)) continue
    if (fence) throw Error('markers')
    if (line === startMark && from === undefined) from = match.index
    else if (line === endMark && from !== undefined && to === undefined) to = match.index + line.length
    else throw Error('markers')
  }
  if (fence) throw Error('fence')
  if (from !== undefined && to === undefined) throw Error('markers')
  return { from, to }
}

export function prepareMarkdown(source) {
  const bom = source.startsWith('\ufeff') ? '\ufeff' : ''
  const body = source.slice(bom.length)
  const { from, to } = region(body)
  const eol = body.match(/\r\n|\r|\n/)?.[0] || '\n'
  let mode, before, after, previous
  if (from === undefined) {
    mode = 'append'
    const ends = body.match(/(?:\r\n|\r|\n){1,2}$/)?.[0] || ''
    const gap = !body ? '' : eol.repeat(2 - ends.replaceAll('\r\n','\n').length)
    before = source + gap
    previous = ''
    after = eol
  } else {
    mode = 'replace'
    before = bom + body.slice(0, from)
    previous = body.slice(from, to)
    after = body.slice(to)
  }
  return draft => {
    if (!draft.trim()) throw Error('empty')
    if (reserved.test(draft)) throw Error('markers')
    region(draft)
    const rules = draft.replace(/[\r\n]+$/, '').replace(/\r\n|\r|\n/g, eol)
    const block = [startMark, rules, endMark].join(eol)
    return { mode, before, previous, block, after, text:before + block + after }
  }
}

export function mergeMarkdown(source, draft) {
  return prepareMarkdown(source)(draft)
}
