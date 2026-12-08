# SyncProspect

Projet GL02 - Sujet B - Automne 2026

Équipe du cahier des charges CNM :
- Orlin Cabrel NANMEGNI NYAMI
- Nathan VILLETTE
- Mathieu DESSAULX

Équipe du développement Octide:
- Océane BRALEY
- Déniz Kömesögütlü
- Tiphaine Delaporte

## Présentation du projet

Le but de notre projet est de permettre à l'entreprise RegistreTPE de synchroniser les contacts de ses commerciaux avec le logiciel BaseProspect. Pour cela, notre programme permet d'importer et d'exporter des fiches de prospects dans les formats BaseProspect (.bp) et vCard (.vcf).

Il permet aussi de détecter les doublons, de choisir les informations à conserver, de filtrer les prospects par domaine et de consulter l'historique des contacts.

## Installation et lancement

Le programme a été développé en JavaScript et fonctionne avec Node.js. Nous conseillons d'utiliser Node.js 22. Il n'y a pas de module externe à installer.

Pour vérifier que Node.js est installé, ouvrir un terminal et taper :

```bash
node -v
```

Il faut ensuite se placer dans le dossier contenant les fichiers JavaScript du projet et lancer la commande suivante :

```bash
node EF10.js
```

Le menu principal s'affiche dans le terminal. Il faut saisir le numéro de la fonctionnalité souhaitée puis appuyer sur Entrée.

## Organisation des fichiers

Nous avons séparé les différentes fonctionnalités dans plusieurs fichiers pour faciliter le développement et les modifications du code. Les fichiers doivent se trouver dans le même dossier et porter les noms suivants :

| Fichier | Rôle |
| --- | --- |
| Fiche_prospect.js | Classe utilisée pour stocker les informations d'un prospect. |
| EF01.js | Importer un fichier vCard (version 3.0 ou 4.0). |
| EF02.js | Importer un fichier BaseProspect. |
| EF03.js | Exporter les prospects au format BaseProspect. |
| EF04.js | Exporter les prospects au format vCard 4.0. |
| EF05.js | Filtrer les prospects par domaine. |
| EF06.js | Détecter les doublons dans la collection. |
| EF07.js | Arbitrer les doublons détectés. |
| EF08.js | Afficher les statistiques par domaine. |
| EF09.js | Afficher la chronologie des contacts. |
| EF10.js | Gérer le menu principal et les appels aux autres fonctions. |

## Utilisation du programme

Au lancement du programme, la collection est vide. Il faut donc commencer par importer un ou plusieurs fichiers avec le choix 1 (vCard) ou 2 (BaseProspect). Le chemin du fichier est demandé. Pour les fichiers vCard, on peut aussi indiquer un domaine par défaut.

Avec le choix 5, on peut sélectionner plusieurs domaines en séparant leurs numéros par des virgules (par exemple `1,2`). Pour sélectionner tous les domaines, il faut saisir `*`. Cette sélection est utilisée pour les exports et les statistiques.

Le choix 6 permet de détecter les doublons sans supprimer de fiche. Deux fiches sont considérées comme des doublons possibles si elles ont le même nom, prénom et entreprise ou le même email non vide. Le numéro de téléphone seul ne suffit pas.

Avec le choix 7, le responsable peut prendre une décision pour chaque groupe de doublons :

- `K1`, `K2`, etc. : garder la fiche correspondant au numéro choisi.
- `F` : fusionner les fiches.
- `R` : reporter la décision.
- `D` : déclarer que les fiches sont distinctes.

Une confirmation est demandée avant d'appliquer la décision.

Le choix 8 permet de voir le nombre de fiches et de contacts distincts par domaine.

Le choix 9 permet de rechercher des prospects par leur nom, prénom ou entreprise et de consulter leurs remarques dans l'ordre chronologique.

Enfin, les choix 3 et 4 permettent d'exporter les prospects. Il faut indiquer un chemin de sortie différent de celui des fichiers sources. Si le fichier de sortie existe déjà, le programme demande une confirmation avant de l'écraser.

Le choix `H` permet d'afficher l'aide et `Q` de quitter le programme.

## Exemple d'utilisation

Pour tester le programme avec les fichiers de référence du sujet :

1. Lancer `node EF10.js`.
2. Choisir 2 et importer les six fichiers `prosp_1.bp` en indiquant leurs chemins un par un.
3. Choisir 8 pour afficher les statistiques. D'après le cahier des charges, on doit obtenir 11 fiches, 7 contacts distincts et 6 domaines avant arbitrage.
4. Choisir 6 pour afficher les trois groupes de doublons attendus (Smith, Parc et Duchemin).
5. Choisir 7 pour arbitrer les doublons.
6. Choisir 5 si on souhaite limiter l'export à certains domaines.
7. Choisir 3 ou 4 et saisir par exemple `sortie.bp` ou `sortie.vcf`.
8. Choisir Q pour quitter.

## Quelques précisions

Les données sont stockées en mémoire uniquement pendant l'exécution du programme. Il faut donc penser à les exporter avant de quitter si on souhaite les conserver.

Le programme fonctionne sans connexion Internet et n'a pas besoin de base de données.

Les fichiers vCard 2.1 ne sont pas pris en charge.

Pour plus de détails sur les fonctionnalités et les tests à réaliser, se référer au cahier des charges du projet, notamment à l'annexe B.