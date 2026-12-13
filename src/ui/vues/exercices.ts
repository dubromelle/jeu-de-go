import { EXERCICES } from '../../content/exercices';
import { COURSES } from '../../content/courses';
import { PARCOURS } from '../../content/parcours';
import { LECONS } from '../../content/lecons';
import { exerciceReussi, idsARevoir, leconLue, reinitialiser } from '../progression';
import { creerWidgetCourse } from './widgetCourse';
import { creerWidgetExercice } from './widgetExercice';
import { creerWidgetTactique } from './widgetTactique';

/** Les séries d'exercices proposées dans le menu. */
const SERIES = [
  { id: 'tous', nom: 'Tous les exercices' },
  { id: 'bases', nom: 'Bases (capture, atari, yeux)' },
  { id: 'avance1', nom: 'Avancé 1 : bon côté et filets' },
  { id: 'avance2', nom: 'Avancé 2 : fuites et pièges' },
  { id: 'avance3', nom: 'Avancé 3 : vie et mort' },
  { id: 'avance4', nom: 'Avancé 4 : courses de libertés' },
  { id: 'revoir', nom: 'À revoir (mes erreurs)' },
] as const;
type Serie = (typeof SERIES)[number]['id'];

let serie: Serie = 'tous';

const reussis = (ids: string[]): number => ids.filter(exerciceReussi).length;

