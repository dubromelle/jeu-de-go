import { MESSAGES_REFUS } from '../../content/messages';
import { NIVEAUX, type Niveau } from '../../engine/ia';
import { Partie } from '../../engine/partie';
import type { Couleur, Position } from '../../engine/types';
import { dessinerGoban } from '../goban';
import { annuler, demanderCoup } from '../ordinateur';

type Mode = 'deux' | 'ordi';

let partie = new Partie(9);
let message = '';
let dernier: Position | undefined;
let mode: Mode = 'deux';
let niveau: Niveau = 'moyen';
/** Couleur de l'humain contre l'ordinateur. */
let humain: Couleur = 'noir';
let reflexion = false;
/** Nombre de passes de l'humain dans cette partie : à la 2e, l'ordinateur accepte de terminer. */
let passesHumain = 0;

const nom = (c: Couleur): string => (c === 'noir' ? 'Noir' : 'Blanc');

function tourOrdinateur(): boolean {
  return mode === 'ordi' && !partie.terminee && partie.joueurCourant !== humain;
}

/** Si c'est à l'ordinateur de jouer, on lui demande son coup puis on rafraîchit l'écran. */
function faireJouerOrdinateur(racine: HTMLElement): void {
  if (!tourOrdinateur() || reflexion) return;
  // L'humain a passé pour la 2e fois : il estime la partie finie, l'ordinateur s'y range.
  if (partie.passesEnCours === 1 && passesHumain >= 2) {
    partie.passer();
    message = 'L\'ordinateur passe aussi : la partie est terminée.';
    if (racine.querySelector('.reglages')) vueJouer(racine);
    return;
  }
  reflexion = true;
  const concernee = partie;
  demanderCoup(partie, niveau)
    .then((d) => {
      if (concernee !== partie) return; // une nouvelle partie a été lancée entre-temps
      reflexion = false;
      if (d.type === 'passe') {
        partie.passer();
        message = 'L\'ordinateur passe.';
      } else {
        const r = partie.jouer(d.pos);
        message = r.ok ? '' : 'L\'ordinateur a proposé un coup refusé : il passe.';
        if (r.ok) dernier = d.pos;
        else partie.passer();
      }
      // On ne redessine que si l'élève est encore sur la page « Jouer ».
      if (racine.querySelector('.reglages')) vueJouer(racine);
    })
    .catch(() => {
      reflexion = false;
      message = 'Le calcul de l\'ordinateur a échoué.';
      if (racine.querySelector('.reglages')) vueJouer(racine);
    });
}

function nouvellePartie(racine: HTMLElement): void {
  annuler();
  reflexion = false;
  partie = new Partie(9);
  message = '';
  dernier = undefined;
  passesHumain = 0;
  vueJouer(racine);
}

function selecteur<T extends string>(libelle: string, valeur: T, options: { id: T; nom: string }[], action: (v: T) => void): HTMLLabelElement {
  const l = document.createElement('label');
  l.className = 'choix';
  l.append(`${libelle} `);
  const s = document.createElement('select');
  for (const o of options) {
    const opt = document.createElement('option');
    opt.value = o.id;
    opt.textContent = o.nom;
    opt.selected = o.id === valeur;
    s.append(opt);
  }
  s.addEventListener('change', () => action(s.value as T));
  l.append(s);
  return l;
}

export function vueJouer(racine: HTMLElement): void {
  racine.replaceChildren();

  const titre = document.createElement('h1');
  titre.textContent = mode === 'deux' ? 'Jouer à deux' : 'Jouer contre l\'ordinateur';

  // Réglages : on les change entre deux parties (ils relancent une partie).
  const reglages = document.createElement('div');
  reglages.className = 'reglages';
  reglages.append(
    selecteur<Mode>('Mode', mode, [{ id: 'deux', nom: 'Deux joueurs' }, { id: 'ordi', nom: 'Contre l\'ordinateur' }], (v) => { mode = v; nouvellePartie(racine); }),
  );
  if (mode === 'ordi') {
    reglages.append(
      selecteur<Niveau>('Niveau', niveau, NIVEAUX, (v) => { niveau = v; nouvellePartie(racine); }),
      selecteur<Couleur>('Vous jouez', humain, [{ id: 'noir', nom: 'Noir (commence)' }, { id: 'blanc', nom: 'Blanc' }], (v) => { humain = v; nouvellePartie(racine); }),
    );
  }

  const etat = document.createElement('p');
  etat.className = 'etat';
  if (partie.terminee) {
    const s = partie.score();
    etat.textContent = `Partie terminée. Noir ${s.noir} – Blanc ${s.blanc} (komi ${s.komi} inclus). ${nom(s.gagnant)} gagne de ${s.ecart} points.`;
  } else if (reflexion) {
    etat.textContent = 'L\'ordinateur réfléchit…';
  } else {
    etat.textContent = `Au tour de ${nom(partie.joueurCourant)}${mode === 'ordi' ? (partie.joueurCourant === humain ? ' (vous)' : ' (ordinateur)') : ''}. Prisonniers : Noir ${partie.captures.noir}, Blanc ${partie.captures.blanc}.`;
  }

  const info = document.createElement('p');
  info.className = 'message';
  info.setAttribute('role', 'status');
  info.textContent = message;

  const goban = dessinerGoban(
    partie.plateau,
    (pos) => {
      if (reflexion || (mode === 'ordi' && partie.joueurCourant !== humain)) return;
      const r = partie.jouer(pos);
      message = r.ok ? '' : MESSAGES_REFUS[r.raison];
      if (r.ok) dernier = pos;
      vueJouer(racine);
    },
    { dernier },
  );

  const passer = document.createElement('button');
  passer.textContent = 'Passer';
  passer.disabled = partie.terminee || reflexion;
  passer.addEventListener('click', () => {
    if (mode === 'ordi' && partie.joueurCourant !== humain) return;
    partie.passer();
    if (mode === 'ordi') passesHumain++;
    message = '';
    vueJouer(racine);
  });

  const nouvelle = document.createElement('button');
  nouvelle.textContent = 'Nouvelle partie';
  nouvelle.addEventListener('click', () => nouvellePartie(racine));

  const boutons = document.createElement('div');
  boutons.className = 'boutons';
  boutons.append(passer, nouvelle);

  racine.append(titre, reglages, etat, goban, info, boutons);

  if (mode === 'ordi') {
    const desc = document.createElement('p');
    desc.className = 'intro';
    desc.textContent = NIVEAUX.find((n) => n.id === niveau)?.description ?? '';
    racine.append(desc);
  }
  faireJouerOrdinateur(racine);
}
