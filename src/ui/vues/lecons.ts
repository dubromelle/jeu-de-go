import { EXERCICES } from '../../content/exercices';
import { LECONS } from '../../content/lecons';
import { Plateau } from '../../engine/plateau';
import { dessinerGoban } from '../goban';
import { leconLue, marquerLecon } from '../progression';
import { creerWidgetExercice } from './widgetExercice';

export function vueLecons(racine: HTMLElement): void {
  racine.replaceChildren();
  const titre = document.createElement('h1');
  titre.textContent = 'Apprendre les règles';
  const intro = document.createElement('p');
  intro.className = 'intro';
  intro.textContent = 'Sept petites leçons pour découvrir le go pas à pas. Dépliez une leçon, lisez-la, puis essayez les exercices.';
  racine.append(titre, intro);

  for (const [i, lecon] of LECONS.entries()) {
    const d = document.createElement('details');
    d.className = 'lecon';
    d.id = `lecon-${lecon.id}`;
    const resume = document.createElement('summary');
    const maj = (): void => { resume.textContent = `${leconLue(lecon.id) ? '✓ ' : ''}${i + 1}. ${lecon.titre} : ${lecon.resume}`; };
    maj();
    d.append(resume);

    for (const texte of lecon.paragraphes) {
      const p = document.createElement('p');
      p.textContent = texte;
      d.append(p);
    }
    if (lecon.figure) {
      const fig = document.createElement('figure');
      fig.append(dessinerGoban(Plateau.depuisTexte(lecon.figure.lignes), undefined, { reperes: lecon.figure.reperes }));
      const leg = document.createElement('figcaption');
      leg.textContent = lecon.figure.legende;
      fig.append(leg);
      d.append(fig);
    }
    for (const id of lecon.exercices) {
      const ex = EXERCICES.find((e) => e.id === id);
      if (ex) d.append(creerWidgetExercice(ex));
    }
    const lue = document.createElement('button');
    lue.type = 'button';
    lue.className = 'primaire';
    lue.textContent = 'J\'ai compris cette leçon';
    lue.addEventListener('click', () => { marquerLecon(lecon.id); maj(); });
    d.append(lue);
    racine.append(d);
  }
}
