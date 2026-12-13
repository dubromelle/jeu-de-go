import { MESSAGES_REFUS } from '../../content/messages';
import { HANDICAP_MAX } from '../../engine/handicap';
import { NIVEAUX, type Niveau } from '../../engine/ia';
import { groupeDe } from '../../engine/groupe';
import { compterAvecMortes } from '../../engine/mortes';
import { Partie } from '../../engine/partie';
import type { Couleur, Position } from '../../engine/types';
import { lancerConfettis, pierresPrises, type PierrePrise } from '../effets';
import { dessinerGoban } from '../goban';
import { annuler, demanderCoup, demanderMortes } from '../ordinateur';
import { ecrireSauvegarde, lireSauvegarde } from '../sauvegarde';
import { jouerSon } from '../sons';

type Mode = 'deux' | 'ordi';

/** Nombre de pierres de handicap de Noir (0 = partie normale ; avec handicap, Blanc joue en premier, sans komi). */
let handicap = 0;
let partie = Partie.avecHandicap(0);
/** Message sous le plateau : refus d'un coup, capture, ou information de l'ordinateur. */
let info: { texte: string; genre: 'refus' | 'capture' | 'info' } | null = null;
/** Effets à jouer une seule fois, au prochain dessin (pierres prises, pierre posée, compteur qui monte). */
let effet: { fantomes: PierrePrise[]; neuve: Position | null; rebond: Couleur | null } | null = null;
/** Les confettis ne sont lancés qu'une fois par partie. */
let celebre = false;
/** Délai minimal avant le coup de l'ordinateur : on a le temps de voir ce qu'on vient de jouer. */
const PAUSE_ORDINATEUR_MS = 900;
let dernier: Position | undefined;
let mode: Mode = 'deux';
let niveau: Niveau = 'moyen';
/** Couleur de l'humain contre l'ordinateur. */
let humain: Couleur = 'noir';
let reflexion = false;
/** Nombre de passes de l'humain dans cette partie : à la 2e, l'ordinateur accepte de terminer. */
let passesHumain = 0;
/** Tous les coups de la partie (`null` = passe) : sert à la sauvegarde et à l'annulation. */
let coups: (Position | null)[] = [];

/** Le coup numéro i (à partir de 0) : les joueurs alternent, Blanc commence quand Noir a un handicap. */
const joueurDuCoup = (i: number): Couleur => ((i % 2 === 0) === (handicap === 0) ? 'noir' : 'blanc');

/** Reprend la partie sauvegardée dans le navigateur, si elle existe et reste valide. */
function reprendreSauvegarde(): void {
  const s = lireSauvegarde();
  if (!s || !NIVEAUX.some((n) => n.id === s.niveau)) return;
  try {
    handicap = s.handicap;
    const reprise = Partie.depuisCoups(s.coups, s.handicap);
    partie = reprise;
    coups = s.coups;
    mode = s.mode;
    niveau = s.niveau;
    humain = s.humain;
    passesHumain = s.mode === 'ordi' ? s.coups.filter((c, i) => c === null && joueurDuCoup(i) === s.humain).length : 0;
    dernier = [...s.coups].reverse().find((c) => c !== null) ?? undefined;
    info = { texte: 'Votre partie en cours a été reprise.', genre: 'info' };
  } catch {
    handicap = 0; /* sauvegarde incohérente : on repart d'une partie neuve */
  }
}
reprendreSauvegarde();

/** Le joueur courant passe : la passe est aussi mémorisée dans la liste des coups. */
function passerPartie(): void {
  partie.passer();
  coups.push(null);
}

/** Annuler est possible s'il reste un coup de l'humain (ou de l'un des deux joueurs à deux). */
const peutAnnuler = (): boolean => coups.some((_, i) => mode === 'deux' || joueurDuCoup(i) === humain);

/** Revient avant le dernier coup de l'humain (et avant la réponse de l'ordinateur, s'il y en a une). */
function annulerDernierCoup(racine: HTMLElement): void {
  if (!peutAnnuler()) return;
  annuler();
  reflexion = false;
  let retire: Couleur;
  do {
    retire = joueurDuCoup(coups.length - 1);
    coups = coups.slice(0, -1);
  } while (mode === 'ordi' && retire !== humain);
  partie = Partie.depuisCoups(coups, handicap);
  passesHumain = mode === 'ordi' ? coups.filter((c, i) => c === null && joueurDuCoup(i) === humain).length : 0;
  dernier = [...coups].reverse().find((c) => c !== null) ?? undefined;
  info = { texte: 'Coup annulé.', genre: 'info' };
  effet = null;
  celebre = false;
  marquage = null;
  vueJouer(racine);
}

