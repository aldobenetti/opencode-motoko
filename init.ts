import plugin from "@opencode/plugin"
import ui from "@opencode/ui"

// ========================================================================
// CONFIGURAZIONE EMBEDDED — modifica qui gli stati, gli starter e i path.
// Tutti i percorsi immagini sono relativi alla cartella del plugin.
// ========================================================================
const CONFIG = {
  mode: "stateimg",
  transition: {
    enabled: true,
    fadeToBlackMs: 100,
    fadeFromBlackMs: 100,
    blackOpacity: 0.5
  },
  stateimg: {
    minDwellMs: 1000,
    idleAfterMs: 2500,
    idleMinMs: 10000,
    idleMaxMs: 20000,
    idleStates: ["img/idle1.jpeg", "img/idle2.jpeg", "img/idle3.jpeg"],
    thinkingStates: {
      hesitation: {
        image: "img/hesitation.jpeg",
        starters: ["hmm", "hm", "wait", "no, wait", "no wait", "wait a second", "wait a moment", "hold on", "not yet", "let me think again", "let me reconsider", "actually", "maybe", "perhaps", "possibly", "i wonder", "i'm not sure", "not sure", "unsure", "unclear", "may be", "or maybe", "but maybe", "maybe not", "aspetta", "aspetta un attimo", "aspetta un secondo", "no, aspetta", "un momento", "un attimo", "un secondo", "un istante", "forse", "magari", "chissà", "chiediamoci", "ci penso", "lasciami pensare", "non saprei", "non sono sicuro", "non sono sicura", "dipende", "potrebbe essere", "non è chiaro", "non è ovvio"]
      },
      doubt: {
        image: "img/doubt.jpeg",
        starters: ["but wait", "but hold on", "no, but", "however", "but how", "but why", "but what if", "but that", "but this", "that seems", "that doesn't", "something's off", "doesn't make sense", "unlikely", "suspicious", "i doubt", "dubito", "ho dei dubbi", "non sono convinto", "non sono convinta", "non mi convince", "non convince", "non torna", "non quadra", "non mi torna", "ma se", "e se", "forse no", "però", "tuttavia", "mi lascia perplesso", "mi lascia perplessa", "strano", "a meno che", "improbabile", "that seems wrong"]
      },
      realization: {
        image: "img/realization.jpeg",
        starters: ["oh", "oh yes", "ah", "i see", "now i see", "that's it", "that means", "this means", "which means", "that explains", "turns out", "it turns out", "in fact", "of course", "it makes sense", "makes sense", "capito", "ho capito", "ora capisco", "ecco", "ecco perché", "giusto", "esatto", "allora", "dunque", "quindi", "significa che", "questo significa", "cioè", "infatti", "in effetti", "ha senso", "ora sì", "allora sì", "vuol dire", "il problema è"]
      },
      resolve: {
        image: "img/resolve.jpeg",
        starters: ["i must", "i have to", "i need to", "i should", "i will", "i'll", "we need to", "we should", "we must", "let's do", "let's make", "let's implement", "let's go", "time to", "next step", "next steps", "make sure", "plan:", "the plan", "decided to", "i've decided", "devo", "dobbiamo", "bisogna", "occorre", "è necessario", "conviene", "facciamo", "facciamo così", "faccio così", "vado di", "decido", "scelgo", "scelta", "decisione", "il piano", "primo passo", "primo:"]
      },
      analysis: {
        image: "img/analysis.jpeg",
        starters: ["let me think", "let me analyze", "let me see", "let me look", "let me check", "let me read", "let me examine", "let me trace", "let me understand", "let me figure", "let's see", "let's look", "let's check", "let's analyze", "let's think", "let's examine", "let's trace", "let's understand", "let's figure", "the user", "looking at", "analyzing", "examining", "step by step", "what if", "suppose", "consider", "let's consider", "could we", "one more subtlety", "vediamo", "analizziamo", "controlliamo", "guardiamo", "pensiamo", "esaminiamo", "l'utente", "la causa", "il problema", "come funziona", "in dettaglio", "approfondiamo", "capire", "voglio capire", "bisogna capire", "cerchiamo di capire", "vediamo se", "il flusso"]
      },
      recall: {
        image: "img/recall.jpeg",
        starters: ["earlier", "previously", "i remember", "i recall", "as mentioned", "as we saw", "as i said", "last time", "we discussed", "from before", "back to", "remember that", "ricordo", "mi ricordo", "mi ricordavo", "mi viene in mente", "in precedenza", "come dicevo", "come detto", "come facevamo", "già visto", "prima abbiamo", "torniamo", "all'inizio", "inizialmente", "una volta", "se ricordo bene"]
      },
      conflict: {
        image: "img/conflict.jpeg",
        starters: ["on the contrary", "on the other hand", "instead", "although", "whereas", "though", "contradiction", "but the problem", "but the issue", "the catch", "the downside", "trade-off", "wait, but", "wait but", "invece", "invece no", "al contrario", "tuttavia", "nonostante", "contraddizione", "d'altra parte", "d'altro canto", "ma il problema", "ma no", "ma", "but", "non sono d'accordo", "è l'opposto", "disagree", "contradict", "in alternativa"]
      },
      breakthrough: {
        image: "img/breakthrough.jpeg",
        starters: ["aha", "found it", "i got it", "got it", "finally", "that's the answer", "solved", "bingo", "eureka", "cracked", "nailed it", "figured it out", "problem solved", "found the bug", "found the issue", "found the problem", "the issue is", "the bug is", "root cause", "it works", "now it works", "it works now", "the fix is", "trovato", "ho trovato", "l'ho trovato", "trovato il bug", "trovato il problema", "finalmente", "risolto", "risolto il problema", "ce l'ho fatta", "ce l'abbiamo fatta", "ecco fatto", "funziona", "ora funziona", "il bug è", "la causa è", "ecco il bug", "ecco il problema", "era questo", "era quello", "ho scoperto", "la soluzione"]
      },
      calm: {
        image: "img/calm.jpeg",
        starters: ["okay", "ok", "all good", "fine", "done", "perfect", "that's fine", "looks good", "sounds good", "all set", "good enough", "understood", "no problem", "calm", "all right", "sounds right", "that works", "va bene", "va benissimo", "tutto chiaro", "fatto", "perfetto", "ok così", "tutto ok", "tutto a posto", "tutto apposto", "a posto", "bene", "bene così", "lasciamo così", "archiviato", "concluso", "ottimo", "molto bene", "tutto bene", "semplice", "chiaro", "coerente", "sicuro", "nessun problema"]
      },
      add: {
        image: "img/add.jpeg",
        starters: ["let's add", "let's create", "let's insert", "let's include", "i'll add", "i'll create", "i need to add", "i should add", "add a", "add the", "add this", "add to", "adding", "create a", "create the", "creating", "new file", "new function", "new state", "new keyword", "new image", "insert a", "aggiungo", "aggiungiamo", "aggiungere", "creo", "creiamo", "creare", "nuovo", "nuova", "nuovo file", "nuova funzione", "nuova keyword", "nuova immagine", "inserisco", "inserire", "metto", "mettere", "serve", "manca", "mi manca", "in più", "in aggiunta", "includo", "includere"]
      },
      edit: {
        image: "img/edit.jpeg",
        starters: ["let's edit", "let's change", "let's update", "let's fix", "let's modify", "let's replace", "let's remove", "let's rename", "let's refactor", "let's rewrite", "let's simplify", "let's clean", "let's tweak", "let's adjust", "let's improve", "i need to change", "i need to update", "i need to fix", "i need to modify", "i need to remove", "i'll update", "i'll change", "i'll fix", "i'll edit", "i'll modify", "i'll remove", "update the", "change the", "fix the", "modify the", "edit the", "replace the", "remove the", "rename", "refactor", "tweak", "adjust", "rewrite", "clean up", "cleanup", "modifico", "modifichiamo", "modificare", "cambio", "cambiamo", "cambiare", "aggiorno", "aggiorniamo", "aggiornare", "correggo", "correggiamo", "correggere", "sistemo", "sistemiamo", "sistemare", "rimuovo", "rimuoviamo", "rimuovere", "tolgo", "togliere", "sostituisco", "sostituire", "rimpiazzo", "riscrivo", "riscrivere", "rinomino", "rinominare", "pulisco", "pulire", "semplifico", "semplificare", "miglioro", "migliorare", "ritocco", "ritoccare", "modifica", "aggiornamento"]
      },
      continue: {
        image: "img/continue.jpeg",
        starters: ["let's continue", "let's proceed", "let's move on", "let's go on", "let's carry on", "moving on", "proceeding", "continuing", "keep going", "go on", "go ahead", "carry on", "after that", "from here", "onward", "going forward", "next,", "then,", "then we", "then i", "now the", "next up", "ok, next", "ok next", "procedo", "procediamo", "continuo", "continuiamo", "continuare", "proseguo", "proseguiamo", "proseguire", "andiamo avanti", "andiamo con", "vado avanti", "passo oltre", "avanti così", "passiamo", "passiamo al", "passare al", "passo successivo", "prossimo passo", "riprendo", "riprendiamo", "ripartiamo", "poi", "dopo", "fatto questo", "una volta fatto", "ora procedo", "ora continuo", "si prosegue", "via libera"]
      },
      stop: {
        image: "img/stop.jpeg",
        starters: ["let's stop", "we should stop", "stop here", "stop there", "stop doing", "no need", "not needed", "never mind", "forget it", "leave it", "leave it alone", "don't", "do not", "skip", "skipping", "cancel", "abort", "revert", "rollback", "turn off", "disable", "disabling", "enough", "no more", "quit", "halt", "unnecessary", "basta", "basta così", "per ora basta", "chiudiamo qui", "fermo", "fermiamo", "fermiamoci", "ci fermiamo", "fermati", "mi fermo", "lascia stare", "lasciamo stare", "lascia perdere", "lasciamo perdere", "non serve", "non serve più", "non è necessario", "inutile", "abbastanza", "pausa", "metto in pausa", "sospendo", "sospendiamo", "disabilito", "disattivo", "torno indietro", "rimandiamo", "rimandare", "saltiamo", "salto", "tralascio", "evitiamo", "evita", "annullo", "annullare", "annulla", "stoppo"]
      },
      search: {
        image: "img/search.jpeg",
        starters: ["let me search", "let me find", "let me grep", "let me locate", "let me look for", "let me check where", "searching", "search for", "looking for", "look for", "look up", "lookup", "find the", "find out", "finding", "locate", "locating", "where is", "where are", "where does", "which file", "grep", "scan", "scanning", "browse", "check if", "check whether", "checking", "verify", "verifying", "take a look", "have a look", "look around", "look through", "search the", "search in", "cerco", "cerchiamo", "cercare", "ricerco", "ricerca", "ricercare", "trovo", "trovare", "dove si trova", "dove è", "dov'è", "dove sta", "dove sono", "dove viene", "in quale file", "quale file", "verifico", "verifichiamo", "verificare", "controllo", "controlla se", "guardare", "do un'occhiata", "occhiata", "rintraccio", "rintracciare", "localizzo", "localizzare", "individuo", "individuare", "spulcio", "spulciare", "scansiono", "esploro", "esplorare", "ispeziono", "ispezionare", "investigo", "investigare", "indago", "indagare"]
      },
    }
  },
  dev: {
    enabled: false,
    logSimpleFile: "thinking-simple.log"
  }
}

