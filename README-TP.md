# TP BTS SIO 2 : un jeu de go en TypeScript et PWA

Branche `tp-etudiant` : le moteur de jeu est à écrire, les tests sont fournis. Le support de cours
interactif (fichier HTML distribué par l'enseignant) donne les consignes détaillées.

## Principe (développement piloté par les tests)
Chaque jalon a un fichier de tests. Il est **rouge** au départ : écrire le code jusqu'à ce qu'il devienne **vert**.

| Jalon | À écrire | Tests à faire passer |
|---|---|---|
| 1 | `src/engine/plateau.ts` et la pose d'une pierre dans `Partie.jouer` | `tests/jalon1-plateau.test.ts` |
| 2 | `src/engine/groupe.ts` | `tests/jalon2-groupe.test.ts` |
| 3 | captures et suicide dans `Partie.jouer` | `tests/jalon3-captures.test.ts` |
| 4 | ko et passe | `tests/jalon4-ko-passe.test.ts` |
| 5 | `src/engine/comptage.ts` et `Partie.score` | `tests/jalon5-comptage.test.ts` |
| 6 | lire et comprendre l'interface SVG fournie (`src/ui/`) | à jouer dans le navigateur |
| 7 | PWA : manifeste, service worker, balises, enregistrement | `tests/jalon7-pwa.test.ts` |

## Commandes
```
npm ci
npm test                                # tous les tests
npx vitest run tests/jalon2-groupe.test.ts   # un seul fichier
npm run dev                             # voir le résultat (http://localhost:5173)
npm run build && npm run preview        # tester la PWA (http://localhost:4173)
```

## Règles
- Le moteur (`src/engine/`) ne doit jamais utiliser `document` ni `window` : ESLint le vérifie (`npm run lint`).
- Un commit par jalon, message « Jalon N : ... ».
- Pas d'IA pour écrire le moteur (jalons 1 à 5). Pour la PWA et les améliorations : selon la consigne de l'enseignant.
- La CI GitHub est rouge tant que des tests échouent : c'est normal, elle passe au vert quand le travail est terminé.
