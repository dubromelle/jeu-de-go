import { creerPartieCourse, type Course } from '../../content/courses';
import { groupeDe } from '../../engine/groupe';
import { simulerCourse } from '../../engine/course';
import type { Couleur, Position } from '../../engine/types';
import { pierresPrises, type PierrePrise } from '../effets';
import { dessinerGoban } from '../goban';
import { jouerSon } from '../sons';
import { exerciceReussi, marquerErreur, marquerExercice } from '../progression';

const DELAI_COUP_MS = 800;
const nom = (c: Couleur): string => (c === 'noir' ? 'Noir' : 'Blanc');

/**
 * Une course de libertés : l'élève compte les libertés, désigne le gagnant, puis peut rejouer
 * la course coup par coup (le moteur joue les deux camps).
 */
export function creerWidgetCourse(c: Course, surReussite?: () => void): HTMLElement {
  const boite = document.createElement('section');
  boite.className = 'exercice tactique course';
  boite.dataset.exercice = c.id;

  let partie = creerPartieCourse(c);
  let reperes: Position[] = [];
  let fantomes: PierrePrise[] = [];
  let dernier: Position | undefined;
  let repondu = false;
  let reussi = exerciceReussi(c.id);
  let minuterie: ReturnType<typeof setTimeout> | undefined;

  const titre = document.createElement('h3');
  const theme = document.createElement('p');
  theme.className = 'theme';
  theme.textContent = 'Course de libertés';
  const consigne = document.createElement('p');
  consigne.className = 'consigne';
  consigne.textContent = c.consigne;
  const zone = document.createElement('div');
  zone.className = 'zone-goban';
  const retour = document.createElement('p');
  retour.className = 'retour';
  retour.setAttribute('role', 'status');
  const boutons = document.createElement('div');
  boutons.className = 'boutons';

  const reponses = [bouton('Noir gagne', () => repondre('noir')), bouton('Blanc gagne', () => repondre('blanc'))];
  const btnIndice = bouton('Indice', () => { retour.className = 'retour info'; retour.textContent = c.indice; });
  const btnVoir = bouton('Voir la course', rejouer);
  const btnRecommencer = bouton('Recommencer', recommencer);
  boutons.append(...reponses, btnIndice, btnVoir, btnRecommencer);

  function mettreTitre(): void {
    titre.textContent = `${reussi ? '✓ ' : ''}${c.titre}`;
  }

  function liberteDe(pos: Position): Position[] {
    return groupeDe(partie.plateau, pos)?.libertes ?? [];
  }

  function repondre(choix: Couleur): void {
    if (repondu) return;
    repondu = true;
    reperes = [...liberteDe(c.noir), ...liberteDe(c.blanc)];
    const bon = choix === c.gagnant;
    retour.className = bon ? 'retour ok' : 'retour ko';
    retour.textContent = `${bon ? 'Bravo !' : `Non, c'est ${nom(c.gagnant)} qui gagne.`} ${c.explication} Les points rouges sont les libertés de départ.`;
    jouerSon(bon ? 'reussite' : 'erreur');
    if (!bon && !reussi) { marquerErreur(c.id); surReussite?.(); }
    if (bon && !reussi) {
      reussi = true;
      marquerExercice(c.id);
      mettreTitre();
      surReussite?.();
    }
    dessiner();
  }

  function recommencer(): void {
    clearTimeout(minuterie);
    partie = creerPartieCourse(c);
    reperes = [];
    fantomes = [];
    dernier = undefined;
    repondu = false;
    retour.className = 'retour';
    retour.textContent = '';
    dessiner();
  }

  function rejouer(): void {
    clearTimeout(minuterie);
    partie = creerPartieCourse(c);
    reperes = [];
    fantomes = [];
    dernier = undefined;
    repondu = true;
    const { coups, gagnant } = simulerCourse(partie, c.noir, c.blanc, c.premier);
    let i = 0;
    const pas = (): void => {
      if (!boite.isConnected) return;
      const coup = coups[i];
      if (!coup) {
        retour.className = 'retour info';
        retour.textContent = `${nom(gagnant)} capture le groupe adverse en premier et gagne la course.`;
        return;
      }
      const avant = partie.plateau.copie();
      partie.jouer(coup.pos);
      dernier = coup.pos;
      fantomes = pierresPrises(avant, partie.plateau);
      retour.className = 'retour info';
      retour.textContent = `Coup ${i + 1} : ${nom(coup.joueur)} joue sur une liberté de l'adversaire.`;
      i += 1;
      dessiner();
      minuterie = setTimeout(pas, DELAI_COUP_MS);
    };
    pas();
  }

  function dessiner(): void {
    zone.replaceChildren(dessinerGoban(partie.plateau, undefined, { dernier, reperes, fantomes }));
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
