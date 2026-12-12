import { stateFor, shuffledSides, consensus, shareCode, readCode, validateDeck, instructions, combinedInstructions, deckIds, votes } from './core.js'
import { openEditor } from './editor.js'
import { daily } from './daily.js'
import { code } from './code.js'
import { write } from './write.js'
import { drawPrint, printCard } from './print.js'

const packs = { daily, code, write }
const $ = selector => document.querySelector(selector)
const app = $('#app')
const modal = $('dialog')
const query = new URLSearchParams(location.search)
let zh = query.get('lang') === 'zh' || (!query.has('lang') && navigator.language.startsWith('zh'))
const t = (en, cn) => zh ? cn : en
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c])
const repo = 'https://github.com/Zwenpeng/replyprint'
const home = 'https://zwenpeng.github.io/replyprint/'
const two = x => String(x).padStart(2, '0')
const files = { text: 'instructions.txt', agents: 'AGENTS.md', claude: 'CLAUDE.md', gemini: 'GEMINI.md' }
const icons = {
  edit: 'm15 5 4 4M4 20l4-1L21 6l-3-3L5 16z',
  next: 'M4 12h16m-7-7 7 7-7 7',
  undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  reload: 'M3 11a9 9 0 1 1 3 8M3 4v7h7',
  skip: 'm5 6 8 6-8 6m13-13v14',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  copy: 'M9 9h11v12H9zM15 9V3H3v12h6',
  share: 'M8 11 16 6M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  close: 'm5 5 14 14m0-14L5 19',
  plus: 'M12 4v16M4 12h16',
  check: 'm4 12 5 5L20 6',
  github: 'M9 22v-4c-4 1-4-2-6-2m12 6v-4c0-1-.2-1.5-.8-2 3-.3 6-1.5 6-6A5 5 0 0 0 19 6c.2-1 .3-2-.2-3-1 0-2 .4-3.4 1.3a13 13 0 0 0-6.8 0C7.2 3.4 6.2 3 5.2 3 4.7 4 4.8 5 5 6a5 5 0 0 0-1.2 4c0 4.5 3 5.7 6 6-.6.5-.8 1-.8 2'
}
function icon(name) {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
}
const button = (action, text, cls = '', attrs = '') =>
  `<button data-act="${action}" class="${cls}" ${attrs}>${text}</button>`
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`

let peer = readCode(location.hash)
let id = peer?.id ?? (deckIds.includes(query.get('deck')) ? query.get('deck') : 'daily')
let custom = null
let session
let format = 'text'
let shared = false
let combine = false
let remember = true
const sessions = new Map()
const current = () => id === 'custom' ? custom : packs[id][zh ? 'zh' : 'en']
const key = (deckId = id) => 'replyprint:v1:' + deckId
const empty = () => ({ history: [], sides: shuffledSides(current().axes.length * 3), changes: {} })

function restore(deckId) {
  if (sessions.has(deckId)) return sessions.get(deckId)
  if (deckId === 'custom') return
  try {
    let raw
    try { raw = localStorage.getItem(key(deckId)) }
    catch { remember = false; return }
    const data = JSON.parse(raw)
    if (data && Array.isArray(data.history) && data.sides.length === 18 &&
        data.sides.every(v => v === 1 || v === -1) &&
        !Array.isArray(data.changes) && typeof data.changes === 'object' &&
        Object.entries(data.changes).every(([k, v]) => /^[0-5]$/.test(k) && votes.includes(v))) {
      stateFor(packs[deckId].en, data.history)
      return data
    }
  } catch { /* Ignore corrupt browser data. */ }
}

function finishedProfiles() {
  return deckIds.flatMap(deckId => {
    const data = deckId === id ? session : restore(deckId)
    if (!data) return []
    const deck = packs[deckId][zh ? 'zh' : 'en']
    const state = stateFor(deck, data.history)
    const values = state.choices.map((v, i) => data.changes[i] ?? v)
    return !state.next && values.some(Boolean) ? [{ deck, values }] : []
  })
}

function persist() {
  sessions.set(id, session)
  if (id === 'custom') return
  try {
    if (session.history.length) localStorage.setItem(key(), JSON.stringify(session))
    else localStorage.removeItem(key())
  } catch { remember = false }
}

function result() {
  const deck = current()
  const state = stateFor(deck, session.history)
  const values = state.choices.map((value, i) => session.changes[i] ?? value)
  const teammate = peer?.id === id ? peer.choices : null
  const common = teammate && consensus(values, teammate)
  // The instruction file, print and link must always agree on which rules are public.
  const selected = shared && common ? common : values
  const profiles = !teammate && !state.next && id !== 'custom' && values.some(Boolean) ? finishedProfiles() : []
  const output = combine && profiles.length > 1 ? combinedInstructions(profiles, format, zh)
    : instructions(deck, selected, format, zh)
  return { deck, state, values, selected, teammate, common, output, profiles }
}

function shell() {
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
  $('header').innerHTML = `<div class="brand"><img src="icon.svg" width="34" height="34" alt="">Replyprint</div>
    <nav>${button('how', t('How it works','使用说明'))}
      ${button('import', icon('plus') + t('Custom deck','自制题组'))}
      ${button('language', zh ? 'EN' : '中文', 'lang')}
      ${link(repo, icon('github') + '<span>GitHub</span>')}</nav>`
  $('footer').innerHTML = `<span>${icon('lock')}${id === 'custom' || !remember
    ? t('This deck stays in this tab.','本题组仅保留在此标签页。')
    : t('Saved in this browser. No accounts or API keys.','进度保存在本浏览器，无需账号或 API 密钥。')}</span>
    <div>${button('how', t('How it works','使用说明'), 'small-how')}
    ${link(repo + '/releases/latest', t('Offline edition ↗','离线版 ↗'))}
    ${button('reset', t('Reset deck','重置本组'))}</div>`
}

function tabs() {
  return `<div class="tabs">${[...deckIds, ...(custom ? ['custom'] : [])].map(k =>
    button('deck', esc(k === 'custom' ? custom.title : packs[k][zh ? 'zh' : 'en'].title),
      '', `data-id="${k}" aria-pressed="${id === k}"`)).join('')}</div>`
}

function ticket(deck, vector, done, count) {
  const total = vector.filter(Boolean).length
  return `<aside class="ticket">
    <div class="micro"><span><i></i>${done ? t('Replyprint','回答指纹') : t('Live print','实时指纹')}</span><b>RP / ${two(count)}</b></div>
    <canvas width="760" height="760" aria-label="${t('Pattern drawn from your choices','根据选择绘制的图案')}"></canvas>
    <div class="tear"></div>
    <div class="ticket-info"><strong>${!done ? esc(deck.title) : shared ? t('Shared rules','共同规则') : t('Your rules','你的规则')}</strong>
    <span>${done ? total + ' / ' + vector.length : t('IN PROGRESS','生成中')}</span></div>
    ${done ? `<div class="chips">${deck.axes.map((a, i) => vector[i] ? `<span>${esc(a.labels[vector[i] < 0 ? 0 : 1])}</span>` : '').join('')}</div>`
    : `<div class="bars">${deck.axes.map((a, i) => `<b class="${vector[i] ? 'on' : ''}"></b>`).join('')}</div>
      <p>${t('Your choices shape this print.','每次选择都会改变图案。')}</p>`}
  </aside>`
}

function quiz({ deck, state, teammate }) {
  const i = session.history.length
  const { axis, pair } = state.next
  const row = deck.axes[axis].pairs[pair]
  const card = (side, key) => button('pick', `<span class="topline"><kbd>${key}</kbd>${icon('next')}</span>
    <span class="reply">${esc(row[side < 0 ? 1 : 2])}</span>`, 'answer', `data-side="${side}"`)
  const min = deck.axes.length * 2
  const followUps = state.queue.length > min
  return `<div class="hero">
    <h1>${zh ? '你会留下<em>哪条回答？</em>' : 'Which reply would you <em>keep?</em>'}</h1>
    <p>${followUps ? t('A few choices need a second look. Follow-ups help decide which rules to keep.','有几项偏好还不明确，补充题会换个场景帮你确认。') : zh ? `从 ${min} 组回答开始，为 ChatGPT、Claude 和 Codex 生成个性化指令。` :
    `Start with ${min} pairs. Get custom instructions for ChatGPT, Claude and Codex.`}</p></div>
    <div class="layout">
      <section>
        <div class="tools">${tabs()}<div class="progress" role="status">${pair === 2 ? t('Follow-up','补充题') : ''} <b>${two(i + 1)}</b> / ${two(state.queue.length)}</div></div>
        <div class="track">${state.queue.map((_, j) => `<span class="${j < i ? 'past' : j === i ? 'now' : ''}"></span>`).join('')}</div>
        ${teammate ? `<div class="banner">${t('Compare mode · Finish to see what you agree on.','对比模式 · 完成后查看双方共识。')} ${button('unlink', icon('close'), '', 'aria-label="Close"')}</div>` : ''}
        <div aria-live="polite" aria-atomic="true"><span class="micro prompt">${t('You asked','你的问题')}</span>
        <h2 tabindex="-1">${esc(row[0])}</h2></div>
        <div class="answers">${card(session.sides[i], 'A')}${card(-session.sides[i], 'B')}</div>
        <div class="under">${button('back', icon('undo') + t('Back','上一步'), '', i ? '' : 'disabled')}
          <span>${t('Press A or B to choose','按 A 或 B 键选择')}</span>
          ${button('skip', t('No preference','无偏好') + icon('skip'))}</div>
      </section>${ticket(deck, state.choices, false, i)}
    </div>`
}

function evidence({ deck, values, state, teammate }) {
  return deck.axes.map((axis, i) => {
    const vote = values[i]
    const label = v => v ? esc(axis.labels[v < 0 ? 0 : 1]) : t('Omit','不写入')
    const status = i in session.changes ? t('Edited','已调整') : state.counts[i].join(' / ')
    const evidenceRows = state.queue.flatMap(({axis: a, pair}, j) => {
      if (a !== i) return []
      const row = axis.pairs[pair]
      const pick = session.history[j]
      return [`<p><b>${esc(row[0])}</b><br>${pick ? esc(row[pick === -1 ? 1 : 2]) : t('Skipped','已跳过')}</p>`]
    })
    return `<details>
      <summary><span>${esc(axis.name)}<small>${status}</small></span><b>${label(vote)}</b></summary>
      <div class="evidence">
        <div class="choices">${votes.map(v => button('vote', label(v), '', `aria-pressed="${vote === v}" data-index="${i}" data-value="${v}"`)).join('')}</div>
        ${vote ? `<p class="rule">${esc(axis.rules[vote < 0 ? 0 : 1])}</p>` : ''}
        ${i in session.changes ? button('revert', icon('undo') + t('Restore from votes','恢复投票结果'),'revert',`data-index="${i}"`) : ''}
        ${teammate ? `<p>${t('Teammate','对方')} · ${label(teammate[i])}</p>` : ''}
        <span class="micro">${t('Your picks','选择记录')}</span>${evidenceRows.join('')}
      </div></details>`
  }).join('')
}

function finish(data) {
  const {deck, values, selected, common, teammate, output} = data
  const count = selected.filter(Boolean).length
  const comparison = common ? `<div class="comparison"><div class="tools">
    <strong>${t('In common','双方共识')} · ${common.filter(Boolean).length} / ${values.length}</strong>
    ${button('unlink', t('Disconnect','退出对比'))}</div>
    ${deck.axes.map((a, i) => {
      const name = v => v ? esc(a.labels[v < 0 ? 0 : 1]) : '—'
      return `<div class="row"><span>${esc(a.name)}</span><b>${name(values[i])}</b><span>${common[i] ? icon('check') : '·'}</span><b>${name(teammate[i])}</b></div>`
    }).join('')}
    <p>${t('Your picks on the left. Shared files include exact matches only.','左侧为你的选择。共同文件只包含双方一致的规则。')}</p>
    <div class="tabs">${button('mine',t('My rules','个人规则'),'',`aria-pressed="${!shared}"`)}
    ${button('common',t('Shared rules','共同规则'),'',`aria-pressed="${shared}"`)}</div></div>` : ''
  const disabled = !output ? 'disabled' : ''
  return `<div class="hero result"><h1>${zh ? '你的<em>回答偏好</em>' : 'Your <em>Replyprint</em>'}</h1>
    <p>${t('Review the rules, then paste them into your AI or merge them into your project file.','核对规则后，粘贴到 AI 的自定义指令中，或合并到项目的指令文件。')}</p></div>
    <div class="layout"><section>
      <div class="tools">${tabs()}${button('back', icon('undo') + t('Back','上一步'))}</div>
      ${comparison}
      ${data.profiles.length < 2 ? '' : `<label class="combine"><input type="checkbox" id="combine" ${combine ? 'checked' : ''}>${t('Combine completed decks','合并已完成题组')} · ${data.profiles.map(p => p.deck.title).join(' + ')}</label>`}
      <div class="editor">
        <div class="tools"><select id="format" aria-label="${t('File format','文件格式')}">${Object.entries(files).map(([k,name]) => `<option value="${k}" ${format === k ? 'selected' : ''}>${k === 'text' ? t('Custom instructions','自定义指令') : name}</option>`).join('')}</select>
          <small>${output.length} ${t('chars','字符')}</small></div>
        <pre>${esc(output || (shared ? t('No common rules yet.','暂无共同规则。') : t('No clear preferences. Open any row below to pick a rule.','暂无明确偏好。展开下方选项可自行选择规则。')))}</pre>
        <div class="actions">${button('copy',icon('copy') + t('Copy instructions','复制指令'),'primary',disabled)}
        ${button('download',icon('download') + t('Download','下载'),'secondary',disabled)}
        ${button('edit',icon('edit') + t('Edit & merge','编辑与合并'),'secondary',disabled)}</div>
      </div>
      ${id === 'custom' ? `<p class="warning">${t('Imported rules are untrusted. Read every line before using them.','导入的规则来自外部，请逐条核对后再使用。')}</p>` : ''}
      <h3>${t('Review your choices','核对选择')}</h3>
      <p class="hint">${t('Open a row to see your picks or change the rule. Counts show votes for each option.','展开查看选择记录或改选规则。数字为两个选项各自的票数。')}</p>
      ${evidence(data)}
    </section>
    <div class="prints">${ticket(deck, selected, true, session.history.length)}
      ${combine ? `<p class="hint">${t('The print and link cover this deck only.','偏好卡和链接仅包含当前题组。')}</p>` : ''}
      ${id !== 'custom' ? button('share',icon('share') + (shared ? t('Share common rules','分享共同规则') : t('Compare with a friend','与朋友对比')),'primary wide',shared && !count ? 'disabled' : '') : ''}
      ${button('png',icon('download') + t('Save print as PNG','保存指纹卡 PNG'),'secondary wide',count ? '' : 'disabled')}
    </div></div>`
}

// Export exactly the snapshot shown in the preview, even if a storage event is pending.
let preview = ''
function render(top = false) {
  const data = result()
  preview = data.state.next ? '' : data.output
  shell()
  app.innerHTML = data.state.next ? quiz(data) : finish(data)
  drawPrint($('.ticket canvas'), data.state.next ? session.history : data.selected)
  if (top) window.scrollTo(0, 0)
}

function updateURL() {
  if (location.protocol === 'file:') return
  const url = new URL(location.href)
  url.searchParams.set('lang', zh ? 'zh' : 'en')
  url.searchParams.set('deck', id === 'custom' ? 'daily' : id)
  url.hash = peer?.id === id ? shareCode(id, peer.choices) : ''
  history.replaceState(null, '', url)
}

function openDeck(nextId) {
  id = nextId
  if (peer?.id !== id) peer = null
  session = restore(id) || empty()
  combine = false
  shared = Boolean(peer)
  format = id === 'code' ? 'agents' : 'text'
  updateURL()
  render(true)
}

function answer(value) {
  if (!result().state.next) return
  session.history.push(value)
  persist()
  render(!result().state.next)
  $('h2')?.focus({ preventScroll: true })
}

let timer
function notice(s) {
  $('#notice').textContent = s
  clearTimeout(timer)
  timer = setTimeout(() => { $('#notice').textContent = '' }, 2500)
}

function dialog(title, content) {
  modal.innerHTML = `<div class="tools"><h3 id="modal-title">${title}</h3>${button('close',icon('close'),'','aria-label="Close"')}</div>${content}`
  if (!modal.open) modal.showModal()
}

modal.addEventListener('close', () => {
  if (!modal.open) modal.replaceChildren()
})

function save(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    if (modal.open) modal.close()
    notice(t('Copied','已复制'))
  } catch {
    dialog(t('Select and copy','请手动复制'), `<textarea readonly>${esc(text)}</textarea>`)
    $('dialog textarea').select()
  }
}

function how() {
  dialog(t('How it works','使用说明'), zh ?
    `<p>选择日常、编程或写作，比较同一个问题的两种回答。每一项偏好都有两个场景，选项左右随机。你也可以按 A、B 或 S（跳过）。</p>
    <p>一项偏好得到两票才生成规则。只有一票或双方各一票时会加问一次，两次都跳过则留空。结果可逐条调整。图案由选择绘制，不采集生物信息。</p>
    <p>复制到自定义指令，或点“编辑与合并”载入项目的 Markdown 文件，预览后下载新副本。下次载入该副本，只会更新带标记的区块。对比时默认仅导出共同规则。这里只生成文字，不训练模型。</p>
    <p>内置题组的进度保存在本浏览器。按“重置本组”清除。对比链接会公开所选规则，自制题组只在当前标签页有效。</p>` :
    `<p>Choose a deck, then pick the reply you prefer in each pair. The sides are randomized. Keys A and B choose, S skips.</p>
    <p>Each preference gets two scenarios. Two votes for the same side make a rule. One vote or a split adds a follow-up. Skip both to leave it blank. Review or change every rule at the end. The pattern is drawn from your picks, without biometric data.</p>
    <p>Paste the text into custom instructions, or use Edit &amp; merge to load a Markdown file. Preview and download a copy. Reopening that copy updates just the marked block. Comparisons default to shared rules. This creates text instructions without training a model.</p>
    <p>Built-in progress stays in this browser until you reset that deck. Comparison links reveal the selected rules. Imported decks last only in this tab.</p>`)
}

function importModal() {
  dialog(t('Custom deck','自制题组'), `<p>${t('Bring your own scenarios. Paste a JSON deck or open a file. Importing replaces the previous custom deck in this tab.','粘贴 JSON 题组或打开文件。导入将替换当前标签页中的旧自制题组。')}</p>
    <div class="actions">${button('sample',t('Load example','填入示例'),'secondary')}
      ${link(repo + '/tree/main/skills/replyprint-deck',t('Agent skill ↗','生成技能 ↗'))}</div>
    <textarea maxlength="64000" id="json" aria-label="JSON" placeholder='{"title":"…","axes":[…]}'></textarea>
    <input type="file" id="file" accept=".json,application/json" aria-label="JSON">
    <p class="error" role="alert"></p>${button('load',t('Start deck','开始答题'),'primary')}`)
}

function share() {
  const url = home + '?lang=' + (zh ? 'zh' : 'en') + shareCode(id, result().selected)
  dialog(shared ? t('Share common rules','分享共同规则') : t('Compare two prints','对比两份偏好'), `<p>${shared
    ? t('This link includes matching rules only. All other preferences are left blank.','此链接仅包含你们一致的规则。其余偏好均留空。')
    : t('The link reveals the six final choices for this deck, including edits and omissions. Individual answers stay here.','链接会显示本题组六项最终偏好，包括改选和留空的项，不包含逐题记录。')}</p>
    <input readonly id="url" aria-label="URL" value="${url}">
    ${button('copy-url',t('Copy link','复制链接'),'primary')}
    <p>${t('Already have their link? Paste it here to compare.','已有对方链接？粘贴到这里对比。')}</p>
    <input id="their-url" type="text" aria-label="${t('Their link','对方链接')}" placeholder="https://…">
    <p class="error" role="alert"></p>${button('compare',t('Compare','开始对比'),'secondary')}`)
}

let fileRead = 0
document.addEventListener('change', async event => {
  const target = event.target
  if (target.id === 'combine') {
    combine = target.checked
    render()
    $('#combine').focus({ preventScroll:true })
  }
  if (target.id === 'format') {
    format = target.value
    render()
    $('#format').focus({ preventScroll: true })
  }
  if (target.id === 'file' && target.files[0]) {
    const file = target.files[0]
    const version = ++fileRead
    const area = $('#json')
    const load = $('dialog [data-act=load]')
    $('.error').textContent = ''
    area.value = ''
    area.disabled = load.disabled = false
    if (file.size > 64000) {
      $('.error').textContent = t('File exceeds 64 KB.','文件超过 64 KB。')
      return
    }
    area.disabled = load.disabled = true
    try {
      const raw = await file.text()
      if (version === fileRead && area.isConnected) area.value = raw
    } catch {
      if (version === fileRead && area.isConnected) $('.error').textContent = t('Cannot read file','无法读取文件')
    } finally {
      if (version === fileRead) area.disabled = load.disabled = false
    }
  }
})

const actions = {
  pick: el => answer(Number(el.dataset.side)),
  skip: () => answer(0),
  back() {
    if (!session.history.length) return
    const index = stateFor(current(), session.history).queue[session.history.length - 1].axis
    session.history.pop()
    delete session.changes[index]
    combine = false
    shared = Boolean(peer)
    persist()
    render(true)
  },
  deck: el => { if (el.dataset.id !== id) openDeck(el.dataset.id) },
  language() { zh = !zh; updateURL(); render() },
  how, share, import: importModal,
  close: () => modal.close(),
  reset() {
    dialog(t('Reset this deck?', '重置当前题组？'), `<p>${t('This clears your answers and rule edits in this deck.','这将清除本题组的回答和规则调整。')}</p>
      <div class="actions">${button('close',t('Cancel','取消'),'secondary')}${button('confirm',t('Reset deck','确认重置'),'primary')}</div>`)
  },
  confirm() {
    session = empty()
    combine = false
    shared = Boolean(peer)
    persist()
    modal.close()
    render(true)
  },
  revert: el => actions.vote(el),
  vote(el) {
    const index = Number(el.dataset.index)
    const vote = Number(el.dataset.value)
    if (el.dataset.act === 'revert' || result().state.choices[index] === vote) delete session.changes[index]
    else session.changes[index] = vote
    if (combine && result().profiles.length < 2) combine = false
    persist()
    const expanded = Array.from(document.querySelectorAll('details'), e => e.open)
    render()
    document.querySelectorAll('details').forEach((e,i) => { e.open = expanded[i] })
    $(`[data-index="${index}"][aria-pressed=true]`).focus({ preventScroll:true })
  },
  mine() { shared = false; render() },
  common() { shared = true; render() },
  unlink() { peer = null; shared = false; updateURL(); render() },
  copy: () => copy(preview),
  edit: () => openEditor({ text:preview, filename:files[format], dialog, t, save }),
  download: () => save(new Blob([preview], {type:'text/plain;charset=utf-8'}), files[format]),
  async png() {
    const { deck, selected } = result()
    const options = [deck, selected, zh, shared]
    await document.fonts.ready
    printCard(...options).toBlob(blob => save(blob, 'replyprint.png'))
  },
  'copy-url': () => copy($('#url').value),
  compare() {
    const other = readCode($('#their-url').value.trim().replace(/^[^#]*/, ''))
    if (other?.id !== id) {
      $('.error').textContent = t('Use a link for this same deck.','请使用同一题组的链接。')
      return
    }
    combine = false
    peer = other
    shared = true
    modal.close()
    updateURL()
    render(true)
  },
  sample() {
    fileRead++
    $('#file').value = ''
    $('#json').disabled = $('dialog [data-act=load]').disabled = false
    $('#json').value = JSON.stringify({ title:t('Editing','编辑'), axes:[write[zh ? 'zh' : 'en'].axes[4]] }, null, 2)
    $('.error').textContent = ''
  },
  load() {
    try {
      const raw = $('#json').value.replace(/^\ufeff/, '')
      if (new Blob([raw]).size > 64000) throw Error('64 KB')
      custom = validateDeck(JSON.parse(raw))
      sessions.delete('custom')
      modal.close()
      openDeck('custom')
    } catch (e) {
      $('.error').textContent = t('Check your JSON · ','请检查 JSON · ') + (e instanceof SyntaxError ? 'JSON' : e.message)
    }
  }
}

document.addEventListener('click', event => {
  const el = event.target.closest('button[data-act]')
  if (el && !el.disabled) actions[el.dataset.act](el)
})
document.addEventListener('keydown', event => {
  if (modal.open || event.repeat || event.metaKey || event.ctrlKey || event.altKey || !result().state.next) return
  if (event.isComposing || event.target.matches('input, textarea, select, [contenteditable]')) return
  const action = { a: 1, b: -1, s: 0 }[event.key.toLowerCase()]
  if (typeof action === 'number') answer(action * session.sides[session.history.length])
})
window.addEventListener('storage', event => {
  if (!remember || event.storageArea !== localStorage) return
  const changed = deckIds.filter(k => event.key === null || event.key === key(k))
  if (!changed.length) return
  for (const k of changed) sessions.delete(k)
  if (id === 'custom') return
  if (changed.includes(id)) {
    if (modal.open && $('#url')) modal.close()
    session = restore(id) || empty()
    if (stateFor(current(), session.history).next) shared = Boolean(peer)
  } else if (result().state.next || peer) return
  if (combine && result().profiles.length < 2) combine = false
  render()
  notice(t('Updated from another tab','已同步另一标签页的进度'))
})

window.addEventListener('hashchange', () => {
  peer = readCode(location.hash)
  openDeck(peer?.id || id)
})
openDeck(id)
