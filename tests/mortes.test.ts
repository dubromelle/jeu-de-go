import { describe, expect, it } from 'vitest';
import { compterAvecMortes, proposerMortes, sansLesMorts } from '../src/engine/mortes';
import { Plateau } from '../src/engine/plateau';
import type { Alea } from '../src/engine/ia';

function graine(n: number): Alea {
  let s = n;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Une pierre noire est enfermée dans le territoire blanc : elle est morte.
const AVEC_PIERRE_MORTE = [
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
  'XXXXXXOOO',
];

describe('retrait des pierres mortes', () => {
  it('retire tout le groupe désigné par une de ses pierres', () => {
    const p = Plateau.depuisTexte(['XXO', 'XOO', '...']);
    const sans = sansLesMorts(p, [{ x: 0, y: 0 }]);
    expect(sans.toString()).toBe('..O.OO...');
    expect(p.lire({ x: 0, y: 0 })).toBe('noir'); // l'original n'est pas modifié
  });

  it('change le score : le territoire revient au vainqueur', () => {
    // Une pierre noire isolée dans le coin haut gauche, à l'intérieur du mur blanc.
    const p = Plateau.depuisTexte([
      'X...O....',
      '....O....',
      '....O....',
      '....O....',
      'OOOOO....',
      '.........',
      '.........',
      '.........',
      '.........',
    ]);
    const avant = compterAvecMortes(p, [], 0);
    const apres = compterAvecMortes(p, [{ x: 0, y: 0 }], 0);
    expect(apres.blanc).toBeGreaterThan(avant.blanc);
    expect(apres.noir).toBe(0);
  });
});

describe('proposition automatique', () => {
  it('trouve une pierre isolée dans un territoire adverse et épargne les groupes vivants', () => {
    // Mur noir à gauche (deux yeux), mur blanc à droite (deux yeux), une pierre noire perdue chez Blanc.
    const p = Plateau.depuisTexte([
      'XXXXOOOOO',
      'XXXXOOOOO',
      'X.XXOO.OO',
      'XXXXOOO.O',
      'XXXXOO.X.',
      'XXXXOOO.O',
      'X.XXOO.OO',
      'XXXXOOOOO',
      'XXXXOOOOO',
    ]);
    const morts = proposerMortes(p, graine(11), { simulations: 60 });
    expect(morts).toContainEqual({ x: 7, y: 4 });
    expect(morts.some((m) => m.x <= 3)).toBe(false);
    expect(morts.some((m) => m.x === 4 || m.x === 5)).toBe(false);
  });

  it('ne propose rien quand tout est vivant', () => {
    const p = Plateau.depuisTexte(AVEC_PIERRE_MORTE.map((l) => l));
    expect(proposerMortes(p, graine(12), { simulations: 40 })).toEqual([]);
  });
});
