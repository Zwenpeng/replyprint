<div align="center">

# Replyprint

**Pick the replies you like. Get an instruction file for your AI.**

[**Try it in your browser →**](https://zwenpeng.github.io/replyprint/?lang=en) · [Download offline HTML](https://github.com/Zwenpeng/replyprint/releases/latest/download/replyprint.html) · [Make a deck](skills/replyprint-deck/SKILL.md) · [简体中文](README.zh-CN.md)

[![Build and browser tests](https://github.com/Zwenpeng/replyprint/actions/workflows/check.yml/badge.svg)](https://github.com/Zwenpeng/replyprint/actions/workflows/check.yml)
[![Release](https://img.shields.io/github/v/release/Zwenpeng/replyprint?color=392ee1)](https://github.com/Zwenpeng/replyprint/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-392ee1)](LICENSE)

[![Choosing replies, reviewing the generated instructions and comparing with a friend](docs/tour.gif)](https://zwenpeng.github.io/replyprint/?lang=en)

</div>

You ask an AI to fix a rounding bug. It finds the same code in two branches. Which reply would you keep?

> **A** · I’ll fix the rounding in both branches and flag the duplication for a follow-up.
>
> **B** · I’ll put the rounding fix in a shared helper and use it in both branches.

Pick A in two different situations and you get a rule you can actually use in `AGENTS.md`.

> Keep fixes narrowly scoped. Flag adjacent cleanup separately.

Replyprint turns concrete choices into editable response preferences. It runs entirely in your browser, with no account, API key or model calls. Bring the result to ChatGPT, Codex, Claude Code, Gemini CLI or any assistant that accepts text instructions.

## Start with one deck

| Deck | Some decisions you'll make |
| --- | --- |
| [Everyday](https://zwenpeng.github.io/replyprint/?lang=en&deck=daily) | Answer first or reason first? Ask a question or start a draft? |
| [Coding](https://zwenpeng.github.io/replyprint/?lang=en&deck=code) | Fix scope, planning, code reviews, verification commands and handoffs |
| [Writing](https://zwenpeng.github.io/replyprint/?lang=en&deck=write) | Opening, sentence rhythm, voice, imagery, edit notes and titles |

1. Pick A or B, or press S to skip. Each built-in deck starts with 12 pairs. Split votes and single votes trigger one follow-up per unsettled rule, up to 18 pairs total.
2. Open a row in **Review your choices** to inspect the examples you picked. Switch the rule or omit it. Complete a second deck to combine preferences under separate task headings.
3. Copy the text into custom instructions or download `AGENTS.md`, `CLAUDE.md` or `GEMINI.md`. Merge the relevant lines into existing project files and check for conflicts.

**Try a real comparison.** [Compare with a sample developer](https://zwenpeng.github.io/replyprint/?lang=en#v1-code-022002). Finish the coding deck and choose **Shared rules**. The downloaded file will contain only the preferences you both picked. To use this with a teammate, select **Compare with a friend** on your own result and send them your link.

## Make your own deck with an agent

A translator might care about literal phrasing vs. idiomatic phrasing. A researcher might want a finding first in one note and the method first in another. Create a deck around those decisions.

- Open **Custom deck** and load the [research notes example](skills/replyprint-deck/example.json) or click **Load example**.
- With this repository open in a coding agent, ask it to follow [the deck skill](skills/replyprint-deck/SKILL.md). You can also copy the entire `skills/replyprint-deck` directory into your agent's skills directory.

```text
Use skills/replyprint-deck/SKILL.md to make grant-reviews.json.
Give me three trade-offs in how an AI should critique a grant proposal.
Use fictional examples. Keep both replies equally defensible.
```

Import the JSON locally. Check each resulting instruction before using it, especially if someone else provided the file. See the [deck format and scoring rules](docs/decks.md).

## What stays private?

- The app has **no analytics, backend or remote inference**. The hosted edition loads static files from GitHub Pages. For offline use, [download one HTML file](https://github.com/Zwenpeng/replyprint/releases/latest/download/replyprint.html) and open it in a browser.
- Built-in answers and overrides use browser local storage when available. **Reset deck** clears the current deck. Custom decks stay in memory for the current tab.
- Sharing is optional. Anyone with the comparison link can decode the deck and six final choices, including manual changes and omissions. The fragment contains no individual votes. The PNG contains the visible labels. Keep both private if you prefer.
- The print is generated artwork. No biometric input is collected. The rule selection is deterministic given your choices. This is a preference elicitation tool, with no model training, personality assessment or guarantee of model compliance.

## Run from source

Node.js 20+ is sufficient for local serving, the offline build and core tests.

```sh
git clone https://github.com/Zwenpeng/replyprint.git
cd replyprint
npm start
```

Open [localhost](http://127.0.0.1:4193/). To reproduce the release and run the checks:

```sh
npm run build
npm test
npm ci --ignore-scripts
npm run test:browser
```

The build writes `dist/replyprint.html`. Browser tests require Google Chrome, or set `BROWSER_CHANNEL=msedge` for Edge. Playwright Core is a development dependency only.

[Contribute a better pair](CONTRIBUTING.md) · [Security](SECURITY.md) · [Release notes](CHANGELOG.md) · [MIT](LICENSE)

The bundled [DM Sans](site/fonts/DM-Sans-OFL.txt) and [Instrument Serif](site/fonts/Instrument-Serif-OFL.txt) fonts use the SIL Open Font License.
