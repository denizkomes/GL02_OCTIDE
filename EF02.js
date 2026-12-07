//P.15 du cdc explique ce qu'est un fichier .bp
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

function importerBaseProspect(chemin) {

    const contenu = lireFichier(chemin);
    const lignes = contenu.split(/\r?\n/); //Signes à la fin permettent de lire les fin lignes

    let domaineCourant = "Non renseigné";
    let domaines = [];
    let prospects = [];
    let prospectCourant = null;
    let endTrouve = false;
    let avertissements = [];
    let numeroLigne = 0
    let domaineTrouve = false;


    for (const ligne of lignes) {
        numeroLigne++
        if (ligne.trim().toUpperCase() === "END") {
            endTrouve = true;
            break;
        }
        if (ligne.toLowerCase().startsWith("### domaine :")) {
            if (prospectCourant !== null) {
                prospects.push(prospectCourant);
                prospectCourant = null;
            }

            domaineCourant = ligne.substring("### Domaine :".length).trim();//Méthode substring enlève lingueur de la chaine de caractère que t'as mit
            if (!domaineExiste(domaines, domaineCourant)) {
                domaines.push(domaineCourant);
            };
            domaineTrouve = true;

        } else if (ligne.toLowerCase().startsWith("nom :")) { // D'après la p.10 du cdc un fiche commence toujours par une ligne nom
            if (domaineTrouve === false) {
                avertissements.push({
                    fichier: chemin,
                    ligne: numeroLigne,
                    message: "Prospect sans domaine"
                });


                if (!domaineExiste(domaines, domaineCourant)) {
                    domaines.push(domaineCourant);
                };
            }
            if (prospectCourant !== null) {
                prospects.push(prospectCourant);
            }

            let nom = ligne.substring("Nom :".length).trim();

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
            const position = ligne.indexOf(":")
            if (position !== -1) {
                const champ = ligne.substring(0, position).trim().toLowerCase() //Substring pour extraire une sous chaine (morceau de texte)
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
                            })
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

    if (prospectCourant !== null) {
        prospects.push(prospectCourant);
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
        bilanDomaines: bilanDomaines,
    };
}

// Appel de la fonction à l'extérieur de celle-ci
module.exports = {
    importerBaseProspect,
    normaliser, //Pour EF06
    domaineExiste,
    compterProspects
};

/*
//lecture des fichiers
const fichierimprimantes ="./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp"; //celui avec 2 tels
const fichierboissons="./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp"; //rempli 1 seul tel
const fichiercession="./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp"; //vide
const fichiercompta="./data_SujetB/ComptabilitEtGestion/prosp_1.bp";//vide
const fichierpermtel="./data_SujetB/PermanenceTelephonique/prosp_1.bp";//1 fiche
const fichierportique ="./data_SujetB/PortiquesDeSecurite/prosp_1.bp";//2tel



///TESTTTT
try {
    const resultat = importerBaseProspect(fichierportique);

    console.log(resultat.prospects);
    console.log(resultat.domaines);
    console.log("Nombre de fiches :", resultat.nombreFiches);
    console.log("Nombre de domaines :", resultat.nombreDomaines);
    console.log("Bilan par domaine :", resultat.bilanDomaines);
    console.log("Avertissements :", resultat.avertissements);

} catch (erreur) {
    console.error("Erreur d'importation :", erreur.message);
}
*/