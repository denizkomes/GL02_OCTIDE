const readline = require("node:readline/promises");
const fs = require("node:fs");

const { importervCard } = require("./EF01.js");
const { importerBaseProspect, normaliser } = require("./EF02.js");
const { exportBaseProspect } = require("./EF03.js");
const { exportervCard } = require("./EF04.js");
const { lireSelection, filtrerPlusieurs, compter } = require("./EF05.js");
const { detecterDoublons, afficherDoublons } = require("./EF06.js");
const { arbitrerDoublons } = require("./EF07.js");
const { visualiser_par_domaine } = require("./EF08.js");
const { consulter_chronologie } = require("./EF09.js");


function afficherMenu(collection, domaines, selection, groupes) {

    console.log("\n=================== SyncProspect - RegistreTPE ===================");

    console.log("Collection : " + collection.length + " fiches | " +
        domaines.length + " domaines | " +
        groupes.length + " groupes de doublons en attente");

    if (selection === null) {
        console.log("Sélection : tous les domaines");
    } else {
        console.log("Sélection : " + selection.join(", "));
    }

    console.log("------------------------------------------------------------------");
    console.log("1. Importer un export vCard         6. Détecter les doublons");
    console.log("2. Importer un export BaseProspect  7. Arbitrer les doublons");
    console.log("3. Exporter vers BaseProspect       8. Vue d'ensemble par domaine");
    console.log("4. Exporter vers vCard              9. Chronologie des contacts");
    console.log("5. Choisir les domaines (filtre)    H. Aide       Q. Quitter");
    console.log("------------------------------------------------------------------");
}


function afficherAide() {

    console.log("\n--- Aide ---");
    console.log("1 : Importer un fichier .vcf (version 3.0 ou 4.0)");
    console.log("2 : Importer un fichier .bp");
    console.log("3 : Exporter la sélection vers un fichier .bp");
    console.log("4 : Exporter la sélection vers un fichier .vcf");
    console.log("5 : Choisir les domaines (ex : 1,2 ou *)");
    console.log("6 : Détecter les doublons sans modifier les fiches");
    console.log("7 : Arbitrer : K1 garder la fiche 1, F fusionner, R reporter, D distinctes");
    console.log("8 : Afficher les statistiques par domaine");
    console.log("9 : Rechercher par nom, prénom ou entreprise puis choisir les fiches");
    console.log("H : Afficher l'aide");
    console.log("Q : Quitter");
}


function ajouterDomaines(domaines, nouveauxDomaines) {

    for (const domaine of nouveauxDomaines) {

        let existe = false;

        for (const d of domaines) {
            if (normaliser(d) === normaliser(domaine)) {
                existe = true;
                break;
            }
        }

        if (existe === false) {
            domaines.push(domaine);
        }
    }
}


// On garde aussi les domaines qui ne contiennent aucune fiche
async function selectionnerDomaines(collection, domaines, selection, rl) {

    if (collection.length === 0) {
        console.log("La collection est vide");
        return selection;
    }

    for (let i = 0; i < domaines.length; i++) {
        console.log((i + 1) + ". " + domaines[i] +
            " (" + compter(collection, domaines[i]) + " fiche(s))");
    }

    console.log("* : Tous les domaines");

    while (true) {

        const rep = await rl.question(
            "Choisissez les domaines (ex : 1,2 ou *) : "
        );

        try {

            const nouvelleSelection = lireSelection(rep, domaines);
            const prospects = filtrerPlusieurs(collection, nouvelleSelection);

            if (prospects.length === 0) {
                console.log("Sélection vide, ancienne sélection conservée");
                return selection;
            }

            console.log("Domaines retenus : " +
                (nouvelleSelection === null ?
                    "Tous les domaines" : nouvelleSelection.join(", ")));

            console.log(prospects.length + " fiches sélectionnées");

            return nouvelleSelection;

        } catch (e) {
            console.log(e.message);
        }
    }
}


