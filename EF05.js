const readline = require("node:readline/promises");
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
}); // Tt ça c juste pour lire la saisie utilisateur
const Fiche = require("./Fiche_prospect.js")

function normaliser(texte) {
    //return texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");

    // On transforme les majuscules en minuscules
    texte = texte.toLowerCase();

    // On supprime les espaces au début et à la fin
    texte = texte.trim();

    // Dictionnaire permettant de remplacer les lettres accentuées
    const accents = {
        "à": "a", "â": "a", "ä": "a",
        "é": "e", "è": "e", "ê": "e", "ë": "e",
        "î": "i", "ï": "i",
        "ô": "o", "ö": "o",
        "ù": "u", "û": "u", "ü": "u",
        "ÿ": "y",
        "ç": "c"
    };

    let resultat = "";

    for (const caractere of texte) {

        // Si le caractère est présent dans le dictionnaire
        if (accents[caractere] !== undefined) {

            // On ajoute sa version sans accent
            resultat += accents[caractere];

        } else if (caractere.trim() === "") {

            // On ajoute un espace seulement si le résultat
            // ne se termine pas déjà par un espace
            if (!resultat.endsWith(" ")) {
                resultat += " ";
            }

        } else {

            // Sinon, on conserve le caractère normalement
            resultat += caractere;
        }
    }

    return resultat;
}

function filtrer(liste, domaine) {
    return liste.filter(function (prospect) {
        return normaliser(prospect.domaine) === normaliser(domaine)
    });
} // Enft filtrer il va te retourner un nouveau tableu avec tout les prospects qui retournent true à la comparaison.

function compter(liste, domaine) {
    return filtrer(liste, domaine).length
}

function listerDomaines(liste) {
    const domaines = [];

    for (const prospect of liste) {
        if (!domaines.some(function (domaine) {
            return normaliser(domaine) === normaliser(prospect.domaine);
        })) {
            domaines.push(prospect.domaine);
        };
    }

    return domaines;
}

function lireSelection(saisie, domaines) {
    if (saisie === "*") {
        return null;
    }

    if (!/^\d+(, *\d+)*$/.test(saisie)) {
        throw new Error("Saisie invalide");
    }

    const numeros = saisie.split(",").map(Number);
    const selection = []

    for (const numero of numeros) {
        if (numero < 1 || numero > domaines.length) {
            throw new Error("Numéro de domaine inconnu");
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
        return liste.slice(); //Pcq il ne faut faire aucune modif sur la liste de base
    }

    const resultat = [];
    for (const domaine of selection) {
        const prospectsFiltres = filtrer(liste, domaine);
        for (const prospect of prospectsFiltres) {
            resultat.push(prospect);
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

    if (resultat.length === 0) {
        console.log("Sélection vide");
        return ancienneSelection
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


/*
Quand on va utiliser ces fonction dans le menu,
d'après cahier des charges :
-D'abord on affiche les domaines dispo
-Puis on attend la saisie utilisateur
-Si la saisie est bone on retoutne la nouvelle selection 
*/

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