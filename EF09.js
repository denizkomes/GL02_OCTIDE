const { normaliser } = require("./EF02.js");

// Algorithme pour vérifier si la date est bonne
function dateValide(jour, mois, annee) {

    if (mois < 1 || mois > 12 || jour < 1) {
        return false;
    }

    const nbJours = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    // Vérifier si l'année est bissextile
    if (annee % 4 === 0 && (annee % 100 !== 0 || annee % 400 === 0)) {
        nbJours[1] = 29;
    }

    if (jour > nbJours[mois - 1]) {
        return false;
    }

    return true;
}


// Vérifier le format jj/mm/aa - texte ou jj/mm/aa : texte
function formatValide(texte) {

    if (texte.length < 12) {
        return false;
    }

    if (texte[2] !== "/" || texte[5] !== "/") {
        return false;
    }

    if (texte[8] !== " " || texte[10] !== " ") {
        return false;
    }

    if (texte[9] !== "-" && texte[9] !== ":") {
        return false;
    }

    // Vérifier les chiffres de la date
    for (let i = 0; i < 8; i++) {

        if (i !== 2 && i !== 5) {
            if (texte[i] < "0" || texte[i] > "9") {
                return false;
            }
        }
    }

    return true;
}


// Afficher la chronologie des prospects sélectionnés
function consulter_chronologie(listeprospect) {

    const evenements = [];
    const nonDates = [];
    const sansRemarque = [];
    const contactsDistincts = [];

    if (listeprospect.length === 0) {
        console.log("Aucun prospect trouvé");
        return;
    }

    for (const prospect of listeprospect) {

        // Compter les prospects distincts
        const cleIdentite = normaliser(prospect.nom) + "|" +
            normaliser(prospect.prenom) + "|" +
            normaliser(prospect.entreprise);

        if (!contactsDistincts.includes(cleIdentite)) {
            contactsDistincts.push(cleIdentite);
        }

        // Vérifier si la fiche contient une remarque
        if (prospect.remarque.trim() === "") {

            sansRemarque.push(prospect);
            continue;
        }

        // Séparer les différents événements de la remarque
        const listevent = prospect.remarque.split(";");

        for (const event of listevent) {

            const texte = event.trim();

            // Ignorer les événements vides
            if (texte === "") {
                continue;
            }

            let dateCorrecte = false;

            if (formatValide(texte)) {

                const elements = texte.slice(0, 8).split("/");

                const jour = Number(elements[0]);
                const mois = Number(elements[1]);
                const annee = 2000 + Number(elements[2]);

                if (dateValide(jour, mois, annee)) {

                    dateCorrecte = true;

                    const date = elements[0] + "/" +
                        elements[1] + "/" + annee;

                    const commentaire = texte.slice(11).trim();

                    // Vérifier si l'événement existe déjà pour ce prospect
                    let double = false;

                    for (const e of evenements) {

                        if (
                            e.date === date &&
                            e.commentaire === commentaire &&
                            normaliser(e.fiche.nom) === normaliser(prospect.nom) &&
                            normaliser(e.fiche.prenom) === normaliser(prospect.prenom) &&
                            normaliser(e.fiche.entreprise) === normaliser(prospect.entreprise)
                        ) {
                            double = true;
                            break;
                        }
                    }

                    // Ajouter l'événement s'il n'est pas déjà présent
                    if (double === false) {

                        evenements.push({
                            fiche: prospect,
                            date: date,
                            commentaire: commentaire,
                            cle: annee * 10000 + mois * 100 + jour
                        });
                    }
                }
            }

            // Si la date est absente ou incorrecte
            if (dateCorrecte === false) {

                nonDates.push({
                    fiche: prospect,
                    texte: texte
                });
            }
        }
    }

    // Trier les événements par date croissante
    evenements.sort(function (x, y) {
        return x.cle - y.cle;
    });

    console.log(
        "\nCHRONOLOGIE - " +
        contactsDistincts.length + " prospects, " +
        evenements.length + " événements (tri par date croissante)"
    );

    // Afficher les événements datés
    for (const e of evenements) {

        console.log(
            e.date + "   " +
            e.fiche.nom + " " +
            e.fiche.prenom + " (" +
            e.fiche.entreprise + ") - " +
            e.fiche.domaine
        );

        console.log("           " + e.commentaire);
    }

    if (evenements.length === 0) {
        console.log("Aucun événement daté");
    }

    // Afficher les événements non datés
    console.log("\nÉvénements non datés : " + nonDates.length);

    for (const e of nonDates) {

        console.log(
            "Date non déterminée - " +
            e.fiche.nom + " " +
            e.fiche.prenom + " (" +
            e.fiche.entreprise + ") - " +
            e.fiche.domaine
        );

        console.log("           " + e.texte);
    }

    // Afficher les prospects qui n'ont aucune remarque
    console.log("\nFiches sans remarque : " + sansRemarque.length);

    for (const prospect of sansRemarque) {

        console.log(
            prospect.nom + " " + prospect.prenom +
            " (" + prospect.entreprise + ")"
        );
    }
}

module.exports = { consulter_chronologie };