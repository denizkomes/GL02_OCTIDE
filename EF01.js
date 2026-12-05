
const fs = require("fs");
const Fiche = require("./Fiche_prospect.js");


// Fonction qui décode les caractères échappés du format vCard
function decoderValeur(valeur) {

    // On crée une chaîne vide qui contiendra le texte décodé
    let resultat = "";

    // On parcourt chaque caractère de la chaîne valeur
    for (let i = 0; i < valeur.length; i++) {

        // On vérifie si le caractère actuel est un antislash
        // et s'il existe bien un caractère après lui
        if (valeur[i] === "\\" && i + 1 < valeur.length) {

            // On récupère le caractère situé juste après l'antislash
            const suivant = valeur[i + 1];

            // Si le caractère suivant est un n minuscule ou majuscule
            if (suivant === "n" || suivant === "N") {

                // On ajoute un saut de ligne au résultat
                resultat += "\n";

                // On saute le caractère suivant car on l'a déjà traité
                i++;

                // Si le caractère suivant est une virgule,
                // un point-virgule ou un antislash
            } else if (suivant === "," || suivant === ";" || suivant === "\\") {

                // On ajoute uniquement le caractère suivant,
                // sans conserver l'antislash qui le précède
                resultat += suivant;

                // On saute le caractère suivant car il a déjà été traité
                i++;

            } else {

                // Si l'échappement n'est pas reconnu,
                // on conserve l'antislash original
                resultat += valeur[i];
            }

        } else {

            // Si ce n'est pas un antislash ou s'il est en fin de chaîne,
            // on ajoute normalement le caractère actuel au résultat
            resultat += valeur[i];
        }
    }

    // On retourne la chaîne de caractères entièrement décodée
    return resultat;
}


function separerValeur(valeur, separateur) {

    // Tableau contenant les différentes parties de la valeur
    const parties = [];

    // Chaîne contenant la partie en cours de lecture
    let partie = "";

    // On parcourt chaque caractère
    for (let i = 0; i < valeur.length; i++) {

        // Si on rencontre un antislash suivi d'un caractère
        if (valeur[i] === "\\" && i + 1 < valeur.length) {

            // On conserve les deux caractères pour les décoder plus tard
            partie += valeur[i] + valeur[i + 1];

            // On saute le caractère suivant
            i++;

        } else if (valeur[i] === separateur) {

            // On décode la partie terminée et on l'ajoute au tableau
            parties.push(decoderValeur(partie));

            // On commence une nouvelle partie
            partie = "";

        } else {

            // On ajoute normalement le caractère à la partie actuelle
            partie += valeur[i];
        }
    }

    // On ajoute la dernière partie au tableau
    parties.push(decoderValeur(partie));

    // On retourne le tableau des parties décodées
    return parties;
}



