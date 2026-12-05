# EventPass réalisé par Hajer Al Abdellaoui 3Info G4

## 1. Présentation du site

**EventPass** est un site de billetterie d'événements (concerts, conférences, théâtre, expositions, ateliers, compétitions) développé en **HTML, CSS et JavaScript pur**, sans framework. Projet universitaire – Polytechnique Sousse, 2026-2027.

Le site permet de :

- **Accueil** : découvrir les événements à la une (carrousel), voir le compte à rebours du prochain événement et les événements à venir.
- **Événements** : rechercher, filtrer (catégorie, mois, ville, tarif) et trier les événements, puis consulter leurs détails (programme, lieu, conditions).
- **Réservation** : choisir un événement, un type de billet (Normal, Étudiant, VIP), une quantité (1 à 5), saisir ses coordonnées et appliquer un code promo (`ETUDIANT10`, `EVENTPASS20`).
- **Mes billets** : retrouver ses réservations avec un QR code, les rechercher par référence, les imprimer ou les annuler.
- **Programme & Contact** : consulter le calendrier mensuel et la FAQ, et envoyer un message via le formulaire de contact.

Les réservations et les places restantes sont conservées dans le navigateur grâce au **LocalStorage** (aucun serveur ni base de données).

## 2. Structure du projet

```
eventpass/
├── html/
│   ├── index.html            # Accueil
│   ├── evenements.html       # Catalogue des événements
│   ├── reservation.html      # Réservation
│   ├── mes-billets.html      # Billets réservés
│   └── programme.html        # Programme & Contact
├── css/
│   ├── style.css             # Styles communs à toutes les pages
│   ├── accueil.css
│   ├── evenements.css
│   ├── reservation.css
│   ├── mes-billets.css
│   └── programme.css
├── js/
│   ├── data.js               # Données des 12 événements
│   ├── Storage.js            # Gestion du LocalStorage
│   ├── qrcode.js             # Génération des QR codes
│   ├── accueil.js
│   ├── evenements.js
│   ├── reservation.js
│   ├── mes-billets.js
│   └── programme.js
└── images/                   # Visuels des événements et logo
```

## 3. Consignes d'exécution

Aucune installation ni dépendance n'est nécessaire.

1. Décompressez l'archive `eventpass.zip`.
2. Ouvrez le fichier `html/index.html` dans un navigateur récent (Chrome, Firefox, Edge).
3. Naviguez avec le menu : Accueil, Événements, Réservation, Mes billets, Contact.

Remarques :

- Une connexion internet est conseillée pour charger la police Google Fonts ; sans connexion, le site s'affiche avec la police Arial.
- Pour réinitialiser les réservations, videz le LocalStorage du site (outils de développement du navigateur → Application → LocalStorage).
