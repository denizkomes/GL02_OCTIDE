const { normaliser } = require("./EF02.js");

// Compter les contacts distincts
function compterDistincts(liste) {

    const cles = [];

    for (const i of liste) {

        // Le domaine et le téléphone ne font pas partie de la clé
        const cle = normaliser(i.nom) + "|" +
                    normaliser(i.prenom) + "|" +
                    normaliser(i.entreprise);

        if (!cles.includes(cle)) {
            cles.push(cle);
        }
    }

    return cles.length;
}


// Créer une sous-liste contenant les prospects d'un domaine
function creer_liste_par_domaine(listeprospect, nom_domaine) {

    const sous_liste = [];

    for (const i of listeprospect) {

        if (normaliser(i.domaine) === normaliser(nom_domaine)) {
            sous_liste.push(i);
        }
    }

    return sous_liste;
}


// Afficher les statistiques par domaine
function visualiser_par_domaine(listeprospect, domainesConnus = []) {

    const listenomdomaine = [];

    // Récupérer les domaines connus dans EF10
    for (const domaine of domainesConnus) {

        let existe = false;

        for (const d of listenomdomaine) {

            if (normaliser(d) === normaliser(domaine)) {
                existe = true;
                break;
            }
        }

        if (existe === false) {
            listenomdomaine.push(domaine);
        }
    }

    // Ajouter les domaines présents dans la liste des prospects
    for (const i of listeprospect) {

        let existe = false;

        for (const domaine of listenomdomaine) {

            if (normaliser(domaine) === normaliser(i.domaine)) {
                existe = true;
                break;
            }
        }

        if (existe === false) {
            listenomdomaine.push(i.domaine);
        }
    }

    if (listeprospect.length === 0 &&
        listenomdomaine.length === 0) {

        console.log("Aucune donnée pour la visualisation");
        return;
    }

    // Classer les domaines par ordre alphabétique
    listenomdomaine.sort(function (a, b) {
        return a.localeCompare(b);
    });

    // Chercher le domaine qui contient le plus de fiches
    let maximum = 0;

    for (const domaine of listenomdomaine) {

        const listetemp = creer_liste_par_domaine(
            listeprospect, domaine
        );

        if (listetemp.length > maximum) {
            maximum = listetemp.length;
        }
    }

    // Calculer l'échelle pour ne pas dépasser 40 hashtags
    let echelle = 1;

    if (maximum > 40) {
        echelle = Math.ceil(maximum / 40);
    }

    console.log(
        "\nVUE D'ENSEMBLE PAR DOMAINE".padEnd(43) +
        "Fiches".padStart(6) +
        "Distincts".padStart(11)
    );

    let sommeDistincts = 0;

    // Afficher les informations de chaque domaine
    for (const domaine of listenomdomaine) {

        const listetemp = creer_liste_par_domaine(
            listeprospect, domaine
        );

        const nbfichetemp = listetemp.length;
        const nbdistincttemp = compterDistincts(listetemp);

        // Créer l'histogramme du domaine
        const hastag = "#".repeat(
            Math.ceil(nbfichetemp / echelle)
        );

        console.log(
            domaine.padEnd(42) +
            String(nbfichetemp).padStart(6) +
            String(nbdistincttemp).padStart(11) +
            "   " + hastag
        );

        sommeDistincts += nbdistincttemp;
    }

    // Calculer les totaux de toute la liste
    const total_fiche = listeprospect.length;
    const total_distincts = compterDistincts(listeprospect);

    console.log("-".repeat(70));

    console.log(
        "TOTAL".padEnd(42) +
        String(total_fiche).padStart(6) +
        String(total_distincts).padStart(11)
    );

    // Vérifier si certains contacts sont dans plusieurs domaines
    if (sommeDistincts > total_distincts) {

        console.log(
            "Un ou plusieurs contacts sont présents dans plusieurs domaines."
        );

        console.log(
            "Ils ne comptent qu'une fois dans le total."
        );
    }

    // Afficher la légende de l'histogramme
    if (echelle === 1) {

        console.log("Légende : # = 1 fiche");

    } else {

        console.log("Légende : # = jusqu'à " + echelle + " fiches");
    }
}

module.exports = { visualiser_par_domaine };