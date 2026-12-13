import { adversaire } from '../engine/types';

// Interface minimale : sera remplacée par le goban SVG à l'étape 2.
const app = document.getElementById('app');
if (app) {
  app.textContent = `Jeu de Go : le noir joue en premier, puis ${adversaire('noir')}.`;
}
