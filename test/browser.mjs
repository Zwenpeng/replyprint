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
  page.setDefaultTimeout(6000)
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
  await act(page, action)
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
  await act(other,'common')
  const matches = consensus(theirs,mine)
  await fits(other)
  for (const [format, file] of Object.entries({agents:'AGENTS.md',claude:'CLAUDE.md',gemini:'GEMINI.md',text:'instructions.txt'})) {
    await other.selectOption('#format',format)
    const bytes = await download(other,'download',file)
    assert.equal(bytes.toString(),instructions(daily.zh,matches,format,true))
  }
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
  console.log('PASS · custom JSON, literal HTML, file import, follow-up and no custom sharing')

  const offline = await pageFor(320,700,pathToFileURL('dist/replyprint.html').href + '?lang=en')
  for (const width of [320,390,768,800,1024,1440]) {
    await offline.setViewportSize({width,height:800})
    await fits(offline)
  }
  await fillDeck(offline,daily.en,mine)
  assert.equal(await offline.locator('pre').textContent(),instructions(daily.en,mine,'text',false))
  assert.deepEqual(errors,[])
  console.log('PASS · offline release, six viewport widths, no external requests or page errors')
} finally {
  await browser.close()
  server.close()
}
