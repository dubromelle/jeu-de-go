import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../src/content/exercices';
import { GLOSSAIRE, HISTOIRE } from '../src/content/histoire';
import { LECONS } from '../src/content/lecons';
import { Plateau } from '../src/engine/plateau';

describe('leçons', () => {
  it('ont des identifiants uniques', () => {
    const ids = LECONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('ne citent que des exercices qui existent', () => {
    const connus = new Set(EXERCICES.map((e) => e.id));
    for (const l of LECONS) for (const id of l.exercices) expect(connus.has(id), `${l.id} -> ${id}`).toBe(true);
  });

  it('chaque exercice est proposé dans une leçon', () => {
    const cites = new Set(LECONS.flatMap((l) => l.exercices));
    for (const e of EXERCICES) expect(cites.has(e.id), e.id).toBe(true);
  });

  it('ont des figures carrées dont les repères sont dans le plateau', () => {
    for (const l of LECONS) {
      if (!l.figure) continue;
      const n = l.figure.lignes.length;
      for (const ligne of l.figure.lignes) expect(ligne).toHaveLength(n);
      const p = Plateau.depuisTexte(l.figure.lignes);
      for (const r of l.figure.reperes ?? []) expect(p.dansLePlateau(r), l.id).toBe(true);
    }
  });

  it('les repères des libertés sont bien des cases vides', () => {
    for (const l of LECONS) {
      if (!l.figure?.reperes) continue;
      const p = Plateau.depuisTexte(l.figure.lignes);
      for (const r of l.figure.reperes) {
        if (l.id === 'yeux' || l.id === 'libertes' || l.id === 'capture' || l.id === 'sauver-suicide') {
          expect(p.lire(r), `${l.id} ${r.x},${r.y}`).toBeNull();
        }
      }
    }
  });
});

describe('histoire', () => {
  it('a des époques complètes', () => {
    expect(HISTOIRE.length).toBeGreaterThanOrEqual(8);
    for (const e of HISTOIRE) {
      expect(e.periode.length).toBeGreaterThan(3);
      expect(e.titre.length).toBeGreaterThan(3);
      expect(e.texte.length).toBeGreaterThan(40);
    }
  });

  it('a un glossaire sans doublon', () => {
    const mots = GLOSSAIRE.map((t) => t.mot);
    expect(new Set(mots).size).toBe(mots.length);
  });
});
