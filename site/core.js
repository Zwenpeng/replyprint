// A vote is always for a canonical side (-1 or 1), independent of screen position.
// 0 means abstain. The same history reconstructs the same question queue.
export const votes = [-1, 0, 1]
export const deckIds = ['daily', 'code', 'write']

export function stateFor(deck, history) {
  const size = deck.axes.length
  const counts = deck.axes.map(() => [0, 0])
  const queue = []
  for (const pair of [0, 1]) {
    for (let axis = 0; axis < size; axis++) queue.push({ axis, pair })
  }
  history.forEach((vote, i) => {
    if (!votes.includes(vote) || !queue[i]) throw Error('Invalid answer')
    const { axis, pair } = queue[i]
    const tally = counts[axis]
    if (vote) tally[vote < 0 ? 0 : 1]++
    if (pair === 1 && Math.max(...tally) === 1) queue.push({ axis, pair: 2 })
  })
  const choices = counts.map(([a, b]) => a >= 2 ? -1 : b >= 2 ? 1 : 0)
  return { queue, counts, choices, next: queue[history.length] }
}

export function shuffledSides(length, random = Math.random) {
  return Array.from({ length }, () => random() < 0.5 ? 1 : -1)
}

export function consensus(left, right) {
  if (left.length !== right.length) throw Error('Different decks')
  return left.map((value, i) => value === right[i] ? value : 0)
}

export function shareCode(id, choices) {
  if (!deckIds.includes(id) || choices.length !== 6 || !choices.every(v => votes.includes(v))) {
    throw Error('Only built-in profiles can be shared')
  }
  return '#v1-' + id + '-' + choices.map(v => v + 1).join('')
}

export function readCode(hash) {
  const match = /^#v1-(daily|code|write)-([012]{6})$/.exec(hash)
  if (!match) return null
  return { id: match[1], choices: Array.from(match[2], d => Number(d) - 1) }
}

export function selectedRules(deck, choices) {
  return choices.flatMap((vote, i) => vote ? [deck.axes[i].rules[vote < 0 ? 0 : 1]] : [])
}

export function instructions(deck, choices, format, zh) {
  const rules = selectedRules(deck, choices)
  if (!rules.length) return ''
  const heading = zh ? '回答偏好' : 'Response preferences'
  const lead = zh ? '默认按以下偏好回答。如果当前任务有更具体的要求，优先遵循任务要求。'
    : 'Use these defaults unless the task gives more specific instructions.'
  const plain = lead + '\n\n' + rules.map(rule => '- ' + rule).join('\n')
  return format === 'text' ? plain : '## ' + heading + '\n\n' + plain + '\n'
}

export function combinedInstructions(profiles, format, zh) {
  const intro = zh ? '按任务选择对应的回答偏好。当前任务的具体要求优先。'
    : 'Apply the matching preferences for each task. Specific task instructions take precedence.'
  const sections = profiles.flatMap(({ deck, values }) => {
    const rules = selectedRules(deck, values)
    if (!rules.length) return []
    const heading = format === 'text' ? deck.title : '## ' + deck.title
    return [heading + '\n\n' + rules.map(rule => '- ' + rule).join('\n')]
  })
  return sections.length ? [intro, ...sections].join('\n\n') : ''
}

// Custom content is displayed as plain text. It is never interpreted as HTML or code.
export function validateDeck(deck) {
  function list(value, count, path) {
    if (!Array.isArray(value) || value.length !== count) throw Error(path + ' × ' + count)
  }
  function line(value, max, path) {
    if (typeof value !== 'string' || !value.trim() || value.length > max ||
        /[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/u.test(value)) {
      throw Error(path + ' (1–' + max + ')')
    }
    return value.trim()
  }
  const title = line(deck?.title, 50, 'title')
  if (!Array.isArray(deck.axes) || deck.axes.length < 1 || deck.axes.length > 8) throw Error('axes (1–8)')
  const axes = deck.axes.map((axis, i) => {
    const path = 'axes[' + i + '].'
    const name = line(axis?.name, 32, path + 'name')
    function options(key, max) {
      list(axis[key], 2, path + key)
      const values = axis[key].map(v => line(v, max, path + key))
      if (values[0] === values[1]) throw Error(path + key + ' A = B')
      return values
    }
    const labels = options('labels', 32)
    const rules = options('rules', 240)
    list(axis.pairs, 3, path + 'pairs')
    const pairs = axis.pairs.map((pair, j) => {
      const field = path + 'pairs[' + j + ']'
      list(pair, 3, field)
      const row = pair.map(x => line(x, 360, field))
      if (row[1] === row[2]) throw Error(field + ' A = B')
      return row
    })
    if (new Set(pairs.map(row => row[0])).size < 3) throw Error(path + 'pairs × 3')
    return { name, labels, rules, pairs }
  })
  return { title, axes }
}
