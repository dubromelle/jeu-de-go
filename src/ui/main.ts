import './style.css';
import { vueExercices } from './vues/exercices';
import { vueHistoire } from './vues/histoire';
import { vueJouer } from './vues/jouer';
import { creerBoutonSon } from './sons';
import { vueLecons } from './vues/lecons';

const VUES = [
  { id: 'lecons', libelle: 'Leçons', afficher: vueLecons },
  { id: 'exercices', libelle: 'Exercices', afficher: vueExercices },
  { id: 'jouer', libelle: 'Jouer', afficher: vueJouer },
  { id: 'histoire', libelle: 'Histoire', afficher: vueHistoire },
] as const;

const racine = document.getElementById('app')!;
const nav = document.createElement('nav');
nav.setAttribute('aria-label', 'Navigation principale');
const contenu = document.createElement('div');
contenu.className = 'contenu';
const boutonSon = creerBoutonSon();
racine.append(nav, contenu);

function afficher(): void {
  const id = location.hash.replace(/^#\/?/, '') || 'lecons';
  const vue = VUES.find((v) => v.id === id) ?? VUES[0];
  nav.replaceChildren(
    ...VUES.map((v) => {
      const a = document.createElement('a');
      a.href = `#/${v.id}`;
      a.textContent = v.libelle;
      if (v.id === vue.id) a.setAttribute('aria-current', 'page');
      return a;
    }),
    boutonSon,
  );
  vue.afficher(contenu);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', afficher);
afficher();

// PWA : le service worker permet l'installation et l'usage hors connexion.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Service worker non enregistré', e));
}
