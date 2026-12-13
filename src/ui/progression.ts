/** Progression de l'élève, gardée dans le navigateur (localStorage). Aucune donnée n'est envoyée. */
const CLE = 'jeu-de-go:progression:v1';

interface Progression {
  exercices: string[];
  lecons: string[];
}

function lire(): Progression {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) {
      const p = JSON.parse(brut) as Partial<Progression>;
      return { exercices: p.exercices ?? [], lecons: p.lecons ?? [] };
    }
  } catch {
    /* navigateur sans stockage : on travaille sans mémoire */
  }
  return { exercices: [], lecons: [] };
}

function ecrire(p: Progression): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(p));
  } catch {
    /* ignoré */
  }
}

export const exerciceReussi = (id: string): boolean => lire().exercices.includes(id);
export const leconLue = (id: string): boolean => lire().lecons.includes(id);

export function marquerExercice(id: string): void {
  const p = lire();
  if (!p.exercices.includes(id)) ecrire({ ...p, exercices: [...p.exercices, id] });
}

export function marquerLecon(id: string): void {
  const p = lire();
  if (!p.lecons.includes(id)) ecrire({ ...p, lecons: [...p.lecons, id] });
}

export function reinitialiser(): void {
  ecrire({ exercices: [], lecons: [] });
}
