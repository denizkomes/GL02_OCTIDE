// Détecter les doublons
// Le système identifie les groupes de fiches désignant probablement le même contact, sans jamais en supprimer.

const Fiche = require("./Fiche_prospect");
const { normaliser } = require("./EF02.js")

const fichierimprimantes =
    "./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp";

const fichierboissons =
    "./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp";

const fichiercession =
    "./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp";

const fichiercompta =
    "./data_SujetB/ComptabilitEtGestion/prosp_1.bp";

const fichierpermtel =
    "./data_SujetB/PermanenceTelephonique/prosp_1.bp";

const fichierportique =
    "./data_SujetB/PortiquesDeSecurite/prosp_1.bp";


/*
// Normaliser les numéros de téléphone
function normaliserTelephone(telephone) {
    if (!telephone) return "";

    return String(telephone).replace(/\D/g, "");
}
*/
// Comparer deux fiches
function doublons(fiche1, fiche2) {

    // Comparer les emails
    const email1 = normaliser(fiche1.email);
    const email2 = normaliser(fiche2.email);

    if (email1 && email2 && email1 === email2) {
        return true;
    }
    /*
        // Récupérer les numéros de la fiche 1
        const telephones1 = [
            normaliserTelephone(fiche1.telephone1),
            normaliserTelephone(fiche1.telephone2)
        ].filter(t => t !== "");
    
        // Récupérer les numéros de la fiche 2
        const telephones2 = [
            normaliserTelephone(fiche2.telephone1),
            normaliserTelephone(fiche2.telephone2)
        ].filter(t => t !== "");
    
        // Comparer les numéros
        for (const tel1 of telephones1) {
            for (const tel2 of telephones2) {
                if (tel1 === tel2) {
                    return true;
                }
            }
        }
        */

    // Comparer nom, prénom et entreprise
    const nom1 = normaliser(fiche1.nom);
    const prenom1 = normaliser(fiche1.prenom);
    const entreprise1 = normaliser(fiche1.entreprise);

    const nom2 = normaliser(fiche2.nom);
    const prenom2 = normaliser(fiche2.prenom);
    const entreprise2 = normaliser(fiche2.entreprise);

    if (
        (nom1 || prenom1 || entreprise1) &&
        nom1 === nom2 &&
        prenom1 === prenom2 &&
        entreprise1 === entreprise2
    ) {
        return true;
    }

    return false;
}
// Détecter et regrouper les doublons
function detecterDoublons(listeFiches) {

    // Vérifier qu'il y a au moins deux fiches à comparer
    if (listeFiches.length < 2) {
        console.log("Rien à comparer");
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
        console.log("Aucun doublon détecté");
    }

    return groupes;
}

// Exporter les fonctions
module.exports = {
    doublons,
    detecterDoublons
};