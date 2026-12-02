let prospects = [

    {
        domaine: "",
        nom: "",
        prenom: "",
        entreprise: "",
        fonction: "",
        email: "",
        tel1: "",
        tel2: "",
        remarque: ""
    },

];

function detecterDoublons(prospects) {

    let doublon = [];
    let dejaVu = [];

    for (let i = 0; i < prospects.length; i++) {

        if (dejaVu[i] !== true) {

            let doublon = [prospects[i]];
            dejaVu[i] = true;

            for (let j = i + 1; j < prospects.length; j++) {

                let p1 = prospects[i];
                let p2 = prospects[j];

                let memeIdentite =
                    p1.nom === p2.nom &&
                    p1.prenom === p2.prenom &&
                    p1.entreprise === p2.entreprise;

                let memeEmail =
                    p1.email !== "" &&
                    p1.email === p2.email;

                if (memeIdentite || memeEmail) {

                    doublon.push(p2);
                    dejaVu[j] = true;
                }
            }
        }
    }

    if (doublon.length === 0) {
        console.log("No doublon, all good");
    }
}