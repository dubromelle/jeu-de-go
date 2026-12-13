import { describe, expect, it } from 'vitest';
import { creerPartie, EXERCICES, evaluer, solutionsCalculees } from '../src/content/exercices';

const texte = (ps: { x: number; y: number }[]) => ps.map((p) => `${p.x},${p.y}`).sort().join(' ');

describe('exercices', () => {
  it('ont des identifiants uniques', () => {
    const ids = EXERCICES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const ex of EXERCICES) {
    describe(ex.id, () => {
      it('a pour solutions exactement celles que calcule le moteur', () => {
        expect(texte(solutionsCalculees(ex))).toBe(texte(ex.solutions));
      });

      it('accepte chaque solution annoncée', () => {
        for (const s of ex.solutions) expect(evaluer(ex, s).ok).toBe(true);
      });

      it('refuse un coup hors plateau', () => {
        expect(evaluer(ex, { x: -1, y: 0 }).ok).toBe(false);
      });

      it('donne au bon joueur la main au départ', () => {
        const attendu = ex.coupsPrealables ? (ex.joueur === 'noir' ? 'blanc' : 'noir') : ex.joueur;
        expect(creerPartie(ex).joueurCourant).toBe(attendu);
      });

      it('est carré et ne contient que X, O et .', () => {
        for (const l of ex.lignes) {
          expect(l).toHaveLength(ex.lignes.length);
          expect(l).toMatch(/^[XO.]+$/);
        }
      });
    });
  }
});
