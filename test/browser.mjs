import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { serve } from '../scripts/serve.mjs'
import { daily } from '../site/daily.js'
import { code } from '../site/code.js'
import { write } from '../site/write.js'
import { consensus, instructions, shareCode } from '../site/core.js'

const browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || 'chrome' })
const { url, server } = await serve()
const errors = []
async function pageFor(width, height, target = url + '?lang=en') {
  const page = await browser.newPage({ viewport:{ width,height } })
  page.setDefaultTimeout(12000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', req => {
    if (!req.url().startsWith(url) && !/^(data:|file:|blob:)/.test(req.url())) errors.push(req.url())
  })
  await page.goto(target)
  await page.waitForSelector('.ticket')
  return page
}
const act = (page, name) => page.locator('[data-act="' + name + '"]').first().click()
async function fits(page) {
  const overflowing = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  assert.equal(overflowing, false, 'overflow at ' + page.viewportSize().width)
}
async function fillDeck(page, deck, choices) {
  for (const pair of [0,1]) {
    for (let i = 0; i < choices.length; i++) {
      const row = deck.axes[i].pairs[pair]
      const value = choices[i]
      assert.equal(await page.locator('h2').innerText(), row[0])
      await fits(page)
      if (value) await page.getByText(row[value < 0 ? 1 : 2], {exact:true}).click()
      else await act(page,'skip')
    }
  }
}
async function download(page, action, name) {
  const pending = page.waitForEvent('download')
  if (action.startsWith('#')) await page.locator(action).click()
  else await act(page, action)
  const file = await pending
  assert.equal(file.suggestedFilename(), name)
  return readFile(await file.path())
}
try {
  const page = await pageFor(1280,860)
  await page.keyboard.press('a')
  await page.reload()
  assert.equal(await page.locator('h2').innerText(),daily.en.axes[1].pairs[0][0])
  await page.keyboard.press('b')
  await act(page,'back')
  await act(page,'back')
  const mine = [-1,-1,1,1,1,-1]
  await fillDeck(page,daily.en,mine)
  assert.equal(await page.locator('pre').textContent(),instructions(daily.en,mine,'text',false))
  await page.context().grantPermissions(['clipboard-read','clipboard-write'])
  await act(page,'copy')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  assert.equal(copied.replaceAll('\r\n','\n'),await page.locator('pre').textContent())
  await page.locator('summary').first().click()
  await page.locator('[data-index="0"][data-value="1"]').click()
  mine[0] = 1
  await page.reload()
  assert.equal(await page.locator('pre').textContent(),instructions(daily.en,mine,'text',false))
  const png = await download(page,'png','replyprint.png')
  assert.equal(png.toString('ascii',1,4),'PNG')
  assert.equal(png.readUInt32BE(16),1200)
  assert.equal(png.readUInt32BE(20),750)
  await act(page,'share')
  const hash = new URL(await page.locator('#url').inputValue()).hash
  assert.equal(hash,shareCode('daily',mine))
  await page.keyboard.press('Escape')
  console.log('PASS · keyboard, persistence, rule edits, clipboard, PNG and sharing')

  const other = await pageFor(375,810,url + '?lang=zh' + hash)
  const theirs = [1,1,-1,0,1,-1]
  await fillDeck(other,daily.zh,theirs)
  const matches = consensus(theirs,mine)
  const commonSelected = async () => assert.equal(await other.locator('[data-act=common]').getAttribute('aria-pressed'),'true')
  await commonSelected()
  await other.reload()
  await commonSelected()
  await other.locator('[data-id=daily]').click()
  await commonSelected()
  const chips = other.locator('.chips span')
  assert.equal(await chips.count(),matches.filter(Boolean).length)
  await act(other,'share')
  assert.equal(new URL(await other.locator('#url').inputValue()).hash,shareCode('daily',matches))
  await other.keyboard.press('Escape')
  const sharedPng = await download(other,'png','replyprint.png')
  await act(other,'mine')
  assert.equal(await chips.count(),theirs.filter(Boolean).length)
  const personalPng = await download(other,'png','replyprint.png')
  assert.ok(!personalPng.equals(sharedPng))
  await act(other,'common')
  await other.locator('summary').nth(1).click()
  await other.locator('[data-index="1"][data-value="0"]').click()
  assert.ok((await download(other,'png','replyprint.png')).equals(sharedPng),
    'A private preference that differs or is omitted must not affect the common card')
  await act(other,'revert')
  assert.equal(await other.locator('summary').nth(1).locator('b').textContent(),daily.zh.axes[1].labels[1])
  console.log('PASS · comparison keeps text, link and image in the same scope')
  await fits(other)
  for (const [format, file] of Object.entries({agents:'AGENTS.md',claude:'CLAUDE.md',gemini:'GEMINI.md',text:'instructions.txt'})) {
    await other.selectOption('#format',format)
    const bytes = await download(other,'download',file)
    assert.equal(bytes.toString(),instructions(daily.zh,matches,format,true))
  }
  await act(other,'edit')
  assert.equal(await other.locator('#draft').inputValue(),instructions(daily.zh,matches,'text',true))
  const inputFile = (name,content) => ({ name, mimeType:'text/markdown', buffer:Buffer.from(content) })
  const original = '\ufeff# 项目说明\r\n\r\n- 先跑测试。\r\n'
  const edited = '- 先展示验收结果。'
  await other.fill('#draft',edited)
  await other.setInputFiles('#base-file',inputFile('AGENTS.md',original))
  await other.locator('#replacement').waitFor()
  await fits(other)
  assert.ok(await other.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth))
  const merged = (await download(other,'#save-draft','AGENTS.replyprint.md')).toString()
  assert.equal(merged,original + '\r\n<!-- replyprint:start -->\r\n' + edited + '\r\n<!-- replyprint:end -->\r\n')
  const suffix = '\r\n## 私有约定\r\nBuild only'
  await other.setInputFiles('#base-file',inputFile('AGENTS.md',merged + suffix))
  await other.locator('#prior').waitFor()
  await other.fill('#draft','- 先用例子解释。')
  const revised = (await download(other,'#save-draft','AGENTS.replyprint.md')).toString()
  assert.equal(revised,merged.replace(edited,'- 先用例子解释。') + suffix)
  await other.setInputFiles('#base-file',inputFile('AGENTS.md',merged + '<!-- replyprint:end -->'))
  await other.locator('#edit-status.error').waitFor()
  assert.ok(await other.locator('#save-draft').isDisabled())
  await other.locator('#remove-file').click()
  assert.equal((await download(other,'#save-draft','instructions.txt')).toString(),'- 先用例子解释。')
  await other.keyboard.press('Escape')
  await other.locator('#draft-panel').waitFor({state:'detached'})
  assert.equal(await other.locator('pre').textContent(),instructions(daily.zh,matches,'text',true))
  assert.ok(!await other.evaluate(() => JSON.stringify(localStorage).includes('私有约定')))
  console.log('PASS · mobile draft, append, repeat merge, reject ambiguity and discard')
  await act(other,'unlink')
  await act(other,'share')
  await other.fill('#their-url','#v1-write-000000')
  await act(other,'compare')
  assert.ok(await other.locator('.error').innerText())
  await other.fill('#their-url',url + hash)
  await act(other,'compare')
  assert.equal(await other.locator('pre').textContent(),instructions(daily.zh,matches,'text',true))
  console.log('PASS · independent Chinese mobile session, peer link, four exact file downloads')

  await page.locator('[data-id=code]').click()
  await fillDeck(page,code.en,mine)
  await page.check('#combine')
  const document = (await download(page,'download','AGENTS.md')).toString()
  assert.ok(document.includes('## Coding') && document.includes('## Everyday'))
  assert.ok(!document.includes('## Writing'))
  await page.locator('[data-id=write]').click()
  await fillDeck(page,write.en,[0,0,0,0,0,0])
  assert.equal(await page.locator('[data-act=download]').isDisabled(),true)
  await act(page,'reset')
  await act(page,'confirm')
  assert.ok(await page.locator('h2').isVisible())
  console.log('PASS · combined sections, all-skipped profile and reset')

  await act(page,'import')
  await page.fill('#json','{}')
  await act(page,'load')
  assert.ok(await page.locator('.error').innerText())
  await act(page,'sample')
  const deck = JSON.parse(await page.locator('#json').inputValue())
  deck.axes[0].pairs[0][0] = '<img src=invalid>'
  deck.axes[0].rules[0] = '<a href="https://example.org">link</a>'
  await page.fill('#json',JSON.stringify(deck))
  await act(page,'load')
  assert.equal(await page.locator('h2 img').count(),0)
  assert.equal(await page.locator('h2').innerText(),deck.axes[0].pairs[0][0])
  for (let i = 0; i < 3; i++) {
    await page.getByText(deck.axes[0].pairs[i][i === 1 ? 2 : 1],{exact:true}).click()
  }
  assert.equal(await page.locator('pre a').count(),0)
  assert.ok((await page.locator('pre').textContent()).includes(deck.axes[0].rules[0]))
  assert.equal(await page.locator('[data-act=share]').count(),0)
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage).includes('example.org')),false)
  await act(page,'import')
  await page.setInputFiles('#file','skills/replyprint-deck/example.json')
  await page.waitForFunction(() => window.document.querySelector('#json').value.includes('Research notes'))
  await act(page,'load')
  assert.equal(await page.locator('[data-id=custom]').innerText(),'Research notes')
  await act(page,'import')
  // Pause a file read so the example can win a real ordering race.
  await page.evaluate(() => {
    const original = File.prototype.text
    File.prototype.text = function () {
      return new Promise(resolve => {
        window.finishRead = () => { File.prototype.text = original; resolve('{"title":"stale"}') }
      })
    }
  })
  await page.setInputFiles('#file','skills/replyprint-deck/example.json')
  await page.waitForFunction(() => !!window.finishRead)
  assert.ok(await page.locator('[data-act=load]').isDisabled())
  await act(page,'sample')
  const fresh = await page.inputValue('#json')
  await page.evaluate(() => window.finishRead())
  assert.equal(await page.inputValue('#json'),fresh)
  await page.fill('#json','\ufeff' + fresh)
  await act(page,'load')
  assert.equal(await page.locator('[data-id=custom]').innerText(),'Editing')
  console.log('PASS · custom JSON, file races, BOM, literal HTML, follow-up and no custom sharing')

  const context = await browser.newContext({viewport:{width:390,height:800}})
  const sync = await context.newPage()
  sync.setDefaultTimeout(12000)
  await sync.goto(url+'?lang=en')
  const second = await context.newPage()
  second.setDefaultTimeout(9000)
  await second.goto(url+'?lang=en')
  await second.keyboard.press('a')
  await sync.getByText(daily.en.axes[1].pairs[0][0],{exact:true}).waitFor()
  await act(sync,'reset')
  await act(sync,'confirm')
  await second.getByText(daily.en.axes[0].pairs[0][0],{exact:true}).waitFor()
  await second.close()
  await sync.addInitScript(() => Object.defineProperty(window,'localStorage',{ get(){throw Error('unavailable')} }))
  await sync.reload()
  assert.match(await sync.locator('footer span').innerText(),/this tab/)
  await sync.keyboard.press('a')
  assert.equal(await sync.locator('h2').innerText(),daily.en.axes[1].pairs[0][0])
  await context.close()
  console.log('PASS · tab sync, reset and unavailable storage')

  const offline = await pageFor(320,700,pathToFileURL('dist/replyprint.html').href + '?lang=en')
  for (const width of [320,390,768,800,1024,1440]) {
    await offline.setViewportSize({width,height:800})
    await fits(offline)
  }
  await fillDeck(offline,daily.en,mine)
  assert.equal(await offline.locator('pre').textContent(),instructions(daily.en,mine,'text',false))
  await act(offline,'edit')
  await offline.setInputFiles('#base-file',inputFile('CLAUDE.md','# Notes\n'))
  await offline.locator('#replacement').waitFor()
  const local = await download(offline,'#save-draft','CLAUDE.replyprint.md')
  assert.ok(local.toString().startsWith('# Notes\n\n<!-- replyprint:start -->\n'))
  assert.deepEqual(errors,[])
  console.log('PASS · offline release, six viewport widths, no external requests or page errors')
} finally {
  await browser.close()
  server.close()
}
