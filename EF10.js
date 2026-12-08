import Fiche from "./Fiche_prospect.js";
import * as EF01 from "./EF01.js";
import * as EF02 from "./EF02.js";
import * as EF03 from "./EF03.js";
import * as EF04 from "./EF04.js";
import * as EF05 from "./EF05.js";
import * as EF06 from "./EF06.js";
import * as EF07 from "./EF07.js";
import * as EF08 from "./EF08.js";
import * as EF09 from "./EF09.js";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
const menu="1. Importer un export vCard            6. Détecter les doublons\n2. Importer un export BaseProspect     7. Arbitrer les doublons\n3. Exporter vers BaseProspect          8. Vue d'ensemble par domaine\n4. Exporter vers vCard                 9. Chronologie des contacts\n5. Choisir les domaines (filtre)       H. Aide        Q. Quitter\n";
function actualiseentete(nbfiches=0,nbdomaines=0,nbdoublons=0,select="tous les domaines"){
    const entete="=================== SyncProspect - RegistreTPE =================== \nCollection : "+nbfiches +"fiches | "+nbdomaines+" domaines | "+nbdoublons+" groupes de doublons en attente\nSélection : "+select+"\n------------------------------------------------------------------";
}
async function run(){
    const rl = readline.createInterface({ input, output });
    let attentereponse=true;
    const listeselect=[];//le filtre de la collection effectué par EF05 et utilisé par EF3,EF04,EF08 le reste c'est la collection entière
    const collection=[];//la collection complète 
    let selectactuel=[]
    try{
    while (attentereponse){
        console.log(actualiseentete());//problème car ca reaffiche le truc vide
        console.log(menu);
        const rep= (await rl.question("Votre choix : "));
        switch(rep){
            case "1":
                const rep1=(await rl.question("Saisissez le chemin du fichier VCARD que vous voulez importez: "));
                collection.push(...EF01.importervCard(rep1));
                nbrdomaine=new Set(listeselect.map((i)=>i.domaine)).size;
                actualiseentete(collection.length,nbrdomaine,EF06.detecterDoublons(collection).length,selectactuel);
                break;
            case "2":
                const rep2=(await rl.question("Saisissez le chemin du fichier BaseProspect que vous voulez importez: "));
                collection.push(...EF02.importerBaseProspect(rep2));
                nbrdomaine=new Set(listeselect.map((i)=>i.domaine)).size;
                actualiseentete(collection.length,nbrdomaine,EF06.detecterDoublons(collection).length,selectactuel);
                break;
            case "3":
                const rep3=(await rl.question("Saisissez le nom du fichier BaseProspect que vous allez créer: "));
                EF03.exportBaseProspect(listeselect,rep3);
                //faut actualiser l'entete
                break;
            case "4":
                const rep4=(await rl.question("Saisissez le chemin du fichier VCARD que vous allez créer: "));
                EF04.exportervCard(listeselect,rep4);
                //faut actualiser l'entete
                break;
            case "5":
                selectactuel=""//je pense c'est une liste de domaine?
                //faut actualiser l'entete
                break;
                
            case "6":
                //faut actualiser l'entete
                break;
            
            case "7":
                //faut actualiser l'entete
                break;

            case "8":
                //normalement l'entete est bonne
                EF08.visualiser_par_domaine(listeselect);
                break;
            case "9":
                //normalement l'entete est bonne
                EF09.consulter_chronologie(listeselect);
                break;
            case "H":
                console.log("Importer un export vCard: Permet d'importer un fichier .vcf dans la collection\nImporter un export BaseProspect: Permet d'importer un fichier .bp dans la collection\nExporter vers BaseProspect: Permet de créer un fichier .bp avec la liste sélectionné\nExporter vers vCard: Permet de créer un fichier .bp avec la liste selectionné\nChoisir les domaines (filtre): Permet de choisir un domaine spécifique et de travailler sur les prospect de ce domaine seulement\nDétecter les doublons: Permet de détecter les doublons de contact dans une liste\nArbitrer les doublons: Permet de prendre une décision quant aux doublons de la liste\nVue d'ensemble par domaine: Permet de visualiser un bilan de la liste selectionné par domaine\nChronologie des contacts: Permet de de visualiser un bilan des différentes prises de contacts pour une liste de propspect selectionné\nQuitter: Fermeture du logiciel ");
                break;
            case "Q":
                const rep10=(await rl.question("Etes-vous sûr de vouloir quitter? (1:oui 2:non)"));
                if(rep10==="1")attentereponse=false;
                if(rep10==="2")break;
        }
    }
    }
    finally{
        rl.close();
    }
}
await run();
