# Contributing

The most useful small contribution is a better comparison. Try a deck, find a pair where the better answer is obvious for the wrong reason and [open a deck suggestion](https://github.com/Zwenpeng/replyprint/issues/new?template=deck.yml). English and Chinese reports are welcome.

## Writing examples

- Change one behavior at a time. Preserve the facts, constraints and level of care on both sides.
- Use plausible, fictional situations. Write original examples. Avoid names, chats or sensitive details from real people.
- Match the same rule to the same column in each language and in all three scenarios. The browser randomizes presentation.
- Keep the built-in deck IDs, axis order and side meanings stable. Saved progress and shared links depend on them. A breaking change needs a new version of both formats.

## Testing a change

Run `npm ci --ignore-scripts`, `npm test`, then `npm run test:browser` with Chrome installed. Run `npm start` to inspect both languages on a phone-sized and desktop viewport. The app in `site/` uses native JavaScript modules. The offline builder in `scripts/build.mjs` joins them in dependency order, so include new modules there and keep imports on a single line.

Include the scenario you changed and what you verified in your pull request. Keep user data and generated builds out of commits. See [deck design](docs/decks.md) and [private security reporting](SECURITY.md).
