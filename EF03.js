const fs = require("node:fs");
const path = require("node:path");
const { detecterDoublons } = require("./EF06.js");
const { normaliser, importerBaseProspect } = require("./EF02.js");

const champs = [
    "nom", "prenom", "entreprise", "fonction",
    "email", "telephone1", "telephone2", "remarque"
];

// Vérifier que la valeur est compatible avec le format .bp
function valeurValide(valeur) {

    if (typeof valeur !== "string") {
        return false;
    }

    // Vérifier qu'il n'y a pas d'espaces au début ou à la fin
    if (valeur !== valeur.trim()) {
        return false;
    }

    // Vérifier qu'il n'y a pas de caractères de contrôle
    for (const caractere of valeur) {

        const code = caractere.charCodeAt(0);

        if (code < 32 || code === 127) {
            return false;
        }
    }

    return true;
}

// Relire le fichier et vérifier qu'on n'a pas perdu de données
function verifierExport(chemin, domaines, fichesAttendues) {

    const resultat = importerBaseProspect(chemin);

    if (
        resultat.nombreFiches !== fichesAttendues.length ||
        resultat.nombreDomaines !== domaines.length
    ) {
        return false;
    }

    for (let i = 0; i < domaines.length; i++) {

        if (resultat.domaines[i] !== domaines[i]) {
            return false;
        }
    }

    for (let i = 0; i < fichesAttendues.length; i++) {

        const fiche = resultat.prospects[i];
        const attendue = fichesAttendues[i];

        if (normaliser(fiche.domaine) !== normaliser(attendue.domaine)) {
            return false;
        }

        for (const champ of champs) {

            if (fiche[champ] !== attendue[champ]) {
                return false;
            }
        }
    }

    return true;
}


async function exportBaseProspect(listeprospect, nomdufichier, rl, groupesEnAttente = null, domainesConnus = []) {

    if (listeprospect.length === 0) {
        console.log("La collection est vide");
        return false;
    }

    // Vérifier s'il reste des doublons
    if (groupesEnAttente === null) {
        groupesEnAttente = detecterDoublons(listeprospect, [], true).length;
    }

    if (groupesEnAttente > 0) {

        let rep = "";

        while (rep !== "1" && rep !== "2") {

            rep = (await rl.question(
                "Il reste des doublons. Continuer ? (1=oui, 2=non) : "
            )).trim();
        }

        if (rep === "2") {
            return false;
        }
    }

    // Vérifier si le fichier existe déjà
    let ecrasement = false;

    if (fs.existsSync(nomdufichier)) {

        let rep = "";

        while (rep !== "1" && rep !== "2") {

            rep = (await rl.question(
                "Le fichier existe déjà. L'écraser ? (1=oui, 2=non) : "
            )).trim();
        }

        if (rep === "2") {
            return false;
        }

        ecrasement = true;
    }

    const listenomdomaine = [];

    // Récupérer les domaines même s'ils ne contiennent aucune fiche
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

    // Vérifier les valeurs avant de toucher au fichier de destination
    for (const domaine of listenomdomaine) {

        if (!valeurValide(domaine) || domaine === "") {
            console.log("Erreur : domaine invalide : " + domaine);
            return false;
        }
    }

    for (const i of listeprospect) {

        for (const champ of champs) {

            if (!valeurValide(i[champ])) {
                console.log("Export annulé : champ " + champ +
                    " incompatible avec le format .bp (" + i.nom + ")");
                return false;
            }
        }
    }

    let contenu = "";
    const bilan = [];
    const fichesAttendues = [];

    // On regroupe les fiches par domaine
    for (const domaine of listenomdomaine) {

        contenu += "### Domaine : " + domaine + "\r\n";

        let compteur = 0;

        for (const i of listeprospect) {

            if (normaliser(i.domaine) === normaliser(domaine)) {

                const lignenom = "Nom : " + i.nom + "\r\n";
                const ligneprenom = "Prénom : " + i.prenom + "\r\n";
                const ligneentreprise = "Entreprise : " + i.entreprise + "\r\n";
                const lignefonction = "Fonction : " + i.fonction + "\r\n";
                const lignemail = "Email : " + i.email + "\r\n";
                const lignetel1 = "Téléphone1 : " + i.telephone1 + "\r\n";
                const lignetel2 = "Téléphone2 : " + i.telephone2 + "\r\n";
                const ligneremarque = "Remarque : " + i.remarque + "\r\n";

                contenu += lignenom;
                contenu += ligneprenom;
                contenu += ligneentreprise;
                contenu += lignefonction;
                contenu += lignemail;
                contenu += lignetel1;

                if (i.telephone2 !== "") {
                    contenu += lignetel2;
                }

                contenu += ligneremarque;

                fichesAttendues.push(i);
                compteur++;
            }
        }

        bilan.push({
            domaine: domaine,
            nombreFiches: compteur
        });
    }

    contenu += "END";

    let dossierTemp = null;

    try {

        // D'après le cdc p.22, écrire dans un fichier temporaire puis le renommer
        dossierTemp = fs.mkdtempSync(
            path.join(path.dirname(nomdufichier), ".syncprospect-")
        );

        const fichierTemp = path.join(dossierTemp, "export.bp");

        fs.writeFileSync(fichierTemp, contenu, "utf8");

        if (!verifierExport(fichierTemp, listenomdomaine, fichesAttendues)) {
            console.log("Erreur : le fichier exporté ne correspond pas aux données.");
            return false;
        }

        if (ecrasement === true) {

            fs.renameSync(fichierTemp, nomdufichier);

        } else {

            // linkSync échoue si un fichier existe déjà à cet emplacement
            fs.linkSync(fichierTemp, nomdufichier);
        }

    } catch (e) {

        console.log("Erreur d'écriture : " + nomdufichier + " : " + e.message);
        return false;

    } finally {

        if (dossierTemp !== null) {

            try {
                fs.rmSync(dossierTemp, { recursive: true, force: true });
            } catch (e) {
                console.log("Attention : impossible de supprimer le dossier temporaire " + dossierTemp);
            }
        }
    }

    console.log("\nExport BaseProspect réussi");
    console.log("Fichier créé : " + nomdufichier);

    for (const i of bilan) {

        console.log(
            i.domaine + " : " + i.nombreFiches + " fiche(s)"
        );
    }

    console.log("Total : " + listeprospect.length + " fiches");

    return true;
}

module.exports = { exportBaseProspect };