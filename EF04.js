const fs = require("fs");
const path = require("node:path");

// Encoder les caractères spéciaux du format vCard
function encoderValeur(valeur) {
    let resultat = "";

    for (let i = 0; i < valeur.length; i++) {

        if (valeur[i] === "\\") {
            resultat += "\\\\";

        } else if (valeur[i] === ",") {
            resultat += "\\,";

        } else if (valeur[i] === ";") {
            resultat += "\\;";

        } else if (valeur[i] === "\r") {
            resultat += "\\n";

            // Pour ne pas encoder deux fois un CRLF
            if (valeur[i + 1] === "\n") {
                i++;
            }

        } else if (valeur[i] === "\n") {
            resultat += "\\n";

        } else {
            resultat += valeur[i];
        }
    }

    return resultat;
}


// Replier les lignes dépassant 75 octets d'après le cdc
function replierLigne(ligne) {
    let resultat = "";
    let nombreOctets = 0;

    for (const caractere of ligne) {

        const taille = Buffer.byteLength(caractere, "utf8");

        if (nombreOctets + taille > 75) {

            resultat += "\r\n ";

            // L'espace compte aussi pour un octet
            nombreOctets = 1;
        }

        resultat += caractere;
        nombreOctets += taille;
    }

    return resultat;
}


function convertirProspect(prospect) {

    const lignes = [];

    lignes.push("BEGIN:VCARD");
    lignes.push("VERSION:4.0");

    // On garde N même si le nom et le prénom sont vides
    // pour éviter de modifier l'identité lors de la réimportation
    lignes.push(
        "N:" + encoderValeur(prospect.nom) + ";" +
        encoderValeur(prospect.prenom) + ";;;"
    );

    let nomComplet = (prospect.prenom + " " + prospect.nom).trim();

    // Si le nom et le prénom sont absents on utilise l'entreprise
    if (nomComplet === "") {
        nomComplet = prospect.entreprise;
    }

    lignes.push("FN:" + encoderValeur(nomComplet));

    // On ajoute seulement les propriétés renseignées
    if (prospect.entreprise !== "") {
        lignes.push("ORG:" + encoderValeur(prospect.entreprise));
    }

    if (prospect.fonction !== "") {
        lignes.push("TITLE:" + encoderValeur(prospect.fonction));
    }

    if (prospect.email !== "") {
        lignes.push("EMAIL:" + encoderValeur(prospect.email));
    }

    if (prospect.telephone1 !== "") {
        lignes.push("TEL:" + encoderValeur(prospect.telephone1));
    }

    if (prospect.telephone2 !== "") {
        lignes.push("TEL:" + encoderValeur(prospect.telephone2));
    }

    if (prospect.remarque !== "") {
        lignes.push("NOTE:" + encoderValeur(prospect.remarque));
    }

    // D'après le cdc on ne met pas CATEGORIES si le domaine est non renseigné
    if (prospect.domaine !== "" &&
        prospect.domaine !== "Non renseigné") {

        lignes.push("CATEGORIES:" + encoderValeur(prospect.domaine));
    }

    lignes.push("END:VCARD");

    // Replier les lignes puis les séparer par CRLF
    return lignes.map(replierLigne).join("\r\n") + "\r\n";
}


async function exportervCard(liste, cheminfichier, rl) {

    if (liste.length === 0) {
        console.log("Attention : aucun prospect à exporter.");
        return false;
    }

    let contenu = "";
    let fichesExportees = 0;
    let fichesExclues = 0;

    for (const prospect of liste) {

        // On exclut les prospects qui n'ont aucune identité
        if (
            prospect.nom.trim() === "" &&
            prospect.prenom.trim() === "" &&
            prospect.entreprise.trim() === ""
        ) {
            console.log("Attention : prospect sans identité, exclu.");
            fichesExclues++;
            continue;
        }

        contenu += convertirProspect(prospect);
        fichesExportees++;
    }

    if (fichesExportees === 0) {
        console.log("Aucune fiche valide à exporter.");
        console.log("Fiches exclues : " + fichesExclues);
        return false;
    }

    let ecrasementAutorise = false;

    // Demander confirmation si le fichier existe déjà
    if (fs.existsSync(cheminfichier)) {

        let reponse = "";

        while (reponse !== "o" && reponse !== "n") {

            reponse = (await rl.question(
                "Le fichier existe déjà. Voulez-vous l'écraser ? (o/n) : "
            )).trim().toLowerCase();
        }

        if (reponse === "n") {
            console.log("Exportation annulée.");
            return false;
        }

        ecrasementAutorise = true;
    }

    let dossierTemp = null;

    try {

        // Comme dans EF03, on écrit d'abord dans un fichier temporaire
        dossierTemp = fs.mkdtempSync(
            path.join(path.dirname(cheminfichier), ".syncprospect-")
        );

        const fichierTemp = path.join(dossierTemp, "export.vcf");

        fs.writeFileSync(fichierTemp, contenu, "utf8");

        if (ecrasementAutorise === true) {

            fs.renameSync(fichierTemp, cheminfichier);

        } else {

            // linkSync échoue si un fichier existe déjà à cet emplacement
            fs.linkSync(fichierTemp, cheminfichier);
        }

    } catch (erreur) {

        console.log("Erreur d'écriture du fichier " +
            cheminfichier + " : " + erreur.message);

        return false;

    } finally {

        if (dossierTemp !== null) {

            try {
                fs.rmSync(dossierTemp, { recursive: true, force: true });
            } catch (erreur) {
                console.log("Attention : impossible de supprimer le dossier temporaire " + dossierTemp);
            }
        }
    }

    // Bilan de l'exportation
    console.log("\nBilan de l'exportation :");
    console.log("Fichier créé : " + cheminfichier);
    console.log("Fiches exportées : " + fichesExportees);
    console.log("Fiches exclues : " + fichesExclues);

    return true;
}

module.exports = { exportervCard };