import './style.css';
import { Partie, type RaisonRefus } from '../engine/partie';
import { dessinerGoban } from './goban';

const MESSAGES: Record<RaisonRefus, string> = {
  'hors-plateau': 'Ce point est hors du plateau.',
  'case-occupee': 'Cette intersection est déjà occupée.',
  suicide: 'Coup interdit : la pierre n\'aurait aucune liberté (suicide).',
  ko: 'Coup interdit : ko, cela recréerait une position déjà vue.',
  'partie-terminee': 'La partie est terminée.',
};

const racine = document.getElementById('app')!;
let partie = new Partie(9);
let message = '';

function afficher(): void {
  const nom = (c: 'noir' | 'blanc') => (c === 'noir' ? 'Noir' : 'Blanc');
  racine.replaceChildren();

  const titre = document.createElement('h1');
  titre.textContent = 'Jeu de Go';

  const etat = document.createElement('p');
  etat.className = 'etat';
  if (partie.terminee) {
    const s = partie.score();
    etat.textContent = `Partie terminée. Noir ${s.noir} – Blanc ${s.blanc} (komi ${s.komi} inclus). ` +
      `${nom(s.gagnant)} gagne de ${s.ecart} points.`;
  } else {
    etat.textContent = `Au tour de ${nom(partie.joueurCourant)}. ` +
      `Prisonniers : Noir ${partie.captures.noir}, Blanc ${partie.captures.blanc}.`;
  }

  const info = document.createElement('p');
  info.className = 'message';
  info.setAttribute('role', 'status');
  info.textContent = message;

  const goban = dessinerGoban(partie.plateau, (pos) => {
    const r = partie.jouer(pos);
    message = r.ok ? '' : MESSAGES[r.raison];
    afficher();
  });

  const passer = document.createElement('button');
  passer.textContent = 'Passer';
  passer.disabled = partie.terminee;
  passer.addEventListener('click', () => {
    partie.passer();
    message = '';
    afficher();
  });

  const nouvelle = document.createElement('button');
  nouvelle.textContent = 'Nouvelle partie';
  nouvelle.addEventListener('click', () => {
    partie = new Partie(9);
    message = '';
    afficher();
  });

  const boutons = document.createElement('div');
  boutons.className = 'boutons';
  boutons.append(passer, nouvelle);

  racine.append(titre, etat, goban, info, boutons);
}

afficher();

// PWA : le service worker permet l'installation et l'usage hors connexion.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Service worker non enregistré', e));
}