function importervCard(cheminfichier, domaineDefaut = "Non renseigné") { //pour si aucun domaine est choisi au moins y'a écrit non renseigné
    if (domaineDefaut.trim() === "") {
        domaineDefaut = "Non renseigné";
    }

    let contenu;
    try {
        contenu = fs.readFileSync(cheminfichier, "utf8");
    } catch (erreur) {
        console.log("Erreur : impossible de lire le fichier " + cheminfichier);
        return []
    }



    const contenuDeplie = contenu.replace(/\r?\n[ \t]/g, "");
    const lignes = contenuDeplie.split(/\r?\n/);
    const contacts = [];
    let contactActuel = [];
    let dansContact = false;

    // Étape 1 : récupérer les contacts
    for (const ligne of lignes) {
        if (ligne.toUpperCase() === "BEGIN:VCARD") {
            if (dansContact) {
                console.log("Erreur : BEGIN:VCARD imbriqué.");
                return [];
            }
            contactActuel = [];
            dansContact = true
        } else if (ligne.toUpperCase() === "END:VCARD") {
            if (!dansContact) {
                console.log("Erreur : END:VCARD sans BEGIN:VCARD.");
                return [];
            }
            contacts.push(contactActuel);
            dansContact = false
        } else if (dansContact) {
            contactActuel.push(ligne);
        }
    }

    if (dansContact) {
        console.log("Erreur : END:VCARD manquant.");
        return [];
    }

    // Vérifier toutes les versions avant l'importation
    for (const contact of contacts) {
        const version = contact.find(function (ligne) {
            return ligne.toUpperCase().startsWith("VERSION:");
        });

        if (version === undefined) {
            console.log("Erreur : version absente.");
            return [];
        }

        if (version.toUpperCase() !== "VERSION:3.0" && version.toUpperCase() !== "VERSION:4.0") {
            console.log("Erreur: Version de Vcard non supportée ou absente.")
            return [];
        }
    }

    // Étape 2 : transformer les contacts en prospects
    const prospects = [];
    let fichesLues = contacts.length;
    let fichesAcceptees = 0;
    let fichesRejetees = 0;

    for (const contact of contacts) {
        const prospect = new Fiche(
            domaineDefaut, // Domaine
            "", //Nom
            "", //Prénom
            "", //Entreprise
            "", //Fonction
            "", //Email
            "", //Téléphone 1
            "", //Téléphone 2
            ""  //Remarque
        );

        let nombreTelephones = 0;
        let identitePresente = false;
        let nomFN = "";
        let presenceN = false;
        let nombreEmails = 0;

        for (const ligne of contact) {
            const position = ligne.indexOf(":");

            if (position === -1) {
                console.log("Attention : propriété mal formée : " + ligne);
                continue;
            }

            const propriete = ligne.slice(0, position).split(";")[0].split(".").pop().toUpperCase();
            const valeur = ligne.slice(position + 1);
            if (
                (propriete === "N" && valeur.replace(/;/g, "").trim() !== "") ||
                (propriete === "FN" && valeur.trim() !== "") ||
                (propriete === "ORG" && valeur.replace(/;/g, "").trim() !== "")
            ) {
                identitePresente = true;
            }


            if (propriete === "N") {
                presenceN = true;
                const identite = separerValeur(valeur, ";") //C comme valeur.split mais ça prend en compte les caractères différents de certains fichiers .vcf
                prospect.nom = identite[0] || "";
                prospect.prenom = identite[1] || "";
            } else if (propriete === "FN" && !prospect.nom) {
                nomFN = decoderValeur(valeur); //J'ai mit dans decoder valeur pcq c demandé dans p.16 du cdc de prndre en comptre les caractères échappés des fichiers .vcf 
            } else if (propriete === "ORG") {
                prospect.entreprise = separerValeur(valeur, ";")[0];//Le [0] c'est pour récuperer direct le premier élément du tableau retourné par la fonction separerValeur
            } else if (propriete === "TITLE") {
                prospect.fonction = decoderValeur(valeur);
            } else if (propriete === "EMAIL") {
                nombreEmails++;

                if (nombreEmails === 1) {
                    prospect.email = decoderValeur(valeur);
                } else {
                    console.log("Attention : email supplémentaire ignoré.");
                }
            } else if (propriete === "TEL") {
                nombreTelephones++
                if (nombreTelephones === 1) {
                    prospect.telephone1 = decoderValeur(valeur);
                } else if (nombreTelephones === 2) {
                    prospect.telephone2 = decoderValeur(valeur);
                } else {
                    console.log("Téléphone supplémentaire ignoré")
                }
            } else if (propriete === "NOTE") {
                prospect.remarque = decoderValeur(valeur);//C pour remplacer tout les caractères qu'il y a par , pcq en vcf tout ça représente une virgule
            } else if (propriete === "CATEGORIES") {
                const categorie = separerValeur(valeur, ",")[0];
                if (categorie.trim() !== "") {
                    prospect.domaine = categorie;
                }
            }
        }

        if ((!presenceN || (prospect.nom.trim() === "" && prospect.prenom.trim() === "")) && nomFN.trim() !== "") {
            prospect.nom = nomFN;
            console.log("Attention : N absent, FN utilisé comme nom.");
        }



        if (identitePresente) {
            prospects.push(prospect);
            fichesAcceptees++;
        } else {
            fichesRejetees++;
            console.log("Attention : contact sans identité, ignoré.");
        }
    }

    console.log("\nBilan de l'importation :");
    console.log("Fiches lues : " + fichesLues);
    console.log("Fiches acceptées : " + fichesAcceptees);
    console.log("Fiches rejetées : " + fichesRejetees);
    return prospects;
}

// TESTTTT
//console.log(importervCard("test2.vcf"));

module.exports={importervCard}