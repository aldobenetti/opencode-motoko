# Tools — Motoko Kusanagi Companion

Development support scripts for the plugin. File paths are resolved relative to the `tools/` folder, so commands work from any directory (the examples below assume the plugin folder as working directory).

## `analyze-log.js`

Thinking log statistics: lines, characters, language hint (IT/EN), top words and n-grams.

```bash
node tools/analyze-log.js
node tools/analyze-log.js --sentences                 # most frequent sentences
node tools/analyze-log.js --sample --out sample.txt   # sample of unique sentences to file
node tools/analyze-log.js --log other.log             # alternative log
```

## `extract-openers.js`

Extracts the openers (start of reasoning block, paragraph or sentence) from the thinking logs and compares them with the `starters` configured in `init.ts`. Supports both `thinking.log` (JSONL with `session.reasoning.*` events) and `thinking-simple.log` (concatenated deltas). Uses the same normalization as the plugin scanner (markdown/bullets skipped, lowercase, whitespace collapsed) and prints `count`, matched state (`-` if none) and opener.

```bash
node tools/extract-openers.js                    # top 100 openers, thinking.log if present
node tools/extract-openers.js --unmatched        # only openers with no matching starter
node tools/extract-openers.js --matched          # only openers with a matching starter
node tools/extract-openers.js --top 300 --words 6
node tools/extract-openers.js --log other.log --out openers.txt
```

## `keywords-report.js`

Legacy keyword analysis: reads `thinking-simple.log` and `init.ts` (both `keywords` and `starters` arrays are parsed) and regenerates `keywords-report.md` with occurrences, recommendations, generic words, extensions and an integration proposal. Overwrites the existing report.

```bash
node tools/keywords-report.js
node tools/keywords-report.js --out report.md --log other.log
```

## `merge-keywords.js`

Reads the "Proposta di integrazione (selezione)" table from `keywords-report.md` and adds the missing expressions to the `starters` (or `keywords`) arrays in `init.ts`, without duplicates. Reload the plugin after the merge.

```bash
node tools/merge-keywords.js
node tools/merge-keywords.js --report report.md
```

## `devmode.js`

Toggles the plugin's dev log idempotently. Use it via the project command `/devmode on|off` (`.opencode/commands/devmode.md`) or directly:

```bash
node tools/devmode.js status   # current state
node tools/devmode.js on       # dev.enabled = true
node tools/devmode.js off      # dev.enabled = false
```

- `on`: dev log active (`CONFIG.dev.enabled` in `init.ts`).
- `off`: dev log disabled. Keep it `off` before publishing to GitHub (`dev.enabled: false`, `capabilities = []` in `plugin.toml`).
- The script only touches `init.ts`: the log is written to a confined plugin data file (`thinking-simple.log`), so no capability is needed.
- After toggling, reload the plugin in Desktop (Settings → Extensions → Plugins → Reload).

The dev log is no longer written into the workspace. The analysis scripts (`analyze-log.js`, `extract-openers.js`, `keywords-report.js`) default to the legacy workspace logs in the plugin root and accept `--log <path>` to point at the plugin data file (`App.ReadDataFileAsync`/`App.WriteDataFileAsync` store it in OpenCode's plugin data directory).

## `create-state-images.ps1`

Generates state images with a text label overlaid on the base artwork (`motoko.jpeg`), writing `<state>.jpeg` into `img/`. Overwrites existing files with the same name: intended for text placeholder images, not for AI-generated artwork.

```powershell
powershell -ExecutionPolicy Bypass -File tools\create-state-images.ps1
powershell -ExecutionPolicy Bypass -File tools\create-state-images.ps1 -States add,edit -OutDir img
powershell -ExecutionPolicy Bypass -File tools\create-state-images.ps1 -BaseImage motoko.jpeg
```
