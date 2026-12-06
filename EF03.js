//const fs = require("fs");
import fs from "node:fs";
//const Fiche = require('./Fiche_prospect');
import Fiche from "./Fiche_prospect.js";
import { importerBaseProspect } from "./EF02.js";
const fichierimprimantes ="./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp"; //celui avec 2 tels
const fichierboissons="./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp"; //rempli 1 seul tel
const fichiercession="./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp"; //vide
const fichiercompta="./data_SujetB/ComptabilitEtGestion/prosp_1.bp";//vide
const fichierpermtel="./data_SujetB/PermanenceTelephonique/prosp_1.bp";//1 fiche
const fichierportique ="./data_SujetB/PortiquesDeSecurite/prosp_1.bp";//2tel

const listeboissons=importerBaseProspect(fichierboissons);
const listeportique=importerBaseProspect(fichierportique);
const listeperm=importerBaseProspect(fichierpermtel);
let listetest=[...listeperm.prospects,...listeboissons.prospects,...listeportique.prospects];//liste pour tester le code
//console.log(listetest);

//note à faire
//truc doublons
//traiter les erreurs
function exportBaseProspect(listeprospect,nomdufichier){
    listeprospect.sort((a,b) => a.domaine.localeCompare(b.domaine));//on classe les fiches par ordre alphabetique du domaine pour pouvoir les regrouper par domaine
    let domaineactuel="";
    let lignedomaine="### Domaine : "+domaineactuel+"\n";
    for(const i of listeprospect){
        if(domaineactuel === ""){//lecture de la première fiche
            domaineactuel= i.domaine;
            const lignedomaine="### Domaine : "+domaineactuel+"\n";
            fs.writeFileSync(nomdufichier,lignedomaine, "utf8");
        }
        //else if(domaineactuel === i.domaine){//on continue sur le meme domaine

        //}
        else if(domaineactuel != i.domaine){//on passe à un autre domaine
            domaineactuel= i.domaine;
            const lignedomaine="### Domaine : "+domaineactuel+"\n";
            fs.appendFileSync(nomdufichier,lignedomaine, "utf8");
        }
        const lignenom="Nom : "+i.nom+"\n";
        const ligneprenom="Prénom : "+i.prenom+"\n";
        const ligneentreprise="Entreprise : "+i.entreprise+"\n";
        const lignefonction="Fonction : "+i.fonction+"\n";
        const lignemail="Email : "+i.email+"\n";
        const lignetel1="Téléphone1 : "+i.telephone1+"\n";
        const lignetel2="Téléphone2 : "+i.telephone2+"\n";
        const ligneremarque="Remarque : "+i.remarque+"\n";
        fs.appendFileSync(nomdufichier,lignenom, "utf8");
        fs.appendFileSync(nomdufichier,ligneprenom, "utf8");
        fs.appendFileSync(nomdufichier,ligneentreprise, "utf8");
        fs.appendFileSync(nomdufichier,lignefonction, "utf8");
        fs.appendFileSync(nomdufichier,lignemail, "utf8");
        fs.appendFileSync(nomdufichier,lignetel1, "utf8");
        if(i.telephone2!=""){
            fs.appendFileSync(nomdufichier,lignetel2, "utf8");
        }
        fs.appendFileSync(nomdufichier,ligneremarque, "utf8");

    }
    fs.appendFileSync(nomdufichier,"END", "utf8");
}
//exportBaseProspect(listetest,"testexportbp");

