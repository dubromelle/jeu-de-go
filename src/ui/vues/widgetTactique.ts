import { creerPartieTactique, problemeDe, type Tactique } from '../../content/parcours';
import { MESSAGES_REFUS } from '../../content/messages';
import { coupsGagnants, reponseAdverse } from '../../engine/solveur';
import type { Position } from '../../engine/types';
import { pierresPrises, type PierrePrise } from '../effets';
import { dessinerGoban } from '../goban';
import { jouerSon } from '../sons';
import { exerciceReussi, marquerErreur, marquerExercice } from '../progression';

const egal = (a: Position, b: Position): boolean => a.x === b.x && a.y === b.y;
const DELAI_REPONSE_MS = 600;

/**
 * Un problème de tactique à plusieurs coups : l'élève joue, l'ordinateur répond avec la meilleure
 * défense (ou attaque), et le solveur du moteur juge chaque coup.
 */
export function creerWidgetTactique(t: Tactique, surReussite?: () => void): HTMLElement {
  const boite = document.createElement('section');
  boite.className = 'exercice tactique';
  boite.dataset.exercice = t.id;

  let partie = creerPartieTactique(t);
  /** Coups de l'attaquant qui restent à jouer. */
  let restants = t.profondeur;
  /** Coups déjà joués par l'élève. */
  let joues = 0;
  let fini: 'succes' | 'echec' | null = null;
  let attente = false;
  let dernier: Position | undefined;
  let fantomes: PierrePrise[] = [];
  let reperes: Position[] = [];
  let reussi = exerciceReussi(t.id);

  const titre = document.createElement('h3');
  const theme = document.createElement('p');
  theme.className = 'theme';
  theme.textContent = t.theme;
  const consigne = document.createElement('p');
  consigne.className = 'consigne';
  consigne.textContent = t.consigne;
  const zone = document.createElement('div');
  zone.className = 'zone-goban';
  const retour = document.createElement('p');
  retour.className = 'retour';
  retour.setAttribute('role', 'status');
  const boutons = document.createElement('div');
  boutons.className = 'boutons';

  const btnIndice = bouton('Indice', () => { retour.className = 'retour info'; retour.textContent = t.indice; });
  const btnSolution = bouton('Voir la solution', () => {
    reperes = t.solutions;
    retour.className = 'retour info';
    retour.textContent = t.explication;
    dessiner();
  });
  const btnRecommencer = bouton('Recommencer', () => {
    partie = creerPartieTactique(t);
    restants = t.profondeur;
    joues = 0;
    fini = null;
    attente = false;
    dernier = undefined;
    fantomes = [];
    reperes = [];
    retour.textContent = '';
    retour.className = 'retour';
    dessiner();
  });
  boutons.append(btnIndice, btnSolution, btnRecommencer);

  function mettreTitre(): void {
    titre.textContent = `${reussi ? '✓ ' : ''}${t.titre}`;
    const niveau = document.createElement('span');
    niveau.className = `niveau n${t.niveau}`;
    niveau.textContent = t.role === 'attaquant' ? (t.niveau === 3 ? 'Tuer' : 'Attaque') : t.niveau === 3 ? 'Vivre' : 'Défense';
    titre.append(' ', niveau);
  }

  function jouerEtNoter(pos: Position | null): void {
    const avant = partie.plateau.copie();
    if (pos) {
      partie.jouer(pos);
      dernier = pos;
    } else {
      partie.passer();
    }
    fantomes = pierresPrises(avant, partie.plateau);
  }

  const cibleCapturee = (): boolean => partie.plateau.lire(t.cible) === null;

  function terminer(resultat: 'succes' | 'echec', message: string): void {
    fini = resultat;
    retour.className = resultat === 'succes' ? 'retour ok' : 'retour ko';
    retour.textContent = message;
    jouerSon(resultat === 'succes' ? 'reussite' : 'erreur');
    if (resultat === 'echec' && !reussi) { marquerErreur(t.id); surReussite?.(); }
    if (resultat === 'succes' && !reussi) {
      reussi = true;
      marquerExercice(t.id);
      mettreTitre();
      surReussite?.();
    }
  }

  function clic(pos: Position): void {
    if (fini || attente) return;
    if (partie.plateau.lire(pos) !== null) {
      retour.className = 'retour ko';
      retour.textContent = MESSAGES_REFUS['case-occupee'];
      return;
    }
    const gagnants = coupsGagnants(partie, problemeDe(t, restants), t.role);
    const bon = gagnants.some((g) => egal(g, pos));
    const essai = partie.copie();
    const r = essai.jouer(pos);
    if (!r.ok) {
      retour.className = 'retour ko';
      retour.textContent = MESSAGES_REFUS[r.raison];
      return;
    }
    jouerEtNoter(pos);
    reperes = [];

    if (t.role === 'attaquant') {
      if (cibleCapturee()) {
        terminer('succes', `Bravo : la pierre est capturée. ${t.explication}`);
        dessiner();
        return;
      }
      // L'ordinateur défend, avec le meilleur coup.
      const rep = reponseAdverse(partie, problemeDe(t, restants), 'attaquant', restants - 1);
      restants -= 1;
      attendreReponse(rep, () => {
        if (!bon) echouer(pos);
        else if (cibleCapturee()) terminer('succes', `Bravo : la pierre est capturée. ${t.explication}`);
        else {
          retour.className = 'retour info';
          retour.textContent = 'Bien joué. Continuez : cherchez le coup suivant.';
        }
      });
    } else {
      if (cibleCapturee()) {
        echouer(pos);
        dessiner();
        return;
      }
      // L'ordinateur attaque, avec le meilleur coup.
      const rep = reponseAdverse(partie, problemeDe(t, restants), 'defenseur', restants);
      restants -= 1;
      joues += 1;
      attendreReponse(rep, () => {
        if (cibleCapturee() || !bon) echouer(pos);
        else if (restants <= 0 || joues >= (t.manches ?? t.profondeur)) terminer('succes', `Bravo : ${t.niveau === 3 ? 'votre groupe est vivant' : 'votre pierre est sauvée'}. ${t.explication}`);
        else {
          retour.className = 'retour info';
          retour.textContent = 'Bien joué. Continuez à défendre.';
        }
      });
    }
    dessiner();
  }

  /** Affiche d'abord le coup de l'élève, puis, après une courte pause, la réponse de l'ordinateur. */
  function attendreReponse(rep: Position | null, apres: () => void): void {
    attente = true;
    retour.className = 'retour attente';
    retour.textContent = 'L\'ordinateur répond…';
    setTimeout(() => {
      if (!boite.isConnected) return;
      jouerEtNoter(rep);
      attente = false;
      apres();
      dessiner();
    }, DELAI_REPONSE_MS);
  }

  function echouer(pos: Position): void {
    const piege = t.pieges.find((p) => egal(p.pos, pos));
    const texte = piege
      ? piege.texte
      : 'Ce coup ne suffit pas : l\'adversaire s\'en sort ou vous capture. Regardez bien où mène chaque sortie.';
    terminer('echec', `${texte} Cliquez sur « Recommencer » pour réessayer.`);
  }

  function dessiner(): void {
    zone.replaceChildren(dessinerGoban(partie.plateau, clic, { dernier, reperes, fantomes }));
  }

  mettreTitre();
  dessiner();
  boite.append(titre, theme, consigne, zone, retour, boutons);
  return boite;
}

function bouton(texte: string, action: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texte;
  b.addEventListener('click', action);
  return b;
}
