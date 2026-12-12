# Deck design

A deck describes one kind of work. An axis is a single preference with two defensible defaults. Each axis has three scenarios. Here is a [complete JSON example](../skills/replyprint-deck/example.json).

| Field | Contents |
| --- | --- |
| title | 1–50 characters |
| axes | 1–8 objects |
| name | Short axis name, 1–32 characters |
| labels | Two distinct labels, each 1–32 characters |
| rules | Two distinct one-line instructions, each 1–240 characters |
| pairs | Exactly three rows with distinct prompts |
| Each row | Three strings in order, each 1–360 characters. Prompt, reply for the first rule, reply for the second rule |

Use plain UTF-8 JSON up to 64,000 bytes. The validator measures string lengths in JavaScript UTF-16 code units. Avoid line breaks, control characters and invisible direction overrides. Run a local preview with **Custom deck**. Labels and replies retain the language of the supplied file.

## Scoring

The first pass asks one question per axis. The second asks another in the same axis order. Display order is independently randomized for every pair and preserved when going back. A vote refers to a rule, independent of its A or B position.

| First two choices | Next step |
| --- | --- |
| Twice for one rule | Include that rule |
| One vote per rule | Ask the third question |
| One vote plus one skip | Ask the third question |
| Two skips | Leave blank |

After a follow-up, a rule still needs two votes. A 1–1 split with a skip stays blank. Each decision is independent. There are no inferred personality labels or statistical confidence scores. The examples are hand-authored and wording can affect choices. Check the resulting rules against a real task.

## Sharing protocol

A built-in profile link ends with a fragment such as `#v1-code-022002`. The deck ID is `daily`, `code` or `write`. Each of the six digits is the final state of the corresponding axis, in deck order.

- 0 selects the first rule.
- 1 omits the rule.
- 2 selects the second rule.

The recipient sees the comparison after finishing that deck. A shared export includes a rule only if both final states agree on the same non-empty choice. Overrides count. Shared mode is the default on entry and reload. In this mode newly generated links encode all unmatched positions as 1. The card is drawn from the same filtered vector. Selecting My rules restores the full personal vector for exports. No raw answers, custom content or remote identifier are required. A link can be edited by anyone and does not establish identity.

For a detailed implementation, see [core.js](../site/core.js) and [the regression tests](../test/core.test.mjs).
