import { describe, expect, it } from 'vitest';
import { Partie } from '../src/engine/partie';
import { Plateau } from '../src/engine/plateau';
import type { Couleur } from '../src/engine/types';

/** Prépare une partie dont le plateau est dessiné (X noir, O blanc) et dont `joueur` doit jouer. */
function partieDepuis(lignes: string[], joueur: Couleur): Partie {
  const g = new Partie(lignes.length);
  g.plateau = Plateau.depuisTexte(lignes);
  g.joueurCourant = joueur;
  return g;
}

describe('captures', () => {
  it('capture une pierre seule', () => {
    const g = partieDepuis(['.X.', 'XO.', '.X.'], 'noir');
    expect(g.jouer({ x: 2, y: 1 })).toEqual({ ok: true, captures: 1 });
    expect(g.plateau.lire({ x: 1, y: 1 })).toBeNull();
    expect(g.captures.noir).toBe(1);
  });

  it('capture un groupe de deux pierres', () => {
    const g = partieDepuis(['.XX.', 'XOOX', '.X..', '....'], 'noir');
    expect(g.jouer({ x: 2, y: 2 })).toEqual({ ok: true, captures: 2 });
    expect(g.plateau.lire({ x: 1, y: 1 })).toBeNull();
    expect(g.plateau.lire({ x: 2, y: 1 })).toBeNull();
  });

  it('capture une pierre dans le coin', () => {
    const g = partieDepuis(['OX.', '...', '...'], 'noir');
    expect(g.jouer({ x: 0, y: 1 })).toEqual({ ok: true, captures: 1 });
    expect(g.plateau.lire({ x: 0, y: 0 })).toBeNull();
  });

  it('une pierre qui garde une liberté n\'est pas capturée', () => {
    const g = partieDepuis(['.X.', 'XO.', '...'], 'noir');
    expect(g.jouer({ x: 1, y: 2 })).toEqual({ ok: true, captures: 0 });
    expect(g.plateau.lire({ x: 1, y: 1 })).toBe('blanc');
  });
});

describe('suicide', () => {
  it('refuse de jouer dans un œil adverse sans capturer', () => {
    const g = partieDepuis(['.O.', 'O.O', '.O.'], 'noir');
    const avant = g.plateau.toString();
    expect(g.jouer({ x: 1, y: 1 })).toEqual({ ok: false, raison: 'suicide' });
    expect(g.plateau.toString()).toBe(avant);
    expect(g.joueurCourant).toBe('noir');
  });

  it('autorise un coup sans liberté propre s\'il capture', () => {
    const g = partieDepuis(['.XO.', 'XO.O', '.XO.', '....'], 'noir');
    expect(g.jouer({ x: 2, y: 1 })).toEqual({ ok: true, captures: 1 });
    expect(g.plateau.lire({ x: 1, y: 1 })).toBeNull();
    expect(g.plateau.lire({ x: 2, y: 1 })).toBe('noir');
  });
});