async function rechercherProspects(collection, rl) {

    const critere = normaliser(await rl.question(
        "Nom, prénom ou entreprise (ex : Smith) : "
    ));

    if (critere === "") {
        console.log("Critère de recherche vide");
        return;
    }

    const resultats = [];

    for (const fiche of collection) {

        if (
            normaliser(fiche.nom).includes(critere) ||
            normaliser(fiche.prenom).includes(critere) ||
            normaliser(fiche.entreprise).includes(critere)
        ) {
            resultats.push(fiche);
        }
    }

    if (resultats.length === 0) {
        console.log("Aucun prospect trouvé");
        return;
    }

    for (let i = 0; i < resultats.length; i++) {

        const fiche = resultats[i];

        console.log((i + 1) + ". " + fiche.nom + " " +
            fiche.prenom + " - " + fiche.entreprise +
            " - " + fiche.domaine);
    }

    while (true) {

        const rep = await rl.question(
            "Fiches à consulter (ex : 1,2 ou *) : "
        );

        let fiches;

        try {
            fiches = lireSelection(rep, resultats);
        } catch (e) {
            console.log(e.message);
            continue;
        }

        if (fiches === null) {
            fiches = resultats;
        }

        consulter_chronologie(fiches);

        return;
    }
}


// Une vCard ne conserve pas les domaines vides ni la position d'un TEL2 seul
function exportvCardComplet(collection, domaines) {

    for (const fiche of collection) {

        if (
            (fiche.nom.trim() === "" &&
                fiche.prenom.trim() === "" &&
                fiche.entreprise.trim() === "") ||
            (fiche.telephone1 === "" && fiche.telephone2 !== "")
        ) {
            return false;
        }
    }

    for (const domaine of domaines) {
        if (compter(collection, domaine) === 0) {
            return false;
        }
    }

    return true;
}


async function confirmerSortie(rl, nonExportees) {

    if (nonExportees === false) {
        return true;
    }

    let rep = "";

    while (rep !== "o" && rep !== "n") {

        rep = (await rl.question(
            "Des données ne sont pas exportées. Quitter ? (o/n) : "
        )).trim().toLowerCase();
    }

    return rep === "o";
}


