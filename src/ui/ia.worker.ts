/// <reference lib="webworker" />
// Les calculs lourds tournent ici, dans un thread séparé : la page reste fluide pendant que l'ordinateur « réfléchit ».
import { joueurDuNiveau, type Niveau } from '../engine/ia';
import { proposerMortes } from '../engine/mortes';
import { Partie, type EtatPartie } from '../engine/partie';

export type DemandeIA =
  | { type: 'coup'; niveau: Niveau; etat: EtatPartie }
  | { type: 'mortes'; etat: EtatPartie };

self.onmessage = (e: MessageEvent<DemandeIA>) => {
  const demande = e.data;
  const partie = Partie.depuisEtat(demande.etat);
  if (demande.type === 'coup') {
    self.postMessage(joueurDuNiveau(demande.niveau)(partie, Math.random));
  } else {
    self.postMessage(proposerMortes(partie.plateau, Math.random));
  }
};
