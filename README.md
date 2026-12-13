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

## Jalons (étape 2)
Chaque jalon est un commit étiqueté : `tp-01` plateau, `tp-02` groupes et libertés, `tp-03` captures et suicide,
`tp-04` ko et passe, `tp-05` comptage, `tp-06` interface SVG, `tp-07` PWA.
`git checkout tp-03` pour voir le projet à ce stade.

## Installer sur téléphone (PWA)
Une fois publiée sur GitHub Pages (ou servie en HTTPS), ouvrir l'adresse dans Safari (iOS) ou Chrome (Android),
puis « Sur l'écran d'accueil » / « Installer l'application ». Le service worker n'est actif que dans la version
construite (`npm run build && npm run preview`), pas avec `npm run dev`.
