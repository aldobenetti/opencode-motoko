---
description: Attiva o disattiva il dev log del plugin Motoko (on/off)
---

Imposta il dev log del plugin Motoko eseguendo questo comando dalla root del progetto:

```bash
node tools/devmode.js $1
```

Regole:
- `$1` deve essere `on`, `off` oppure vuoto/`status`. Con un valore diverso non modificare nulla: mostra l'output dello script e spiega l'uso `/devmode on|off`.
- Lo script aggiorna solo `init.ts` (`CONFIG.dev.enabled`). Il log viene scritto nei file confinati del plugin (`thinking-simple.log`), quindi non servono capability e `plugin.toml` non viene toccato.
- In `on`: dev log attivo. In `off`: dev log disabilitato.
- Non modificare altri file e non toccare configurazioni globali.
- Riferisci in sintesi lo stato finale di `dev.enabled`, e ricorda di fare Reload del plugin in Desktop (Settings → Extensions → Plugins → Reload).
