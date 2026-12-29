# Motoko — Thinking-Reactive Companion Plugin for OpenCode Desktop

**Motoko** is an open-source **plugin for [OpenCode](https://opencode.ai) Desktop** that adds a *Ghost in the Shell*–inspired Motoko Kusanagi overlay reacting live to your **AI coding assistant's thinking**. The plugin taps the assistant's streaming reasoning, recognizes the opening of each thought in real time, and swaps a state image that mirrors what the model is doing — hesitating, doubting, analyzing, recalling, breaking through, stopping, searching and more — then relaxes into idle artwork when the thinking stops. A small *thinking-related reactions* companion for OpenCode's Matrix theme, built as a GUI plugin (`plugin.toml` + `init.ts`) with no server, no external service and no capabilities required.

<p align="center">
  <img src="screen.gif" alt="Motoko plugin for OpenCode Desktop in action: a Ghost in the Shell Motoko Kusanagi overlay next to the AI assistant chat changes expression as the model's reasoning stream progresses" width="820" />
</p>
<p align="center"><sub>Basic demo — the overlay follows the assistant's thinking stream in OpenCode Desktop.</sub></p>

<p align="center">
  <img src="motoko.jpeg" alt="Motoko Kusanagi base artwork used as the plugin fallback image" width="300" />
</p>
<p align="center"><sub>Base artwork: <code>motoko.jpeg</code>, the fallback and reference image for all thinking states.</sub></p>

**Topics:** opencode plugin · opencode desktop · AI assistant companion · thinking-related reactions · reasoning visualization · Ghost in the Shell · Motoko Kusanagi · AI coding assistant overlay · ambient UI.

## Purpose

Make the model's cognitive activity visible in the Desktop window only (no changes to TUI, themes or colors): the overlay switches image based on the state inferred from the active session's reasoning stream and returns to idle when the model is not thinking. Think of it as a tiny *thinking-related reactions* layer for your AI assistant: a visual, always-on companion while you pair-program with OpenCode.

## How it works

### 1. Reasoning interception

The plugin subscribes to server events with `Server.OnEvent("")` and filters `session.reasoning.started`, `session.reasoning.delta` and `session.reasoning.ended`. Only the currently routed session is considered.

The reasoning text is not buffered: each session keeps only a tiny incremental opener scanner (at most `OPENER_MAX` = 80 characters), so classification cost is linear in the incoming characters and independent of the block length.

### 2. State classifier (openers only)

Thinking states are defined in `CONFIG.stateimg.thinkingStates`; each has `image` and `starters` (Italian and English), i.e. the expressions a reasoning block, paragraph or sentence can start with.

How the scanner works:
- An **opener** begins at the start of a reasoning block, at a newline, or after sentence punctuation (`.`, `!`, `?`, `;`, `:`) followed by a space.
- Leading markdown (bullets, numbering, quotes, `*`, `_`, backticks) is skipped; the opener starts at the first letter/digit and whitespace is collapsed.
- Characters are fed into a trie of all `starters`, one by one, ignoring delta chunk boundaries. While the current text is a prefix of at least one starter, the scanner keeps reading; a starter that is complete but could still be extended waits for the next character.
- When the next character cannot extend any starter, the **longest complete starter** is emitted (word-boundary aware: `ok` does not match `okay`, `fine` does not match `define`). If no starter matched, the state is left unchanged.
- Mid-sentence text is never matched: once an opener is resolved or rejected, the rest of that sentence is ignored until the next boundary.
- For a starter ending in a word character, the following character must not be a word character; longer starters win over shorter ones (e.g. `wait, but` in `conflict` beats `but wait` in `doubt`), and the first state defined in `CONFIG` wins on duplicate starters.

Idle states are excluded from classification. The dev tool `tools/extract-openers.js` extracts openers from the logs to curate the starter lists.

Multiple chats: the server event stream delivers reasoning events for every session on the active server, so each session has its own scanner state, but only the session routed in the window (`Sessions.Routed()`) can change the overlay state and update the idle timer (`lastActivity`). Reasoning in a background tab or in another window never alters the foreground overlay or its idle/rotation timers; its scanner state is simply kept up to date in case the window is routed to it. The dev log file is shared and its lines may interleave when several chats reason at the same time.

### 3. Overlay presentation

- Overlay anchored top-left (`pin: { left: 16, top: 112 }`), radius 12, opacity 0.9, width adaptive to the space available next to the chat column.
- Visible only on `session` and `draft` routes; hidden when the side space is less than 90 px.
- `shownState` is never empty: when the state or image is unavailable, the `motoko.jpeg` fallback artwork is used.
- Image handles are not cached by the plugin: the host deduplicates them by source and may evict or dehydrate inactive images, so a missing or failed handle is loaded again on demand (the 400 ms rotator tick also forces a redraw if the currently shown image handle is replaced).
- `minDwellMs` (1000 ms) prevents rapid state changes; blocked changes are simply ignored without clearing the overlay.

### 4. Optional fading

Fading is controlled by `CONFIG.transition`:

- `enabled: true` — black overlay fading from 0 to `blackOpacity` over `fadeToBlackMs`, image swap, then back to 0 over `fadeFromBlackMs`.
- `enabled: false` — the animation code is bypassed completely: instant image swap, no timers, no black overlay.
- `blackOpacity` is the maximum black percentage (0–1, default `0.5` = 50%).
- With `fadeToBlackMs` and `fadeFromBlackMs` set to 0, fading is bypassed as well.

### 5. Idle behavior

After `idleAfterMs` (2500 ms) of silence, the overlay switches to a random idle state among `img/idle1.jpeg`, `img/idle2.jpeg`, `img/idle3.jpeg`. Subsequent changes happen every `idleMinMs`–`idleMaxMs` (10–20 s), never repeating the same state twice in a row. When reasoning resumes, the classifier takes over again and the idle timer resets.

### 6. Slash commands

- `/motoko` toggles overlay visibility.
- `/devmode on|off` toggles dev log writing (`CONFIG.dev.enabled`). It is a project command: it is listed only in sessions opened inside the plugin project.

### 7. Dev logging (simple)

With `dev.enabled: true`, every reasoning delta is appended as a line to `thinking-simple.log`, a confined plugin data file (written with `App.ReadDataFileAsync`/`App.WriteDataFileAsync`; no capability required and no files are written into the workspace). On `session.reasoning.ended`, the full text is logged only if no deltas arrived, to avoid duplicates. The log keeps at most 5000 lines (the most recent ones), both in memory and on disk; writes are serialized to avoid races between `ended` and the idle rotator. The log is disabled by default (`dev.enabled: false`).

## Project structure

```
motoko/                  Plugin folder (project root)
├── .opencode/
│   └── commands/
│       └── devmode.md   Project command `/devmode on|off`
├── AGENTS.md            Project conventions
├── plugin.toml          Plugin manifest
├── init.ts              Embedded configuration + plugin logic
├── image-prompts.json   Prompts for state image generation
├── README.md            This file
├── screen.gif           Demo recording (basic usage)
├── motoko.jpeg          Base artwork and fallback
├── motoko.mp4           Video for video mode
├── tools/               Support scripts (see tools/README.md)
│   ├── analyze-log.js
│   ├── create-state-images.ps1
│   ├── devmode.js
│   ├── extract-openers.js
│   ├── keywords-report.js
│   └── merge-keywords.js
└── img/
    ├── hesitation.jpeg
    ├── doubt.jpeg
    ├── realization.jpeg
    ├── resolve.jpeg
    ├── analysis.jpeg
    ├── recall.jpeg
    ├── conflict.jpeg
    ├── breakthrough.jpeg
    ├── calm.jpeg
    ├── add.jpeg
    ├── edit.jpeg
    ├── continue.jpeg
    ├── stop.jpeg
    ├── search.jpeg
    ├── idle1.jpeg
    ├── idle2.jpeg
    └── idle3.jpeg
```

The `old/` folder (previous `init.ts` and `config.json` versions, old images in `old/img/` and `old/img-old/`) contains local backups ignored by Git via `.gitignore`. Legacy workspace logs (`thinking.log`, `thinking-simple.log`), tool outputs (`keywords-report.md`, `sample.txt`, `openers.txt`) and session exports are ignored too, so personal reasoning data never ends up in the repository.

## Configuration

All configuration is embedded in `init.ts` in the `CONFIG` constant at the top of the file. Image paths are relative to the plugin folder.

```ts
const CONFIG = {
  mode: "stateimg",                     // "video" or "stateimg"
  transition: {
    enabled: true,                      // false = direct switch without fading
    fadeToBlackMs: 100,                 // fade-to-black duration (up to blackOpacity)
    fadeFromBlackMs: 100,               // fade-back duration
    blackOpacity: 0.5                   // max overlay black (0..1)
  },
  stateimg: {
    minDwellMs: 1000,                   // minimum dwell on a state
    idleAfterMs: 2500,                  // reasoning silence before idle
    idleMinMs: 10000,                   // minimum interval between idle changes
    idleMaxMs: 20000,                   // maximum interval between idle changes
    idleStates: ["img/idle1.jpeg", "img/idle2.jpeg", "img/idle3.jpeg"],
    thinkingStates: { /* state name: { image, starters } */ }
  },
  dev: {
    enabled: false,                     // dev log off by default
    logSimpleFile: "thinking-simple.log" // file in the plugin's confined data dir
  }
}
```

## States

### Thinking (classified from reasoning)

| State | Image | Concept |
|-------|-------|---------|
| `hesitation` | `img/hesitation.jpeg` | hesitation |
| `doubt` | `img/doubt.jpeg` | doubt |
| `realization` | `img/realization.jpeg` | realization |
| `resolve` | `img/resolve.jpeg` | resolve |
| `analysis` | `img/analysis.jpeg` | analysis |
| `recall` | `img/recall.jpeg` | recall |
| `conflict` | `img/conflict.jpeg` | conflict |
| `breakthrough` | `img/breakthrough.jpeg` | breakthrough |
| `calm` | `img/calm.jpeg` | calm |
| `add` | `img/add.jpeg` | addition |
| `edit` | `img/edit.jpeg` | modification |
| `continue` | `img/continue.jpeg` | continuation |
| `stop` | `img/stop.jpeg` | stop |
| `search` | `img/search.jpeg` | search |

### Idle (random rotation, no starters)

`idle1`, `idle2`, `idle3` from `img/idle1.jpeg`, `img/idle2.jpeg`, `img/idle3.jpeg`.

## Installation

The `motoko/` folder is the single canonical copy of the plugin; do not duplicate it under `.opencode/plugins/` or elsewhere. Register it once in the global OpenCode config (`~/.config/opencode/opencode.jsonc`) so it is loaded in every project on every drive:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["/absolute/path/to/motoko"]
}
```

Then reload from *Settings → Extensions → Plugins → Reload* and approve the plugin when asked (approval is tied to the hash of its files, so any change requires a new approval). Image paths are relative to the plugin folder and work unchanged. The `/devmode` command lives in the project's `.opencode/commands/` and is available only in sessions opened inside the plugin project.

## Tools

The `tools/` folder contains development support scripts (thinking log analysis, opener extraction, keyword report generation, keyword merge, placeholder image generation). Details and commands in [`tools/README.md`](tools/README.md).

## TODO

- [x] Add the operational states `add`, `edit`, `continue`, `stop`, `search`
- [ ] Generate the final state images from `image-prompts.json` with image generation software, keeping background, framing and subject position from `motoko.jpeg` and varying only expression, posture and hair
- [ ] Verify that every state has its `.jpeg` file in `img/`
- [ ] Test fading: `enabled: true` (100 ms out/in, 50% black) and `enabled: false` (direct switch)
- [ ] Test idle rotation among `idle1`, `idle2`, `idle3` at random 10–20 s intervals
- [ ] Test that reasoning correctly overrides idle
- [x] Register globally via `plugins` in `~/.config/opencode/opencode.jsonc` (verify across multiple chats/projects)

## Notes

- The plugin does not modify OpenCode configuration files; global registration is a manual entry in `~/.config/opencode/opencode.jsonc`.
- All images are loaded with `Images.Load` (plugin-relative).
- The plugin declares no capabilities: the dev log uses the confined plugin data files.
