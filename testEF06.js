const fs = require("fs");
const Fiche = require("./Fiche_prospect");
const { doublons } = require("./EF06");

// Liste des fichiers
const fichiers = [
    "./data_SujetB/ImprimanteMultifonctionPhotocopieur/prosp_1.bp",
    "./data_SujetB/BoissonsEtFontaineAEau/prosp_1.bp",
    "./data_SujetB/CessionEtTransmissionEntreprise/prosp_1.bp",
    "./data_SujetB/ComptabilitEtGestion/prosp_1.bp",
    "./data_SujetB/PermanenceTelephonique/prosp_1.bp",
    "./data_SujetB/PortiquesDeSecurite/prosp_1.bp"
];

let listeFiches = [];

// Lecture des fichiers
for (const fichier of fichiers) {
    const contenu = fs.readFileSync(fichier, "utf8");

    const blocs = contenu.split("Nom :").slice(1);

    for (const bloc of blocs) {
        const lignes = bloc.split("\n");

        const nom = lignes[0].trim();
        const prenom = lignes.find(l => l.startsWith("Prénom :"))?.split(":")[1].trim() || "";
        const entreprise = lignes.find(l => l.startsWith("Entreprise :"))?.split(":")[1].trim() || "";
        const fonction = lignes.find(l => l.startsWith("Fonction :"))?.split(":")[1].trim() || "";
        const email = lignes.find(l => l.startsWith("Email :"))?.split(":")[1].trim() || "";
        const telephone1 = lignes.find(l => l.startsWith("Téléphone1 :"))?.split(":")[1].trim() || "";
        const telephone2 = lignes.find(l => l.startsWith("Téléphone2 :"))?.split(":")[1].trim() || "";
        const remarque = lignes.find(l => l.startsWith("Remarque :"))?.split(":")[1].trim() || "";

        const fiche = new Fiche(
            "",
            nom,
            prenom,
            entreprise,
            fonction,
            email,
            telephone1,
            telephone2,
            remarque
        );

        listeFiches.push(fiche);
    }
}

// Comparaison des fiches
for (let i = 0; i < listeFiches.length; i++) {
    for (let j = i + 1; j < listeFiches.length; j++) {
        if (doublons(listeFiches[i], listeFiches[j])) {
            console.log("Doublon trouvé :");
            console.log(listeFiches[i]);
            console.log(listeFiches[j]);
        }
        else {
            console.log("rien à comparer")
        }
    }
}