// ========================================================================
const ART = "motoko.jpeg"
const VIDEO = "motoko.mp4"
const IMAGE_ASPECT = 1088 / 957
const VIDEO_ASPECT = 1920 / 1080
const CHAT_COLUMN_MAX = 840
const TOP = 112
const EDGE = 16
const STEP_MS = 16
// Lunghezza massima di un opener (inizio frase/paragrafo) analizzato dal trie.
const OPENER_MAX = 80

type StateDef = {
  name: string
  image: string
  starters: string[]
  idle: boolean
}

type DevConfig = {
  enabled: boolean
  // Nome del file nella cartella dati confinata del plugin (App.*DataFileAsync).
  logSimpleFile: string
}

type MotokoConfig = {
  mode: "video" | "stateimg"
  fadeEnabled: boolean
  fadeToBlackMs: number
  fadeFromBlackMs: number
  fadeOpacity: number
  minDwellMs: number
  idleAfterMs: number
  idleMinMs: number
  idleMaxMs: number
  idleStates: string[]
  states: StateDef[]
  dev: DevConfig
}

// --- Classificatore opener: helper caratteri e trie degli starter ---
type StarterNode = {
  children: Map<string, StarterNode>
  state: string | null
  wordEnd: boolean
}

type OpenerScan = {
  mode: "seek" | "match" | "dead"
  node: StarterNode | null
  buf: string
  best: string | null
  pending: string
}

