const fs = require("fs");
const Fiche = require("./Fiche_prospect");
const { doublons, detecterDoublons } = require("./EF06modifié");

// chemins des six fichiers .bp
const fichiers = [
    "./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp",
    "./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp",
    "./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp",
    "./data_SujetB/ComptabilitEtGestion/prosp_1.bp",
    "./data_SujetB/PermanenceTelephonique/prosp_1.bp",
    "./data_SujetB/PortiquesDeSecurite/prosp_1.bp"
];

// texte d'un fichier .bp en objets Fiche
function lireFichierBP(chemin) {
    const contenu = fs.readFileSync(chemin, "utf8");
    const lignes = contenu.split(/\r?\n/);

    let domaine = "";
    let fiches = [];
    let fiche = null;

    // Fonction pour enregistrer une fiche
    function enregistrerFiche() {
        if (fiche !== null) {
            fiches.push(
                new Fiche(
                    domaine,
                    fiche.nom,
                    fiche.prenom,
                    fiche.entreprise,
                    fiche.fonction,
                    fiche.email,
                    fiche.telephone1,
                    fiche.telephone2,
                    fiche.remarque
                )
            );
        }
    }

    for (const ligne of lignes) {
        const texte = ligne.trim();

        // Récupération du domaine
        if (texte.startsWith("### Domaine :")) {
            domaine = texte.replace("### Domaine :", "").trim();
        }

        // Début d'une nouvelle fiche
        else if (texte.startsWith("Nom :")) {
            enregistrerFiche();

            fiche = {
                nom: texte.substring("Nom :".length).trim(),
                prenom: "",
                entreprise: "",
                fonction: "",
                email: "",
                telephone1: "",
                telephone2: "",
                remarque: ""
            };
        }

        // Lecture des informations de la fiche
        else if (fiche !== null && texte.includes(":")) {
            const position = texte.indexOf(":");
            const cle = texte.substring(0, position).trim();
            const valeur = texte.substring(position + 1).trim();

            switch (cle) {
                case "Prénom":
                    fiche.prenom = valeur;
                    break;

                case "Entreprise":
                    fiche.entreprise = valeur;
                    break;

                case "Fonction":
                    fiche.fonction = valeur;
                    break;

                case "Email":
                    fiche.email = valeur;
                    break;

                case "Téléphone1":
                case "Téléphone 1":
                    fiche.telephone1 = valeur;
                    break;

                case "Téléphone2":
                case "Téléphone 2":
                    fiche.telephone2 = valeur;
                    break;

                case "Remarque":
                    fiche.remarque = valeur;
                    break;
            }
        }

        // Fin du fichier
        else if (texte === "END") {
            enregistrerFiche();
            fiche = null;
        }
    }

    // Au cas où le fichier ne se termine pas par END
    if (fiche !== null) {
        enregistrerFiche();
    }

    return fiches;
}

// Récupération de toutes les fiches des six fichiers
let toutesLesFiches = [];

for (const fichier of fichiers) {
    if (fs.existsSync(fichier)) {
        const fiches = lireFichierBP(fichier);

        toutesLesFiches = toutesLesFiches.concat(fiches);

        console.log(
            fiches.length + " fiche(s) lue(s) dans " + fichier
        );
    } else {
        console.log("Fichier introuvable : " + fichier);
    }
}

console.log("\nNombre total de fiches :", toutesLesFiches.length);

// Test de la fonction doublons()
console.log("\n========== TEST DE DOUBLONS ==========");

let nombreDoublons = 0;

for (let i = 0; i < toutesLesFiches.length; i++) {
    for (let j = i + 1; j < toutesLesFiches.length; j++) {
        if (doublons(toutesLesFiches[i], toutesLesFiches[j])) {
            nombreDoublons++;

            console.log("\nDoublon trouvé :");
            console.log(toutesLesFiches[i]);
            console.log("Correspond à :");
            console.log(toutesLesFiches[j]);
        }
    }
}

console.log("\nNombre de paires de doublons :", nombreDoublons);

// Test de la fonction detecterDoublons()
console.log("\n========== TEST DE DETECTERDOUBLONS ==========");

const groupesDoublons = detecterDoublons(toutesLesFiches);

console.log("Groupes de fiches en doublon :");
console.dir(groupesDoublons, { depth: null });