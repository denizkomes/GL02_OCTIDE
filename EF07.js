/*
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
*/


// EF07 - Arbitrer les doublons
// Le responsable choisit les fiches et les informations
// à conserver sans perdre l'historique des contacts.

const { detecterDoublons } = require("./EF06.js");

// Les différents champs d'une fiche
const champs = [
    "nom",
    "prenom",
    "entreprise",
    "fonction",
    "email",
    "telephone1",
    "telephone2",
    "domaine"
];

// Récupérer la date d'un événement
function recupererDate(evenement) {

    // Séparer les différentes parties de l'événement
    const parties = evenement.trim().split(/\s+/);

    // Vérifier qu'il y a une date, un séparateur et un texte
    if (parties.length < 3) {
        return null;
    }

    // Récupérer la date et le séparateur
    const dateTexte = parties[0];
    const separateur = parties[1];

    // Vérifier que le séparateur est un tiret ou deux-points
    if (separateur !== "-" && separateur !== ":") {
        return null;
    }

    // Séparer le jour, le mois et l'année
    const elementsDate = dateTexte.split("/");

    if (elementsDate.length !== 3) {
        return null;
    }

    // Vérifier que chaque élément contient deux chiffres
    for (const element of elementsDate) {

        if (element.length !== 2) {
            return null;
        }

        for (const caractere of element) {

            if (caractere < "0" || caractere > "9") {
                return null;
            }
        }
    }

    // Convertir les éléments en nombres
    const jour = Number(elementsDate[0]);
    const mois = Number(elementsDate[1]);
    const annee = 2000 + Number(elementsDate[2]);

    const date = new Date(Date.UTC(annee, mois - 1, jour));

    // Vérifier que la date existe réellement
    if (
        date.getUTCDate() !== jour ||
        date.getUTCMonth() !== mois - 1 ||
        date.getUTCFullYear() !== annee
    ) {
        return null;
    }

    return date;
}

// Préserver les remarques des fiches du groupe
function preserverRemarques(groupe) {

    const evenements = [];

    // Parcourir les fiches du groupe
    for (const fiche of groupe) {

        // Séparer les remarques par les points-virgules
        const remarques = (fiche.remarque || "").split(";");

        for (const remarque of remarques) {

            const evenement = remarque.trim();

            // Ne pas ajouter deux fois le même événement
            if (evenement && !evenements.includes(evenement)) {
                evenements.push(evenement);
            }
        }
    }

    // Trier les événements par date croissante
    evenements.sort((a, b) => {

        const date1 = recupererDate(a);
        const date2 = recupererDate(b);

        // Mettre les événements non datés à la fin
        if (date1 === null && date2 === null) {
            return 0;
        }

        if (date1 === null) {
            return 1;
        }

        if (date2 === null) {
            return -1;
        }

        return date1 - date2;
    });

    // Reconstituer la remarque
    return evenements.join("; ");
}

// Récupérer la date la plus récente d'une fiche
function derniereDate(fiche) {

    const evenements = (fiche.remarque || "").split(";");

    let dateRecente = null;

    for (const evenement of evenements) {

        const date = recupererDate(evenement);

        if (
            date !== null &&
            (dateRecente === null || date > dateRecente)
        ) {
            dateRecente = date;
        }
    }

    return dateRecente;
}

// Rechercher la fiche la plus récente du groupe
function fichePlusRecente(groupe) {

    let ficheRecente = groupe[0];
    let dateRecente = derniereDate(ficheRecente);

    // Comparer les dates des différentes fiches
    for (let i = 1; i < groupe.length; i++) {

        const date = derniereDate(groupe[i]);

        if (
            date !== null &&
            (dateRecente === null || date > dateRecente)
        ) {
            ficheRecente = groupe[i];
            dateRecente = date;
        }
    }

    return ficheRecente;
}

// Afficher les fiches du groupe côte à côte
function afficherGroupe(groupe) {

    const tableau = [];

    // Parcourir les champs des fiches
    for (const champ of [...champs, "remarque"]) {

        const ligne = {
            Champ: champ
        };

        // Récupérer la valeur du champ pour chaque fiche
        for (let i = 0; i < groupe.length; i++) {

            ligne["Fiche " + (i + 1)] =
                groupe[i][champ] ?? "";
        }

        tableau.push(ligne);
    }

    console.table(tableau);
}

// Fusionner les fiches d'un groupe
async function fusionnerFiches(groupe, rl) {

    // On part de la fiche la plus récente
    const ficheRecente = fichePlusRecente(groupe);

    // Préparer la fusion sans modifier la collection
    const ficheFusionnee = {};

    // Parcourir les différents champs
    for (const champ of champs) {

        const valeurs = [];

        const valeurRecente =
            String(ficheRecente[champ] ?? "").trim();

        // Récupérer en premier la valeur de la fiche récente
        if (valeurRecente) {
            valeurs.push(valeurRecente);
        }

        // Rechercher les autres valeurs disponibles
        for (const fiche of groupe) {

            const valeur =
                String(fiche[champ] ?? "").trim();

            // Ne pas ajouter les valeurs vides ou identiques
            if (valeur && !valeurs.includes(valeur)) {
                valeurs.push(valeur);
            }
        }

        // Si aucune fiche ne renseigne ce champ
        if (valeurs.length === 0) {

            ficheFusionnee[champ] = "";

        } else if (valeurs.length === 1) {

            // Si une seule valeur est disponible
            ficheFusionnee[champ] = valeurs[0];

        } else {

            // Si plusieurs valeurs sont différentes,
            // demander au responsable laquelle conserver
            console.log(
                "\nValeurs différentes pour le champ : " + champ
            );

            for (let i = 0; i < valeurs.length; i++) {

                console.log(
                    (i + 1) + ". " + valeurs[i]
                );
            }

            let choix;

            do {

                choix = Number(await rl.question(
                    "Quelle valeur conserver ? "
                ));

                if (
                    !Number.isInteger(choix) ||
                    choix < 1 ||
                    choix > valeurs.length
                ) {
                    console.log("Choix invalide.");
                }

            } while (
                !Number.isInteger(choix) ||
                choix < 1 ||
                choix > valeurs.length
            );

            ficheFusionnee[champ] = valeurs[choix - 1];
        }
    }

    // Préserver l'historique des remarques
    ficheFusionnee.remarque = preserverRemarques(groupe);

    return ficheFusionnee;
}

