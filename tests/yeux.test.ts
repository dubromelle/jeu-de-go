import { describe, expect, it } from 'vitest';
import { Plateau } from '../src/engine/plateau';
import { compterYeux } from '../src/engine/yeux';

describe('compterYeux', () => {
  it('un espace vide entouré par une seule couleur est un œil pour elle', () => {
    const p = Plateau.depuisTexte(['.X...', 'XX...', 'OOOOO', '.....', '.....']);
    expect(compterYeux(p, 'noir')).toBe(1); // le coin en haut à gauche
    expect(compterYeux(p, 'blanc')).toBe(1); // la zone du bas, bordée seulement par le blanc
  });

  it('deux yeux séparés', () => {
    const p = Plateau.depuisTexte(['.X.X.', 'XXXXX', 'OOOOO', '.....', '.....']);
    expect(compterYeux(p, 'noir')).toBe(3);
  });

  it('une région touchant les deux couleurs n\'est un œil pour personne', () => {
    const p = Plateau.depuisTexte(['X.O', '...', '...']);
    expect(compterYeux(p, 'noir')).toBe(0);
    expect(compterYeux(p, 'blanc')).toBe(0);
  });
});
