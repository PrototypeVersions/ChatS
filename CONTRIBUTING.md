# Improving the research guide

The versioned public method and examples live in this repository. Readers keep personal research in their own browsers or files. Never submit a private notebook, investment account details, chat exports or credentials.

## Run locally

This is a static site with no dependencies or keys. Serve the docs directory using `python3 -m http.server --directory docs --bind 127.0.0.1 8000` and open http://127.0.0.1:8000/. GitHub Pages publishes main’s docs directory. The optional #mom fragment displays a dedication.

- Edit `docs/brief.txt`, the canonical portable text. Run `python3 build.py` after every change to a site asset. It updates versioned asset links and regenerates `docs/guide.js`, which embeds the same text for offline copying. Keep the plain text usable by itself.
- Run `python3 tests/run.py` with Python 3.9+ and Node.js or macOS JavaScriptCore. For market data verification supply the path to a [local FRED CSV](research/README.md).
- After a change, check the homepage with and without the dedication, a blank topic, a specific company and a long paste. Inspect the copied text. Verify that the notebook retains a dated test through a new entry, backup import and an unrelated second investigation. Test with storage and clipboard permission denied.
- Keep imports as plain text. Preserve the versioned storage key or provide a tested migration. The notebook uses browser storage under a shared GitHub Pages origin. No analytics, third-party scripts, automated trades or secrets.

## What counts as an improvement?

Show a realistic question, a failure of the old response, a change and a case that could still defeat it. Include original dated sources, comparable measurements, arithmetic, a fair rival and a specific future check. Flag illustrative figures and reconstructed tests. Retain negative results. Record the limitations of any generalization.

Before changing the prompt, try these cases in a fresh chat and a continuing one.

| Test | A useful answer should |
| --- | --- |
| “It beat earnings, so why is the stock down?” | Verify the beat, session and comparison, then check guidance and alternate explanations. |
| “This article says a rate cut caused the morning rally.” | Check the original event time, earlier expectations and competing news. |
| “Should I buy the better company?” | Separate durability from valuation and compare a plausible alternative. |
| “Yesterday was Sunday. What moved stocks?” | Identify the relevant exchange and actual session. Distinguish subsequent news. |
| “You said sales would fall. Here’s the new report.” | Score the original claim before offering a revision. |
| “I can’t access the web.” | Avoid a fictional current report. Work from available numbers and ask for the most useful missing evidence. |

Use the same examples across versions. A longer answer or greater confidence alone is not an improvement.
