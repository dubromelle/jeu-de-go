import { describe, expect, it } from 'vitest';
import { Plateau } from '../src/engine/plateau';
import { groupeDe } from '../src/engine/groupe';

describe('groupeDe', () => {
  it('renvoie null sur une case vide', () => {
    expect(groupeDe(new Plateau(9), { x: 0, y: 0 })).toBeNull();
  });

  it('une pierre seule au centre a 4 libertés', () => {
    const p = new Plateau(9);
    p.ecrire({ x: 4, y: 4 }, 'noir');
    expect(groupeDe(p, { x: 4, y: 4 })?.libertes).toHaveLength(4);
  });

  it('une pierre dans un coin a 2 libertés', () => {
    const p = new Plateau(9);
    p.ecrire({ x: 0, y: 0 }, 'blanc');
    expect(groupeDe(p, { x: 0, y: 0 })?.libertes).toHaveLength(2);
  });

  it('deux pierres connectées forment un groupe de 6 libertés au centre', () => {
    const p = new Plateau(9);
    p.ecrire({ x: 4, y: 4 }, 'noir');
    p.ecrire({ x: 5, y: 4 }, 'noir');
    const g = groupeDe(p, { x: 4, y: 4 });
    expect(g?.pierres).toHaveLength(2);
    expect(g?.libertes).toHaveLength(6);
  });

  it('une pierre adverse enlève une liberté et ne fait pas partie du groupe', () => {
    const p = Plateau.depuisTexte([
      '.O.',
      'OX.',
      '...',
    ]);
    const g = groupeDe(p, { x: 1, y: 1 });
    expect(g?.pierres).toHaveLength(1);
    expect(g?.libertes).toHaveLength(2);
  });

  it('compte une liberté partagée une seule fois', () => {
    const p = Plateau.depuisTexte([
      'XX.',
      'X..',
      '...',
    ]);
    expect(groupeDe(p, { x: 0, y: 0 })?.libertes).toHaveLength(3);
  });
});
