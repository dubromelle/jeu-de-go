import { GLOSSAIRE, HISTOIRE } from '../../content/histoire';

export function vueHistoire(racine: HTMLElement): void {
  racine.replaceChildren();
  const titre = document.createElement('h1');
  titre.textContent = 'Histoire du go';
  const intro = document.createElement('p');
  intro.className = 'intro';
  intro.textContent = 'Un jeu vieux de plus de deux mille ans, de la Chine ancienne aux intelligences artificielles.';

  const chrono = document.createElement('ol');
  chrono.className = 'chrono';
  for (const e of HISTOIRE) {
    const li = document.createElement('li');
    const periode = document.createElement('span');
    periode.className = 'periode';
    periode.textContent = e.periode;
    const h = document.createElement('h2');
    h.textContent = e.titre;
    const p = document.createElement('p');
    p.textContent = e.texte;
    li.append(periode, h, p);
    chrono.append(li);
  }

  const gl = document.createElement('h2');
  gl.textContent = 'Petit vocabulaire';
  const dl = document.createElement('dl');
  dl.className = 'glossaire';
  for (const t of GLOSSAIRE) {
    const dt = document.createElement('dt');
    dt.textContent = t.mot;
    const dd = document.createElement('dd');
    dd.textContent = t.definition;
    dl.append(dt, dd);
  }
  racine.append(titre, intro, chrono, gl, dl);
}
