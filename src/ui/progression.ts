/** Progression de l'élève, gardée dans le navigateur (localStorage). Aucune donnée n'est envoyée. */
const CLE = 'jeu-de-go:progression:v1';

interface Progression {
  exercices: string[];
  lecons: string[];
  /** Exercices ratés et pas encore réussis depuis : ce sont ceux qu'on propose de revoir. */
  erreurs: string[];
}

function lire(): Progression {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) {
      const p = JSON.parse(brut) as Partial<Progression>;
      return { exercices: p.exercices ?? [], lecons: p.lecons ?? [], erreurs: p.erreurs ?? [] };
    }
  } catch {
    /* navigateur sans stockage : on travaille sans mémoire */
  }
  return { exercices: [], lecons: [], erreurs: [] };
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
  ecrire({
    ...p,
    exercices: p.exercices.includes(id) ? p.exercices : [...p.exercices, id],
    erreurs: p.erreurs.filter((e) => e !== id),
  });
}

/** Note qu'un exercice a été raté : il apparaîtra dans « À revoir » jusqu'à sa prochaine réussite. */
export function marquerErreur(id: string): void {
  const p = lire();
  if (!p.erreurs.includes(id)) ecrire({ ...p, erreurs: [...p.erreurs, id] });
}

export const aRevoir = (id: string): boolean => lire().erreurs.includes(id);
export const idsARevoir = (): string[] => lire().erreurs;

export function marquerLecon(id: string): void {
  const p = lire();
  if (!p.lecons.includes(id)) ecrire({ ...p, lecons: [...p.lecons, id] });
}

export function reinitialiser(): void {
  ecrire({ exercices: [], lecons: [], erreurs: [] });
}
