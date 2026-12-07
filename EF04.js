const fs = require("fs");

function encoderValeur(valeur) {

    // On crée une chaîne vide qui contiendra le texte encodé
    let resultat = "";

    // On parcourt chaque caractère de la valeur
    for (let i = 0; i < valeur.length; i++) {

        // Si le caractère est un antislash
        if (valeur[i] === "\\") {
            resultat += "\\\\";

            // Si le caractère est une virgule
        } else if (valeur[i] === ",") {
            resultat += "\\,";

            // Si le caractère est un point-virgule
        } else if (valeur[i] === ";") {
            resultat += "\\;";

            // Si le caractère est un retour chariot
        } else if (valeur[i] === "\r") {
            resultat += "\\n";

            // Si le retour chariot est suivi d'un saut de ligne,
            // on saute ce dernier pour ne pas l'encoder deux fois
            if (valeur[i + 1] === "\n") {
                i++;
            }

            // Si le caractère est un saut de ligne
        } else if (valeur[i] === "\n") {
            resultat += "\\n";

        } else {

            // Sinon, on conserve le caractère normalement
            resultat += valeur[i];
        }
    }

    return resultat;
}

function replierLigne(ligne) { //On doit replier les lignes dépassant 75 octets d'après cdc jsp pourquoi ils disent pas juste ceux qui dépassent tant de caractères au lieu d'octets mais bon.

    let resultat = "";
    let nombreOctets = 0;

    for (const caractere of ligne) {

        const taille = Buffer.byteLength(caractere, "utf8");

        if (nombreOctets + taille > 75) {

            // On commence une nouvelle ligne avec un espace
            resultat += "\r\n ";

            // L'espace compte pour un octet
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

    // Nom et prénom
    if (prospect.nom.trim() !== "" ||
        prospect.prenom.trim() !== "") {

        lignes.push(
            "N:" + encoderValeur(prospect.nom) + ";" +
            encoderValeur(prospect.prenom) + ";;;"
        );
    }

    // Nom complet
    let nomComplet = (prospect.prenom + " " + prospect.nom).trim();

    // Si le nom et le prénom sont absents
    if (nomComplet === "") {
        nomComplet = prospect.entreprise;
    }

    lignes.push("FN:" + encoderValeur(nomComplet));

    // Entreprise
    if (prospect.entreprise !== "") {
        lignes.push("ORG:" + encoderValeur(prospect.entreprise));
    }

    // Fonction
    if (prospect.fonction !== "") {
        lignes.push("TITLE:" + encoderValeur(prospect.fonction));
    }

    // Email
    if (prospect.email !== "") {
        lignes.push("EMAIL:" + encoderValeur(prospect.email));
    }

    // Premier téléphone
    if (prospect.telephone1 !== "") {
        lignes.push("TEL:" + encoderValeur(prospect.telephone1));
    }

    // Deuxième téléphone
    if (prospect.telephone2 !== "") {
        lignes.push("TEL:" + encoderValeur(prospect.telephone2));
    }

    // Remarque
    if (prospect.remarque !== "") {
        lignes.push("NOTE:" + encoderValeur(prospect.remarque));
    }

    // Domaine
    if (prospect.domaine !== "" &&
        prospect.domaine !== "Non renseigné") {

        lignes.push("CATEGORIES:" + encoderValeur(prospect.domaine));
    }

    lignes.push("END:VCARD");

    // On replie chaque ligne si nécessaire
    // Puis on sépare les lignes par CRLF
    return lignes.map(replierLigne).join("\r\n") + "\r\n";
}


async function exportervCard(liste, cheminfichier, rl) {

    // On vérifie que la sélection n'est pas vide
    if (liste.length === 0) {
        console.log("Attention : aucun prospect à exporter.");
        return false;
    }

    let contenu = "";
    let fichesExportees = 0;
    let fichesExclues = 0;

    // On parcourt tous les prospects sélectionnés
    for (const prospect of liste) {

        // On vérifie que le prospect possède une identité
        if (
            prospect.nom.trim() === "" &&
            prospect.prenom.trim() === "" &&
            prospect.entreprise.trim() === ""
        ) {
            console.log("Attention : prospect sans identité, exclu.");
            fichesExclues++;
            continue;
        }

        // On transforme le prospect en vCard
        contenu += convertirProspect(prospect);

        fichesExportees++;
    }

    // Si aucune fiche ne peut être exportée
    if (fichesExportees === 0) {
        console.log("Aucune fiche valide à exporter.");
        console.log("Fiches exclues : " + fichesExclues);
        return false;
    }

    let ecrasementAutorise = false;

    // On vérifie si le fichier existe déjà
    if (fs.existsSync(cheminfichier)) {

        const reponse = await rl.question(
            "Le fichier existe déjà. Voulez-vous l'écraser ? (o/n) : " //P.7 Si fichier déjà existant demander pour écraser
        );

        if (reponse.trim().toLowerCase() !== "o") {
            console.log("Exportation annulée.");
            return false;
        }

        ecrasementAutorise = true;
    }

    // On écrit le contenu dans le fichier
    try {

        if (ecrasementAutorise === true) {

            // On écrit dans le fichier en autorisant son écrasement
            fs.writeFileSync(cheminfichier, contenu, {
                encoding: "utf8",
                flag: "w"
            });

        } else {

            // On crée le fichier uniquement s'il n'existe pas déjà
            fs.writeFileSync(cheminfichier, contenu, {
                encoding: "utf8",
                flag: "wx"
            });
        }

    } catch (erreur) {

        console.log(
            "Erreur d'écriture du fichier " +
            cheminfichier + " : " + erreur.message
        );

        return false;
    }

    // Bilan de l'exportation
    console.log("\nBilan de l'exportation :");
    console.log("Fichier créé : " + cheminfichier);
    console.log("Fiches exportées : " + fichesExportees);
    console.log("Fiches exclues : " + fichesExclues);

    return true;
}

module.exports = { exportervCard };