// EF06 : Détecter les doublons

const { normaliser } = require("./EF02.js");

function cleIdentite(fiche) {
    return normaliser(fiche.nom) + "|" +
        normaliser(fiche.prenom) + "|" +
        normaliser(fiche.entreprise);
}

// Comparer deux fiches
function doublons(fiche1, fiche2) {

    // Comparer les emails
    const email1 = normaliser(fiche1.email);
    const email2 = normaliser(fiche2.email);

    if (email1 && email2 && email1 === email2) {
        return true;
    }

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


// Vérifier si un groupe a déjà été déclaré distinct dans EF07
function groupeDejaDistinct(groupe, groupesDistincts) {

    for (const groupeDistinct of groupesDistincts) {

        let memeGroupe = true;

        for (const fiche of groupe) {
            if (!groupeDistinct.includes(fiche)) {
                memeGroupe = false;
                break;
            }
        }

        if (memeGroupe === true) {
            return true;
        }
    }

    return false;
}


// Détecter et regrouper les doublons
function detecterDoublons(listeFiches, groupesDistincts = [], silencieux = false) {

    if (listeFiches.length < 2) {
        if (silencieux === false) {
            console.log("Rien à comparer");
        }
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

        // Comparer aussi les fiches ajoutées au groupe car la relation n'est pas transitive
        for (let k = 0; k < groupe.length; k++) {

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

        if (groupe.length > 1) {
            if (groupeDejaDistinct(groupe, groupesDistincts) === false) {
                groupes.push(groupe);
            }
        }
    }

    if (groupes.length === 0 && silencieux === false) {
        console.log("Aucun doublon détecté");
    }

    return groupes;
}


// Même clé : probable, rapprochement par email avec des clés différentes : possible
function niveauDoublon(groupe) {

    const cle = cleIdentite(groupe[0]);

    if (cle === "||") {
        return "Possible";
    }

    for (const fiche of groupe) {
        if (cleIdentite(fiche) !== cle) {
            return "Possible";
        }
    }

    return "Probable";
}


// Récupérer la date du dernier événement d'une fiche
function derniereDate(fiche) {

    const evenements = fiche.remarque.split(";");
    let dateRecente = 0;
    let resultat = "Non déterminée";

    for (const evenement of evenements) {

        const texte = evenement.trim();

        let formatValide = true;

        // Vérifier le format jj/mm/aa - texte ou jj/mm/aa : texte
        if (
            texte.length < 12 ||
            texte[2] !== "/" ||
            texte[5] !== "/" ||
            texte[8] !== " " ||
            (texte[9] !== "-" && texte[9] !== ":") ||
            texte[10] !== " "
        ) {
            formatValide = false;
        }

        // Vérifier que la date contient uniquement des chiffres et des /
        if (formatValide === true) {
            for (let i = 0; i < 8; i++) {

                if (i !== 2 && i !== 5) {
                    if (texte[i] < "0" || texte[i] > "9") {
                        formatValide = false;
                        break;
                    }
                }
            }
        }

        if (formatValide === true) {

            const elements = texte.slice(0, 8).split("/");

            const j = Number(elements[0]);
            const m = Number(elements[1]);
            const a = 2000 + Number(elements[2]);

            const date = new Date(Date.UTC(a, m - 1, j));

            // Vérifier que la date existe réellement (ex : 31/02/23)
            if (
                date.getUTCDate() === j &&
                date.getUTCMonth() === m - 1 &&
                date.getUTCFullYear() === a
            ) {

                const cleDate = a * 10000 + m * 100 + j;

                if (cleDate > dateRecente) {
                    dateRecente = cleDate;
                    resultat = elements[0] + "/" + elements[1] + "/" + a;
                }
            }
        }
    }

    return resultat;
}


// Afficher les entreprises qui ont plusieurs contacts distincts
function afficherEntreprises(listeFiches) {

    const entreprises = [];

    for (const fiche of listeFiches) {

        if (normaliser(fiche.entreprise) === "") {
            continue;
        }

        let entrepriseTrouvee = null;

        for (const entreprise of entreprises) {
            if (normaliser(entreprise.nom) === normaliser(fiche.entreprise)) {
                entrepriseTrouvee = entreprise;
                break;
            }
        }

        if (entrepriseTrouvee === null) {

            entrepriseTrouvee = {
                nom: fiche.entreprise,
                cles: []
            };

            entreprises.push(entrepriseTrouvee);
        }

        const cle = cleIdentite(fiche);

        // On ne compte pas plusieurs fois le même prospect
        if (!entrepriseTrouvee.cles.includes(cle)) {
            entrepriseTrouvee.cles.push(cle);
        }
    }

    console.log("\nEntreprises ayant plusieurs prospects distincts :");

    let compteur = 0;

    for (const entreprise of entreprises) {

        if (entreprise.cles.length >= 2) {
            console.log(entreprise.nom + " : " +
                entreprise.cles.length + " prospects distincts");

            compteur++;
        }
    }

    if (compteur === 0) {
        console.log("Aucune entreprise concernée");
    }
}


// Afficher les groupes de doublons
function afficherDoublons(groupes, collection) {

    if (collection.length < 2) {
        console.log("Rien à comparer");
        return;
    }

    if (groupes.length === 0) {
        console.log("Aucun doublon en attente");
    } else {
        console.log("Nombre de groupes de doublons : " + groupes.length);
    }

    for (let i = 0; i < groupes.length; i++) {

        const groupe = groupes[i];

        console.log("\nGroupe " + (i + 1) + " - Doublon " + niveauDoublon(groupe));

        for (let j = 0; j < groupe.length; j++) {

            const fiche = groupe[j];

            console.log("Fiche " + (j + 1) + " : " +
                fiche.nom + " " + fiche.prenom + " - " + fiche.entreprise);

            console.log("Domaine : " + fiche.domaine);
            console.log("Position dans la collection : " + (collection.indexOf(fiche) + 1));
            console.log("Email : " + fiche.email);
            console.log("Dernier événement : " + derniereDate(fiche));

            if (
                normaliser(fiche.nom) === "" ||
                normaliser(fiche.prenom) === "" ||
                normaliser(fiche.entreprise) === ""
            ) {
                console.log("Attention : identité incomplète, rapprochement incertain");
            }

            console.log("");
        }
    }

    afficherEntreprises(collection);
}


module.exports = {
    doublons,
    detecterDoublons,
    afficherDoublons
};