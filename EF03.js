const fs = require("node:fs");
const path = require("node:path");
const { detecterDoublons } = require("./EF06.js");
const { importerBaseProspect, normaliser } = require("./EF02.js");
const readline = require("node:readline/promises");
const { stdin: input, stdout: output } = require("node:process");

const fichierimprimantes = "./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp"; // celui avec 2 tels
const fichierboissons = "./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp";
const fichiercession = "./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp"; // vide
const fichiercompta = "./data_SujetB/ComptabilitEtGestion/prosp_1.bp"; // vide
const fichierpermtel = "./data_SujetB/PermanenceTelephonique/prosp_1.bp"; // 1 fiche
const fichierportique = "./data_SujetB/PortiquesDeSecurite/prosp_1.bp"; // 2 tels


async function exportBaseProspect(listeprospect, nomdufichier, rl, groupesEnAttente = null, domainesConnus = []) {

    if (listeprospect.length === 0) {
        console.log("La collection est vide");
        return false;
    }

    let copie = [...listeprospect].sort(function (a, b) {
        return normaliser(a.domaine).localeCompare(normaliser(b.domaine));
    }); // On classe les fiches par ordre alphabétique du domaine

    let dossierTemp = null;

    try {

        if (groupesEnAttente === null) {
            groupesEnAttente = detecterDoublons(listeprospect, [], true).length;
        }

        if (groupesEnAttente > 0) {
            let rep = "";

            while (rep !== "1" && rep !== "2") {
                rep = (await rl.question("Il existe encore des doublons dans la collection, souhaitez-vous continuer quand même ? (1=oui, 2=non) : ")).trim();
            }

            if (rep === "2") return false;
        }

        let ecrasement = false;

        if (fs.existsSync(nomdufichier)) {
            let rep = "";

            while (rep !== "1" && rep !== "2") {
                rep = (await rl.question("Le fichier existe déjà, voulez-vous l'écraser ? (1=oui, 2=non) : ")).trim();
            }

            if (rep === "2") return false;

            ecrasement = true;
        }

        const champs = ["nom", "prenom", "entreprise", "fonction", "email", "telephone1", "telephone2", "remarque", "domaine"];

        // Le format bp n'accepte pas les valeurs multilignes
        for (const i of copie) {
            for (const champ of champs) {

                if (typeof i[champ] !== "string" || i[champ] !== i[champ].trim()) {
                    console.log("Export annulé : champ " + champ + " invalide");
                    return false;
                }

                for (const caractere of i[champ]) {
                    if (caractere.charCodeAt(0) < 32 || caractere.charCodeAt(0) === 127) {
                        console.log("Export annulé : champ " + champ + " incompatible avec le format .bp");
                        return false;
                    }
                }
            }

            if (i.domaine === "") {
                console.log("Export annulé : domaine vide");
                return false;
            }
        }

        // Ecrire d'abord dans un fichier temporaire pour ne pas abîmer la destination
        dossierTemp = fs.mkdtempSync(path.join(path.dirname(nomdufichier), ".syncprospect-"));
        const fichierTemp = path.join(dossierTemp, "export.bp");

        let domaineactuel = "";
        const domainesEcrits = [];

        for (const i of copie) {

            if (domaineactuel === "") { // lecture de la première fiche

                domaineactuel = i.domaine;
                const lignedomaine = "### Domaine : " + domaineactuel + "\r\n";

                fs.writeFileSync(fichierTemp, lignedomaine, "utf8");
                domainesEcrits.push(domaineactuel);

            } else if (normaliser(domaineactuel) !== normaliser(i.domaine)) { // on passe à un autre domaine

                domaineactuel = i.domaine;
                const lignedomaine = "### Domaine : " + domaineactuel + "\r\n";

                fs.appendFileSync(fichierTemp, lignedomaine, "utf8");
                domainesEcrits.push(domaineactuel);
            }

            const lignenom = "Nom : " + i.nom + "\r\n";
            const ligneprenom = "Prénom : " + i.prenom + "\r\n";
            const ligneentreprise = "Entreprise : " + i.entreprise + "\r\n";
            const lignefonction = "Fonction : " + i.fonction + "\r\n";
            const lignemail = "Email : " + i.email + "\r\n";
            const lignetel1 = "Téléphone1 : " + i.telephone1 + "\r\n";
            const lignetel2 = "Téléphone2 : " + i.telephone2 + "\r\n";
            const ligneremarque = "Remarque : " + i.remarque + "\r\n";

            fs.appendFileSync(fichierTemp, lignenom, "utf8");
            fs.appendFileSync(fichierTemp, ligneprenom, "utf8");
            fs.appendFileSync(fichierTemp, ligneentreprise, "utf8");
            fs.appendFileSync(fichierTemp, lignefonction, "utf8");
            fs.appendFileSync(fichierTemp, lignemail, "utf8");
            fs.appendFileSync(fichierTemp, lignetel1, "utf8");

            if (i.telephone2 !== "") {
                fs.appendFileSync(fichierTemp, lignetel2, "utf8");
            }

            fs.appendFileSync(fichierTemp, ligneremarque, "utf8");
        }

        // Ajouter les domaines vides de la sélection
        for (const domaine of domainesConnus) {

            let existe = false;

            for (const d of domainesEcrits) {
                if (normaliser(d) === normaliser(domaine)) {
                    existe = true;
                    break;
                }
            }

            if (existe === false) {
                fs.appendFileSync(fichierTemp, "### Domaine : " + domaine + "\r\n", "utf8");
                domainesEcrits.push(domaine);
            }
        }

        fs.appendFileSync(fichierTemp, "END", "utf8");

        // Relire le fichier d'après EF03 du cdc
        const resultat = importerBaseProspect(fichierTemp);

        if (resultat.nombreFiches !== copie.length || resultat.nombreDomaines !== domainesEcrits.length) {
            console.log("Erreur : fichier exporté incorrect");
            return false;
        }

        for (let j = 0; j < domainesEcrits.length; j++) {
            if (resultat.domaines[j] !== domainesEcrits[j]) {
                console.log("Erreur : domaine incorrect après relecture");
                return false;
            }
        }

        for (let j = 0; j < copie.length; j++) {
            for (const champ of champs) {

                let valeur = resultat.prospects[j][champ];
                let valeurInitiale = copie[j][champ];

                if (champ === "domaine") {
                    valeur = normaliser(valeur);
                    valeurInitiale = normaliser(valeurInitiale);
                }

                if (valeur !== valeurInitiale) {
                    console.log("Erreur : champ " + champ + " incorrect après relecture");
                    return false;
                }
            }
        }

        if (ecrasement === true) {
            fs.renameSync(fichierTemp, nomdufichier);
        } else {
            fs.linkSync(fichierTemp, nomdufichier);
        }

        console.log("Export réussi : " + nomdufichier);
        console.log(copie.length + " fiches exportées");

        return true;

    } catch (e) {

        if (e.name === "AbortError") throw e;

        console.log("Erreur d'écriture : " + e.message);
        return false;

    } finally {

        if (dossierTemp !== null) {
            fs.rmSync(dossierTemp, { recursive: true, force: true });
        }
    }
}


// Test uniquement si on lance node EF03.js
async function testerExport() {

    const listeimprimantes = importerBaseProspect(fichierimprimantes);
    const listeboissons = importerBaseProspect(fichierboissons);
    const listecession = importerBaseProspect(fichiercession);
    const listecompta = importerBaseProspect(fichiercompta);
    const listeperm = importerBaseProspect(fichierpermtel);
    const listeportique = importerBaseProspect(fichierportique);

    let listetest = [
        ...listeperm.prospects,
        ...listeboissons.prospects,
        ...listeportique.prospects,
        ...listeimprimantes.prospects,
        ...listecession.prospects,
        ...listecompta.prospects
    ];

    const domaines = [
        ...listeimprimantes.domaines,
        ...listeboissons.domaines,
        ...listecession.domaines,
        ...listecompta.domaines,
        ...listeperm.domaines,
        ...listeportique.domaines
    ];

    const rl = readline.createInterface({ input, output });

    try {
        await exportBaseProspect(listetest, "testexportbp.bp", rl, null, domaines);
    } finally {
        rl.close();
    }
}

if (require.main === module) {
    testerExport().catch(function (e) {
        console.log("Erreur : " + e.message);
    });
}

module.exports = { exportBaseProspect };