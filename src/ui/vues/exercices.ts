import { EXERCICES } from '../../content/exercices';
import { exerciceReussi, reinitialiser } from '../progression';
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

  const raz = document.createElement('button');
  raz.type = 'button';
  raz.className = 'discret';
  raz.textContent = 'Effacer ma progression';
  raz.addEventListener('click', () => { reinitialiser(); vueExercices(racine); });
  racine.append(raz);
}
