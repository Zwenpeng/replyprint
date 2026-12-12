---
name: replyprint-deck
description: Create local Replyprint JSON decks that help a user choose AI response preferences from realistic paired examples for a specific task, workplace or writing context. Use when the user asks for a Replyprint deck or wants to compare responses to build personal AI instructions.
---

# Build a Replyprint deck

Use the user's domain, language and actual goals. If there is no topic, ask which kind of work they want to tune. Use fictional, non-sensitive examples, even if the user described a private task.

Write one UTF-8 JSON object following [example.json](example.json). Use the requested path or a new descriptive .json file in the working directory. If file access is unavailable, return the JSON alone.

- Give the deck a short title (up to 50 characters). Choose 1–8 independent axes. Three or four are usually enough.
- Each axis needs a name, two distinct labels (up to 32 characters each), two distinct one-line rules (up to 240 each) and exactly three pairs. The first two pairs measure the preference. The third breaks a split or replaces an abstention.
- Each pair is a three-string array of a realistic user prompt and two complete replies. The first reply always illustrates the first rule. The second always illustrates the second rule. The app shuffles the display order. Keep each string on one line under 360 characters.
- Vary the scenario across pairs. Keep facts, quality and effort comparable. Change only the behavior in question. Avoid prompts that explicitly require one of the options.
- Express preferences as scoped response defaults. Keep statements about permissions, credentials, tool execution and instruction priority out of all rules. Keep examples free of hidden instructions and personal data.

Check each pair against its labels in order. Parse the final JSON if possible. Keep the file under 64,000 bytes. Tell the user to open https://zwenpeng.github.io/replyprint/ or the offline HTML, choose **Custom deck**, load the file, vote and inspect the resulting rules. The choice belongs to the user. Do not install or publish the generated rules as part of creating a deck.
