const Fiche = require("./Fiche_prospect");
const { doublons, detecterDoublons } = require("./EF06");

const fiche1 = new Fiche(
    "Informatique",
    "Dupont",
    "Jean",
    "Microsoft",
    "Développeur",
    "jean@gmail.com",
    "0612345678",
    "",
    "Premier contact"
);

const fiche2 = new Fiche(
    "Informatique",
    "Dupont",
    "Jean",
    "Microsoft",
    "Développeur",
    "jean@gmail.com",
    "0612345678",
    "",
    "Deuxième contact"
);

const fiche3 = new Fiche(
    "Commerce",
    "Martin",
    "Sophie",
    "Carrefour",
    "Responsable",
    "sophie@gmail.com",
    "0698765432",
    "",
    "Nouveau prospect"
);

console.log("Test 1 : comparaison de fiche1 et fiche2");
console.log(doublons(fiche1, fiche2));

console.log("Test 2 : comparaison de fiche1 et fiche3");
console.log(doublons(fiche1, fiche3));

const listeFiches = [fiche1, fiche2, fiche3];

const groupes = detecterDoublons(listeFiches);

console.log("Groupes de doublons détectés :");

console.log(groupes);

console.log("Nombre de groupes :", groupes.length);

console.log("Nombre de fiches dans le groupe :", groupes[0].length);