import { describe, expect, it } from 'vitest';
import { creerPartieTactique, joueurDe, PARCOURS, problemeDe, ZONE_VIE_MORT } from '../src/content/parcours';
import { Partie } from '../src/engine/partie';
import { coupsGagnants, reponseAdverse } from '../src/engine/solveur';
import type { Position } from '../src/engine/types';

const cle = (p: Position): string => `${p.x},${p.y}`;
const tri = (l: Position[]): string[] => l.map(cle).sort();

describe('parcours avancé', () => {
  it('a 24 exercices aux identifiants uniques', () => {
    expect(PARCOURS).toHaveLength(24);
    expect(new Set(PARCOURS.map((t) => t.id)).size).toBe(24);
  });

  for (const t of PARCOURS) {
    describe(t.id, () => {
      const partie = creerPartieTactique(t);

      it('met la bonne couleur au trait et vise une pierre blanche', () => {
        expect(partie.joueurCourant).toBe(joueurDe(t));
        expect(partie.plateau.lire(t.cible)).toBe('blanc');
      });

      it('les solutions déclarées sont exactement celles du solveur', () => {
        const trouvees = coupsGagnants(partie, problemeDe(t), t.role);
        expect(tri(trouvees)).toEqual(tri(t.solutions));
      });

      it('chaque piège échoue vraiment', () => {
        const gagnants = tri(coupsGagnants(partie, problemeDe(t), t.role));
        for (const piege of t.pieges) {
          expect(gagnants).not.toContain(cle(piege.pos));
          expect(partie.plateau.lire(piege.pos)).toBeNull();
        }
      });

      it('se résout en suivant les coups gagnants contre la meilleure réponse', () => {
        const p = creerPartieTactique(t);
        let restants = t.profondeur;
        let fini = false;
        for (let tour = 0; tour < t.profondeur + 1 && !fini; tour++) {
          const gagnants = coupsGagnants(p, problemeDe(t, restants), t.role);
          expect(gagnants.length).toBeGreaterThan(0);
          expect(p.jouer(gagnants[0]!).ok).toBe(true);
          if (t.role === 'attaquant' && p.plateau.lire(t.cible) === null) {
            fini = true;
            break;
          }
          const rep = reponseAdverse(p, problemeDe(t, restants), t.role, t.role === 'attaquant' ? restants - 1 : restants);
          if (rep) expect(p.jouer(rep).ok).toBe(true);
          else p.passer();
          restants -= 1;
          if (t.role === 'defenseur') {
            expect(p.plateau.lire(t.cible)).not.toBeNull();
            if (restants === 0 || tour + 1 >= (t.manches ?? t.profondeur)) fini = true;
          }
        }
        expect(fini).toBe(true);
      });

      it('l\'ordinateur répond au bon coup par un coup légal', () => {
        const apres = partie.copie();
        expect(apres.jouer(t.solutions[0]!).ok).toBe(true);
        const rep = reponseAdverse(apres, problemeDe(t, t.profondeur), t.role, t.role === 'attaquant' ? t.profondeur - 1 : t.profondeur);
        if (rep) expect(apres.copie().jouer(rep).ok).toBe(true);
      });
    });
  }
});

describe('vie et mort : un T dont la barre longe le bord vit toujours', () => {
  it('Noir n\'a aucun coup qui tue', () => {
    const lignes = ['...OX....', 'O.OOX....', 'OOOOX....', 'OOOOX....', 'XXXXX....', '.........', '.........', '.........', '.........'];
    const partie = Partie.depuisTexte(lignes, 'noir');
    const gagnants = coupsGagnants(partie, { cible: { x: 3, y: 0 }, profondeur: 6, zone: ZONE_VIE_MORT }, 'attaquant');
    expect(gagnants).toEqual([]);
  });
});
