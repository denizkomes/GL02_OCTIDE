const { normaliser } = require("./EF02.js");

function filtrer(liste, domaine) {
    return liste.filter(function (prospect) {
        return normaliser(prospect.domaine) === normaliser(domaine);
    });
}

function compter(liste, domaine) {
    return filtrer(liste, domaine).length;
}

// Récupérer les domaines sans les avoir plusieurs fois
function listerDomaines(liste) {
    const domaines = [];

    for (const prospect of liste) {
        if (!domaines.some(function (domaine) {
            return normaliser(domaine) === normaliser(prospect.domaine);
        })) {
            domaines.push(prospect.domaine);
        }
    }

    return domaines;
}

function lireSelection(saisie, domaines) {
    saisie = saisie.trim();

    // null correspond à tous les domaines
    if (saisie === "*") {
        return null;
    }

    // Vérifier que chaque élément saisi est un nombre
    const parties = saisie.split(",");

    for (const partie of parties) {
        const nombre = partie.trim();

        if (nombre === "") {
            throw new Error("Saisie invalide");
        }

        for (const caractere of nombre) {
            if (caractere < "0" || caractere > "9") {
                throw new Error("Saisie invalide");
            }
        }
    }

    const numeros = parties.map(Number);
    const selection = [];

    for (const numero of numeros) {
        if (numero < 1 || numero > domaines.length) {
            throw new Error("Numéro inconnu");
        }

        const domaine = domaines[numero - 1];

        if (!selection.includes(domaine)) {
            selection.push(domaine);
        }
    }

    return selection;
}

function filtrerPlusieurs(liste, selection) {
    if (selection === null) {
        return liste.slice(); // Pour ne pas modifier la liste de base
    }

    const resultat = [];

    for (const prospect of liste) {
        for (const domaine of selection) {

            if (normaliser(prospect.domaine) === normaliser(domaine)) {
                resultat.push(prospect);
                break;
            }
        }
    }

    return resultat;
}

function afficherDomaines(liste) {
    const domaines = listerDomaines(liste);

    console.log("--- Choisir les domaines ---");

    for (let i = 0; i < domaines.length; i++) {
        const nombre = compter(liste, domaines[i]);

        console.log((i + 1) + ". " + domaines[i] + " (" + nombre + " fiche(s))");
    }

    console.log("* : Tous les domaines");

    return domaines;
}

function changerSelection(liste, saisie, ancienneSelection) {
    const domaines = listerDomaines(liste);
    const nouvelleSelection = lireSelection(saisie, domaines);
    const resultat = filtrerPlusieurs(liste, nouvelleSelection);

    // D'après le cdc on conserve l'ancienne sélection si la nouvelle est vide
    if (resultat.length === 0) {
        console.log("Sélection vide, ancienne sélection conservée");
        return ancienneSelection;
    }

    if (nouvelleSelection === null) {
        console.log("Domaines retenus : Tous les domaines");
    } else {
        let domainesRetenus = nouvelleSelection.join(", ");
        console.log("Domaines retenus : " + domainesRetenus);
    }

    console.log(resultat.length + " fiches sélectionnées");

    return nouvelleSelection;
}

async function choisirDomaines(liste, ancienneSelection, rl) {
    if (liste.length === 0) {
        console.log("La collection est vide");
        return ancienneSelection;
    }

    afficherDomaines(liste);

    while (true) {
        const saisie = await rl.question(
            "Choisissez les domaines (ex : 1,2 ou *) : "
        );

        try {
            const selection = changerSelection(liste, saisie, ancienneSelection);
            return selection;

        } catch (erreur) {
            console.log(erreur.message);
        }
    }
}

module.exports = {
    normaliser,
    filtrer,
    compter,
    listerDomaines,
    lireSelection,
    filtrerPlusieurs,
    afficherDomaines,
    changerSelection,
    choisirDomaines
};