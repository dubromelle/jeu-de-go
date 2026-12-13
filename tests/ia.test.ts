import { describe, expect, it } from 'vitest';
import { Partie } from '../src/engine/partie';
import { joueurAleatoire } from '../src/engine/ia/aleatoire';
import { joueurHeuristique } from '../src/engine/ia/heuristique';
import { creerJoueurMcts } from '../src/engine/ia/mcts';
import { estOeilSimple } from '../src/engine/ia/outils';
import type { Alea, Joueur } from '../src/engine/ia';

/** Générateur déterministe (LCG) : les tests donnent toujours le même résultat. */
function graine(n: number): Alea {
  let s = n;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function jouerDecision(partie: Partie, joueur: Joueur, alea: Alea): void {
  const d = joueur(partie, alea);
  if (d.type === 'passe') partie.passer();
  else expect(partie.jouer(d.pos).ok).toBe(true);
}

describe('Partie.copie', () => {
  it('est indépendante de l\'original', () => {
    const p = new Partie(5);
    p.jouer({ x: 2, y: 2 });
    const c = p.copie();
    c.jouer({ x: 0, y: 0 });
    expect(p.plateau.lire({ x: 0, y: 0 })).toBeNull();
    expect(c.plateau.lire({ x: 0, y: 0 })).toBe('blanc');
    expect(c.joueurCourant).toBe('noir');
  });
});

describe('estOeilSimple', () => {
  it('reconnaît un œil dans le coin', () => {
    const p = Partie.depuisTexte(['.X.', 'XX.', '...']);
    expect(estOeilSimple(p.plateau, { x: 0, y: 0 }, 'noir')).toBe(true);
    expect(estOeilSimple(p.plateau, { x: 0, y: 0 }, 'blanc')).toBe(false);
  });
});

describe('IA débutant', () => {
  it('ne joue que des coups légaux pendant toute une partie', () => {
    const p = new Partie(9);
    const alea = graine(1);
    for (let i = 0; i < 400 && !p.terminee; i++) jouerDecision(p, joueurAleatoire, alea);
    expect(p.terminee).toBe(true);
  });

  it('passe quand il ne reste que des yeux', () => {
    const p = Partie.depuisTexte(['.X', 'XX']);
    expect(joueurAleatoire(p, graine(2))).toEqual({ type: 'passe' });
  });
});

describe('Fin de partie', () => {
  it('le débutant passe en réponse à une passe', () => {
    const p = new Partie(5);
    p.passer();
    expect(joueurAleatoire(p, graine(8))).toEqual({ type: 'passe' });
  });

  it('moyen et fort passent en réponse à une passe quand ils gagnent', () => {
    // Plateau vide : le komi donne l'avantage à Blanc, qui conclut après la passe de Noir.
    const noir = new Partie(9);
    noir.passer();
    expect(joueurHeuristique(noir, graine(9))).toEqual({ type: 'passe' });
    expect(creerJoueurMcts({ iterations: 20, tempsMs: 0 })(noir, graine(9))).toEqual({ type: 'passe' });
  });
});

describe('IA moyen', () => {
  it('capture une pierre en atari', () => {
    const p = Partie.depuisTexte([
      '.....',
      '..X..',
      '.XO..',
      '..X..',
      '.....',
    ]);
    expect(joueurHeuristique(p, graine(3))).toEqual({ type: 'coup', pos: { x: 3, y: 2 } });
  });

  it('sauve son groupe en atari quand c\'est possible', () => {
    // Blanc joue : sa pierre en (2,2) n'a plus qu'une liberté en (2,3).
    const p = Partie.depuisTexte([
      '.....',
      '..X..',
      '.XOX.',
      '.....',
      '.....',
    ], 'blanc');
    expect(joueurHeuristique(p, graine(4))).toEqual({ type: 'coup', pos: { x: 2, y: 3 } });
  });

  it('termine une partie contre le débutant, sans coup illégal', () => {
    const p = new Partie(9);
    const alea = graine(5);
    for (let i = 0; i < 400 && !p.terminee; i++) {
      jouerDecision(p, p.joueurCourant === 'noir' ? joueurHeuristique : joueurAleatoire, alea);
    }
    expect(p.terminee).toBe(true);
  });

  it('bat le débutant la plupart du temps', () => {
    let victoires = 0;
    for (let k = 0; k < 6; k++) {
      const p = new Partie(9);
      const alea = graine(100 + k);
      for (let i = 0; i < 400 && !p.terminee; i++) {
        jouerDecision(p, p.joueurCourant === 'noir' ? joueurHeuristique : joueurAleatoire, alea);
      }
      if (p.score(0).gagnant === 'noir') victoires++;
    }
    expect(victoires).toBeGreaterThanOrEqual(5);
  });
});

describe('IA fort (MCTS)', () => {
  it('trouve la capture évidente', () => {
    const p = Partie.depuisTexte([
      '.....',
      '..X..',
      '.XO..',
      '..X..',
      '.....',
    ]);
    const ia = creerJoueurMcts({ iterations: 1500, tempsMs: 0 });
    expect(ia(p, graine(6))).toEqual({ type: 'coup', pos: { x: 3, y: 2 } });
  });

  it('ne modifie pas la partie qu\'on lui donne', () => {
    const p = new Partie(5);
    p.jouer({ x: 2, y: 2 });
    const avant = p.plateau.toString();
    creerJoueurMcts({ iterations: 50, tempsMs: 0 })(p, graine(7));
    expect(p.plateau.toString()).toBe(avant);
    expect(p.joueurCourant).toBe('blanc');
  });
});
