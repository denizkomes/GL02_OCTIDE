const fs = require("fs");
const Fiche = require("./Fiche_prospect.js");

// Décoder les caractères échappés du format vCard
function decoderValeur(valeur) {
    let resultat = "";

    for (let i = 0; i < valeur.length; i++) {

        if (valeur[i] === "\\" && i + 1 < valeur.length) {
            const suivant = valeur[i + 1];

            if (suivant === "n" || suivant === "N") {
                resultat += "\n";
                i++;
            } else if (suivant === "," || suivant === ";" || suivant === "\\") {
                resultat += suivant;
                i++;
            } else {
                resultat += valeur[i];
            }

        } else {
            resultat += valeur[i];
        }
    }

    return resultat;
}


// Comme un split mais prend en compte les caractères échappés
function separerValeur(valeur, separateur) {
    const parties = [];
    let partie = "";

    for (let i = 0; i < valeur.length; i++) {

        if (valeur[i] === "\\" && i + 1 < valeur.length) {
            partie += valeur[i] + valeur[i + 1];
            i++;

        } else if (valeur[i] === separateur) {
            parties.push(decoderValeur(partie));
            partie = "";

        } else {
            partie += valeur[i];
        }
    }

    parties.push(decoderValeur(partie));

    return parties;
}


// Chercher le premier deux-points qui n'est pas entre guillemets
function trouverPosition(ligne) {
    let dansGuillemets = false;

    for (let i = 0; i < ligne.length; i++) {

        if (ligne[i] === '"') {
            dansGuillemets = !dansGuillemets;
        } else if (ligne[i] === ":" && dansGuillemets === false) {
            return i;
        }
    }

    return -1;
}


// D'après ENF04 on doit préciser le fichier, la ligne et la cause
function afficherErreur(cheminfichier, numeroLigne, message) {
    console.log(cheminfichier + " - Ligne " + numeroLigne + " : " + message);
}


