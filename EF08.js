import { importerBaseProspect } from "./EF02.js";
import Fiche from "./Fiche_prospect.js";
//import { doublons,detecterDoublons } from "./EF06.js";
import { doublons } from "./EF06.js";
const fichierimprimantes ="./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp"; //celui avec 2 tels
const fichierboissons="./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp"; //rempli 1 seul tel
const fichiercession="./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp"; //vide
const fichiercompta="./data_SujetB/ComptabilitEtGestion/prosp_1.bp";//vide
const fichierpermtel="./data_SujetB/PermanenceTelephonique/prosp_1.bp";//1 fiche
const fichierportique ="./data_SujetB/PortiquesDeSecurite/prosp_1.bp";//2tel

const lectureboissons=importerBaseProspect(fichierboissons);
const lectureportique=importerBaseProspect(fichierportique);
const lectureperm=importerBaseProspect(fichierpermtel);
const lectureimprimantes=importerBaseProspect(fichierimprimantes);
const lecturecession=importerBaseProspect(fichiercession);
const lecturecompta=importerBaseProspect(fichiercompta);
let listetest=[...lectureperm.prospects,...lectureboissons.prospects,...lectureportique.prospects,...lectureimprimantes.prospects,...lecturecession.prospects,...lecturecompta.prospects];
//j'ai copié la fonction de EF06 parce que j'avais besoin de la fonction mais sans les consoles log
function detecterDoublons(listeFiches) {
    // Vérifier qu'il y a au moins deux fiches à comparer
    if (listeFiches.length < 2) {
        //console.log("Rien à comparer");
        return [];
    }
    const groupes = [];
    const checked = [];
    for (let i = 0; i < listeFiches.length; i++) {
        if (checked.includes(i)) {
            continue;
        }
        const groupe = [listeFiches[i]];
        checked.push(i);
        // Parcourir les fiches du groupe
        for (let k = 0; k < groupe.length; k++) {
            // Comparer avec les autres fiches
            for (let j = i + 1; j < listeFiches.length; j++) {
                if (checked.includes(j)) {
                    continue;
                }
                if (doublons(groupe[k], listeFiches[j])) {
                    groupe.push(listeFiches[j]);
                    checked.push(j);
                }
            }
        }
        // Ajouter le groupe une fois qu'il est complet
        if (groupe.length > 1) {
            groupes.push(groupe);
        }
    }
    // Vérifier si aucun doublon n'a été détecté
    if (groupes.length === 0) {
        //console.log("Aucun doublon détecté");
    }
    return groupes;
}
function compterDistincts(liste){
    const groupes = detecterDoublons(liste);
    const enTrop = groupes.reduce((somme, g) => somme + (g.length - 1), 0);
    return liste.length - enTrop;
}

function creer_liste_par_domaine(listeprospect,nom_domaine){
    const sous_liste=[];
    for(const i of listeprospect){
        if (i.domaine===nom_domaine){
            sous_liste.push(i);
        }

    }
    return sous_liste;
}

//la gestion d'erreur pour domaine absent n'est pas cense arriber puisue c'est traiter dans l'import des fichiers
function visualiser_par_domaine(listeprospect){
    let listenomdomaine=["Nettoyage de locaux", "Portiques de sécurité", "Sécurité électronique", "Travaux et aménagement", "Véhicules Utilitaires Légers", "Transport", "Comptabilité et gestion", "Cession et transmission entreprise", "Permanence Téléphonique", "Recouvrement amiable et judiciaire", "Boissons et fontaine à eau", "Imprimante Multifonction & Photocopieur"];
    if (listeprospect.length ===0){
        console.log("Aucune donnée pour la visualisation");
        return ;
    }
    let copie=[...listeprospect].sort((a,b) => a.domaine.localeCompare(b.domaine));//on classe les fiches par ordre alphabetique du domaine pour pouvoir les regrouper par domaine
    let domaineactuel=listeprospect[0].domaine;//comme ca domaine actuel est actualisé sur le premier domaine et évite qu'il soit vide
    let listetemp=[];
    let nbfichetemp;
    let nbdistincttemp;
    
    let hastag="";
    console.log("VUE D'ENSEMBLE PAR DOMAINE".padEnd(42)+"Fiches".padStart(6)+"Distincts".padStart(11));//les pad.. c'ets pour qu'on ait un affichage propre
    for (const i of copie){
        if (i.domaine!=domaineactuel){//si on arrive sur la premiere fiche de l'autre domaine
            listetemp=creer_liste_par_domaine(listeprospect,domaineactuel);//on créer la sous liste avec le domaine actuel(on attend d'atteindre la dernière fiche pour eviter de lancer la fonction creer_sous_liste plusieurs fois)
            //on affiche toute les infos de la ligne du domaine avec fiche et distincts
            nbfichetemp=listetemp.length;
            nbdistincttemp = compterDistincts(listetemp);
            hastag="#".repeat(nbfichetemp);
            console.log(domaineactuel.padEnd(42)+String(nbfichetemp).padStart(6)+String(nbdistincttemp).padStart(11)+"   "+hastag);
            if (listenomdomaine.includes(domaineactuel)){//la condition ets la au cas ou domaine actuel soit égale à Non renseigné
                listenomdomaine.splice(listenomdomaine.indexOf(domaineactuel),1);//pour avoir une liste de tous les domaines qui serobt vides à la fin 
            }
            domaineactuel=i.domaine;//on change de domaine
        }
       
    }
     //on refait les étapes une dernière fois pour le dernier domaine
    listetemp=creer_liste_par_domaine(listeprospect,domaineactuel);
    nbfichetemp=listetemp.length;
    nbdistincttemp=compterDistincts(listetemp);
    hastag="#".repeat(nbfichetemp);
    console.log(domaineactuel.padEnd(42)+String(nbfichetemp).padStart(6)+String(nbdistincttemp).padStart(11)+"   "+hastag);
    if (listenomdomaine.includes(domaineactuel)){
        listenomdomaine.splice(listenomdomaine.indexOf(domaineactuel),1);
    }
    let total_fiche=listeprospect.length;
    let total_distincts=0;
    const listedoublons=detecterDoublons(copie);
    let doublons_interdomaine=false;
    for (let d=0;d<listedoublons.length;d++){
        if (listedoublons[d].some(i => i.domaine!=listedoublons[d][0].domaine)){
        doublons_interdomaine=true;
    }
    }
    total_distincts = compterDistincts(listeprospect);
    for (const j of listenomdomaine){
        console.log(j.padEnd(42)+"0".padStart(6)+"0".padStart(11));
    }
    console.log("-".repeat(70));
console.log("TOTAL".padEnd(42)+String(total_fiche).padStart(6)+String(total_distincts).padStart(11));
    if(doublons_interdomaine===true){
        console.log("Un ou plusieurs contact sont présents dans pusieurs domaines, ils comptent pour 1 fois au total");
    }
    console.log("Légende : # = 1 fiche");
}

//visualiser_par_domaine(listetest);
module.exports={visualiser_par_domaine};