/** Fin de partie : les joueurs désignent les pierres mortes avant de compter. */
interface Marquage {
  /** Une pierre par groupe mort (la proposition de l'ordinateur, corrigée par le joueur). */
  morts: Position[];
  calcul: boolean;
  confirme: boolean;
}
let marquage: Marquage | null = null;

/** Joue un coup, mémorise les effets visuels (captures, pierre posée) et le message. */
function appliquerCoup(pos: Position, qui: string): ReturnType<Partie['jouer']> {
  const joueur = partie.joueurCourant;
  const avant = partie.plateau.copie();
  const r = partie.jouer(pos);
  if (!r.ok) return r;
  coups.push(pos);
  dernier = pos;
  const prises = pierresPrises(avant, partie.plateau);
  jouerSon(prises.length > 0 ? 'capture' : 'pose');
  effet = { fantomes: prises, neuve: pos, rebond: prises.length > 0 ? joueur : null };
  info = prises.length > 0
    ? { texte: `${qui} capture ${prises.length} pierre${prises.length > 1 ? 's' : ''} !`, genre: 'capture' }
    : null;
  return r;
}

const nom = (c: Couleur): string => (c === 'noir' ? 'Noir' : 'Blanc');

function tourOrdinateur(): boolean {
  return mode === 'ordi' && !partie.terminee && partie.joueurCourant !== humain;
}

/** Si c'est à l'ordinateur de jouer, on lui demande son coup puis on rafraîchit l'écran. */
function faireJouerOrdinateur(racine: HTMLElement): void {
  if (!tourOrdinateur() || reflexion) return;
  // L'humain a passé pour la 2e fois : il estime la partie finie, l'ordinateur s'y range.
  if (partie.passesEnCours === 1 && passesHumain >= 2) {
    passerPartie();
    info = { texte: 'L\'ordinateur passe aussi : la partie est terminée.', genre: 'info' };
    if (racine.querySelector('.reglages')) vueJouer(racine);
    return;
  }
  reflexion = true;
  const concernee = partie;
  const pause = new Promise<void>((ok) => setTimeout(ok, PAUSE_ORDINATEUR_MS));
  Promise.all([demanderCoup(partie, niveau), pause])
    .then(([d]) => {
      if (concernee !== partie) return; // une nouvelle partie a été lancée entre-temps
      reflexion = false;
      if (d.type === 'passe') {
        passerPartie();
        info = { texte: 'L\'ordinateur passe.', genre: 'info' };
      } else {
        const r = appliquerCoup(d.pos, 'L\'ordinateur');
        if (!r.ok) {
          passerPartie();
          info = { texte: 'L\'ordinateur a proposé un coup refusé : il passe.', genre: 'info' };
        }
      }
      // On ne redessine que si l'élève est encore sur la page « Jouer ».
      if (racine.querySelector('.reglages')) vueJouer(racine);
    })
    .catch(() => {
      reflexion = false;
      info = { texte: 'Le calcul de l\'ordinateur a échoué.', genre: 'refus' };
      if (racine.querySelector('.reglages')) vueJouer(racine);
    });
}

