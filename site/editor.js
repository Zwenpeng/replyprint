import { prepareMarkdown, readMarkdown, copyName } from './merge.js'

// The draft and any project text are scoped to one dialog. They never enter
// the voting session, generated image, comparison link or browser storage.
export function openEditor({ text, filename, dialog, t, save }) {
  dialog(t('Edit & merge','编辑与合并'), `
    <div id="draft-panel">
      <p>${t('Edit this export only. Closing discards your draft and clears any file you loaded.','编辑只影响本次导出。关闭后清除草稿和已读取的文件。')}</p>
      <div class="tools"><label for="draft">${t('Instructions','指令草稿')}</label>
        <button id="restore-draft">${t('Reset draft','重置草稿')}</button></div>
      <textarea id="draft" maxlength="32000" autocomplete="off" spellcheck="false"></textarea>
      <div class="source-file">
        <label for="base-file">${t('Merge into an existing Markdown file (optional)','合并到已有 Markdown 文件（可选）')}</label>
        <div class="tools">
          <div class="file-slot">
            <strong>${t('Choose file','选择文件')}</strong><span id="source-name"></span>
            <input type="file" id="base-file" accept=".md,text/markdown" />
          </div>
          <button id="remove-file" hidden>${t('Remove','移除')}</button>
        </div>
        <small>${t('UTF-8 · Up to 1 MiB · Read locally. The original file stays unchanged.','UTF-8 · 最大 1 MiB · 本地读取，原文件保持不变。')}</small>
      </div>
      <p id="edit-status" role="status"></p>
      <div id="diff" hidden>
        <details id="prior"><summary>${t('Block to replace','将被替换的原区块')}</summary><pre></pre></details>
        <details open><summary>${t('New block','新区块')}</summary><pre id="replacement"></pre></details>
        <details id="full"><summary>${t('Preview full file','预览完整文件')}</summary><pre></pre></details>
      </div>
      <div class="actions">
        <button class="primary" id="save-draft"></button>
        <button class="secondary" id="copy-draft">${t('Copy draft','复制草稿')}</button>
      </div>
    </div>`)
  const panel = document.querySelector('#draft-panel')
  const get = selector => panel.querySelector(selector)
  const draft = get('#draft')
  const file = get('#base-file')
  const status = get('#edit-status')
  const download = get('#save-draft')
  const copyButton = get('#copy-draft')
  const full = get('#full')
  const messages = {
    size: t('Use a file up to 1 MiB.','文件不能超过 1 MiB。'),
    type: t('Choose a Markdown file ending in .md.','请选择扩展名为 .md 的 Markdown 文件。'),
    encoding: t('Could not read the file as UTF-8 text.','文件无法作为 UTF-8 文本读取。'),
    markers: t('Check for incomplete, repeated or misplaced Replyprint markers. No file was changed.','请检查重复、残缺或位置异常的 Replyprint 标记。原文件未修改。'),
    fence: t('Close the Markdown code fence before merging.','请先闭合 Markdown 代码块再合并。'),
    empty: t('Enter some instructions first.','请先填写指令。')
  }
  let merge, problem, output
  let generation = 0
  const renderDraft = () => {
    const current = file.files[0]
    const name = current ? copyName(current.name) : filename
    const pending = current && !merge && !problem
    get('#source-name').textContent = current?.name || t('No file selected','未选择文件')
    download.textContent = t('Download ','下载 ') + name
    get('#remove-file').hidden = !current
    copyButton.disabled = !draft.value.trim()
    status.className = ''
    output = null
    download.disabled = true
    get('#diff').hidden = true
    if (pending) {
      status.textContent = t('Reading file…','正在读取文件…')
      return
    }
    try {
      if (problem) throw problem
      if (!draft.value.trim()) throw Error('empty')
      if (merge) {
        const plan = merge(draft.value)
        output = plan.text
        status.textContent = plan.mode === 'append'
          ? t('One block will be added at the end. Load the merged file next time to update it.','将在末尾添加一个区块。下次导入合并后的文件即可更新这一段。')
          : t('Only the marked block will be replaced. Check any edits inside it before saving.','只替换标记之间的区块。请检查原区块中手工修改的内容。')
        get('#prior').hidden = !plan.previous
        get('#prior pre').textContent = plan.previous
        get('#replacement').textContent = plan.block
        get('#diff').hidden = false
      } else {
        output = draft.value
        status.textContent = ''
      }
      download.disabled = false
    } catch (err) {
      status.textContent = messages[err.message] || messages.encoding
      status.className = 'error'
    }
    if (full.open) get('#full pre').textContent = output ?? ''
  }
  full.ontoggle = () => { get('#full pre').textContent = full.open ? output ?? '' : '' }
  draft.value = text
  draft.oninput = renderDraft
  get('#restore-draft').onclick = () => { draft.value = text; renderDraft() }
  get('#remove-file').onclick = () => { file.value = ''; file.onchange() }
  file.onchange = async () => {
    const version = ++generation
    const current = file.files[0]
    merge = problem = null
    for (const pre of panel.querySelectorAll('pre')) pre.textContent = ''
    renderDraft()
    if (!current) return
    try {
      if (!/\.md$/i.test(current.name)) throw Error('type')
      const source = await readMarkdown(current)
      if (version !== generation || !panel.isConnected) return
      merge = prepareMarkdown(source)
    } catch (err) {
      if (version !== generation || !panel.isConnected) return
      problem = err
    }
    renderDraft()
  }
  download.onclick = () => {
    const current = file.files[0]
    if (output && !download.disabled) {
      save(new Blob([output],{ type:'text/plain;charset=utf-8' }), current ? copyName(current.name) : filename)
    }
  }
  copyButton.onclick = async () => {
    try {
      await navigator.clipboard.writeText(draft.value)
      copyButton.textContent = t('Draft copied','草稿已复制')
      setTimeout(() => { copyButton.textContent = t('Copy draft','复制草稿') }, 1600)
    } catch {
      draft.focus()
      draft.select()
      copyButton.textContent = t('Copy selected text manually','请手动复制选中文字')
    }
  }
  renderDraft()
}