const wordCharRe = /[\p{L}\p{N}]/u
const isWordChar = (ch: string) => ch.length > 0 && wordCharRe.test(ch)
const isAlnumChar = isWordChar
const isSpaceChar = (ch: string) => ch === " " || ch === "\t" || ch === "\r" || ch === "\n" || ch === "\u00a0"
// Punteggi che chiudono una frase solo se seguiti da spazio (o fine riga).
const OPENER_BOUNDARY = new Set([".", "!", "?", ";", ":"])
// Enfasi markdown ignorata dentro l'opener (es. "**Edit** the file").
const MARKDOWN_IGNORE = new Set(["*", "_", "`"])

const buildStarterTrie = (states: StateDef[]): StarterNode => {
  const root: StarterNode = { children: new Map(), state: null, wordEnd: false }
  for (const st of states) {
    if (st.idle) continue
    for (const raw of st.starters) {
      const text = raw.toLowerCase().replace(/\s+/g, " ").trim()
      if (!text) continue
      let node = root
      for (const ch of text) {
        let next = node.children.get(ch)
        if (!next) {
          next = { children: new Map(), state: null, wordEnd: false }
          node.children.set(ch, next)
        }
        node = next
      }
      // In caso di starter duplicato vince il primo stato definito.
      if (node.state === null) {
        node.state = st.name
        const last = Array.from(text).pop() ?? ""
        node.wordEnd = isWordChar(last)
      }
    }
  }
  return root
}

