import { EXERCICES } from '../../content/exercices';
import { PARCOURS } from '../../content/parcours';
import { exerciceReussi, reinitialiser } from '../progression';
import { creerWidgetTactique } from './widgetTactique';
import { creerWidgetExercice } from './widgetExercice';

export function vueExercices(racine: HTMLElement): void {
  racine.replaceChildren();
  const titre = document.createElement('h1');
  titre.textContent = 'Exercices';
  const bilan = document.createElement('p');
  bilan.className = 'intro';
  const maj = (): void => {
    const n = EXERCICES.filter((e) => exerciceReussi(e.id)).length;
    bilan.textContent = `Cliquez sur l'intersection qui répond à la consigne. Réussis : ${n} sur ${EXERCICES.length}.`;
  };
  maj();
  racine.append(titre, bilan);

  const grille = document.createElement('div');
  grille.className = 'grille-exercices';
  for (const ex of EXERCICES) grille.append(creerWidgetExercice(ex, maj));
  racine.append(grille);

  // Parcours avancé : tactique à plusieurs coups, l'ordinateur répond.
  const titreAvance = document.createElement('h2');
  titreAvance.textContent = 'Parcours avancé';
  const introAvance = document.createElement('p');
  introAvance.className = 'intro';
  const majAvance = (): void => {
    const n = PARCOURS.filter((t) => exerciceReussi(t.id)).length;
    introAvance.textContent = `Ici, l'ordinateur répond à chaque coup avec la meilleure défense (ou attaque). Pour réussir, évitez les pièges classiques. Réussis : ${n} sur ${PARCOURS.length}.`;
  };
  majAvance();
  racine.append(titreAvance, introAvance);
  for (const niveau of [1, 2] as const) {
    const h = document.createElement('h3');
    h.className = 'niveau-titre';
    h.textContent = niveau === 1 ? 'Niveau 1 : attaquer du bon côté et tendre un filet' : 'Niveau 2 : fuir et déjouer les pièges';
    racine.append(h);
    for (const t of PARCOURS.filter((x) => x.niveau === niveau)) racine.append(creerWidgetTactique(t, majAvance));
  }

  const raz = document.createElement('button');
  raz.type = 'button';
  raz.className = 'discret';
  raz.textContent = 'Effacer ma progression';
  raz.addEventListener('click', () => { reinitialiser(); vueExercices(racine); });
  racine.append(raz);
}
