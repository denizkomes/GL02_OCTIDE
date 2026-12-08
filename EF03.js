import fs from "node:fs";
import Fiche from "./Fiche_prospect.js";
import { doublons,detecterDoublons } from "./EF06.js";
import { importerBaseProspect } from "./EF02.js";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";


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


//truc doublons besoin EF07
//traiter les erreurs
async function exportBaseProspect(listeprospect,nomdufichier){
    let copie=[...listeprospect].sort((a,b) => a.domaine.localeCompare(b.domaine));//on classe les fiches par ordre alphabetique du domaine pour pouvoir les regrouper par domaine
    if (listeprospect.length===0){
        console.log("La collection est vide");
        return;
    }
    if (detecterDoublons(listeprospect).length>0){
        const rl = readline.createInterface({ input, output }); //on demande à l'utilisateur s'il veut continuer
        let rep="";
    try {
        while (rep !== "1" && rep !== "2") {
            rep = (await rl.question("Il existe encore des doublons dans la collection, souhaitez-vous continuer quand même ? (1=oui, 2=non) : ")).trim();
        }
    } finally {
        rl.close();
    }
    if (rep === "2") return;
    }
    if (fs.existsSync(nomdufichier)){
    const rl = readline.createInterface({ input, output });
    let rep="";
    try {
        while (rep !== "1" && rep !== "2") {
            rep = (await rl.question("Le fichier existe déjà, voulez-vous l'écraser ? (1=oui, 2=non) : ")).trim();
        }
    } finally {
        rl.close();
    }
    if (rep === "2") return;
}
    try{
    let domaineactuel="";
    for(const i of copie){
        if(domaineactuel === ""){//lecture de la première fiche
            domaineactuel= i.domaine;
            const lignedomaine="### Domaine : "+domaineactuel+"\r\n";
            fs.writeFileSync(nomdufichier,lignedomaine, "utf8");
        }
        else if(domaineactuel != i.domaine){//on passe à un autre domaine
            domaineactuel= i.domaine;
            const lignedomaine="### Domaine : "+domaineactuel+"\r\n";
            fs.appendFileSync(nomdufichier,lignedomaine, "utf8");
        }
        const lignenom="Nom : "+i.nom+"\r\n";
        const ligneprenom="Prénom : "+i.prenom+"\r\n";
        const ligneentreprise="Entreprise : "+i.entreprise+"\r\n";
        const lignefonction="Fonction : "+i.fonction+"\r\n";
        const lignemail="Email : "+i.email+"\r\n";
        const lignetel1="Téléphone1 : "+i.telephone1+"\r\n";
        const lignetel2="Téléphone2 : "+i.telephone2+"\r\n";
        const ligneremarque="Remarque : "+i.remarque+"\r\n";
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
    catch(e){
        console.log("Erreur d'écriture : "+e.message);
    }
    
}
module.exports={exportBaseProspect}
//exportBaseProspect(listetest,"testexportbp.bp");

