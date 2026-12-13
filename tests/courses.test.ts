import { describe, expect, it } from 'vitest';
import { COURSES, creerPartieCourse } from '../src/content/courses';
import { premierGagne, simulerCourse } from '../src/engine/course';

describe('courses de libertés', () => {
  it('a 8 exercices aux identifiants uniques', () => {
    expect(COURSES).toHaveLength(8);
    expect(new Set(COURSES.map((c) => c.id)).size).toBe(8);
  });

  for (const c of COURSES) {
    it(`${c.id} : la réponse déclarée est celle du moteur et de la règle`, () => {
      const partie = creerPartieCourse(c);
      const r = simulerCourse(partie, c.noir, c.blanc, c.premier);
      expect(r.gagnant).toBe(c.gagnant);
      const second = c.premier === 'noir' ? 'blanc' : 'noir';
      expect(premierGagne(r.libertes[c.premier], r.libertes[second])).toBe(c.gagnant === c.premier);
      // le texte annonce le bon nombre de libertés
      expect(c.consigne).toContain(`${r.libertes.noir}`);
    });
  }

  it('refuse une position où les groupes partagent une liberté', () => {
    const partie = creerPartieCourse({ ...COURSES[0]!, lignes: ['X.O......', ...Array<string>(8).fill('.........')] });
    expect(() => simulerCourse(partie, { x: 0, y: 0 }, { x: 2, y: 0 }, 'noir')).toThrow();
  });
});