const clampNum = (value: any, min: number, max: number, fallback: number) => {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

const parseConfig = (raw: any): MotokoConfig => {
  const transition = raw?.transition ?? {}
  const stateimg = raw?.stateimg ?? {}
  const dev = raw?.dev ?? {}
  const states: StateDef[] = []
  const rawThinking = stateimg?.thinkingStates && typeof stateimg.thinkingStates === "object" ? stateimg.thinkingStates : {}
  for (const [name, value] of Object.entries(rawThinking)) {
    const def: any = value ?? {}
    states.push({
      name,
      image: String(def.image ?? `img/${name}.jpeg`),
      starters: Array.isArray(def.starters) ? def.starters.map((k: any) => String(k)).filter(Boolean) : [],
      idle: false,
    })
  }
  const idleStates = (Array.isArray(stateimg.idleStates) ? stateimg.idleStates : [])
    .map((n: any) => String(n).trim())
    .filter((n: string) => n.length > 0)
  for (const image of idleStates) {
    states.push({ name: image, image, starters: [], idle: true })
  }
  return {
    mode: raw?.mode === "stateimg" ? "stateimg" : "video",
    fadeEnabled: transition.enabled !== false,
    fadeToBlackMs: clampNum(transition.fadeToBlackMs, 0, 5000, 200),
    fadeFromBlackMs: clampNum(transition.fadeFromBlackMs, 0, 5000, 200),
    fadeOpacity: clampNum(transition.blackOpacity, 0, 1, 0.5),
    minDwellMs: clampNum(stateimg.minDwellMs, 0, 60000, 1000),
    idleAfterMs: clampNum(stateimg.idleAfterMs, 0, 600000, 2500),
    idleMinMs: clampNum(stateimg.idleMinMs, 0, 86400000, 10000),
    idleMaxMs: Math.max(clampNum(stateimg.idleMinMs, 0, 86400000, 10000), clampNum(stateimg.idleMaxMs, 0, 86400000, 20000)),
    idleStates,
    states,
    dev: {
      enabled: dev.enabled ?? false,
      logSimpleFile: String(dev.logSimpleFile ?? "thinking-simple.log"),
    },
  }
}

export default plugin.defineWindow((ctx) => {
  const Images = ctx.GetService("Images")
  const Video = ctx.GetService("Video")
  const Layout = ctx.GetService("Layout")
  const App = ctx.GetService("App")
  const Server = ctx.GetService("Server")
  const Sessions = ctx.GetService("Sessions")

  let art = Images.Load(ART, { maxSize: 1200 })
  const video = Video.Open(VIDEO, { loop: true, muted: true, playing: true })

  if (!art && !video) return

  const changed = ctx.CreateSignal()
  let visible = true

  let cfg: MotokoConfig = {
    mode: "video",
    fadeEnabled: true,
    fadeToBlackMs: 200,
    fadeFromBlackMs: 200,
    fadeOpacity: 0.5,
    minDwellMs: 1000,
    idleAfterMs: 2500,
    idleMinMs: 10000,
    idleMaxMs: 20000,
    idleStates: [],
    states: [],
    dev: { enabled: false, logSimpleFile: "thinking-simple.log" },
  }

  // Percorsi plugin-relative ("img/...") si caricano dalla cartella del plugin.
  // Percorsi workspace-relative (".opencode/...") o assoluti vanno su LoadWorkspace.
  const loadImage = (path: string) => {
    const p = path.trim()
    if (p.startsWith(".opencode/") || p.startsWith(".opencode\\") || /^[a-zA-Z]:[\\/]/.test(p) || p.startsWith("/")) {
      return Images.LoadWorkspace(p, { maxSize: 1200 })
    }
    return Images.Load(p.replace(/^\.\//, ""), { maxSize: 1200 })
  }

  // L'host deduplica per sorgente e può sfrattare (o disidratare) le immagini
  // inattive: non teniamo handle in cache, così un handle rimosso viene ricaricato.
  const artImage = () => {
    if (!art || Images.State(art).status === "failed") {
      art = Images.Load(ART, { maxSize: 1200 })
    }
    return art
  }

  const imageFor = (name: string) => {
    const def = cfg.states.find((s) => s.name === name)
    if (!def) return artImage()
    const img = loadImage(def.image)
    return img ?? artImage()
  }

  // --- Stateimg presentation: current state, black fade overlay, timers ---
  let starterRoot: StarterNode = buildStarterTrie([])
  let shownState = ""
  let shownStillId: any = null
  let targetState: string | null = null
  let phase: "idle" | "out" | "in" = "idle"
  let black = 0
  let animStart = 0
  let animTimer: any = null
  let lastSwitch = Date.now()
  let lastActivity = Date.now()
  let nextRotateAt = Date.now() + 10000
  let rotatorTimer: any = null

  const nextIdleDelay = () => {
    const min = Math.max(0, cfg.idleMinMs)
    const max = Math.max(min, cfg.idleMaxMs)
    return min + Math.random() * (max - min)
  }

  const isIdleState = (name: string) => cfg.idleStates.includes(name)

  const pickIdleState = (exclude: string | null) => {
    const options = cfg.idleStates.filter((n) => n !== exclude)
    const pool = options.length > 0 ? options : cfg.idleStates
    if (pool.length === 0) return null
    return pool[Math.floor(Math.random() * pool.length)] ?? null
  }

  const scheduleTick = () => {
    if (animTimer !== null) return
    if (typeof setTimeout !== "function") return
    animTimer = setTimeout(() => {
      animTimer = null
      tick()
    }, STEP_MS)
  }

  const commitState = (name: string) => {
    if (!name) return
    shownState = name
    targetState = null
    black = 0
    phase = "idle"
    lastSwitch = Date.now()
  }

  const beginFadeOut = () => {
    if (phase !== "idle") return
    if (!targetState || targetState === shownState) {
      targetState = null
      return
    }
    const name = targetState
    const fadeMs = Math.max(cfg.fadeToBlackMs, cfg.fadeFromBlackMs)
    if (!cfg.fadeEnabled || cfg.fadeOpacity <= 0 || fadeMs <= 0 || typeof setTimeout !== "function") {
      // Fading disabilitato: cambio diretto, nessun overlay.
      commitState(name)
      changed.Fire()
      return
    }
    phase = "out"
    animStart = Date.now()
    black = 0
    changed.Fire()
    scheduleTick()
  }

  const tick = () => {
    const now = Date.now()
    if (phase === "out") {
      const p = Math.min(1, (now - animStart) / Math.max(1, cfg.fadeToBlackMs))
      black = cfg.fadeOpacity * p
      if (p >= 1) {
        const name = targetState ?? shownState
        shownState = name
        targetState = null
        lastSwitch = now
        phase = "in"
        animStart = now
        black = cfg.fadeOpacity
        changed.Fire()
        scheduleTick()
        return
      }
      changed.Fire()
      scheduleTick()
      return
    }
    if (phase === "in") {
      const p = Math.min(1, (now - animStart) / Math.max(1, cfg.fadeFromBlackMs))
      black = cfg.fadeOpacity * (1 - p)
      if (p >= 1) {
        black = 0
        phase = "idle"
        changed.Fire()
        if (targetState && targetState !== shownState) {
          beginFadeOut()
        } else {
          targetState = null
        }
        return
      }
      changed.Fire()
      scheduleTick()
    }
  }

  const requestState = (name: string, force = false) => {
    if (cfg.mode !== "stateimg") return
    if (!cfg.states.some((s) => s.name === name)) return
    // Nessun cambio se è già lo stato mostrato
    if (!force && name === shownState) return
    // Nessun cambio se è già lo stato in transizione (fade in corso)
    if (!force && phase !== "idle" && name === targetState) return
    // Rispetta il tempo di permanenza minimo prima di un nuovo switch
    if (!force && Date.now() - lastSwitch < cfg.minDwellMs) return
    imageFor(name)
    targetState = name
    if (phase === "idle") beginFadeOut()
  }

  const applyConfig = (raw: any) => {
    cfg = parseConfig(raw)
    starterRoot = buildStarterTrie(cfg.states)
    if (cfg.mode === "stateimg" && cfg.states.length > 0) {
      for (const st of cfg.states) imageFor(st.name)
      if (!shownState || !cfg.states.some((s) => s.name === shownState)) {
        shownState = cfg.idleStates[0] ?? cfg.states[0].name
        targetState = null
        phase = "idle"
        black = 0
        lastSwitch = Date.now()
        nextRotateAt = Date.now() + nextIdleDelay()
      }
    } else {
      shownState = ""
      targetState = null
      phase = "idle"
      black = 0
    }
    changed.Fire()
  }

  // Carica subito la configurazione embedded.
  applyConfig(CONFIG)

  // --- Dev: thinking log simple (una linea per delta) ---
  const DEV_MAX_LINES = 5000
  const devSimpleLog: string[] = []
  // Indice assoluto del primo elemento ancora in memoria e del prossimo da scrivere.
  let devLogBase = 0
  let devSimpleLastFlush = 0
  let devFlushRunning = false
  let devFlushAgain = false

  const devLogPush = (text: string) => {
    if (!cfg.dev?.enabled || !text) return
    devSimpleLog.push(text)
    // Limita anche la memoria: scarta le righe più vecchie.
    if (devSimpleLog.length > DEV_MAX_LINES) {
      const drop = devSimpleLog.length - DEV_MAX_LINES
      devSimpleLog.splice(0, drop)
      devLogBase += drop
      if (devSimpleLastFlush < devLogBase) devSimpleLastFlush = devLogBase
    }
  }

  const devSimplePending = () => devLogBase + devSimpleLog.length > devSimpleLastFlush

  const flushDevSimpleLogOnce = async () => {
    const start = Math.max(0, devSimpleLastFlush - devLogBase)
    const newLines = devSimpleLog.slice(start)
    const flushedUpTo = devLogBase + devSimpleLog.length
    if (newLines.length === 0) return
    // Legge il file esistente per non perdere lo storico tra una domanda e l'altra.
    // File confinato del plugin: nessuna capability e nessuna scrittura nei workspace.
    let existingLines: string[] = []
    try {
      const raw = await App?.ReadDataFileAsync?.(cfg.dev.logSimpleFile)
      if (typeof raw === "string" && raw) {
        existingLines = raw.split("\n").filter((l) => l.length > 0)
      } else if (raw && typeof (raw as any).text === "string") {
        existingLines = String((raw as any).text).split("\n").filter((l) => l.length > 0)
      }
    } catch {
      // File non esistente o non leggibile: parte da zero
    }
    const allLines = [...existingLines, ...newLines]
    const trimmed = allLines.length > DEV_MAX_LINES ? allLines.slice(-DEV_MAX_LINES) : allLines
    await App?.WriteDataFileAsync?.(cfg.dev.logSimpleFile, trimmed.join("\n") + "\n")
    devSimpleLastFlush = flushedUpTo
  }

  const writeDevSimpleLog = async () => {
    if (!cfg.dev?.enabled) return
    // Serializza i flush: se uno è in corso, ne parte uno solo alla fine.
    if (devFlushRunning) {
      devFlushAgain = true
      return
    }
    devFlushRunning = true
    try {
      do {
        devFlushAgain = false
        if (!devSimplePending()) break
        await flushDevSimpleLogOnce()
      } while (devFlushAgain)
    } catch {
      // Best-effort: se non si può scrivere, il log resta in memoria.
    } finally {
      devFlushRunning = false
    }
  }

  // --- Thinking stream: classificazione per opener (inizio blocco/frase/paragrafo) ---
  // Per ogni sessione teniamo solo lo stato dello scanner (max OPENER_MAX caratteri):
  // niente buffer del testo né search a ogni delta.
  const openers = new Map<string, OpenerScan>()
  const reasoningDeltas = new Set<string>()

  const resetOpener = (scan: OpenerScan) => {
    scan.mode = "seek"
    scan.node = null
    scan.buf = ""
    scan.best = null
    scan.pending = ""
  }

  const emitOpenerState = (sessionId: string, name: string | null) => {
    if (!name) return
    if (cfg.mode !== "stateimg" || cfg.states.length === 0) return
    const routedId = Sessions?.Routed?.()?.id
    if (routedId && sessionId !== routedId) return
    requestState(name)
  }

  // Chiude l'opener corrente: se il testo è (o ha già incontrato) uno starter,
  // emette lo starter più lungo; altrimenti lo stato resta quello che è.
  const finishOpener = (sessionId: string, scan: OpenerScan, endIsBoundary: boolean) => {
    if (endIsBoundary && scan.mode === "match" && scan.node && scan.node.state !== null) {
      scan.best = scan.node.state
    }
    const best = scan.best
    resetOpener(scan)
    emitOpenerState(sessionId, best)
  }

  // Passo del trie per un carattere normale dell'opener.
  const stepOpener = (sessionId: string, scan: OpenerScan, ch: string) => {
    const node = scan.node
    if (!node) return
    // Il terminale corrente è un match valido solo se ch non è di parola
    // (oppure lo starter non finisce con un carattere di parola).
    if (node.state !== null && (!node.wordEnd || !isWordChar(ch))) {
      scan.best = node.state
    }
    const next = node.children.get(ch)
    if (next) {
      scan.node = next
      scan.buf += ch
      if (scan.buf.length >= OPENER_MAX) finishOpener(sessionId, scan, true)
      return
    }
    // Nessuno starter può estendersi oltre: il match più lungo è già deciso.
    const best = scan.best
    resetOpener(scan)
    scan.mode = "dead"
    emitOpenerState(sessionId, best)
  }

  const feedOpenerChar = (sessionId: string, scan: OpenerScan, raw: string) => {
    const ch = raw.toLowerCase()
    if (ch === "\n" || ch === "\r") {
      finishOpener(sessionId, scan, true)
      return
    }
    if (scan.mode === "seek") {
      // Salta bullet markdown, numerazione, virgolette: l'opener parte dalla prima lettera/cifra.
      if (!isAlnumChar(ch)) return
      scan.mode = "match"
      scan.node = starterRoot
      scan.buf = ""
      scan.best = null
      scan.pending = ""
    } else if (scan.mode === "dead") {
      if (isSpaceChar(ch)) {
        if (scan.pending) resetOpener(scan)
        scan.pending = ""
        return
      }
      if (OPENER_BOUNDARY.has(ch)) {
        scan.pending = ch
        return
      }
      scan.pending = ""
      return
    }
    // mode === "match"
    if (MARKDOWN_IGNORE.has(ch)) return
    if (scan.pending) {
      const punct = scan.pending
      scan.pending = ""
      if (isSpaceChar(ch)) {
        finishOpener(sessionId, scan, true)
        return
      }
      // La punteggiatura non era un confine di frase: fa parte dell'opener.
      stepOpener(sessionId, scan, punct)
      if ((scan.mode as string) === "dead") {
        if (OPENER_BOUNDARY.has(ch)) scan.pending = ch
        return
      }
    }
    if (isSpaceChar(ch)) {
      if (scan.buf.endsWith(" ")) return
      stepOpener(sessionId, scan, " ")
      return
    }
    if (OPENER_BOUNDARY.has(ch)) {
      scan.pending = ch
      return
    }
    stepOpener(sessionId, scan, ch)
  }

  const feedOpenerText = (sessionId: string, text: string) => {
    let scan = openers.get(sessionId)
    if (!scan) {
      scan = { mode: "seek", node: null, buf: "", best: null, pending: "" }
      openers.set(sessionId, scan)
    }
    for (const ch of text) feedOpenerChar(sessionId, scan, ch)
    // Evita crescita illimitata se arrivano sessioni senza ended.
    if (openers.size > 64) {
      for (const key of openers.keys()) {
        if (key !== sessionId) {
          openers.delete(key)
          break
        }
      }
    }
  }

  const onServerEvent = (event: any) => {
    const type = String(event?.type ?? "")
    if (!type.startsWith("session.reasoning")) return
    const data = event?.data ?? {}
    const sid = String(data.sessionID ?? "unknown")
    // L'event stream è per server: arrivano anche i thinking di sessioni in
    // background (altre tab/finestre). Solo la sessione mostrata in questa
    // finestra influenza stato e timer di idle dell'overlay.
    const routedId = Sessions?.Routed?.()?.id
    const isRouted = !routedId || sid === routedId
    if (type === "session.reasoning.started" || type === "session.reasoning.start") {
      openers.delete(sid)
      reasoningDeltas.delete(sid)
      if (isRouted) lastActivity = Date.now()
    } else if (type === "session.reasoning.delta") {
      const delta = String(data.delta ?? "")
      if (isRouted) lastActivity = Date.now()
      if (delta) {
        reasoningDeltas.add(sid)
        feedOpenerText(sid, delta)
      }
      devLogPush(delta)
    } else if (type === "session.reasoning.ended" || type === "session.reasoning.end") {
      const text = String(data.text ?? "")
      // Il testo completo serve solo se non sono arrivati delta: evita doppioni nel log.
      const hadDeltas = reasoningDeltas.has(sid)
      if (text && !hadDeltas) {
        feedOpenerText(sid, text)
        devLogPush(text)
      }
      const scan = openers.get(sid)
      if (scan) finishOpener(sid, scan, true)
      openers.delete(sid)
      reasoningDeltas.delete(sid)
      if (isRouted) lastActivity = Date.now()
      // Scrive il log su disco al termine del thinking process.
      writeDevSimpleLog()
    }
  }

  try {
    const events = Server?.OnEvent ? Server.OnEvent("") : null
    events?.Connect?.((event: any) => onServerEvent(event))
  } catch {
    // Without the event stream the plugin still shows the configured artwork.
  }

  rotatorTimer = setTimeout(function rotateTick() {
    if (cfg.mode === "stateimg" && cfg.idleStates.length > 0) {
      const now = Date.now()
      const idleLongEnough = now - lastActivity >= cfg.idleAfterMs
      if (idleLongEnough && phase === "idle") {
        const current = shownState
        if (!isIdleState(current)) {
          // Thinking ended: come back to an idle state.
          const next = pickIdleState(current)
          if (next) {
            requestState(next)
            nextRotateAt = now + nextIdleDelay()
            writeDevSimpleLog()
          }
        } else if (nextRotateAt <= lastActivity) {
          // Reasoning happened while an idle state was showing: restart the idle timer.
          nextRotateAt = now + nextIdleDelay()
        } else if (cfg.idleStates.length > 1 && cfg.idleMaxMs > 0 && now >= nextRotateAt) {
          const next = pickIdleState(current)
          if (next) {
            requestState(next)
            nextRotateAt = now + nextIdleDelay()
          }
        }
      }
    }
    // Se l'host ha rimosso l'immagine mostrata (es. trim in idle/rest), imageFor
    // restituisce un nuovo handle: forza un render per non lasciare l'overlay vuoto.
    if (cfg.mode === "stateimg" && shownStillId !== null && shownState) {
      const current = imageFor(shownState)
      if (current !== shownStillId) changed.Fire()
    }
    rotatorTimer = setTimeout(rotateTick, 400)
  }, 400)

  ctx.AddCommand({
    id: "toggle-companion",
    title: "Motoko: toggle artwork",
    slash: { name: "motoko" },
    run: () => {
      visible = !visible
      changed.Fire()
    },
  })

  ctx.AddSlot({
    id: "overlay-art",
    at: "window.overlay",
    render: (view, props) => {
      shownStillId = null
      if (!visible) return null
      const route = App.Route()
      if (route.kind !== "session" && route.kind !== "draft") return null
      const width = props.width ?? 0
      const height = props.height ?? 0
      const sidePanel = Layout.RegionOpen() ? Layout.SideWidth() : 0

      const videoState = video ? Video.State(video) : null
      const videoStatus = videoState ? videoState.status : "none"
      const useVideo = cfg.mode !== "stateimg" && !!video && videoStatus !== "failed"
      const still = useVideo ? artImage() : imageFor(shownState)
      const stillStatus = still ? Images.State(still).status : "none"

      const pane = width - sidePanel
      const side = Math.floor((pane - CHAT_COLUMN_MAX) / 2)
      if (side < 90) return null
      shownStillId = still

      let aspect = IMAGE_ASPECT
      if (useVideo) {
        aspect = VIDEO_ASPECT
        if (videoState && videoState.width > 0 && videoState.height > 0) {
          aspect = videoState.height / videoState.width
        }
      } else if (still) {
        const st = Images.State(still)
        if (st.width && st.height && st.width > 0) aspect = st.height / st.width
      }

      let w = Math.min(530, Math.max(200, side - 28 + 50))
      if (height > 0) {
        const maxH = Math.max(120, height - TOP - EDGE)
        if (w * aspect > maxH) w = Math.floor(maxH / aspect)
      }
      const h = Math.round(w * aspect)

      const version = [
        cfg.mode,
        useVideo ? `${videoStatus}:${still ?? "none"}` : `${stillStatus}:${still ?? "none"}`,
        shownState,
        black.toFixed(3),
        route.kind,
        w,
        h,
        sidePanel,
        changed.Version(),
      ].join(":")

      const children: any[] = [
        useVideo
          ? ui.video({
              key: "art",
              video,
              w,
              h,
              fit: "cover",
              radius: 12,
              playing: true,
              muted: true,
              loop: true,
            })
          : ui.image({
              key: "art",
              image: still,
              w,
              h,
              fit: "cover",
              radius: 12,
              label: shownState || "Motoko Kusanagi",
            }),
      ]
      if (black > 0) {
        children.push(
          ui.box(
            {
              key: "fade",
              pin: { left: 0, top: 0 },
              w,
              h,
              fill: "#000000",
              opacity: black,
              disabled: true,
            },
            [],
          ),
        )
      }

      return view.Memo("motoko-overlay-art", version, () =>
        ui.box(
          {
            key: "motoko-companion",
            pin: { left: EDGE, top: TOP },
            w,
            h,
            opacity: 0.9,
            radius: 12,
            clip: 12,
            disabled: true,
          },
          children,
        ),
      )
    },
  })
})
