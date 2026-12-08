// P.15 du cdc explique ce qu'est un fichier .bp
const fs = require("node:fs");
const Fiche = require("./Fiche_prospect.js");

function lireFichier(chemin) {
    return fs.readFileSync(chemin, "utf8");
}

function telephoneValide(telephone) {
    if (telephone.length !== 10) {
        return false;
    }

    for (const caractere of telephone) {
        if (caractere < "0" || caractere > "9") {
            return false;
        }
    }

    return true;
}


function normaliser(texte) {

    let texteDecompose = texte.normalize("NFD");
    let texteSansAccents = texteDecompose.replace(/[\u0300-\u036f]/g, "");
    let texteMinuscule = texteSansAccents.toLowerCase();
    let texteSansEspaces = texteMinuscule.trim();

    // Remplacer les espaces successifs par un seul espace
    let texteNormalise = texteSansEspaces.replace(/\s+/g, " ");

    return texteNormalise;
}


function domaineExiste(domaines, domaineRecherche) {

    for (const domaine of domaines) {
        if (normaliser(domaine) === normaliser(domaineRecherche)) {
            return true;
        }
    }

    return false;
}


function compterProspects(prospects, domaineRecherche) {
    let compteur = 0;

    for (const prospect of prospects) {
        if (normaliser(prospect.domaine) === normaliser(domaineRecherche)) {
            compteur++;
        }
    }

    return compteur;
}


// Vérifier l'identité de la fiche avant de l'ajouter
function ajouterProspect(prospects, prospect, avertissements, chemin, numeroLigne) {

    if (prospect === null) {
        return;
    }

    if (
        prospect.nom.trim() === "" &&
        prospect.prenom.trim() === "" &&
        prospect.entreprise.trim() === ""
    ) {
        avertissements.push({
            fichier: chemin,
            ligne: numeroLigne,
            message: "Prospect sans identité, fiche ignorée"
        });

    } else {
        prospects.push(prospect);
    }
}


function importerBaseProspect(chemin) {

    const contenu = lireFichier(chemin);
    const lignes = contenu.replace(/^\uFEFF/, "").split(/\r?\n/);

    let domaineCourant = "Non renseigné";
    let domaines = [];
    let prospects = [];
    let prospectCourant = null;
    let endTrouve = false;
    let avertissements = [];
    let numeroLigne = 0;
    let domaineTrouve = false;
    let debutProspect = 0;

    for (const ligne of lignes) {

        numeroLigne++;

        if (ligne.trim().toUpperCase() === "END") {
            endTrouve = true;
            break;
        }

        if (ligne.toLowerCase().startsWith("### domaine :")) {

            if (prospectCourant !== null) {

                ajouterProspect(
                    prospects, prospectCourant,
                    avertissements, chemin, debutProspect
                );

                prospectCourant = null;
            }

            domaineCourant = ligne.substring("### Domaine :".length).trim();

            // Si le domaine est vide
            if (domaineCourant === "") {

                domaineCourant = "Non renseigné";

                avertissements.push({
                    fichier: chemin,
                    ligne: numeroLigne,
                    message: "Domaine vide"
                });
            }

            if (!domaineExiste(domaines, domaineCourant)) {
                domaines.push(domaineCourant);
            }

            domaineTrouve = true;

        } else if (ligne.toLowerCase().startsWith("nom :")) {

            // D'après la p.10 du cdc une fiche commence toujours par Nom
            if (domaineTrouve === false) {

                avertissements.push({
                    fichier: chemin,
                    ligne: numeroLigne,
                    message: "Prospect sans domaine"
                });

                if (!domaineExiste(domaines, domaineCourant)) {
                    domaines.push(domaineCourant);
                }
            }

            if (prospectCourant !== null) {

                ajouterProspect(
                    prospects, prospectCourant,
                    avertissements, chemin, debutProspect
                );
            }

            let nom = ligne.substring("Nom :".length).trim();
            debutProspect = numeroLigne;

            prospectCourant = new Fiche(
                domaineCourant,
                nom,
                "",
                "",
                "",
                "",
                "",
                "",
                ""
            );

        } else if (prospectCourant !== null) {

            const position = ligne.indexOf(":");

            if (position !== -1) {

                const champ = ligne.substring(0, position).trim().toLowerCase();
                const valeur = ligne.substring(position + 1).trim();

                switch (champ) {

                    case "prénom":
                        prospectCourant.prenom = valeur;
                        break;

                    case "entreprise":
                        prospectCourant.entreprise = valeur;
                        break;

                    case "fonction":
                        prospectCourant.fonction = valeur;
                        break;

                    case "email":

                        prospectCourant.email = valeur;

                        if (valeur !== "" && !valeur.includes("@")) {
                            avertissements.push({
                                fichier: chemin,
                                ligne: numeroLigne,
                                message: "Email sans @"
                            });
                        }

                        break;

                    case "téléphone1":

                        prospectCourant.telephone1 = valeur;

                        if (valeur !== "" && !telephoneValide(valeur)) {
                            avertissements.push({
                                fichier: chemin,
                                ligne: numeroLigne,
                                message: "Téléphone1 incorrect"
                            });
                        }

                        break;

                    case "téléphone2":

                        prospectCourant.telephone2 = valeur;

                        if (valeur !== "" && !telephoneValide(valeur)) {
                            avertissements.push({
                                fichier: chemin,
                                ligne: numeroLigne,
                                message: "Téléphone2 incorrect"
                            });
                        }

                        break;

                    case "remarque":
                        prospectCourant.remarque = valeur;
                        break;

                    default:

                        avertissements.push({
                            fichier: chemin,
                            ligne: numeroLigne,
                            message: "Champ inconnu : " + champ
                        });

                        break;
                }

            } else if (ligne.trim() !== "") {

                avertissements.push({
                    fichier: chemin,
                    ligne: numeroLigne,
                    message: "Ligne mal formée : " + ligne
                });
            }

        } else if (ligne.trim() !== "") {

            avertissements.push({
                fichier: chemin,
                ligne: numeroLigne,
                message: "Ligne en dehors d'une fiche : " + ligne
            });
        }
    }

    // Ajouter la dernière fiche lue
    if (prospectCourant !== null) {

        ajouterProspect(
            prospects, prospectCourant,
            avertissements, chemin, debutProspect
        );
    }

    if (endTrouve === false) {

        avertissements.push({
            fichier: chemin,
            ligne: numeroLigne,
            message: "END absent du fichier"
        });
    }

    let bilanDomaines = [];

    for (const domaine of domaines) {

        bilanDomaines.push({
            domaine: domaine,
            nombreFiches: compterProspects(prospects, domaine)
        });
    }

    return {
        prospects: prospects,
        domaines: domaines,
        avertissements: avertissements,
        nombreFiches: prospects.length,
        nombreDomaines: domaines.length,
        bilanDomaines: bilanDomaines
    };
}

module.exports = {
    importerBaseProspect,
    normaliser,
    domaineExiste,
    compterProspects
};