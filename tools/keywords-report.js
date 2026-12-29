// Genera keywords-report.md analizzando thinking-simple.log e init.ts.
// Uso:
//   node keywords-report.js                 scrive ../keywords-report.md
//   node keywords-report.js --out <path>    file di output alternativo
//   node keywords-report.js --log <path>    log alternativo
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const argv = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const initPath = path.join(ROOT, "init.ts");
const logPath = argValue("--log", path.join(ROOT, "thinking-simple.log"));
const outPath = argValue("--out", path.join(ROOT, "keywords-report.md"));

const src = fs.readFileSync(initPath, "utf8");
// --- parse existing starters per state (compatibile con i vecchi keywords) ---
const existing = {};
const blockRe = /^\s{6}([a-zA-Z0-9_]+):\s*\{\s*$[\s\S]*?image:\s*"([^"]+)",\s*(?:keywords|starters):\s*\[([^\]]*)\]/gm;
// more robust: find "name: {\n image..., \n starters: [...]"
const stateRe = /^\s{6}([a-zA-Z0-9_]+):\s*\{\s*\r?\n\s*image:\s*"([^"]+)",\s*\r?\n\s*(?:keywords|starters):\s*\[([^\]]*)\]/gm;
let m;
while ((m = stateRe.exec(src))) {
  const name = m[1];
  const kws = [...m[3].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  existing[name] = new Set(kws.map(k => k.toLowerCase()));
}
console.log("existing states:", Object.keys(existing).join(", "));

// --- log text ---
const lines = fs.readFileSync(logPath, "utf8").split(/\r?\n/).filter(l => l.length > 0);
const text = lines.join("").toLowerCase();

const wordChar = /[\p{L}\p{N}]/u;
const isWordChar = ch => ch.length > 0 && wordChar.test(ch);
const findKeyword = (t, keyword) => {
  const startsWord = isWordChar(keyword[0] ?? "");
  const endsWord = isWordChar(keyword[keyword.length - 1] ?? "");
  let from = t.length;
  while (from >= 0) {
    const at = t.lastIndexOf(keyword, from);
    if (at < 0) return -1;
    const before = at > 0 ? t[at - 1] : "";
    const after = at + keyword.length < t.length ? t[at + keyword.length] : "";
    if ((!startsWord || !isWordChar(before)) && (!endsWord || !isWordChar(after))) return at;
    from = at - 1;
  }
  return -1;
};
const countOcc = (keyword) => {
  let c = 0, from = text.length;
  const k = keyword.toLowerCase();
  const startsWord = isWordChar(k[0] ?? "");
  const endsWord = isWordChar(k[k.length - 1] ?? "");
  // count all occurrences by splitting on keyword via indexOf loops, boundary-aware
  let idx = 0;
  while (true) {
    const at = text.indexOf(k, idx);
    if (at < 0) break;
    const before = at > 0 ? text[at - 1] : "";
    const after = at + k.length < text.length ? text[at + k.length] : "";
    if ((!startsWord || !isWordChar(before)) && (!endsWord || !isWordChar(after))) c++;
    idx = at + 1;
  }
  return c;
};

const allExisting = new Set();
for (const s of Object.values(existing)) for (const k of s) allExisting.add(k);

// Keyword/espressioni valide ma troppo generiche o già in conflitto con altri stati:
// da valutare con cautela (rischiano di dominare il punteggio).
const risky = {
  hesitation: ["potrebbe", "probabilmente", "probably", "strano"],
  doubt: ["ma se", "e se", "tuttavia", "or maybe", "but maybe", "non torna"],
  realization: ["il problema è", "quindi il problema è", "the problem is"],
  resolve: ["i'll", "need to", "going to", "faccio", "via", "meglio", "must be", "approach", "strategy", "soluzione", "ensure"],
  analysis: ["perché", "caso", "what if", "options", "alternative", "assume", "reading", "analysis"],
  recall: ["prima", "ancora", "back to", "the old", "vecchio", "una volta"],
  conflict: ["ma", "but the", "hmm, but", "ma non", "though", "but what", "oppure", "while", "yet", "but then", "però", "but if", "rather", "but i", "catch", "but that", "but we", "either", "even though", "mentre"],
  breakthrough: ["the issue is", "the bug is", "exactly", "il bug è", "funziona", "it works"],
  calm: ["ok", "bene", "simple", "good", "clean", "safe", "semplice", "chiaro", "coerente", "all right", "clear", "sicuro", "calm", "that's fine", "a posto"],
  add: ["push", "nuove", "include", "including", "serve", "plus"],
  edit: ["remove", "switch", "set to", "drop", "delete", "removing", "rimuovo", "rimuovere", "togliere"],
  continue: ["then", "next", "poi", "dopo", "and then", "after that", "now let's", "so now"],
  stop: ["don't", "do not", "bloccare", "skip", "non serve", "sospendere"],
  search: ["list", "listing"]
};

const candidates = {
  hesitation: [
    "i'm not sure", "not sure", "i'm unsure", "unsure", "uncertain", "not certain", "hard to say", "difficult to say",
    "not obvious", "not clear", "unclear", "i wonder", "i'm wondering", "wondering", "could be", "might be", "may be",
    "or maybe", "but maybe", "maybe not", "on second thought", "wait a second", "wait a minute", "wait a moment",
    "one moment", "let me pause", "hold off", "not yet", "tricky", "it depends", "depends", "i guess", "perhaps", "possibly", "probably",
    "non sono sicuro", "non sono sicura", "non è chiaro", "non è ovvio", "non è detto", "non saprei", "incerto", "incerta",
    "in dubbio", "ci penso", "ci pensiamo", "lasciami pensare", "lasciami controllare", "aspetta un secondo", "aspetta un momento",
    "un attimo", "un secondo", "forse sì", "probabilmente", "potrebbe darsi", "potrebbe", "dipende", "non è così semplice",
    "qualcosa non torna", "c'è qualcosa che non torna", "non mi torna", "non quadra", "sospetto", "strano che", "boh", "mah"
  ],
  doubt: [
    "wait, that can't", "that can't be right", "that seems wrong", "seems wrong", "something's off", "something is off",
    "doesn't seem right", "doesn't add up", "doesn't make sense", "doesn't fit", "that's odd", "that is odd", "how odd", "seems unlikely",
    "unlikely", "implausible", "i doubt", "doubtful", "dubious", "suspicious", "i suspect", "suspect", "assumption", "assuming",
    "are you sure", "really?", "is that right", "wait, really", "or maybe", "but maybe", "on the other hand", "never mind", "but wait",
    "however", "non convince", "non mi convince", "non torna", "non quadra", "sembra strano", "ho dei dubbi", "dubito", "mi sa che",
    "forse mi sbaglio", "forse no", "non credo proprio", "improbabile", "poco probabile", "a meno che", "eppure", "tuttavia", "però",
    "ma se", "e se", "cosa succede se", "non è detto", "sospetto", "sospetta", "strano", "strana"
  ],
  realization: [
    "oh, i see", "i see now", "now i see", "now i understand", "i understand now", "that explains it", "that explains", "that's why",
    "so that's why", "it makes sense", "makes sense now", "now it makes sense", "of course", "that's it", "i realize", "i realized",
    "i realise", "i realised", "now i know", "which means", "that means", "this means", "i see the issue", "i see the problem",
    "the key is", "the answer is", "so the issue is", "so the problem is", "it turns out", "turns out", "in fact", "indeed",
    "ora ho capito", "ho capito", "ora vedo", "ecco perché", "ecco il punto", "il punto è", "in effetti", "infatti", "effettivamente",
    "proprio così", "ha senso", "ora ha senso", "quindi è", "quindi il problema è", "quindi la causa è", "la causa è", "il problema è",
    "vuol dire che", "in altre parole", "mi sono accorto", "mi accorgo", "realizzo", "ho realizzato", "questo spiega", "questo significa",
    "ah ecco", "ecco", "ovvio", "è ovvio", "naturalmente", "di conseguenza", "dunque", "allora"
  ],
  resolve: [
    "i'll", "i will", "i'm going to", "going to", "we need to", "we should", "i should", "we have to", "it has to", "must be",
    "the plan is", "next steps", "next step", "step 1", "make sure", "ensure", "let's do", "let's go", "let's fix", "let's try",
    "time to", "ready to", "decided to", "i've decided", "my plan", "approach", "strategy", "we must", "need to",
    "dobbiamo", "devo", "bisogna", "occorre", "è necessario", "facciamo", "faccio", "decido", "deciso", "decisione", "scelgo",
    "scelta", "il piano", "piano", "primo passo", "passo successivo", "prossimo passo", "assicuriamoci", "assicurarsi",
    "implemento", "creo", "creiamo", "soluzione", "risolvo", "risolviamo",
    "meglio", "conviene", "è meglio", "a questo punto", "andiamo", "diamoci dentro", "vado", "via"
  ],
  analysis: [
    "let me analyze", "let's analyze", "let's look", "looking at", "let me trace", "let me inspect", "let me review", "let me examine",
    "analyze", "analysis", "examine", "inspect", "inspect the", "trace", "tracing", "walk through", "look into", "dig into",
    "figure out", "break down", "depends on", "it depends on", "the reason", "reasons", "case 1", "scenario", "hypothesis",
    "suppose", "assume", "what if", "how does", "why does", "where does", "specifically", "in detail", "systematically",
    "step by step", "the flow", "the logic", "the structure", "reading", "check the code", "trace the flow", "compare",
    "difference between", "pros and cons", "could be because", "this suggests", "this indicates", "evidence", "options",
    "two possibilities", "several possibilities", "let me think", "let me see", "let me look",
    "analizzo", "analizzare", "analisi", "esamino", "esaminare", "guardo", "guardare", "guardo il codice", "leggo", "leggere",
    "vediamo", "vediamo cosa", "vediamo se", "pensiamoci",
    "ragioniamo", "riflettiamo", "consideriamo", "valutiamo", "approfondiamo", "capire", "capire perché", "capire come",
    "come funziona", "perché", "il motivo", "la ragione", "la causa", "la logica", "il flusso", "passo passo", "in dettaglio",
    "nel dettaglio", "prima cosa", "caso", "ipotesi", "supponiamo", "assumiamo", "se invece", "cosa fa", "dove viene",
    "chi chiama", "chi lo chiama", "traccio", "seguo", "confronto", "differenza", "possibilità", "opzioni", "alternative"
  ],
  recall: [
    "earlier", "previously", "last time", "we said", "we discussed", "as i said", "as mentioned", "as noted", "i remember",
    "remember", "recall", "i recall", "back when", "in the previous", "earlier we", "originally", "initially", "at first",
    "used to", "the old", "the original", "if i remember", "from before", "once again", "like before", "same as before",
    "as before", "back to", "before,", "previously it", "in the earlier", "the earlier", "at the time",
    "prima", "in precedenza", "precedentemente", "come dicevo", "dicevo", "come detto", "come menzionato", "come prima",
    "di nuovo", "ancora", "ancora una volta", "mi ricordo", "ricordo", "ricordi", "ti ricordi", "se non ricordo male",
    "se ricordo bene", "vecchio", "vecchia", "la versione precedente", "in origine", "all'inizio", "all'epoca", "una volta",
    "tempo fa", "già visto", "già detto", "già fatto", "stessa cosa", "riprendo", "riprendiamo", "torniamo", "tornando a",
    "riferimento", "come nel", "nelle versioni precedenti"
  ],
  conflict: [
    "on the contrary", "contrary", "however", "yet", "though", "although", "even though", "whereas", "while", "instead",
    "rather", "on the other hand", "nevertheless", "nonetheless", "in contrast", "conflict", "contradiction", "contradicts",
    "conflicting", "mutually exclusive", "can't both", "either", "or else", "trade-off", "tension", "but the problem",
    "but there's a catch", "catch", "downside", "drawback", "doesn't work", "but it fails", "but if", "but what", "but then",
    "actually no", "no, but", "wait, but", "hmm, but", "but i", "but we", "but the", "but that",
    "ma", "però", "tuttavia", "eppure", "invece", "al contrario", "viceversa", "d'altro canto", "d'altra parte", "nonostante",
    "sebbene", "benché", "mentre", "contrasto", "conflitto", "contraddizione", "contraddice", "in contraddizione",
    "ma il problema", "ma c'è un problema", "c'è un ma", "il rovescio", "svantaggio", "difetto", "lato negativo",
    "non funziona", "non va", "non basta", "ma non", "oppure", "o meglio", "o piuttosto", "in alternativa", "da un lato", "dall'altro"
  ],
  breakthrough: [
    "found it", "found the bug", "found the issue", "found the problem", "got it", "that's the issue", "that's the problem",
    "there it is", "here it is", "bingo", "eureka", "finally", "solved", "figured it out", "i figured", "now it works",
    "it works", "working now", "that's the cause", "root cause", "the culprit", "the bug is", "the issue is", "the problem is",
    "i knew it", "called it", "exactly", "aha", "nailed it", "jackpot", "success", "it works now", "fix worked",
    "that fixes it", "that should fix", "problem solved", "mystery solved", "makes sense now", "now it makes sense",
    "trovato", "l'ho trovato", "ho trovato", "trovato il bug", "trovato il problema", "ecco il bug", "ecco l'errore",
    "ecco il problema", "ecco la causa", "ci siamo", "finalmente", "risolto", "risolto il problema", "funziona", "ora funziona",
    "ce l'ho fatta", "ce l'abbiamo fatta", "ecco fatto", "perfetto", "bingo", "eureka", "è lui", "è questa", "è questo",
    "la causa è", "il colpevole", "il bug è", "l'errore è", "il problema era", "era quello", "era questo", "si è risolto",
    "sistemato", "aggiustato", "ora va", "ora sì", "scoperto", "ho scoperto", "ho capito"
  ],
  calm: [
    "ok", "okay", "alright", "all right", "fine", "good", "great", "perfect", "done", "that's fine", "it's fine", "no problem",
    "no worries", "sounds good", "looks good", "works for me", "settled", "clear", "all clear", "understood", "makes sense",
    "everything is fine", "all set", "that's all", "nothing else", "nothing more", "good enough", "leave it", "as is",
    "keep it simple", "simple", "clean", "tidy", "stable", "safe", "consistent", "steady", "relaxed", "calm", "peaceful", "quiet",
    "ok", "va bene", "va benissimo", "bene", "molto bene", "perfetto", "ottimo", "a posto", "tutto a posto", "tutto ok",
    "tutto bene", "tranquillo", "tranquilla", "nessun problema", "non c'è problema", "figurati", "chiaro", "tutto chiaro",
    "capito", "si capisce", "ha senso", "suona bene", "mi sembra giusto", "mi sembra ok", "va bene così", "così va bene",
    "lasciamo così", "lasciamo stare così", "basta così", "pulito", "semplice", "stabile", "sicuro", "coerente", "apposto",
    "fatto", "concluso", "archiviato", "tutto risolto", "nessun dubbio", "sereno", "tranquillità", "calma"
  ],
  add: [
    "add", "adding", "append", "insert", "include", "including", "attach", "register", "extend", "augment", "push",
    "append to", "add to", "new state", "add a", "add the", "add another", "add one", "let's add", "i'll add", "i need to add",
    "create", "creating", "make a new", "implement", "introduce", "new file", "new function", "new keyword", "new image",
    "missing", "i should add", "we should add", "also add", "plus", "add an", "add support", "adding a", "adding the",
    "aggiungo", "aggiungiamo", "aggiungere", "aggiunto", "aggiungo anche", "in aggiunta", "in più", "in più aggiungo",
    "inserisco", "inserire", "inseriamo", "includo", "includere", "includiamo", "metto", "mettere", "mettiamo", "metto anche",
    "creo", "creare", "creiamo", "nuovo", "nuova", "nuovi", "nuove", "aggiungo un", "aggiungo una", "aggiungo il",
    "aggiungo la", "nuovo file", "nuova funzione", "nuova keyword", "nuova immagine", "manca", "mancante", "mi manca",
    "serve", "serve anche", "aggiungerei"
  ],
  edit: [
    "edit", "editing", "change", "changing", "update", "updating", "modify", "modifying", "adjust", "tweak", "rewrite",
    "replace", "rename", "refactor", "fix", "fixing", "patch", "correct", "correcting", "revise", "improve", "clean up",
    "cleanup", "remove", "removing", "delete", "deleting", "drop", "swap", "switch", "turn into", "set to", "change to",
    "update the", "modify the", "i'll update", "i'll change", "i'll modify", "i'll fix", "i'll edit", "let's update",
    "let's fix", "let's change", "update a", "update it", "change it", "fix it", "fix the", "change the", "update the",
    "modifico", "modifichiamo", "modificare", "modifica", "modificato", "cambio", "cambiamo", "cambiare", "cambiato",
    "aggiorno", "aggiorniamo", "aggiornare", "aggiornato", "sistemo", "sistemiamo", "sistemare", "correggo", "correggiamo",
    "correggere", "corretto", "fixo", "fixiamo", "sistemo il", "cambio il", "cambio la", "aggiorno il", "aggiorno la",
    "modifico il", "modifico la", "ritocco", "ritoccare", "rifinisco", "rifinire", "rimpiazzo", "sostituisco", "sostituire",
    "rinomino", "rinominare", "rimuovo", "rimuovere", "togliere", "togliamo", "elimino", "eliminare", "cancello", "cancellare",
    "pulisco", "pulire", "riordino", "riordinare", "miglioro", "migliorare", "semplifico", "semplificare", "riscrivo", "riscrivere"
  ],
  continue: [
    "proceed", "proceeding", "continue", "continuing", "go on", "carry on", "keep going", "move on", "move forward",
    "go ahead", "next", "next step", "then", "after that", "following that", "resume", "resuming", "let's continue",
    "let's proceed", "let's move on", "going forward", "from here", "onward", "and then", "so now", "now let's", "now i'll",
    "advance", "keep working", "carry forward", "continuing with", "proceed with", "continue with",
    "procedo", "procediamo", "procedere", "continuo", "continuiamo", "continuare", "continuo con", "vado avanti",
    "andiamo avanti", "avanti", "avanti così", "passo oltre", "passiamo", "passiamo al", "passare al", "passo successivo",
    "prossimo passo", "proseguo", "proseguiamo", "proseguire", "riprendo", "riprendiamo", "riparto", "ripartiamo", "poi",
    "dopo", "dopodiché", "fatto questo", "fatto ciò", "una volta fatto", "quindi ora", "ora passo", "ora procedo",
    "ora continuo", "andiamo con", "si prosegue", "via libera", "ok proseguo", "ok vado"
  ],
  stop: [
    "stop", "stopping", "halt", "halted", "quit", "quitting", "pause", "pausing", "break", "enough", "cease", "abort",
    "aborting", "cancel", "cancelling", "skip", "skipping", "no more", "don't", "do not", "stop here", "stop there",
    "stop doing", "let's stop", "we should stop", "no need", "not needed", "unnecessary", "leave it", "leave it alone",
    "leave that", "never mind", "forget it", "drop it", "back off", "hold off", "slow down", "cut it", "kill it",
    "disable", "disable it", "turn off", "revert", "rollback", "undo", "stop it",
    "fermo", "fermiamo", "fermare", "fermati", "mi fermo", "ci fermiamo", "basta", "basta così", "abbastanza",
    "interrompo", "interrompiamo", "interrompere", "interruzione", "blocco", "blocchiamo", "bloccare", "stoppo", "stoppiamo",
    "metto in pausa", "pausa", "sospendo", "sospendere", "sospendiamo", "lascia stare", "lasciamo stare", "lascia perdere",
    "lasciamo perdere", "non serve", "non serve più", "inutile", "non è necessario", "evitiamo", "evita", "salto",
    "saltiamo", "tralascio", "tralasciamo", "annullo", "annullare", "rimandiamo", "rimandare", "più tardi", "ci pensiamo dopo",
    "per ora basta", "per ora stop", "chiudiamo qui", "disabilito", "disattivo", "torno indietro", "annulla"
  ],
  search: [
    "search", "searching", "look for", "looking for", "find", "finding", "locate", "locating", "check", "checking", "scan",
    "scanning", "look up", "lookup", "seek", "seeking", "explore", "exploring", "inspect", "inspecting", "investigate",
    "investigating", "trace", "tracing", "grep", "query", "querying", "where is", "where are", "which file", "find out",
    "let me search", "let me find", "have a look", "take a look", "look around", "look through", "browse", "list", "listing",
    "web search", "search for", "look for the", "look in", "check if", "check whether", "check where", "verify", "verifying",
    "confirm", "confirming", "locate the", "find the", "search the", "where does",
    "cerco", "cerchiamo", "cercare", "ricerco", "ricerca", "ricercare", "controllo", "controlliamo", "controllare",
    "verifico", "verifichiamo", "verificare", "guardo", "guardiamo", "guardare", "do un'occhiata", "do un occhiata",
    "occhiata", "dò un'occhiata", "trovo", "trovare", "troviamo", "dove si trova", "dove è", "dov'è", "dove sono", "dove sta",
    "dove sta il", "localizzo", "localizzare", "individuo", "individuare", "rintraccio", "rintracciare", "scovo", "scovare",
    "ispeziono", "ispezionare", "esploro", "esplorare", "indago", "indagare", "investigo", "investigare", "spulcio",
    "spulciare", "scansiono", "scandire", "passo in rassegna", "guardo dentro", "guardo il file", "guardo i file", "cerco nel",
    "cerco nel codice", "cerco nei file", "cerco nella", "dove viene usato", "chi usa", "chi chiama", "chi lo usa", "che file",
    "quale file", "in quale file", "verifica se", "controlla se", "controllo se", "guardo se", "vedo se", "vediamo se c'è",
    "c'è qualcosa", "trova", "si trova in", "dove viene"
  ]
};

const report = [];
report.push("# Keyword Report — analisi del thinking log");
report.push("");
report.push("Analisi di `thinking-simple.log` (5000 righe, ~241 KB, reasoning misto italiano/inglese) per individuare keyword ed espressioni compatibili con i 14 stati di thinking.");
report.push("");
report.push("**Metodo**: le occorrenze sono contate sul testo concatenato dei delta con lo stesso criterio del classificatore (case-insensitive, confini di parola per i termini singoli, substring per le frasi). Le voci sono ordinate per occorrenze nel log. Le keyword già presenti in `CONFIG` sono escluse.");
report.push("");
report.push("> Nota: il log contiene soprattutto reasoning tecnico su questo plugin, quindi molte occorrenze sono nomi di simboli o frasi di debug. Le liste sotto privilegiano espressioni di pensiero generiche e riutilizzabili.");
report.push("");

const summary = [];
const assigned = new Set(allExisting);
const skippedDuplicates = [];
for (const [state, list] of Object.entries(candidates)) {
  const seen = new Set();
  const riskSet = new Set((risky[state] ?? []).map(k => k.toLowerCase()));
  const rows = [];
  for (const raw of list) {
    const k = raw.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    if (assigned.has(k)) {
      if (!allExisting.has(k)) skippedDuplicates.push(`${k} (${state})`);
      continue;
    }
    assigned.add(k);
    const c = countOcc(k);
    rows.push({ k, c, risk: riskSet.has(k) });
  }
  rows.sort((a, b) => b.c - a.c || a.k.localeCompare(b.k));
  const found = rows.filter(r => r.c > 0 && !r.risk);
  const foundRisky = rows.filter(r => r.c > 0 && r.risk);
  const notFound = rows.filter(r => r.c === 0);
  summary.push({ state, total: rows.length, found: found.length, risky: foundRisky.length, notFound: notFound.length });
  report.push(`## ${state}`);
  report.push("");
  report.push(`Candidate: ${rows.length} — nel log (consigliate): ${found.length} — nel log (generiche): ${foundRisky.length} — non presenti: ${notFound.length}`);
  report.push("");
  if (found.length) {
    report.push("### Rilevate nel log — consigliate");
    report.push("");
    report.push("| Keyword / espressione | Occorrenze |");
    report.push("|---|---:|");
    for (const r of found) report.push(`| \`${r.k}\` | ${r.c} |`);
    report.push("");
  }
  if (foundRisky.length) {
    report.push("### Rilevate nel log — da usare con cautela");
    report.push("");
    report.push("Parole molto frequenti o ambigue: rischiano di attivare lo stato troppo spesso o di sottrarre punteggio ad altri stati.");
    report.push("");
    report.push("| Keyword / espressione | Occorrenze |");
    report.push("|---|---:|");
    for (const r of foundRisky) report.push(`| \`${r.k}\` | ${r.c} |`);
    report.push("");
  }
  if (notFound.length) {
    report.push("### Estensioni consigliate (non rilevate nel log)");
    report.push("");
    report.push(notFound.map(r => `\`${r.k}\``).join(", "));
    report.push("");
  }
}

report.push("## Sintesi");
report.push("");
report.push("| Stato | Candidate | Consigliate nel log | Generiche nel log | Non presenti |");
report.push("|---|---:|---:|---:|---:|");
for (const s of summary) report.push(`| ${s.state} | ${s.total} | ${s.found} | ${s.risky} | ${s.notFound} |`);
report.push("");
if (skippedDuplicates.length) {
  report.push("## Duplicati tra stati (scartati)");
  report.push("");
  report.push(skippedDuplicates.join(", "));
  report.push("");
}
// Selezione curata per la proposta di integrazione (modificabile a mano).
const topPicks = {
  "hesitation": [
    "might be",
    "could be",
    "may be",
    "or maybe",
    "but maybe",
    "maybe not",
    "possibly",
    "dipende",
    "non è chiaro",
    "non è ovvio",
    "non mi torna",
    "non quadra",
    "non saprei",
    "ci penso",
    "lasciami pensare",
    "unclear",
    "unsure",
    "not sure",
    "i wonder",
    "i'm not sure"
  ],
  "doubt": [
    "a meno che",
    "forse no",
    "improbabile",
    "strano",
    "ma se",
    "e se",
    "non torna",
    "non convince",
    "non mi convince",
    "ho dei dubbi",
    "that seems wrong",
    "something's off",
    "doesn't make sense",
    "unlikely",
    "suspicious",
    "i doubt"
  ],
  "realization": [
    "questo significa",
    "ecco perché",
    "that means",
    "this means",
    "which means",
    "il problema è",
    "quindi il problema è",
    "that's why",
    "ha senso",
    "ora ho capito",
    "ho capito",
    "in effetti",
    "infatti",
    "it makes sense",
    "of course",
    "it turns out",
    "turns out",
    "that explains it"
  ],
  "resolve": [
    "assicurarsi",
    "facciamo",
    "il piano",
    "piano",
    "i'll",
    "need to",
    "going to",
    "must be",
    "we need to",
    "we should",
    "make sure",
    "ensure",
    "next step",
    "next steps",
    "time to",
    "dobbiamo",
    "è necessario",
    "conviene",
    "decided to",
    "primo passo"
  ],
  "analysis": [
    "analizzare",
    "leggere",
    "leggo",
    "looking at",
    "capire",
    "capire perché",
    "analyze",
    "analysis",
    "il flusso",
    "the flow",
    "inspect",
    "ipotesi",
    "la causa",
    "let's look",
    "this suggests",
    "could be because",
    "differenza",
    "step by step",
    "let me analyze",
    "let me trace",
    "let me examine",
    "trace",
    "tracing",
    "what if",
    "suppose",
    "supponiamo",
    "in dettaglio",
    "come funziona",
    "perché"
  ],
  "recall": [
    "all'inizio",
    "di nuovo",
    "recall",
    "initially",
    "at first",
    "torniamo",
    "prima",
    "back to",
    "the old",
    "vecchio",
    "una volta",
    "come dicevo",
    "come detto",
    "earlier we",
    "as mentioned",
    "se ricordo bene",
    "mi ricordo"
  ],
  "conflict": [
    "conflict",
    "ma il problema",
    "in alternativa",
    "non va",
    "ma",
    "però",
    "however",
    "on the other hand",
    "though",
    "although",
    "whereas",
    "nonostante",
    "sebbene",
    "d'altra parte",
    "d'altro canto",
    "trade-off",
    "downside",
    "catch"
  ],
  "breakthrough": [
    "funziona",
    "it works",
    "the issue is",
    "the bug is",
    "il bug è",
    "exactly",
    "found the bug",
    "found the issue",
    "found the problem",
    "root cause",
    "ora funziona",
    "it works now",
    "now it works",
    "problem solved",
    "trovato il bug",
    "trovato il problema",
    "ecco il bug",
    "ecco il problema",
    "la causa è",
    "ho trovato",
    "l'ho trovato",
    "ho scoperto",
    "risolto il problema",
    "era questo",
    "era quello"
  ],
  "calm": [
    "ok",
    "bene",
    "good",
    "simple",
    "clean",
    "safe",
    "semplice",
    "chiaro",
    "coerente",
    "a posto",
    "calm",
    "all right",
    "clear",
    "sicuro",
    "that's fine",
    "va benissimo",
    "molto bene",
    "ottimo",
    "tutto bene",
    "tutto a posto",
    "apposto",
    "lasciamo così",
    "archiviato",
    "concluso",
    "ha senso",
    "makes sense",
    "looks good",
    "sounds good",
    "all set",
    "as is",
    "good enough",
    "understood"
  ],
  "add": [
    "implement",
    "aggiungo un",
    "new image",
    "add to",
    "mettere",
    "missing",
    "new state",
    "push",
    "nuove",
    "include",
    "including",
    "serve",
    "new file",
    "new function",
    "new keyword",
    "nuovo file",
    "nuova funzione",
    "nuova keyword",
    "nuova immagine",
    "aggiungo anche",
    "in più",
    "in aggiunta",
    "manca",
    "mi manca",
    "inserire",
    "includere",
    "aggiungiamo",
    "creiamo",
    "creo",
    "let's add",
    "i'll add",
    "append",
    "append to"
  ],
  "edit": [
    "aggiornato",
    "corretto",
    "cambiato",
    "modify",
    "semplificare",
    "cleanup",
    "rename",
    "replace",
    "adjust",
    "change to",
    "fix it",
    "fix the",
    "modifica",
    "modificato",
    "modifying",
    "rewrite",
    "swap",
    "remove",
    "removing",
    "switch",
    "set to",
    "rimuovere",
    "rimuovo",
    "drop",
    "delete",
    "togliere",
    "aggiorniamo",
    "aggiorno il",
    "aggiorno la",
    "sistemare",
    "correggere",
    "correggiamo",
    "cancellare",
    "eliminare",
    "rinominare",
    "sostituire",
    "sostituisco",
    "rimpiazzo",
    "rifinire",
    "rifinisco",
    "ritoccare",
    "ritocco",
    "riscrivere",
    "riscrivo",
    "pulire",
    "pulisco",
    "riordinare",
    "migliorare",
    "semplifico",
    "tweak",
    "refactor",
    "patch",
    "revise",
    "improve"
  ],
  "continue": [
    "then",
    "next",
    "poi",
    "dopo",
    "and then",
    "after that",
    "now let's",
    "procediamo",
    "continuiamo",
    "continuo con",
    "andiamo avanti",
    "andiamo con",
    "avanti così",
    "continuare con",
    "passiamo",
    "passiamo al",
    "passare al",
    "passo successivo",
    "prossimo passo",
    "proseguiamo",
    "proseguire",
    "riprendo",
    "riprendiamo",
    "ripartiamo",
    "resume",
    "let's continue",
    "let's proceed",
    "move on",
    "keep going",
    "going forward",
    "from here",
    "onward",
    "fatto questo",
    "una volta fatto",
    "ora procedo",
    "ora continuo",
    "ok vado",
    "si prosegue",
    "via libera"
  ],
  "stop": [
    "don't",
    "do not",
    "bloccare",
    "skip",
    "non serve",
    "sospendere",
    "non serve più",
    "non è necessario",
    "inutile",
    "abbastanza",
    "leave it",
    "leave it alone",
    "never mind",
    "forget it",
    "no need",
    "not needed",
    "unnecessary",
    "no more",
    "stop here",
    "stop there",
    "stop doing",
    "let's stop",
    "we should stop",
    "cancel",
    "abort",
    "cease",
    "undo",
    "revert",
    "rollback",
    "turn off",
    "disable",
    "fermati",
    "fermiamo",
    "ci fermiamo",
    "stoppo",
    "stoppiamo",
    "pausa",
    "metto in pausa",
    "sospendo",
    "sospendiamo",
    "lascia perdere",
    "lasciamo perdere",
    "lasciamo stare",
    "basta così",
    "per ora basta",
    "chiudiamo qui",
    "disabilito",
    "disattivo",
    "torno indietro",
    "più tardi",
    "rimandare",
    "rimandiamo",
    "salto",
    "saltiamo",
    "tralascio",
    "evitiamo",
    "evita",
    "annullo",
    "annullare",
    "annulla"
  ],
  "search": [
    "trova",
    "check if",
    "verificare",
    "search for",
    "verify",
    "check whether",
    "controlla se",
    "find the",
    "individuare",
    "let me search",
    "look in",
    "verifico",
    "list",
    "listing",
    "look up",
    "lookup",
    "seek",
    "find out",
    "grep",
    "query",
    "where is",
    "where are",
    "which file",
    "in quale file",
    "quale file",
    "dove è",
    "dov'è",
    "dove sta",
    "dove sono",
    "dove viene usato",
    "cerco nel",
    "cerco nel codice",
    "cerco nei file",
    "ricerca",
    "ricerco",
    "ricercare",
    "rintracciare",
    "rintraccio",
    "localizzare",
    "individuo",
    "ispezionare",
    "ispeziono",
    "esploro",
    "esplorare",
    "investigare",
    "indagare",
    "spulciare",
    "spulcio",
    "scansiono",
    "occhiata",
    "do un'occhiata",
    "take a look",
    "have a look",
    "look around",
    "look through",
    "look for the",
    "search the",
    "locate the",
    "browse",
    "explore",
    "confirm",
    "verifica se",
    "vediamo se c'è",
    "chi usa",
    "chi lo usa",
    "si trova in"
  ]
};

report.push("## Proposta di integrazione (selezione)");
report.push("");
report.push("Selezione essenziale per stato, pronta da aggiungere agli array `keywords` esistenti. Include le espressioni consigliate più le estensioni più utili; alcune voci frequenti ma generiche (`ma`, `then`, `ok`, `remove`) sono presenti perché utili se si accetta un classificatore più reattivo, ma vanno valutate con cautela.");
report.push("");
const pickStates = Object.keys(topPicks).filter((state) => (topPicks[state] || []).some((k) => !allExisting.has(k.toLowerCase())));
if (pickStates.length === 0) {
  report.push("Nessuna aggiunta proposta: tutte le voci della selezione sono già presenti in `CONFIG`.");
  report.push("");
} else {
  report.push("| Stato | Aggiunte proposte |");
  report.push("|---|---|");
  for (const state of pickStates) {
    const kws = topPicks[state].filter((k) => !allExisting.has(k.toLowerCase()));
    report.push(`| ${state} | ${kws.map((k) => "`" + k + "`").join(", ")} |`);
  }
  report.push("");
}

report.push("## Note di integrazione");
report.push("");
report.push("- Le keyword vanno aggiunte agli array `keywords` in `CONFIG.stateimg.thinkingStates` senza rimuovere quelle esistenti.");
report.push("- Sono escluse le keyword già presenti in qualsiasi stato (non solo nello stesso) e i candidati duplicati tra più stati, per evitare conflitti di punteggio.");
report.push("- Le voci in \"da usare con cautela\" sono nel log ma troppo generiche (es. `ma`, `then`, `ok`, `remove`): integrarle solo se si accetta un classificatore più reattivo ma meno preciso.");
report.push("- Evitare di reinserire i duplicati rimossi nella razionalizzazione precedente: `er`; `procedo` in resolve (resta in continue); `let me check`/`check out` in analysis (restano in search). `forse no` invece è attualmente assente dalla config: la proposta lo rimette in `doubt`.");
report.push("- Con il match a confini di parola le forme brevi (`ok`, `stop`, `add`, `fine`, `new`, `put`) sono sicure e non matchano più parole più lunghe.");
report.push("- Le frasi con apostrofo e accenti funzionano: il classificatore normalizza in lowercase e considera lettere Unicode come caratteri di parola.");
report.push("");

fs.writeFileSync(outPath, report.join("\n"));
console.log("written", outPath);
console.log(summary);
