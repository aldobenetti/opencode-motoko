// Estrae gli opener (inizio blocco/paragrafo/frase) dai log di thinking e li
// confronta con gli starter configurati in init.ts.
// Uso:
//   node extract-openers.js                   top 100 opener, log predefinito
//   node extract-openers.js --unmatched       solo opener senza uno starter
//   node extract-openers.js --matched         solo opener con lo starter che matcha
//   node extract-openers.js --top 300 --words 6
//   node extract-openers.js --log other.log --out openers.txt
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const argv = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const hasFlag = (flag) => argv.includes(flag);

const initPath = path.join(ROOT, "init.ts");
const defaultLog = fs.existsSync(path.join(ROOT, "thinking.log"))
  ? path.join(ROOT, "thinking.log")
  : path.join(ROOT, "thinking-simple.log");
const logPath = argValue("--log", defaultLog);
const outPath = argValue("--out", null);
const topN = Math.max(1, parseInt(argValue("--top", "100"), 10) || 100);
const maxWords = Math.max(1, parseInt(argValue("--words", "6"), 10) || 6);
const onlyUnmatched = hasFlag("--unmatched");
const onlyMatched = hasFlag("--matched");

// --- starter configurati in init.ts ---
const starters = [];
const stateRe = /^\s{6}([a-zA-Z0-9_]+):\s*\{\s*\r?\n\s*image:\s*"[^"]*",\s*\r?\n\s*starters:\s*\[([^\]]*)\]/gm;
const src = fs.readFileSync(initPath, "utf8");
let m;
while ((m = stateRe.exec(src))) {
  const state = m[1];
  for (const s of m[2].matchAll(/"([^"]+)"/g)) {
    starters.push({ state, text: s[1].toLowerCase().replace(/\s+/g, " ").trim() });
  }
}
console.log(`starter: ${starters.length} (${new Set(starters.map((s) => s.state)).size} stati)`);

// --- lettura log: JSONL di thinking.log oppure testo semplice di thinking-simple.log ---
const lines = fs.readFileSync(logPath, "utf8").split(/\r?\n/).filter((l) => l.length > 0);
const looksJsonl = (() => {
  if (lines.length === 0) return false;
  try {
    const o = JSON.parse(lines[0]);
    return typeof o?.type === "string" && o.type.startsWith("session.reasoning");
  } catch {
    return false;
  }
})();

const blocks = [];
if (looksJsonl) {
  let cur = null;
  for (const line of lines) {
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    if (o.type === "session.reasoning.started") {
      cur = { text: "", sawDelta: false };
      blocks.push(cur);
    } else if (o.type === "session.reasoning.delta" && cur) {
      cur.text += String(o.full ?? o.delta ?? "");
      cur.sawDelta = true;
    } else if (o.type === "session.reasoning.ended") {
      if (cur && !cur.sawDelta && o.full) cur.text = String(o.full);
      cur = null;
    }
  }
} else {
  blocks.push({ text: lines.join("") });
}

// --- estrazione opener (stesse regole dello scanner del plugin) ---
const BOUNDARY = new Set([".", "!", "?", ";", ":"]);
const MARKDOWN = new Set(["*", "_", "`"]);
const isWord = (ch) => /[\p{L}\p{N}]/u.test(ch);
const isSpace = (ch) => ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\u00a0";
const openers = [];
for (const block of blocks) {
  for (const para of String(block.text).split(/\r?\n/)) {
    let buf = "";
    let mode = "seek"; // seek | take | dead
    let pending = "";
    const keep = () => {
      const o = buf.trim().replace(/\s+/g, " ");
      // Solo opener con almeno una lettera (scarta numeri, liste, frammenti).
      if (o && /\p{L}/u.test(o)) openers.push(o);
      buf = "";
    };
    for (const raw of para) {
      const ch = raw.toLowerCase();
      if (mode === "seek") {
        if (!isWord(ch)) continue;
        mode = "take";
        buf = ch;
        continue;
      }
      if (mode === "dead") {
        if (isSpace(ch)) {
          if (pending) { pending = ""; mode = "seek"; }
          continue;
        }
        if (BOUNDARY.has(ch)) { pending = ch; continue; }
        pending = "";
        continue;
      }
      // take
      if (MARKDOWN.has(ch)) continue;
      if (pending) {
        const p = pending;
        pending = "";
        if (isSpace(ch)) { keep(); mode = "seek"; continue; }
        buf += p;
      }
      if (isSpace(ch)) {
        if (buf.endsWith(" ")) continue;
        if (buf.trim().split(/\s+/).length >= maxWords) { keep(); mode = "dead"; continue; }
        buf += " ";
        continue;
      }
      if (BOUNDARY.has(ch)) { pending = ch; continue; }
      buf += ch;
    }
    if (mode === "take") keep();
  }
}

// --- match con gli starter ---
const matchedState = (opener) => {
  let best = null;
  let bestLen = -1;
  for (const s of starters) {
    if (!s.text || !opener.startsWith(s.text)) continue;
    const last = s.text[s.text.length - 1];
    const next = opener[s.text.length] ?? "";
    if (isWord(last) && next && isWord(next)) continue;
    if (s.text.length > bestLen) { best = s.state; bestLen = s.text.length; }
  }
  return best;
};

const freq = new Map();
for (const o of openers) {
  const key = o;
  const cur = freq.get(key) || { count: 0, state: matchedState(o) };
  cur.count += 1;
  freq.set(key, cur);
}

let rows = [...freq.entries()].map(([opener, v]) => ({ opener, ...v }));
if (onlyUnmatched) rows = rows.filter((r) => !r.state);
if (onlyMatched) rows = rows.filter((r) => r.state);
rows.sort((a, b) => b.count - a.count || a.opener.localeCompare(b.opener));
const out = rows.slice(0, topN);

console.log(`blocchi: ${blocks.length}, opener: ${openers.length}, unici: ${freq.size}, senza starter: ${[...freq.values()].filter((v) => !v.state).length}`);
const text = out
  .map((r) => `${r.count}\t${r.state ?? "-"}\t${r.opener}`)
  .join("\n");
console.log(text);
if (outPath) {
  fs.writeFileSync(outPath, text + "\n");
  console.log(`scritto: ${outPath}`);
}
