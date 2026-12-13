import type { Decision, Niveau } from '../engine/ia';
import type { Partie } from '../engine/partie';
import type { Position } from '../engine/types';
import type { DemandeIA } from './ia.worker';

let worker: Worker | null = null;

function demander<T>(demande: DemandeIA): Promise<T> {
  annuler();
  worker = new Worker(new URL('./ia.worker.ts', import.meta.url), { type: 'module' });
  const w = worker;
  return new Promise<T>((resolve, reject) => {
    w.onmessage = (e: MessageEvent<T>) => {
      w.terminate();
      if (worker === w) worker = null;
      resolve(e.data);
    };
    w.onerror = (e) => {
      w.terminate();
      reject(new Error(e.message));
    };
    w.postMessage(demande);
  });
}

/** Demande son coup à l'ordinateur. Le calcul se fait dans un Web Worker ; on peut l'annuler. */
export function demanderCoup(partie: Partie, niveau: Niveau): Promise<Decision> {
  return demander<Decision>({ type: 'coup', niveau, etat: partie.exporter() });
}

/** Demande à l'ordinateur de proposer les groupes morts de la position finale (une pierre par groupe). */
export function demanderMortes(partie: Partie): Promise<Position[]> {
  return demander<Position[]>({ type: 'mortes', etat: partie.exporter() });
}

/** Arrête le calcul en cours (nouvelle partie, changement d'onglet…). La promesse en attente ne se résout plus. */
export function annuler(): void {
  worker?.terminate();
  worker = null;
}
