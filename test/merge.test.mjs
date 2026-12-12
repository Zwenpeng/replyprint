import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeMarkdown, readMarkdown, copyName } from '../site/merge.js'

const start = '<!-- replyprint:start -->'
const end = '<!-- replyprint:end -->'
const draft = '## Preferences\n\n- Concise.\n'

test('first merge separates the new block without changing the existing text', () => {
  for (const base of ['', 'Keep', 'Keep\n', 'Keep\n\n', 'Keep\n\n\n']) {
    const out = mergeMarkdown(base, draft)
    assert.equal(out.mode, 'append')
    assert.ok(out.text.startsWith(base))
    assert.equal(out.text, (base ? 'Keep' + '\n'.repeat(Math.max(2,base.length - 4)) : '') +
      start + '\n' + draft + end + '\n')
    assert.equal(mergeMarkdown(out.text,draft).text,out.text)
  }
})

test('replacing a block preserves surrounding text, BOM, line endings and EOF', () => {
  for (const eol of ['\n','\r\n','\r']) {
    const before = '\ufeff# Team  ' + eol
    const after = eol + '## 构建' + eol + 'npm test  '
    const previous = start + eol + '- Old' + eol + end
    const out = mergeMarkdown(before + previous + after, draft)
    assert.equal(out.mode,'replace')
    assert.equal(out.previous,previous)
    assert.equal(out.text,before + start + eol + draft.replaceAll('\n',eol) + end + after)
    assert.equal(out.text,out.before + out.block + out.after)
    assert.equal(mergeMarkdown(out.text,draft).text,out.text)
    assert.equal(mergeMarkdown(previous,draft).text.endsWith(end),true)
  }
  const fresh = mergeMarkdown('\ufeff','先说结论')
  assert.equal(fresh.text,'\ufeff' + start + '\n先说结论\n' + end + '\n')
  assert.equal(mergeMarkdown(fresh.text,draft).text.startsWith('\ufeff' + start),true)
})

test('a broken, ambiguous or misplaced marker never triggers replacement', () => {
  const valid = [start, 'old', end].join('\n')
  for (const bad of [start,end,end + '\n' + start,valid + '\n' + valid,
    'prefix ' + valid,valid + ' edited','<!-- Replyprint:start -->\n' + end,
    '~~~md\n' + valid + '\n~~~', '~~~\nexample', '    ' + start + '\n' + end]) {
    assert.throws(() => mergeMarkdown(bad,draft))
  }
  for (const bad of ['   ',valid,'- ' + end,'~~~','\u0000']) {
    assert.throws(() => mergeMarkdown('Keep',bad))
  }
  assert.doesNotThrow(() => mergeMarkdown('~~~\nHello\n~~~\n', draft))
})

test('the reader rejects invalid or oversized files and keeps a UTF-8 BOM', async () => {
  const input = '\ufeff# 中文\r\n'
  assert.equal(await readMarkdown(new Blob([input])),input)
  await assert.rejects(() => readMarkdown(new Blob([Uint8Array.of(0xff,0xfe)])))
  await assert.rejects(() => readMarkdown(new Blob(['abc\0def'])))
  await assert.rejects(() => readMarkdown(new Blob([new Uint8Array(1048577)])))
})

test('suggest a separate download, even when editing an earlier copy', () => {
  assert.equal(copyName('AGENTS.md'),'AGENTS.replyprint.md')
  assert.equal(copyName('Project Notes.MD'),'Project Notes.replyprint.md')
  assert.equal(copyName('CLAUDE.replyprint.md'),'CLAUDE.replyprint.md')
})
