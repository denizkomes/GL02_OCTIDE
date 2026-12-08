const { normaliser, domaineExiste } = require("./EF02.js");

function compterDistincts(liste) {
    const cles = [];

    for (const i of liste) {
        const cle = normaliser(i.nom) + "|" + normaliser(i.prenom) + "|" + normaliser(i.entreprise);

        if (!cles.includes(cle)) {
            cles.push(cle);
        }
    }

    return cles.length;
}

function creer_liste_par_domaine(listeprospect, nom_domaine) {
    const sous_liste = [];

    for (const i of listeprospect) {
        if (normaliser(i.domaine) === normaliser(nom_domaine)) {
            sous_liste.push(i);
        }
    }

    return sous_liste;
}

//la gestion d'erreur pour domaine absent est traitée dans l'import des fichiers
function visualiser_par_domaine(listeprospect, domainesConnus = []) {

    let listenomdomaine = [...domainesConnus];

    //on ajoute les domaines qui ne sont pas déjà dans la liste
    for (const i of listeprospect) {
        if (!domaineExiste(listenomdomaine, i.domaine)) {
            listenomdomaine.push(i.domaine);
        }
    }

    if (listeprospect.length === 0 && listenomdomaine.length === 0) {
        console.log("Aucune donnée pour la visualisation");
        return;
    }

    //on classe les domaines par ordre alphabétique
    listenomdomaine.sort(function (a, b) {
        return a.localeCompare(b);
    });

    let listetemp = [];
    let nbfichetemp;
    let nbdistincttemp;
    let hastag = "";
    let maximum = 0;

    //chercher le domaine avec le plus de fiches pour calculer l'échelle
    for (const domaineactuel of listenomdomaine) {
        listetemp = creer_liste_par_domaine(listeprospect, domaineactuel);

        if (listetemp.length > maximum) {
            maximum = listetemp.length;
        }
    }

    let echelle = 1;

    if (maximum > 40) {
        echelle = Math.ceil(maximum / 40);
    }

    console.log("VUE D'ENSEMBLE PAR DOMAINE".padEnd(42) + "Fiches".padStart(6) + "Distincts".padStart(11));//les pad c'est pour avoir un affichage propre

    let somme_distincts = 0;

    for (const domaineactuel of listenomdomaine) {

        listetemp = creer_liste_par_domaine(listeprospect, domaineactuel);

        nbfichetemp = listetemp.length;
        nbdistincttemp = compterDistincts(listetemp);
        hastag = "#".repeat(Math.ceil(nbfichetemp / echelle));

        console.log(domaineactuel.padEnd(42) + String(nbfichetemp).padStart(6) + String(nbdistincttemp).padStart(11) + "   " + hastag);

        somme_distincts += nbdistincttemp;
    }

    let total_fiche = listeprospect.length;
    let total_distincts = compterDistincts(listeprospect);
    let doublons_interdomaine = false;

    //si la somme des distincts est supérieure au total, des contacts sont dans plusieurs domaines
    if (somme_distincts > total_distincts) {
        doublons_interdomaine = true;
    }

    console.log("-".repeat(70));
    console.log("TOTAL".padEnd(42) + String(total_fiche).padStart(6) + String(total_distincts).padStart(11));

    if (doublons_interdomaine === true) {
        console.log("Un ou plusieurs contacts sont présents dans plusieurs domaines, ils comptent pour 1 fois au total");
    }

    if (echelle === 1) {
        console.log("Légende : # = 1 fiche");
    } else {
        console.log("Légende : # = jusqu'à " + echelle + " fiches");
    }
}

module.exports = { visualiser_par_domaine };