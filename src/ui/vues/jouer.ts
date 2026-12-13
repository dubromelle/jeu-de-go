import { MESSAGES_REFUS } from '../../content/messages';
import { Partie } from '../../engine/partie';
import { dessinerGoban } from '../goban';

let partie = new Partie(9);
let message = '';
let dernier: { x: number; y: number } | undefined;

export function vueJouer(racine: HTMLElement): void {
  const nom = (c: 'noir' | 'blanc') => (c === 'noir' ? 'Noir' : 'Blanc');
  racine.replaceChildren();

  const titre = document.createElement('h1');
  titre.textContent = 'Jouer à deux';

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
    message = r.ok ? '' : MESSAGES_REFUS[r.raison];
    if (r.ok) dernier = pos;
    vueJouer(racine);
  }, { dernier });

  const passer = document.createElement('button');
  passer.textContent = 'Passer';
  passer.disabled = partie.terminee;
  passer.addEventListener('click', () => {
    partie.passer();
    message = '';
    vueJouer(racine);
  });

  const nouvelle = document.createElement('button');
  nouvelle.textContent = 'Nouvelle partie';
  nouvelle.addEventListener('click', () => {
    partie = new Partie(9);
    message = '';
    dernier = undefined;
    vueJouer(racine);
  });

  const boutons = document.createElement('div');
  boutons.className = 'boutons';
  boutons.append(passer, nouvelle);

  racine.append(titre, etat, goban, info, boutons);
}
