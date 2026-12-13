import { creerPartie, evaluer, type Exercice } from '../../content/exercices';
import type { Position } from '../../engine/types';
import { dessinerGoban } from '../goban';
import { jouerSon } from '../sons';
import { exerciceReussi, marquerErreur, marquerExercice } from '../progression';

const NIVEAUX = { 1: 'Découverte', 2: 'Application', 3: 'Réflexion' } as const;

/** Un exercice interactif : le goban, la consigne, l'indice, la solution. Le moteur juge les coups. */
export function creerWidgetExercice(ex: Exercice, surReussite?: () => void): HTMLElement {
  const boite = document.createElement('section');
  boite.className = 'exercice';
  boite.dataset.exercice = ex.id;

  let plateau = creerPartie(ex).plateau;
  let reperes: Position[] = [];
  let dernier: Position | undefined;
  let reussi = exerciceReussi(ex.id);

  const titre = document.createElement('h3');
  const consigne = document.createElement('p');
  consigne.className = 'consigne';
  consigne.textContent = ex.consigne;
  const zone = document.createElement('div');
  zone.className = 'zone-goban';
  const retour = document.createElement('p');
  retour.className = 'retour';
  retour.setAttribute('role', 'status');
  const boutons = document.createElement('div');
  boutons.className = 'boutons';

  const btnIndice = bouton('Indice', () => { retour.className = 'retour info'; retour.textContent = ex.indice; });
  const btnSolution = bouton('Voir la solution', () => {
    reperes = ex.solutions;
    retour.className = 'retour info';
    retour.textContent = ex.explication;
    dessiner();
  });
  const btnRecommencer = bouton('Recommencer', () => {
    plateau = creerPartie(ex).plateau;
    reperes = [];
    dernier = undefined;
    retour.textContent = '';
    retour.className = 'retour';
    dessiner();
  });
  boutons.append(btnIndice, btnSolution, btnRecommencer);

  function mettreTitre(): void {
    titre.textContent = `${reussi ? '✓ ' : ''}${ex.titre}`;
    const niveau = document.createElement('span');
    niveau.className = `niveau n${ex.niveau}`;
    niveau.textContent = NIVEAUX[ex.niveau];
    titre.append(' ', niveau);
  }

  function clic(pos: Position): void {
    const v = evaluer(ex, pos);
    if (v.ok) {
      const partie = creerPartie(ex);
      partie.jouer(pos);
      plateau = partie.plateau;
      dernier = pos;
      retour.className = 'retour ok';
      retour.textContent = `${v.message} ${ex.explication}`;
      jouerSon('reussite');
      if (!reussi) {
        reussi = true;
        marquerExercice(ex.id);
        mettreTitre();
        surReussite?.();
      }
    } else {
      retour.className = 'retour ko';
      retour.textContent = v.message;
      jouerSon('erreur');
      if (!reussi) { marquerErreur(ex.id); surReussite?.(); }
    }
    dessiner();
  }

  function dessiner(): void {
    zone.replaceChildren(dessinerGoban(plateau, clic, { reperes, dernier }));
  }

  mettreTitre();
  dessiner();
  boite.append(titre, consigne, zone, retour, boutons);
  return boite;
}

function bouton(texte: string, action: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texte;
  b.addEventListener('click', action);
  return b;
}
