import { describe, expect, it } from 'vitest';
import { Partie } from '../src/engine/partie';
import { coupsGagnants, reponseAdverse } from '../src/engine/solveur';

const zone = { x0: 0, y0: 0, x1: 6, y1: 6 };

describe('solveur', () => {
  it('trouve la capture en un coup d\'une pierre en atari', () => {
    const p = Partie.depuisTexte(['OX...', '.....', '.....', '.....', '.....'], 'noir');
    const g = coupsGagnants(p, { cible: { x: 0, y: 0 }, profondeur: 1, zone }, 'attaquant');
    expect(g).toEqual([{ x: 0, y: 1 }]);
  });

  it('ne trouve rien quand la pierre s\'échappe', () => {
    const p = Partie.depuisTexte(['.....', '..X..', '.XO..', '.....', '.....'], 'noir');
    expect(coupsGagnants(p, { cible: { x: 2, y: 2 }, profondeur: 3, zone }, 'attaquant')).toEqual([]);
  });

  it('le défenseur prolonge pour sauver sa pierre en atari', () => {
    const p = Partie.depuisTexte(['.....', '..X..', '.XOX.', '.....', '.....'], 'blanc');
    const g = coupsGagnants(p, { cible: { x: 2, y: 2 }, profondeur: 1, zone }, 'defenseur');
    expect(g).toEqual([{ x: 2, y: 3 }]);
  });

  it('l\'attaquant répond par la capture quand elle est possible', () => {
    const p = Partie.depuisTexte(['.....', '..X..', '.XOX.', '.....', '.....'], 'noir');
    const rep = reponseAdverse(p, { cible: { x: 2, y: 2 }, profondeur: 1, zone }, 'defenseur', 1);
    expect(rep).toEqual({ x: 2, y: 3 });
  });
});
