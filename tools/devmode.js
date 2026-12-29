// Attiva/disattiva il dev log del plugin Motoko.
// on  -> mette dev.enabled = true in init.ts
// off -> mette dev.enabled = false in init.ts
// Il log usa i file confinati del plugin (App.*DataFileAsync): non servono capability.
// Uso:
//   node devmode.js on|off|status
//   node devmode.js              (equivale a status)
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const initPath = path.join(ROOT, "init.ts");

const mode = (process.argv[2] || "status").toLowerCase();
if (!["on", "off", "status"].includes(mode)) {
  console.error(`Argomento non valido: "${process.argv[2]}". Uso: devmode.js on|off|status`);
  process.exit(1);
}

const init = fs.readFileSync(initPath, "utf8");

// --- init.ts: dev.enabled ---
const devRe = /(\bdev:\s*\{\s*\r?\n\s*enabled:\s*)(true|false)/;
const devMatch = init.match(devRe);
if (!devMatch) {
  console.error("Blocco dev.enabled non trovato in init.ts");
  process.exit(1);
}
const devEnabled = devMatch[2] === "true";

if (mode === "status") {
  console.log(`init.ts: dev.enabled = ${devEnabled}`);
  console.log(`dev log: ${devEnabled ? "ON" : "OFF"}`);
  process.exit(0);
}

const newInit = init.replace(devRe, `$1${mode === "on" ? "true" : "false"}`);
const changed = newInit !== init;
if (changed) fs.writeFileSync(initPath, newInit);

console.log(`dev log: ${mode.toUpperCase()}`);
console.log(`modificati: ${changed ? "init.ts" : "nessuno (già nello stato richiesto)"}`);
console.log(`init.ts: dev.enabled = ${newInit.match(devRe)?.[2]}`);
console.log("Ricorda il Reload del plugin in Desktop (Settings → Extensions → Plugins → Reload).");
