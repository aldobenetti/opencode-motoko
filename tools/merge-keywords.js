// Integra la "Proposta di integrazione (selezione)" da keywords-report.md
// negli array starters (o keywords) di CONFIG.stateimg.thinkingStates in init.ts.
// Uso:
//   node merge-keywords.js                   usa ../keywords-report.md
//   node merge-keywords.js --report <path>   report alternativo
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const argv = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const initPath = path.join(ROOT, "init.ts");
const reportPath = argValue("--report", path.join(ROOT, "keywords-report.md"));

let src = fs.readFileSync(initPath, "utf8");
const report = fs.readFileSync(reportPath, "utf8");

// Parse proposal table
const sectionMatch = report.match(/## Proposta di integrazione \(selezione\)([\s\S]*?)## Note di integrazione/);
if (!sectionMatch) throw new Error("proposal section not found");
const proposal = {};
for (const line of sectionMatch[1].split(/\r?\n/)) {
  const m = line.match(/^\|\s*([a-zA-Z0-9_]+)\s*\|(.+)\|\s*$/);
  if (!m) continue;
  const state = m[1];
  const kws = [...m[2].matchAll(/`([^`]+)`/g)].map(x => x[1]);
  if (kws.length) proposal[state] = kws;
}
console.log("proposal states:", Object.keys(proposal).join(", "));

let totalAdded = 0;
for (const [state, proposed] of Object.entries(proposal)) {
  const headerRe = new RegExp(`(^\\s{6}${state}:\\s*\\{\\s*\\r?\\n\\s*image:\\s*"[^"]*",\\s*\\r?\\n\\s*(?:keywords|starters):\\s*\\[)([^\\]]*)(\\])`, "m");
  const m = src.match(headerRe);
  if (!m) { console.log("SKIP state not found:", state); continue; }
  const existing = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  const seen = new Set(existing.map(k => k.toLowerCase()));
  const added = [];
  for (const k of proposed) {
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    added.push(k);
  }
  if (added.length === 0) { console.log(state, "no new keywords"); continue; }
  const merged = [...existing, ...added];
  const arr = merged.map(k => JSON.stringify(k)).join(", ");
  src = src.replace(headerRe, `$1${arr}$3`);
  totalAdded += added.length;
  console.log(`${state}: +${added.length} -> ${added.join(", ")}`);
}
fs.writeFileSync(initPath, src);
console.log("total added:", totalAdded);
