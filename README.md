# Jeu de Go

Application pour apprendre le jeu de go (TypeScript, PWA).

- `src/engine/` : moteur de jeu pur (règles, IA), sans aucune dépendance au navigateur
- `src/ui/` : interface (affichage et clics uniquement)
- `tests/` : tests Vitest du moteur

## Commandes
```
npm ci          # installer
npm run dev     # serveur de développement
npm test        # tests
npm run lint    # analyse du code
npm run build   # build de production (dossier dist/)
```

## CI/CD
- `ci.yml` : lint + tests + build à chaque push et pull request.
- `deploy.yml` : publication sur GitHub Pages à chaque fusion sur `main` (dépôt public requis).
