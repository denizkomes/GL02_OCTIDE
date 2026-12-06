//Détecter les doublons - Le système doit identifier les groupes de fiches désignant probablement le même contact, sans jamais en supprimer
const fichierimprimantes ="./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp";
const fichierboissons="./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp";
const fichiercession="./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp";
const fichiercompta="./data_SujetB/ComptabilitEtGestion/prosp_1.bp";
const fichierpermtel="./data_SujetB/PermanenceTelephonique/prosp_1.bp";
const fichierportique ="./data_SujetB/PortiquesDeSecurite/prosp_1.bp";

const Fiche = require("./Fiche_prospect");

function normaliser(texte) {
    if (!texte) return "";

    return String(texte)
        .toLowerCase();
}

function normaliserTelephone(telephone) {
    if (!telephone) return "";
}

function doublons(fiche1, fiche2) {

    // comparer les emails
    const email1 = normaliser(fiche1.email);
    const email2 = normaliser(fiche2.email);

    if (email1 && email2 && email1 === email2) {
        return true;
    }

    // récupérer les nums
    const telephones1 = [
        normaliserTelephone(fiche1.telephone1),
        normaliserTelephone(fiche1.telephone2)
    ].filter(t => t !== "");

    const telephones2 = [
                normaliserTelephone(fiche1.telephone1),
        normaliserTelephone(fiche1.telephone2)
    ].filter(t => t !== "");

    // comparer les nums
    for (const tel1 of telephones1) {
        for (const tel2 of telephones2) {
            if (tel1 === tel2) {
                return true;
            }
        }
    }

    // comparer nom, prénom et entreprise
    const nom1 = normaliser(fiche1.nom);
    const prenom1 = normaliser(fiche1.prenom);
    const entreprise1 = normaliser(fiche1.entreprise);

    const nom2 = normaliser(fiche2.nom);
    const prenom2 = normaliser(fiche2.prenom);
    const entreprise2 = normaliser(fiche2.entreprise);

    if (
        nom1 && prenom1 &&
        nom1 === nom2 &&
        prenom1 === prenom2 &&
        entreprise1 && entreprise1 === entreprise2
    ) {
        return true;
    }

    return false;
}

// détecter et regrouper les doublons

function detecterDoublons(listeFiches) {

    const groupes = [];
    const checked = [];

    for (let i = 0; i < listeFiches.length; i++) {

        if (checked.includes(i)) {
            continue;
        }

        const groupe = [listeFiches[i]];
        checked.push(i);

        for (let j = i + 1; j < listeFiches.length; j++) {

            if (checked.includes(j)) {
                continue;
            }

            if (doublons(listeFiches[i], listeFiches[j])) {
                groupe.push(listeFiches[j]);
                checked.push(j);
            }
        }

        if (groupe.length > 1) {
            groupes.push(groupe);
        }
    }

    return groupes;
}

// exporter les fonctions
module.exports = {
    doublons,
    detecterDoublons
};