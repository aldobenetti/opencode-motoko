# Convenzioni di progetto

- La configurazione vive in `CONFIG` dentro `init.ts`; i file di backup e i log di sviluppo non vanno versionati (vedi `.gitignore`).
- Prima di pubblicare o pushare su GitHub, verificare che la dev mode sia disattivata (`node tools/devmode.js off`): `capabilities = []` in `plugin.toml` e `dev.enabled` a `false` in `init.ts`.