async function menuPrincipal() {

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const collection = [];
    const domaines = [];
    const groupesDistincts = [];
    const sources = [];

    let selection = null;
    let nonExportees = false;
    let continuer = true;
    let controleur = null;
    let fermee = false;

    // Gestion de Ctrl+C pendant une saisie
    rl.on("SIGINT", function () {
        if (controleur !== null) {
            controleur.abort();
        }
    });

    rl.on("close", function () {
        fermee = true;

        if (controleur !== null) {
            controleur.abort();
        }
    });

    async function poserQuestion(message) {

        if (fermee) {
            throw new Error("Interface fermée");
        }

        controleur = new AbortController();

        try {
            return await rl.question(message, {
                signal: controleur.signal
            });

        } finally {
            controleur = null;
        }
    }

    const saisie = {
        question: poserQuestion
    };


    while (continuer && !fermee) {

        const groupes = detecterDoublons(
            collection, groupesDistincts, true
        );

        afficherMenu(collection, domaines, selection, groupes);

        try {

            const choix = (await saisie.question(
                "Votre choix : "
            )).trim().toUpperCase();

            switch (choix) {

                // EF01 : Import vCard
                case "1": {

                    const chemin = (await saisie.question(
                        "Chemin du fichier (ex : contacts.vcf) : "
                    )).trim();

                    const domaine = (await saisie.question(
                        "Domaine par défaut (facultatif) : "
                    )).trim();

                    const prospects = importervCard(chemin, domaine);

                    if (prospects.length > 0) {

                        sources.push(fs.realpathSync(chemin));

                        for (const fiche of prospects) {
                            collection.push(fiche);
                            ajouterDomaines(domaines, [fiche.domaine]);
                        }

                        nonExportees = true;
                    }

                    break;
                }


                // EF02 : Import BaseProspect
                case "2": {

                    const chemin = (await saisie.question(
                        "Chemin du fichier (ex : prosp_1.bp) : "
                    )).trim();

                    const resultat = importerBaseProspect(chemin);

                    sources.push(fs.realpathSync(chemin));

                    for (const fiche of resultat.prospects) {
                        collection.push(fiche);
                    }

                    ajouterDomaines(domaines, resultat.domaines);

                    console.log(resultat.nombreFiches + " fiches et " +
                        resultat.nombreDomaines + " domaines importés");

                    for (const d of resultat.bilanDomaines) {

                        console.log(d.domaine + " : " +
                            d.nombreFiches + " fiche(s)");
                    }

                    for (const a of resultat.avertissements) {

                        console.log(a.fichier + " - Ligne " +
                            a.ligne + " : " + a.message);
                    }

                    if (resultat.nombreFiches > 0 ||
                        resultat.nombreDomaines > 0) {

                        nonExportees = true;
                    }

                    break;
                }


                // EF03 et EF04 : Export des prospects
                case "3":
                case "4": {

                    const prospects = filtrerPlusieurs(
                        collection, selection
                    );

                    if (prospects.length === 0) {
                        console.log("Aucun prospect à exporter");
                        break;
                    }

                    const extension = choix === "3" ? ".bp" : ".vcf";

                    const chemin = (await saisie.question(
                        "Fichier de sortie (ex : sortie" +
                        extension + ") : "
                    )).trim();

                    // Ne pas modifier un fichier source importé (ENF03)
                    if (
                        fs.existsSync(chemin) &&
                        sources.includes(fs.realpathSync(chemin))
                    ) {
                        console.log("Export annulé : choisissez un autre fichier que le fichier source");
                        break;
                    }

                    const domainesExportes =
                        selection === null ? domaines : selection;

                    let succes;

                    if (choix === "3") {

                        succes = await exportBaseProspect(
                            prospects, chemin, saisie,
                            groupes.length, domainesExportes
                        );

                    } else {

                        succes = await exportervCard(
                            prospects, chemin, saisie
                        );
                    }

                    if (
                        succes === true &&
                        prospects.length === collection.length &&
                        domainesExportes.length === domaines.length
                    ) {

                        if (choix === "3" ||
                            exportvCardComplet(collection, domaines)) {

                            nonExportees = false;
                        }
                    }

                    break;
                }


                // EF05 : Filtrer par domaine
                case "5": {

                    selection = await selectionnerDomaines(
                        collection, domaines, selection, saisie
                    );

                    break;
                }


                // EF06 : Détecter les doublons
                case "6": {

                    afficherDoublons(groupes, collection);

                    break;
                }


                // EF07 : Arbitrer les doublons
                case "7": {

                    if (groupes.length === 0) {
                        console.log("Aucun doublon à arbitrer");
                        break;
                    }

                    const ancienneTaille = collection.length;

                    try {

                        await arbitrerDoublons(
                            collection, saisie, groupesDistincts
                        );

                    } finally {

                        if (ancienneTaille !== collection.length) {
                            nonExportees = true;
                        }
                    }

                    break;
                }


                // EF08 : Visualiser par domaine
                case "8": {

                    const prospects = filtrerPlusieurs(
                        collection, selection
                    );

                    const domainesSelectionnes =
                        selection === null ? domaines : selection;

                    visualiser_par_domaine(
                        prospects, domainesSelectionnes
                    );

                    break;
                }


                // EF09 : Consulter la chronologie
                case "9": {

                    await rechercherProspects(collection, saisie);

                    break;
                }


                case "H": {

                    afficherAide();

                    break;
                }


                case "Q": {

                    if (await confirmerSortie(saisie, nonExportees)) {
                        continuer = false;
                    }

                    break;
                }


                default: {

                    console.log(
                        "Choix invalide, veuillez saisir 1 à 9, H ou Q"
                    );
                }
            }

        } catch (e) {

            if (fermee) {
                break;
            }

            if (e.name === "AbortError") {

                console.log("\nInterruption demandée");

                try {

                    if (await confirmerSortie(saisie, nonExportees)) {
                        continuer = false;
                    }

                } catch (erreur) {

                    if (!fermee) {
                        console.log("Sortie annulée");
                    }
                }

            } else {

                console.log("Erreur : " + e.message);
            }
        }
    }

    if (fermee && nonExportees) {
        console.log("Attention : données non exportées");
    }

    rl.close();

    console.log("Au revoir !");
}


menuPrincipal().catch(function (e) {
    console.log("Erreur : " + e.message);
});