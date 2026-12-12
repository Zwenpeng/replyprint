# Security and privacy

Report security issues privately using [GitHub's vulnerability reporting form](https://github.com/Zwenpeng/replyprint/security/advisories/new). Include a minimal fictional reproducer, browser version and release tag. Please keep real profiles, workplace prompts and private links out of reports. The latest release and the current main branch are maintained.

The hosted application loads static assets from GitHub Pages. Built-in sessions use browser storage shared by pages on that origin. Use the offline release in a separate browser profile when isolation matters. Browser history may contain comparison URLs. A link is a readable representation of preferences, with no authentication.

Imported decks are treated as text by the app. Their rules can still contain misleading instructions or Markdown that other tools interpret. Read every line before using an export, especially in an agent with access to files or tools. The application does not change existing instruction files automatically.
