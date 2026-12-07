const readline = require("readline");
const { detecterDoublons } = require("./EF06.js");

const fichierimprimantes = "./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp";
const fichierboissons = "./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp";
const fichiercession = "./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp";
const fichiercompta = "./data_SujetB/ComptabilitEtGestion/prosp_1.bp";
const fichierpermtel = "./data_SujetB/PermanenceTelephonique/prosp_1.bp";
const fichierportique = "./data_SujetB/PortiquesDeSecurite/prosp_1.bp";

function preserverRemarques(groupe) {
    return groupe
        .map(fiche => fiche.remarque)
        .filter(remarque => remarque)
        .join("\n");
}

function arbitrerDoublons(fiches) {
    const groupes = detecterDoublons(fiches);

    groupes.forEach((groupe, i) => {
        console.log(`Groupe ${i + 1} :`);

        groupe.forEach((fiche, j) => {
            console.log(`${j + 1}. ${fiche.nom} ${fiche.prenom} - ${fiche.email}`);
        });

        const choix = Number(prompt("Quelle fiche conserver ?"));

        if (choix >= 1 && choix <= groupe.length) {
            const ficheConservee = groupe[choix - 1];
            ficheConservee.remarque = preserverRemarques(groupe);

            console.log(ficheConservee, ficheConservee.remarque);
        }
    });
}

console.log(arbitrerDoublons(fichierimprimantes));