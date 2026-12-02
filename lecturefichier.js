//lecture des fichiers
const fichierimprimantes ="./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp"; //celui avec 2 tels
const fichierboissons="./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp"; //rempli 1 seul tel
const fichiercession="./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp"; //vide
const fichiercompta="./data_SujetB/ComptabilitEtGestion/prosp_1.bp";//vide
const fichierpermtel="./data_SujetB/PermanenceTelephonique/prosp_1.bp";//1 fiche
const fichierportique ="./data_SujetB/PortiquesDeSecurite/prosp_1.bp";//2tel

const fs=require('fs');
const Fiche = require('./Fiche_prospect');

function fichierenligne(fichier){
    const texte=fs.readFileSync(fichier,'utf-8');
    return texte.split(/\r?\n/);
}

//console.log(fichierenligne(fichierportique));
//création des objets fiches
function creerfiche(fichier){//ajouter un truc pour quand fichier vide
    const listelignes=fichierenligne(fichier);
    let ficheencours=false;
    let dicotemp={};//le dico pour mettre les valeurs de la fiche temporairement
    const listesfiches=[];//la liste de fiches qu'on va return
    let inddelimiteur=listelignes[0].indexOf(':');
    const nomdudomaine=listelignes[0].slice(inddelimiteur+1).trim();//la fonction .trim() permet d'enlever les espace vides
    for(let i=1;i<listelignes.length;i++){
        let indexdelimiteur=listelignes[i].indexOf(':');
        if (listelignes[i].slice(0,indexdelimiteur).trim()==="Nom"&&ficheencours===false){//si on est pas entrain de lire une fiche et qu'on tombe sur nom on creer plusieurs couples cle valeur avec les donnes des fiches qu'on met dans un dictionnaire
            ficheencours=true;
            let cle=listelignes[i].slice(0,indexdelimiteur).trim();
            let valeur=listelignes[i].slice(indexdelimiteur+1).trim();
            dicotemp[cle]=valeur;
        }
        else if(listelignes[i].slice(0,indexdelimiteur).trim()==="Nom"&&ficheencours===true||listelignes[i]==="END"){//si on tombe sur une autre ligne nom alors qu'on lit une fiche ca veut dire qu'on a atteint la fin alors on creer l'objet avec les couples de toute à l'heure. OU si on tombe sur END
            if(!("Téléphone2" in dicotemp)){//on verifie si il y a la clé tel2 dans le dico car certains fichiers ne l'ont pas et on l'instancie à null pour eviter les erreurs si il n'est pas dedans
                dicotemp["Téléphone2"]="";
            }
            let fiche=new Fiche(nomdudomaine,dicotemp["Nom"],dicotemp["Prénom"],dicotemp["Entreprise"],dicotemp["Fonction"],dicotemp["Email"],dicotemp["Téléphone1"],dicotemp["Téléphone2"],dicotemp["Remarque"]);
            listesfiches.push(fiche);
            dicotemp={};//on reinitialise les variables pour refaire une fiche 
            fiche=null;
            ficheencours=false;
        }
        else if(listelignes[i].slice(0,indexdelimiteur).trim()!="Nom"){
            let cle=listelignes[i].slice(0,indexdelimiteur).trim();
            let valeur=listelignes[i].slice(indexdelimiteur+1).trim();
            dicotemp[cle]=valeur;
        }
        
    }
    return listesfiches;
}
console.log(creerfiche(fichierimprimantes));