export function vueExercices(racine: HTMLElement): void {
  racine.replaceChildren();
  const titre = document.createElement('h1');
  titre.textContent = 'Exercices';

  // Menu de choix de la série, avec la progression de chacune.
  const idsBases = EXERCICES.map((e) => e.id);
  const ids1 = PARCOURS.filter((t) => t.niveau === 1).map((t) => t.id);
  const ids2 = PARCOURS.filter((t) => t.niveau === 2).map((t) => t.id);
  const ids3 = PARCOURS.filter((t) => t.niveau === 3).map((t) => t.id);
  const ids4 = COURSES.map((x) => x.id);
  const idsSerie: Record<Serie, string[]> = { tous: [...idsBases, ...ids1, ...ids2, ...ids3, ...ids4], bases: idsBases, avance1: ids1, avance2: ids2, avance3: ids3, avance4: ids4, revoir: idsARevoir() };

  const libelle = (s: (typeof SERIES)[number]): string =>
    s.id === 'revoir' ? `${s.nom} (${idsARevoir().length})` : `${s.nom} (${reussis(idsSerie[s.id])}/${idsSerie[s.id].length})`;

  /** Tableau de bord : la progression de chaque série et des leçons. */
  const creerTableau = (): HTMLElement => {
    const t = document.createElement('section');
    t.className = 'tableau-progression';
    const h = document.createElement('h2');
    h.textContent = 'Ma progression';
    t.append(h);
    const ligne = (nomLigne: string, fait: number, total: number): void => {
      const l = document.createElement('div');
      l.className = 'ligne-progression';
      const n = document.createElement('span');
      n.textContent = nomLigne;
      const barre = document.createElement('progress');
      barre.max = total;
      barre.value = fait;
      const c = document.createElement('span');
      c.className = 'compte';
      c.textContent = `${fait}/${total}`;
      l.append(n, barre, c);
      t.append(l);
    };
    ligne('Leçons lues', LECONS.filter((x) => leconLue(x.id)).length, LECONS.length);
    for (const s of SERIES) if (s.id !== 'tous' && s.id !== 'revoir') ligne(s.nom, reussis(idsSerie[s.id]), idsSerie[s.id].length);
    const rev = document.createElement('p');
    rev.className = 'intro';
    const n = idsARevoir().length;
    rev.textContent = n === 0 ? 'Aucune erreur à revoir pour le moment.' : `${n} exercice${n > 1 ? 's' : ''} à revoir : choisissez la série « À revoir ».`;
    t.append(rev);
    return t;
  };
  let tableau = creerTableau();

  const menu = document.createElement('label');
  menu.className = 'choix';
  menu.append('Série ');
  const select = document.createElement('select');
  for (const s of SERIES) {
    const o = document.createElement('option');
    o.value = s.id;
    o.textContent = libelle(s);
    o.selected = s.id === serie;
    select.append(o);
  }
  select.addEventListener('change', () => {
    serie = select.value as Serie;
    vueExercices(racine);
  });
  menu.append(select);
  const reglages = document.createElement('div');
  reglages.className = 'reglages';
  reglages.append(menu);
  racine.append(titre, tableau, reglages);

  // Après chaque réussite, on met à jour les compteurs du menu sans redessiner les exercices.
  const majMenu = (): void => {
    [...select.options].forEach((o, i) => {
      o.textContent = libelle(SERIES[i]!);
    });
    idsSerie.revoir = idsARevoir();
    tableau.replaceWith((tableau = creerTableau()));
  };

  const montrer = (id: Exclude<Serie, 'tous'>): boolean => serie === 'tous' || serie === id;

  if (montrer('bases')) {
    const h = document.createElement('h2');
    h.textContent = 'Bases';
    const intro = document.createElement('p');
    intro.className = 'intro';
    intro.textContent = 'Cliquez sur l\'intersection qui répond à la consigne.';
    racine.append(h, intro);
    const grille = document.createElement('div');
    grille.className = 'grille-exercices';
    for (const ex of EXERCICES) grille.append(creerWidgetExercice(ex, majMenu));
    racine.append(grille);
  }

  // Parcours avancé : tactique à plusieurs coups, l'ordinateur répond.
  const avance: { id: 'avance1' | 'avance2' | 'avance3'; niveau: 1 | 2 | 3; titre: string }[] = [
    { id: 'avance1', niveau: 1, titre: 'Avancé 1 : attaquer du bon côté et tendre un filet' },
    { id: 'avance2', niveau: 2, titre: 'Avancé 2 : fuir et déjouer les pièges' },
    { id: 'avance3', niveau: 3, titre: 'Avancé 3 : vie et mort dans le coin' },
  ];
  let introAvance = false;
  for (const a of avance) {
    if (!montrer(a.id)) continue;
    if (!introAvance) {
      const p = document.createElement('p');
      p.className = 'intro';
      p.textContent = 'Ici, l\'ordinateur répond à chaque coup avec la meilleure défense (ou attaque). Pour réussir, évitez les pièges classiques.';
      racine.append(p);
      introAvance = true;
    }
    const h = document.createElement('h2');
    h.className = 'niveau-titre';
    h.textContent = a.titre;
    racine.append(h);
    for (const t of PARCOURS.filter((x) => x.niveau === a.niveau)) racine.append(creerWidgetTactique(t, majMenu));
  }

  if (montrer('avance4')) {
    const h = document.createElement('h2');
    h.className = 'niveau-titre';
    h.textContent = 'Avancé 4 : courses de libertés';
    const p = document.createElement('p');
    p.className = 'intro';
    p.textContent = 'Deux groupes voisins sans yeux se disputent leurs libertés. Comptez-les, tenez compte de qui joue en premier, puis désignez le gagnant.';
    racine.append(h, p);
    for (const c of COURSES) racine.append(creerWidgetCourse(c, majMenu));
  }

  if (serie === 'revoir') {
    const h = document.createElement('h2');
    h.textContent = 'À revoir';
    const p = document.createElement('p');
    p.className = 'intro';
    const lesIds = new Set(idsARevoir());
    p.textContent = lesIds.size === 0
      ? 'Bravo : aucune erreur en attente. Un exercice raté apparaît ici jusqu\'à ce que vous le réussissiez.'
      : 'Voici les exercices ratés et pas encore réussis depuis. Un exercice disparaît de cette liste dès que vous le réussissez.';
    racine.append(h, p);
    for (const ex of EXERCICES) if (lesIds.has(ex.id)) racine.append(creerWidgetExercice(ex, majMenu));
    for (const t of PARCOURS) if (lesIds.has(t.id)) racine.append(creerWidgetTactique(t, majMenu));
    for (const c of COURSES) if (lesIds.has(c.id)) racine.append(creerWidgetCourse(c, majMenu));
  }

  const raz = document.createElement('button');
  raz.type = 'button';
  raz.className = 'discret';
  raz.textContent = 'Effacer ma progression';
  raz.addEventListener('click', () => { reinitialiser(); vueExercices(racine); });
  racine.append(raz);
}
