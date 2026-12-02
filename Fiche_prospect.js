//ce fichier c'est la classe fiche qui va nous permettre de stocker les fiches dans des objets pour pouvoir les manipuler aisement par la suite

class Fiche{
    constructor(domaine,nom,prenom,entreprise,fonction,email,telephone1,telephone2,remarque){
        this.domaine=domaine;
        this.nom=nom;
        this.prenom=prenom;
        this.entreprise=entreprise;
        this.fonction=fonction;
        this.email=email;
        this.telephone1=telephone1;
        this.telephone2=telephone2;
        this.remarque=remarque;

    }

    
}
module.exports=Fiche; //permets le fichier d'etre accessible par d'autre fichiers