const Fiche = require("./Fiche_prospect");
const { doublons, detecterDoublons } = require("./EF06modifié");
const fichierimprimantes ="./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp"; //celui avec 2 tels
const fichierboissons="./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp"; //rempli 1 seul tel
const fichiercession="./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp"; //vide
const fichiercompta="./data_SujetB/ComptabilitEtGestion/prosp_1.bp";//vide
const fichierpermtel="./data_SujetB/PermanenceTelephonique/prosp_1.bp";//1 fiche
const fichierportique ="./data_SujetB/PortiquesDeSecurite/prosp_1.bp";//2tel

console.log(detecterDoublons(fichierimprimantes));
console.log(detecterDoublons(fichierboissons));
console.log(detecterDoublons(fichiercession));
console.log(detecterDoublons(fichiercompta));
console.log(detecterDoublons(fichierpermtel));
console.log(detecterDoublons(fichierportique));