import { describe, expect, it } from 'vitest';
import { compter } from '../src/engine/comptage';
import { Plateau } from '../src/engine/plateau';
import { Partie } from '../src/engine/partie';

describe('comptage', () => {
  it('plateau vide : personne ne marque, le komi donne la victoire au blanc', () => {
    const s = compter(new Plateau(9), 7);
    expect(s.noir).toBe(0);
    expect(s.blanc).toBe(7);
    expect(s.gagnant).toBe('blanc');
  });

  it('compte pierres et territoire', () => {
    // Mur noir au milieu d'un plateau 4x4 : 2 colonnes noires + 8 cases vides à gauche côté noir...
    const p = Plateau.depuisTexte(['.XO.', '.XO.', '.XO.', '.XO.']);
    const s = compter(p, 0);
    // Noir : 4 pierres + 4 cases à gauche = 8. Blanc : 4 pierres + 4 cases à droite = 8.
    expect(s.noir).toBe(8);
    expect(s.blanc).toBe(8);
  });

  it('une région vide bordée par les deux couleurs ne compte pour personne', () => {
    const p = Plateau.depuisTexte(['X..O', 'X..O', 'X..O', 'X..O']);
    const s = compter(p, 0);
    expect(s.noir).toBe(4);
    expect(s.blanc).toBe(4);
  });

  it('le komi peut faire gagner le blanc', () => {
    const p = Plateau.depuisTexte(['.XO.', '.XO.', '.XO.', '.XO.']);
    const s = compter(p, 6.5);
    expect(s.gagnant).toBe('blanc');
    expect(s.ecart).toBe(6.5);
  });

  it('Partie.score s\'appuie sur le plateau courant', () => {
    const g = new Partie(9);
    g.jouer({ x: 4, y: 4 });
    expect(g.score(0).noir).toBe(81);
  });
});
