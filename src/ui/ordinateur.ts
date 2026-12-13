import type { Decision, Niveau } from '../engine/ia';
import type { Partie } from '../engine/partie';
import type { DemandeIA } from './ia.worker';

let worker: Worker | null = null;

/** Demande son coup à l'ordinateur. Le calcul se fait dans un Web Worker ; on peut l'annuler. */
export function demanderCoup(partie: Partie, niveau: Niveau): Promise<Decision> {
  annuler();
  worker = new Worker(new URL('./ia.worker.ts', import.meta.url), { type: 'module' });
  const w = worker;
  return new Promise((resolve, reject) => {
    w.onmessage = (e: MessageEvent<Decision>) => {
      w.terminate();
      if (worker === w) worker = null;
      resolve(e.data);
    };
    w.onerror = (e) => {
      w.terminate();
      reject(new Error(e.message));
    };
    const demande: DemandeIA = { niveau, etat: partie.exporter() };
    w.postMessage(demande);
  });
}

/** Arrête le calcul en cours (nouvelle partie, changement d'onglet…). La promesse en attente ne se résout plus. */
export function annuler(): void {
  worker?.terminate();
  worker = null;
}