function nouvellePartie(racine: HTMLElement): void {
  annuler();
  reflexion = false;
  partie = Partie.avecHandicap(handicap);
  coups = [];
  info = null;
  effet = null;
  celebre = false;
  dernier = undefined;
  passesHumain = 0;
  marquage = null;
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

const memeGroupe = (plateau: Partie['plateau'], a: Position, b: Position): boolean =>
  groupeDe(plateau, a)?.pierres.some((p) => p.x === b.x && p.y === b.y) ?? false;

/** Bascule le groupe cliqué entre « vivant » et « mort ». */
function basculerGroupe(pos: Position): void {
  if (!marquage || marquage.confirme || partie.plateau.lire(pos) === null) return;
  const deja = marquage.morts.find((m) => memeGroupe(partie.plateau, m, pos));
  marquage.morts = deja ? marquage.morts.filter((m) => m !== deja) : [...marquage.morts, pos];
}

/** Lance une seule fois la proposition automatique quand la partie vient de se terminer. */
function lancerMarquage(racine: HTMLElement): void {
  if (marquage) return;
  marquage = { morts: [], calcul: true, confirme: false };
  const concernee = partie;
  demanderMortes(partie)
    .then((morts) => {
      if (concernee !== partie || !marquage) return;
      marquage.morts = morts;
      marquage.calcul = false;
      if (racine.querySelector('.reglages')) vueJouer(racine);
    })
    .catch(() => {
      if (!marquage) return;
      marquage.calcul = false;
      if (racine.querySelector('.reglages')) vueJouer(racine);
    });
}

/** Grande carte de fin de partie : le vainqueur, l'écart, et un mot adapté à la situation. */
function carteVictoire(gagnant: Couleur, ecart: number): HTMLElement {
  const carte = document.createElement('section');
  carte.className = 'victoire';
  const titre = document.createElement('h2');
  const sous = document.createElement('p');
  if (ecart === 0) {
    titre.textContent = 'Égalité parfaite !';
    sous.textContent = 'Rien ne sépare les deux joueurs.';
  } else if (mode === 'deux') {
    titre.textContent = `${nom(gagnant)} gagne de ${ecart} points !`;
    sous.textContent = 'Bravo aux deux joueurs pour cette partie.';
  } else if (gagnant === humain) {
    const n = NIVEAUX.find((x) => x.id === niveau)?.nom ?? '';
    titre.textContent = `Bravo, vous gagnez de ${ecart} points !`;
    sous.textContent = `Vous avez battu l'ordinateur (niveau ${n}).`;
  } else {
    titre.textContent = `L'ordinateur gagne de ${ecart} points`;
    sous.textContent = 'Pas de souci : le go se maîtrise en rejouant. Une revanche ?';
  }
  const pierre = document.createElement('span');
  pierre.className = `pierre-carte grande ${gagnant}`;
  pierre.setAttribute('aria-hidden', 'true');
  carte.append(ecart === 0 ? '' : pierre, titre, sous);
  return carte;
}

export function vueJouer(racine: HTMLElement): void {
  racine.replaceChildren();
  ecrireSauvegarde({ mode, niveau, humain, handicap, coups });
  if (partie.terminee) lancerMarquage(racine);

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
      selecteur<Couleur>('Vous jouez', humain, [{ id: 'noir', nom: handicap > 0 ? 'Noir (handicap)' : 'Noir (commence)' }, { id: 'blanc', nom: handicap > 0 ? 'Blanc (commence)' : 'Blanc' }], (v) => { humain = v; nouvellePartie(racine); }),
    );
  }

  reglages.append(
    selecteur<string>('Handicap', String(handicap), [{ id: '0', nom: 'Aucun' }, ...[2, 3, 4, 5].filter((n) => n <= HANDICAP_MAX).map((n) => ({ id: String(n), nom: `${n} pierres` }))], (v) => { handicap = Number(v); nouvellePartie(racine); }),
  );

  const e = effet;
  effet = null;

  // Bandeau : une carte par joueur, celle du joueur dont c'est le tour est en surbrillance.
  const bandeau = document.createElement('div');
  bandeau.className = 'bandeau';
  for (const c of ['noir', 'blanc'] as Couleur[]) {
    const carte = document.createElement('div');
    carte.className = `carte-joueur ${c}`;
    const actif = !partie.terminee && partie.joueurCourant === c;
    if (actif) carte.classList.add('actif');
    const pierre = document.createElement('span');
    pierre.className = `pierre-carte ${c}`;
    pierre.setAttribute('aria-hidden', 'true');
    const qui = document.createElement('span');
    qui.className = 'qui';
    qui.textContent = `${nom(c)}${mode === 'ordi' ? (c === humain ? ' · vous' : ' · ordinateur') : ''}`;
    const prisonniers = document.createElement('span');
    prisonniers.className = 'prisonniers';
    if (e?.rebond === c) prisonniers.classList.add('rebond');
    prisonniers.textContent = `${partie.captures[c]} prisonnier${partie.captures[c] > 1 ? 's' : ''}`;
    carte.append(pierre, qui, prisonniers);
    bandeau.append(carte);
  }

  const etat = document.createElement('p');
  etat.className = 'etat';
  etat.setAttribute('role', 'status');
  let victoire: HTMLElement | null = null;
  if (partie.terminee && marquage && !marquage.confirme) {
    etat.textContent = marquage.calcul
      ? 'Partie terminée : l\'ordinateur cherche les pierres mortes…'
      : 'Partie terminée. Les pierres à point rouge sont mortes : cliquez sur un groupe pour le marquer ou le démarquer, puis confirmez.';
  } else if (partie.terminee && marquage) {
    const s = compterAvecMortes(partie.plateau, marquage.morts, partie.komi);
    etat.textContent = `Score final : Noir ${s.noir} – Blanc ${s.blanc} (komi ${s.komi} inclus)`;
    victoire = carteVictoire(s.gagnant, s.ecart);
    if (!celebre) {
      celebre = true;
      if (s.ecart > 0 && (mode === 'deux' || s.gagnant === humain)) {
        lancerConfettis();
        jouerSon('victoire');
      }
    }
  } else if (reflexion || tourOrdinateur()) {
    etat.textContent = 'L\'ordinateur réfléchit…';
    etat.classList.add('attente');
  } else {
    etat.textContent = `À ${nom(partie.joueurCourant)} de jouer${mode === 'ordi' ? ' (vous)' : ''}`;
  }

  const message = document.createElement('p');
  message.className = `message ${info?.genre ?? ''}`;
  message.setAttribute('role', 'status');
  message.textContent = info?.texte ?? '';
  message.hidden = !info;

  // Repères rouges : toutes les pierres des groupes marqués morts.
  const reperes: Position[] = [];
  if (marquage) {
    for (const m of marquage.morts) reperes.push(...(groupeDe(partie.plateau, m)?.pierres ?? []));
  }
  const goban = dessinerGoban(
    partie.plateau,
    (pos) => {
      if (partie.terminee) {
        basculerGroupe(pos);
        vueJouer(racine);
        return;
      }
      if (reflexion || (mode === 'ordi' && partie.joueurCourant !== humain)) return;
      const r = appliquerCoup(pos, nom(partie.joueurCourant));
      if (!r.ok) info = { texte: MESSAGES_REFUS[r.raison], genre: 'refus' };
      vueJouer(racine);
    },
    { dernier, reperes, fantomes: e?.fantomes, neuve: e?.neuve ?? undefined },
  );

  const passer = document.createElement('button');
  passer.textContent = 'Passer';
  passer.disabled = partie.terminee || reflexion;
  passer.hidden = partie.terminee;
  passer.addEventListener('click', () => {
    if (mode === 'ordi' && partie.joueurCourant !== humain) return;
    passerPartie();
    if (mode === 'ordi') passesHumain++;
    info = null;
    vueJouer(racine);
  });

  const retour = document.createElement('button');
  retour.textContent = 'Annuler le dernier coup';
  retour.disabled = !peutAnnuler();
  retour.addEventListener('click', () => annulerDernierCoup(racine));

  const nouvelle = document.createElement('button');
  nouvelle.textContent = 'Nouvelle partie';
  nouvelle.addEventListener('click', () => nouvellePartie(racine));

  const boutons = document.createElement('div');
  boutons.className = 'boutons';
  boutons.append(passer);
  if (partie.terminee && marquage && !marquage.calcul && !marquage.confirme) {
    const confirmer = document.createElement('button');
    confirmer.textContent = 'Confirmer et compter';
    confirmer.className = 'primaire';
    confirmer.addEventListener('click', () => {
      if (marquage) marquage.confirme = true;
      vueJouer(racine);
    });
    boutons.append(confirmer);
  }
  boutons.append(retour, nouvelle);

  racine.append(titre, reglages, bandeau, etat);
  if (victoire) racine.append(victoire);
  racine.append(goban, message, boutons);

  if (mode === 'ordi') {
    const desc = document.createElement('p');
    desc.className = 'intro';
    desc.textContent = NIVEAUX.find((n) => n.id === niveau)?.description ?? '';
    racine.append(desc);
  }
  faireJouerOrdinateur(racine);
}
