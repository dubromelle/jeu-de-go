/// <reference lib="webworker" />
// Le calcul de l'IA tourne ici, dans un thread séparé : la page reste fluide pendant que l'ordinateur « réfléchit ».
import { joueurDuNiveau, type Niveau } from '../engine/ia';
import { Partie, type EtatPartie } from '../engine/partie';

export interface DemandeIA {
  niveau: Niveau;
  etat: EtatPartie;
}

self.onmessage = (e: MessageEvent<DemandeIA>) => {
  const partie = Partie.depuisEtat(e.data.etat);
  self.postMessage(joueurDuNiveau(e.data.niveau)(partie, Math.random));
};
