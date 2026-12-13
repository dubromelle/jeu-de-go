import { beforeEach, describe, expect, it } from 'vitest';
import { Partie } from '../src/engine/partie';
import { ecrireSauvegarde, lireSauvegarde } from '../src/ui/sauvegarde';
import { aRevoir, exerciceReussi, idsARevoir, marquerErreur, marquerExercice, reinitialiser } from '../src/ui/progression';

/** Un localStorage minimal pour les tests (l'environnement de test n'en a pas). */
function simulerStockage(): void {
  const m = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe('Partie.depuisCoups', () => {
  it('rejoue les coups et reconstruit la même partie', () => {
    const coups = [{ x: 4, y: 4 }, { x: 3, y: 4 }, null, { x: 5, y: 4 }];
    const p = Partie.depuisCoups(coups);
    expect(p.plateau.lire({ x: 4, y: 4 })).toBe('noir');
    expect(p.plateau.lire({ x: 3, y: 4 })).toBe('blanc');
    expect(p.joueurCourant).toBe('noir');
    expect(p.passesEnCours).toBe(0);
  });

  it('retrouve les captures et le ko en rejouant', () => {
    // Noir prend une pierre blanche dans le coin (0,0) : B(1,0) N(0,1)... Blanc (0,0) puis Noir (1,0) et (0,1)
    const p = Partie.depuisCoups([{ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }]);
    expect(p.plateau.lire({ x: 0, y: 0 })).toBeNull();
    expect(p.captures.noir).toBe(1);
  });

  it('annuler = rejouer sans le dernier coup', () => {
    const coups = [{ x: 4, y: 4 }, { x: 3, y: 4 }];
    const p = Partie.depuisCoups(coups.slice(0, -1));
    expect(p.plateau.lire({ x: 3, y: 4 })).toBeNull();
    expect(p.joueurCourant).toBe('blanc');
  });

  it('refuse une suite illégale', () => {
    expect(() => Partie.depuisCoups([{ x: 4, y: 4 }, { x: 4, y: 4 }])).toThrow();
  });
});

describe('sauvegarde de la partie', () => {
  beforeEach(simulerStockage);

  it('écrit puis relit la partie', () => {
    const s = { mode: 'ordi' as const, niveau: 'moyen' as const, humain: 'blanc' as const, handicap: 0, coups: [{ x: 4, y: 4 }, null] };
    ecrireSauvegarde(s);
    expect(lireSauvegarde()).toEqual(s);
  });

  it('une partie vide efface la sauvegarde', () => {
    ecrireSauvegarde({ mode: 'deux', niveau: 'moyen', humain: 'noir', handicap: 0, coups: [{ x: 1, y: 1 }] });
    ecrireSauvegarde({ mode: 'deux', niveau: 'moyen', humain: 'noir', handicap: 0, coups: [] });
    expect(lireSauvegarde()).toBeNull();
  });

  it('ignore une sauvegarde abîmée', () => {
    localStorage.setItem('jeu-de-go:partie:v1', '{"mode":"x","coups":[1]}');
    expect(lireSauvegarde()).toBeNull();
    localStorage.setItem('jeu-de-go:partie:v1', 'pas du json');
    expect(lireSauvegarde()).toBeNull();
  });
});

describe('exercices à revoir', () => {
  beforeEach(simulerStockage);

  it('une erreur est à revoir jusqu\'à la réussite suivante', () => {
    marquerErreur('ex-1');
    marquerErreur('ex-1');
    expect(idsARevoir()).toEqual(['ex-1']);
    expect(aRevoir('ex-1')).toBe(true);
    marquerExercice('ex-1');
    expect(aRevoir('ex-1')).toBe(false);
    expect(exerciceReussi('ex-1')).toBe(true);
  });

  it('une ancienne progression sans erreurs reste lisible', () => {
    localStorage.setItem('jeu-de-go:progression:v1', JSON.stringify({ exercices: ['a'], lecons: [] }));
    expect(exerciceReussi('a')).toBe(true);
    expect(idsARevoir()).toEqual([]);
    reinitialiser();
    expect(exerciceReussi('a')).toBe(false);
  });
});
