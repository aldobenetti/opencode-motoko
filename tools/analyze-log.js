// Analisi rapida di thinking-simple.log.
// Uso:
//   node analyze-log.js              statistiche + top word/ngram
//   node analyze-log.js --sentences  frasi più frequenti
//   node analyze-log.js --sample     campione di frasi uniche
//   node analyze-log.js --log <path> --out <path>   percorsi alternativi
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const logPath = argValue("--log", path.join(ROOT, "thinking-simple.log"));
const outPath = argValue("--out", null);
const mode = args.includes("--sentences") ? "sentences" : args.includes("--sample") ? "sample" : "stats";

const lines = fs.readFileSync(logPath, "utf8").split(/\r?\n/).filter(l => l.length > 0);
// I delta arrivano spezzati: concatenarli ricostruisce il testo originale.
const text = lines.join("");
const low = text.toLowerCase();

if (mode === "sentences" || mode === "sample") {
  const sents = text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim().replace(/\s+/g, " ")).filter(s => s.length >= 12 && s.length <= 180);
  const freq = new Map();
  for (const s of sents) freq.set(s, (freq.get(s) || 0) + 1);
  let out;
  if (mode === "sentences") {
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 150);
    out = top.map(([s, c]) => `${c}\t${s}`).join("\n");
    console.log(`frasi: ${sents.length}, uniche: ${freq.size}`);
  } else {
    const seen = new Set();
    const sample = [];
    const step = Math.max(1, Math.floor(sents.length / 400));
    for (let i = 0; i < sents.length; i += step) {
      const s = sents[i];
      if (!seen.has(s)) { seen.add(s); sample.push(s); }
    }
    out = sample.join("\n");
    console.log(`campione: ${sample.length} frasi`);
  }
  if (outPath) { fs.writeFileSync(outPath, out); console.log("scritto", outPath); }
  else console.log(out);
  process.exit(0);
}

// --- modalità statistiche ---
console.log(`file: ${logPath}`);
console.log(`righe: ${lines.length}, caratteri concatenati: ${text.length}`);
const itWords = ["che", "non", "per", "sono", "della", "questo", "questa", "devo", "bisogna", "forse", "quindi", "anche", "come", "dove", "cosa", "essere", "avere", "posso", "dovrei", "adesso", "allora"];
const enWords = ["the", "and", "to", "of", "is", "in", "that", "it", "for", "with", "this", "should", "need", "let", "check", "but", "not", "or", "if"];
const countW = (ws) => ws.reduce((a, w) => a + (low.match(new RegExp("\\b" + w + "\\b", "g")) || []).length, 0);
console.log(`lingua (hint): IT ${countW(itWords)} / EN ${countW(enWords)}`);

const tokens = low.match(/[a-zàèéìíòóùú']+/g) || [];
const stop = new Set("the and to of is in that it for with this should need let check but not or if we i a an on be as at by from have has do does can could would will just so then than there their they them he she his her its our your my me you are was were been being about into over after before more most some any each other such only own same too very s t don now up out off again further once here when where why how all both few many much no nor".split(" "));
const freq = new Map();
for (const t of tokens) if (!stop.has(t) && t.length > 2) freq.set(t, (freq.get(t) || 0) + 1);
const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 80);
console.log("TOP WORDS:", top.map(([w, c]) => `${w}:${c}`).join(", "));
for (const n of [2, 3, 4]) {
  const m = new Map();
  for (let i = 0; i + n <= tokens.length; i++) {
    const key = tokens.slice(i, i + n).join(" ");
    m.set(key, (m.get(key) || 0) + 1);
  }
  const t = [...m.entries()].filter(([, v]) => v >= 3).sort((a, b) => b[1] - a[1]).slice(0, 60);
  console.log(`TOP ${n}-GRAMS:`, t.map(([k, v]) => `${k}(${v})`).join(" | "));
}
