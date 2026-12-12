import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { daily } from '../site/daily.js'
import { code } from '../site/code.js'
import { write } from '../site/write.js'
import { stateFor, votes, shareCode, readCode, validateDeck, deckIds, consensus,
  shuffledSides, instructions, combinedInstructions } from '../site/core.js'

for (const [id, deck] of Object.entries({ daily, code, write })) {
  test(id + ' has six fully translated axes with distinct prompts', () => {
    for (const lang of ['en','zh']) {
      const checked = validateDeck(deck[lang])
      assert.equal(checked.axes.length, 6)
      assert.equal(new Set(checked.axes.flatMap(a => a.pairs.map(p => p[0]))).size, 18)
      assert.deepEqual(checked, deck[lang])
    }
  })
}

test('all possible one-axis histories respect two votes and at most one follow-up', () => {
  const deck = { axes:[daily.en.axes[0]] }
  for (const a of votes) for (const b of votes) {
    const needsThird = !(a === b)
    const state = stateFor(deck, [a,b])
    assert.equal(!!state.next, needsThird)
    if (!needsThird) assert.equal(state.choices[0], a)
    else for (const c of votes) {
      const history = [a,b,c]
      const final = stateFor(deck, history)
      assert.equal(final.next, undefined)
      assert.equal(final.choices[0], [-1,1].find(v => history.filter(x => x === v).length >= 2) ?? 0)
    }
  }
})

test('follow-ups preserve order, undo rebuilds the queue', () => {
  const state = h => stateFor(daily.en,h)
  const h = [1,-1,1,0,0,1, -1,-1,1,1,0,-1]
  assert.deepEqual(state(h).queue.slice(12).map(q => q.axis), [0,3,5])
  assert.equal(state(h.slice(0,-1)).queue.length, 14)
  assert.deepEqual(state([...h,1,1,0]).choices, [1,-1,1,1,0,0])
  assert.throws(() => state([...h,1,1,1,1]))
  assert.throws(() => state([3]))
})

test('sides do not dictate the meaning of a vote', () => {
  assert.deepEqual(shuffledSides(3, () => 0.1), [1,1,1])
  assert.deepEqual(shuffledSides(3, () => 0.9), [-1,-1,-1])
})

test('all 2187 built-in share codes round-trip', () => {
  const unique = new Set()
  for (const id of deckIds) for (let n = 0; n < 729; n++) {
    const choices = Array.from(n.toString(3).padStart(6,'0'), v => Number(v) - 1)
    const url = shareCode(id, choices)
    unique.add(url)
    assert.deepEqual(readCode(url), { id, choices })
  }
  assert.equal(unique.size, 2187)
})

test('unknown versions, decks, digits and extra payloads are rejected', () => {
  for (const bad of ['#v2-code-111111','#v1-code-1111123','#v1-code-222225','#v1-custom-000000','#v1-write-000000?x']) {
    assert.equal(readCode(bad), null)
  }
  assert.throws(() => shareCode('custom',Array(6).fill(1)))
  assert.throws(() => shareCode('daily',[1]))
})

test('team exports contain only agreed, non-empty rules', () => {
  const a = [-1,0,0,1,-1,1]
  const b = [-1,1,0,-1,0,1]
  const joint = consensus(a,b)
  assert.deepEqual(joint,[-1,0,0,0,0,1])
  assert.deepEqual(joint,consensus(b,a))
  assert.throws(() => consensus([1],[]))
  const out = instructions(daily.en,joint,'agents',false)
  assert.equal(out.split('\n- ').length,3)
  assert.ok(out.includes(daily.en.axes[5].rules[1]))
  assert.ok(!out.includes(daily.en.axes[3].rules[1]))
  assert.equal(instructions(daily.zh,Array(6).fill(0),'text',true),'')
})

test('combining decks scopes the rules and omits empty sections', () => {
  const out = combinedInstructions([
    {deck:daily.zh,values:[1,0,0,0,0,0]}, {deck:write.zh,values:Array(6).fill(0)},
    {deck:code.zh,values:[0,-1,0,0,0,0]}
  ], 'agents', true)
  assert.ok(out.includes('## 日常') && out.includes('## 编程'))
  assert.ok(!out.includes('## 写作'))
  assert.ok(out.includes(code.zh.axes[1].rules[0]))
})

test('custom input is bounded and projected onto the schema', () => {
  const v = structuredClone(daily.en)
  assert.deepEqual(validateDeck({...v,other:'drop'}), v)
  for (const bad of [null,{},[],{...v,axes:[]},{...v,axes:Array(9).fill(v.axes[0])},
    {...v,title:'x\nfake'}, {...v,title:'\u202etest'}, {...v,title:'x'.repeat(51)}]) {
    assert.throws(() => validateDeck(bad))
  }
  v.axes[0].pairs[0][2] = v.axes[0].pairs[0][1]
  assert.throws(() => validateDeck(v))
})

test('the example supplied with the skill runs end to end', async () => {
  const deck = validateDeck(JSON.parse(await readFile('skills/replyprint-deck/example.json','utf8')))
  const state = stateFor(deck, Array(deck.axes.length * 2).fill(1))
  assert.equal(state.next,undefined)
  assert.ok(instructions(deck,state.choices,'text',false).includes(deck.axes[0].rules[1]))
})