function importervCard(cheminfichier, domaineDefaut = "Non renseigné") {

    if (domaineDefaut.trim() === "") {
        domaineDefaut = "Non renseigné";
    }

    let contenu;

    try {
        contenu = fs.readFileSync(cheminfichier, "utf8");
    } catch (erreur) {
        console.log("Erreur : impossible de lire le fichier " +
            cheminfichier + " : " + erreur.message);
        return [];
    }

    // Déplier les lignes tout en gardant leur numéro d'origine
    const lignes = contenu.replace(/^\uFEFF/, "").split(/\r?\n/);
    const lignesDepliees = [];

    for (let i = 0; i < lignes.length; i++) {

        const ligne = lignes[i];

        if (
            (ligne.startsWith(" ") || ligne.startsWith("\t")) &&
            lignesDepliees.length > 0
        ) {
            lignesDepliees[lignesDepliees.length - 1].texte += ligne.slice(1);
        } else {
            lignesDepliees.push({
                texte: ligne,
                numero: i + 1
            });
        }
    }

    const contacts = [];
    let contactActuel = [];
    let dansContact = false;
    let debutContact = 0;

    // Étape 1 : récupérer les contacts
    for (const l of lignesDepliees) {

        const ligne = l.texte;

        if (ligne.toUpperCase() === "BEGIN:VCARD") {

            if (dansContact) {
                afficherErreur(cheminfichier, l.numero,
                    "Erreur : BEGIN:VCARD imbriqué.");
                return [];
            }

            contactActuel = [];
            debutContact = l.numero;
            dansContact = true;

        } else if (ligne.toUpperCase() === "END:VCARD") {

            if (!dansContact) {
                afficherErreur(cheminfichier, l.numero,
                    "Erreur : END:VCARD sans BEGIN:VCARD.");
                return [];
            }

            contacts.push({
                lignes: contactActuel,
                debut: debutContact
            });

            dansContact = false;

        } else if (dansContact) {
            contactActuel.push(l);
        }
    }

    if (dansContact) {
        afficherErreur(cheminfichier, debutContact,
            "Erreur : END:VCARD manquant.");
        return [];
    }

    if (contacts.length === 0) {
        afficherErreur(cheminfichier, 1,
            "Erreur : aucune vCard trouvée dans le fichier.");
        return [];
    }

    // Vérifier toutes les versions avant d'importer les fiches
    for (const contact of contacts) {

        const version = contact.lignes.find(function (l) {
            return l.texte.toUpperCase().startsWith("VERSION:");
        });

        if (version === undefined) {
            afficherErreur(cheminfichier, contact.debut,
                "Erreur : version absente.");
            return [];
        }

        if (
            version.texte.toUpperCase() !== "VERSION:3.0" &&
            version.texte.toUpperCase() !== "VERSION:4.0"
        ) {
            afficherErreur(cheminfichier, version.numero,
                "Erreur : version de vCard non supportée.");
            return [];
        }

        // L'encodage quoted-printable est hors périmètre (cdc p.22)
        for (const l of contact.lignes) {

            if (/^[^:]*;ENCODING="?QUOTED-PRINTABLE"?(?=;|:|$)/i.test(l.texte)) {
                afficherErreur(cheminfichier, l.numero,
                    "Erreur : encodage QUOTED-PRINTABLE non supporté.");
                return [];
            }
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
            "", // Nom
            "", // Prénom
            "", // Entreprise
            "", // Fonction
            "", // Email
            "", // Téléphone 1
            "", // Téléphone 2
            ""  // Remarque
        );

        let nombreTelephones = 0;
        let nomFN = "";
        let presenceN = false;
        let nombreEmails = 0;

        for (const l of contact.lignes) {

            const ligne = l.texte;
            const position = trouverPosition(ligne);

            if (position <= 0) {
                afficherErreur(cheminfichier, l.numero,
                    "Attention : propriété mal formée : " + ligne);
                continue;
            }

            const propriete = ligne.slice(0, position).split(";")[0].split(".").pop().toUpperCase();
            const valeur = ligne.slice(position + 1);

            if (propriete === "N") {

                presenceN = true;
                const identite = separerValeur(valeur, ";");

                prospect.nom = identite[0] || "";
                prospect.prenom = identite[1] || "";

            } else if (propriete === "FN") {

                nomFN = decoderValeur(valeur);

            } else if (propriete === "ORG") {

                prospect.entreprise = separerValeur(valeur, ";")[0];

            } else if (propriete === "TITLE") {

                prospect.fonction = decoderValeur(valeur);

            } else if (propriete === "EMAIL") {

                nombreEmails++;

                if (nombreEmails === 1) {
                    prospect.email = decoderValeur(valeur);
                } else {
                    afficherErreur(cheminfichier, l.numero,
                        "Attention : email supplémentaire ignoré.");
                }

            } else if (propriete === "TEL") {

                nombreTelephones++;

                if (nombreTelephones === 1) {
                    prospect.telephone1 = decoderValeur(valeur);
                } else if (nombreTelephones === 2) {
                    prospect.telephone2 = decoderValeur(valeur);
                } else {
                    afficherErreur(cheminfichier, l.numero,
                        "Attention : téléphone supplémentaire ignoré.");
                }

            } else if (propriete === "NOTE") {

                prospect.remarque = decoderValeur(valeur);

            } else if (propriete === "CATEGORIES") {

                const categorie = separerValeur(valeur, ",")[0];

                if (categorie.trim() !== "") {
                    prospect.domaine = categorie;
                }
            }
        }

        // On utilise FN si N est absent ou si la fiche n'a pas d'autre identité
        if (presenceN === false) {

            if (nomFN.trim() !== "") {
                prospect.nom = nomFN;
                afficherErreur(cheminfichier, contact.debut,
                    "Attention : N absent, FN utilisé comme nom.");
            } else {
                afficherErreur(cheminfichier, contact.debut,
                    "Attention : N absent.");
            }

        } else if (
            prospect.nom.trim() === "" &&
            prospect.prenom.trim() === "" &&
            prospect.entreprise.trim() === "" &&
            nomFN.trim() !== ""
        ) {
            prospect.nom = nomFN;
            afficherErreur(cheminfichier, contact.debut,
                "Attention : N vide, FN utilisé comme nom.");
        }

        // Vérifier l'identité avant d'ajouter la fiche
        if (
            prospect.nom.trim() !== "" ||
            prospect.prenom.trim() !== "" ||
            prospect.entreprise.trim() !== ""
        ) {
            prospects.push(prospect);
            fichesAcceptees++;

        } else {
            fichesRejetees++;
            afficherErreur(cheminfichier, contact.debut,
                "Attention : contact sans identité, ignoré.");
        }
    }

    console.log("\nBilan de l'importation :");
    console.log("Fiches lues : " + fichesLues);
    console.log("Fiches acceptées : " + fichesAcceptees);
    console.log("Fiches rejetées : " + fichesRejetees);

    return prospects;
}

module.exports = { importervCard };