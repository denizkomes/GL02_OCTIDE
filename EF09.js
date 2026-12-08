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
let listetest=[...listeperm.prospects,...listeboissons.prospects,...listeportique.prospects];

function dateValide(j, m, a){//algorithme pour verifier si la date est bonne
    if (m < 1 || m > 12 || j < 1) return false;
    const bissextile = (a % 4 === 0) && (a % 100 !== 0 || a % 400 === 0);
    const nbJours = [31, bissextile ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return j <= nbJours[m - 1];
}


function consulter_chronologie(listeprospect){
    const evenement = [];
    const nonDates = [];
    if (listeprospect.length===0){
        console.log("Aucun prospect trouvé");
        return;
    } 
    for (const i of listeprospect){
        if (i.remarque != ""){
           const listevent= i.remarque.split(";");//pour séparer quand il y a plusieurs remarques
           for(const event of listevent){
                const d=event.trim();
                if (/^\d{2}\/\d{2}\/\d{2}/.test(d)){
                const [j, m, aa] = d.slice(0, 8).split("/").map(Number);
                const a = 2000 + aa;
                if (dateValide(j, m, a)){
                    const date = d.slice(0, 8);
                    const commentaire = d.slice(11).trim();
                        const double = evenement.some(e => e.date === date && e.commentaire === commentaire);
                        if (!double){
                        evenement.push({ fiche: i, date: date, commentaire: commentaire, cle: a * 10000 + m * 100 + j });
                        }
                }
            }
            nonDates.push({ fiche: i, texte: d });
           }
        }
       
    }
    evenement.sort((x, y) => x.cle - y.cle);
    console.log("CHRONOLOGIE - "+listeprospect.length+" prospects, "+evenement.length+"événements (tri par date croissante)");
    for(const e of evenement){
        console.log(e.date+"  "+e.fiche.nom+" "+e.fiche.prenom+ " ("+e.fiche.entreprise+")  - "+e.fiche.domaine);
        console.log("          "+e.commentaire);
    }
    console.log("Événements non datés :"+nonDates.length);
}
//consulter_chronologie(listeboissons.prospects);
module.exports={consulter_chronologie};