// Remplacer les fiches du groupe par la fiche conservée
function remplacerGroupe(fiches, groupe, ficheConservee) {

    // Parcourir la liste en partant de la fin
    // pour éviter les problèmes de décalage des indices
    for (let i = fiches.length - 1; i >= 0; i--) {

        if (groupe.includes(fiches[i])) {
            fiches.splice(i, 1);
        }
    }

    // Ajouter la fiche conservée à la collection
    fiches.push(ficheConservee);
}

// Arbitrer les doublons
async function arbitrerDoublons(fiches, rl, groupesDistincts) {

    // Récupérer les groupes de doublons grâce à EF06
    const groupes = detecterDoublons(
        fiches,
        groupesDistincts
    );

    let groupesResolus = 0;
    let groupesReportes = 0;
    let nombreDistincts = 0;

    // Parcourir les groupes de doublons
    for (let i = 0; i < groupes.length; i++) {

        const groupe = groupes[i];

        console.log("\nGroupe " + (i + 1) + " :");

        // Afficher les fiches du groupe
        afficherGroupe(groupe);

        // Proposer la fiche la plus récente
        const ficheRecente = fichePlusRecente(groupe);

        const numero = groupe.indexOf(ficheRecente) + 1;

        if (derniereDate(ficheRecente) === null) {

            console.log(
                "Aucune date valide. Fiche proposée : " + numero
            );

        } else {

            console.log(
                "Fiche la plus récente : " + numero
            );
        }

        // Afficher les différentes décisions possibles
        console.log("K suivi du numéro : garder une fiche");
        console.log("F : fusionner");
        console.log("R : reporter");
        console.log("D : déclarer distinctes");

        let choix;
        let choixValide = false;

        // Demander une décision tant que le choix est invalide
        while (!choixValide) {

            choix = (await rl.question(
                "Votre décision : "
            )).trim().toUpperCase();

            if (
                choix === "F" ||
                choix === "R" ||
                choix === "D"
            ) {
                choixValide = true;

            } else if (/^K\d+$/.test(choix)) {

                const numeroChoisi = Number(choix.slice(1));

                if (
                    numeroChoisi >= 1 &&
                    numeroChoisi <= groupe.length
                ) {
                    choixValide = true;
                }
            }

            if (!choixValide) {
                console.log("Choix invalide.");
            }
        }

        let ficheFusionnee;

        // Préparer la fusion avant la confirmation
        if (choix === "F") {

            ficheFusionnee = await fusionnerFiches(groupe, rl);

            console.log("Fiche proposée après fusion :");
            console.log(ficheFusionnee);
        }

        // Demander une confirmation au responsable
        let confirmation;

        do {

            confirmation = (await rl.question(
                "Confirmer la décision ? (o/n) : "
            )).trim().toLowerCase();

        } while (
            confirmation !== "o" &&
            confirmation !== "n"
        );

        // Reporter si la décision n'est pas confirmée
        // ou si le responsable choisit R
        if (confirmation === "n" || choix === "R") {

            groupesReportes++;

            console.log("Groupe reporté.");

            continue;
        }

        // Déclarer les fiches distinctes
        if (choix === "D") {

            groupesDistincts.push(groupe.slice());

            nombreDistincts++;

            console.log("Fiches déclarées distinctes.");

            continue;
        }

        let ficheConservee;

        // Fusionner les fiches
        if (choix === "F") {

            ficheConservee = ficheRecente;

            Object.assign(ficheConservee, ficheFusionnee);

        } else {

            // Garder la fiche choisie par le responsable
            const numeroChoisi = Number(choix.slice(1));

            ficheConservee = groupe[numeroChoisi - 1];

            // Conserver l'historique des contacts
            ficheConservee.remarque =
                preserverRemarques(groupe);
        }

        // Remplacer les anciennes fiches par la nouvelle
        remplacerGroupe(fiches, groupe, ficheConservee);

        groupesResolus++;

        console.log("Groupe résolu.");
    }

    // Afficher le bilan de l'arbitrage
    console.log("\nBilan de l'arbitrage :");

    console.log("Groupes résolus : " + groupesResolus);

    console.log("Groupes reportés : " + groupesReportes);

    console.log(
        "Groupes déclarés distincts : " + nombreDistincts
    );

    console.log("Nombre de fiches : " + fiches.length);

    return fiches;
}

// Exporter les fonctions
module.exports = {
    preserverRemarques,
    arbitrerDoublons
};
