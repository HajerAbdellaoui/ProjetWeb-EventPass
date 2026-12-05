// ===== Données du programme (fictives) =====
// Dates au format "AAAA-MM-JJ". Les images viennent du dossier images/.
const programme = [
  { titre: "Festival Harmony",            date: "2026-10-12", ville: "Tunis",  image: "../images/concert.jpg" },
  { titre: "Conférence Tech & IA",        date: "2026-10-18", ville: "Sousse", image: "../images/conference.jpg" },
  { titre: "Pièce « Rêves »",             date: "2026-10-25", ville: "Tunis",  image: "../images/theatre.jpg" },
  { titre: "Salon de l'Innovation",       date: "2026-10-28", ville: "Sousse", image: "../images/expo.jpg" },
  { titre: "Atelier Photo Pro",           date: "2026-10-30", ville: "Tunis",  image: "../images/AtelierPhoto.jpg" },

  { titre: "Match de Basket",             date: "2026-11-03", ville: "Sousse", image: "../images/competition.jpg" },
  { titre: "Nuit du Jazz",                date: "2026-11-08", ville: "Sfax",   image: "../images/concert.jpg" },
  { titre: "Forum Startups",              date: "2026-11-12", ville: "Tunis",  image: "../images/conference.jpg" },
  { titre: "Comédie « Le Voyage »",       date: "2026-11-15", ville: "Sfax",   image: "../images/theatre.jpg" },
  { titre: "Expo Art Numérique",          date: "2026-11-20", ville: "Tunis",  image: "../images/expo.jpg" },
  { titre: "Atelier Cuisine Tunisienne",  date: "2026-11-24", ville: "Sousse", image: "../images/atelier.jpg" },
  { titre: "Tournoi E-sport",             date: "2026-11-29", ville: "Tunis",  image: "../images/competition.jpg" }
];

// Questions fréquentes (réservation et accès)
const faq = [
  { question: "Comment réserver ?",
    reponse: "Ouvrez la page Réservation, choisissez l'événement, le type de billet et la quantité (de 1 à 5), puis confirmez. Il s'agit d'une simulation : aucun paiement réel n'est effectué." },
  { question: "Puis-je annuler ma réservation ?",
    reponse: "Oui, depuis la page « Mes billets » avec le bouton Annuler. Les places sont alors remises en vente." },
  { question: "Y a-t-il une réduction étudiant ?",
    reponse: "Oui : le billet « Étudiant » est moins cher que le billet normal, et le code fictif ETUDIANT10 donne 10 % de réduction supplémentaire." },
  { question: "Comment accéder au lieu ?",
    reponse: "Présentez votre billet numérique ou imprimé à l'entrée, 1h avant le début." }
];

const NOMS_MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const CLE_MESSAGES = "eventpass_messages";   // messages du formulaire de contact (LocalStorage)


// ===== Outils =====
function echapper(texte) {
  return String(texte).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function decouperDate(texte) {                 // "2026-10-12" -> { annee: 2026, mois: 9, jour: 12 }
  const parties = texte.split("-");
  return {
    annee: parseInt(parties[0], 10),
    mois: parseInt(parties[1], 10) - 1,
    jour: parseInt(parties[2], 10)
  };
}
function cleMois(texte) { return texte.substring(0, 7); }   // "2026-10-12" -> "2026-10"
function formaterDate(texte) {                 // "2026-10-12" -> "12 oct. 2026"
  const d = decouperDate(texte);
  return d.jour + " " + MOIS_COURTS[d.mois] + " " + d.annee;
}
function valeurSelect(select) {
  return select.options[select.selectedIndex].value;
}


// ===== Éléments de la page =====
const choixMois = document.getElementById("choix-mois");
const zoneJours = document.getElementById("cal-jours");
const listeEvt = document.getElementById("evt-liste");

let jourChoisi = null;        // jour du mois sur lequel on a cliqué dans le calendrier


// ===== Calendrier + liste du mois =====
// Liste des mois qui contiennent au moins un événement
const moisDisponibles = [];
for (const e of programme) {
  const m = cleMois(e.date);
  if (moisDisponibles.indexOf(m) === -1) {
    moisDisponibles.push(m);
  }
}
moisDisponibles.sort();

for (const cle of moisDisponibles) {
  const parties = cle.split("-");
  const annee = parties[0];
  const mois = parties[1];
  const option = document.createElement("option");
  option.value = cle;
  option.textContent = NOMS_MOIS[parseInt(mois, 10) - 1] + " " + annee;
  choixMois.appendChild(option);
}

function evenementsDuMois(cle) {
  const liste = [];
  for (const e of programme) {
    if (cleMois(e.date) === cle) {
      liste.push(e);
    }
  }
  liste.sort(function (a, b) {
    return a.date.localeCompare(b.date);
  });
  return liste;
}

function dessinerCalendrier(cle, evts) {
  const parties = cle.split("-");
  const annee = parseInt(parties[0], 10);
  const mois = parseInt(parties[1], 10);
  const premier = new Date(annee, mois - 1, 1);
  const decalage = (premier.getDay() + 6) % 7;            // lundi = 0 ... dimanche = 6
  const nbJours = new Date(annee, mois, 0).getDate();

  let html = "";
  for (let i = 0; i < decalage; i++) html += "<div></div>";  // cases vides avant le 1er

  for (let jour = 1; jour <= nbJours; jour++) {
    const titres = [];
    for (const e of evts) {
      if (decouperDate(e.date).jour === jour) {
        titres.push(e.titre);
      }
    }
    if (titres.length === 0) {
      html += "<div><span class=\"jour\">" + jour + "</span></div>";
    } else {
      const noms = titres.join(", ");
      const choisi = jour === jourChoisi;
      html += "<div><button type=\"button\" class=\"jour avec-evt" + (choisi ? " choisi" : "") + "\" data-jour=\"" + jour + "\" aria-pressed=\"" + choisi + "\" aria-label=\"" + jour + " " + NOMS_MOIS[mois - 1].toLowerCase() + " : " + echapper(noms) + "\">" + jour + "</button></div>";
    }
  }
  zoneJours.innerHTML = html;
}

function dessinerListe(evts) {
  let html = "";
  for (const e of evts) {
    const choisi = decouperDate(e.date).jour === jourChoisi;
    html += "<li class=\"evt-item" + (choisi ? " surligne" : "") + "\">" +
      "<img src=\"" + echapper(e.image) + "\" alt=\"\" width=\"70\" height=\"55\">" +
      "<div><h3>" + echapper(e.titre) + "</h3><p>" + formaterDate(e.date) + " – " + echapper(e.ville) + "</p></div>" +
      "</li>";
  }
  listeEvt.innerHTML = html;
}

function afficherMois(cle) {
  const evts = evenementsDuMois(cle);
  dessinerCalendrier(cle, evts);
  dessinerListe(evts);
}

choixMois.addEventListener("change", function () {
  jourChoisi = null;
  afficherMois(valeurSelect(choixMois));
});

// Clic sur un jour en violet : on met en avant l'événement dans la liste (2e clic = on enlève)
zoneJours.addEventListener("click", function (e) {
  const bouton = e.target.closest("button[data-jour]");
  if (!bouton) return;
  const jour = Number(bouton.dataset.jour);
  jourChoisi = (jourChoisi === jour) ? null : jour;
  afficherMois(valeurSelect(choixMois));
  const cible = zoneJours.querySelector(".choisi");
  if (cible) cible.focus();              // on garde le focus clavier sur le jour
});

afficherMois(moisDisponibles[0]);        // premier mois du programme au chargement


// ===== Onglets Programme / FAQ =====
const nomsOnglets = ["programme", "faq"];
const onglets = {
  programme: document.getElementById("onglet-programme"),
  faq: document.getElementById("onglet-faq")
};
const panneaux = {
  programme: document.getElementById("panneau-programme"),
  faq: document.getElementById("panneau-faq")
};

function choisirOnglet(nom) {
  for (const n of nomsOnglets) {
    const actif = (n === nom);
    onglets[n].classList.toggle("actif", actif);
    onglets[n].setAttribute("aria-selected", actif);
    onglets[n].tabIndex = actif ? 0 : -1;
    panneaux[n].hidden = !actif;
  }
}

for (const nom of nomsOnglets) {
  onglets[nom].addEventListener("click", function () { choisirOnglet(nom); });
  onglets[nom].addEventListener("keydown", function (e) {      // flèches gauche/droite entre les onglets
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const autre = nom === "programme" ? "faq" : "programme";
    choisirOnglet(autre);
    onglets[autre].focus();
  });
}

if (window.location.hash === "#faq") choisirOnglet("faq");   // lien direct : programme.html#faq


// ===== FAQ en accordéon =====
const ICONE_PLUS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const zoneFaq = document.getElementById("faq");
const FAQ_OUVERTE_AU_DEPART = faq.length - 1;       // comme sur la maquette : la dernière question est ouverte

let htmlFaq = "";
for (let i = 0; i < faq.length; i++) {
  const q = faq[i];
  const ouvert = (i === FAQ_OUVERTE_AU_DEPART);
  htmlFaq += "<div class=\"faq-item" + (ouvert ? " ouvert" : "") + "\">" +
    "<h3><button type=\"button\" class=\"faq-q\" id=\"faq-q" + i + "\" aria-expanded=\"" + ouvert + "\" aria-controls=\"faq-r" + i + "\">" +
    "<span>" + echapper(q.question) + "</span>" + ICONE_PLUS + "</button></h3>" +
    "<p class=\"faq-r\" id=\"faq-r" + i + "\" role=\"region\" aria-labelledby=\"faq-q" + i + "\"" + (ouvert ? "" : " hidden") + ">" + echapper(q.reponse) + "</p>" +
    "</div>";
}
zoneFaq.innerHTML = htmlFaq;

zoneFaq.addEventListener("click", function (e) {
  const bouton = e.target.closest(".faq-q");
  if (!bouton) return;
  const item = bouton.closest(".faq-item");
  const ouvrir = !item.classList.contains("ouvert");

  // une seule question ouverte à la fois
  const autres = zoneFaq.querySelectorAll(".faq-item");
  for (const autre of autres) {
    autre.classList.remove("ouvert");
    autre.querySelector(".faq-q").setAttribute("aria-expanded", "false");
    autre.querySelector(".faq-r").hidden = true;
  }
  if (ouvrir) {
    item.classList.add("ouvert");
    bouton.setAttribute("aria-expanded", "true");
    item.querySelector(".faq-r").hidden = false;
  }
});


// ===== Formulaire de contact =====
const formContact = document.getElementById("form-contact");
const champNom = document.getElementById("contact-nom");
const champEmail = document.getElementById("contact-email");
const champSujet = document.getElementById("contact-sujet");
const champMessage = document.getElementById("contact-message");
const zoneConfirmation = document.getElementById("confirmation-contact");

// Affiche (ou efface) l'erreur d'un champ ; renvoie true si le champ est valide
function erreurChamp(champ, idErreur, message) {
  document.getElementById(idErreur).textContent = message;
  champ.classList.toggle("invalide", message !== "");
  champ.setAttribute("aria-invalid", message !== "");
  return message === "";
}

function verifierNom() {
  const nom = champNom.value.trim();
  return erreurChamp(champNom, "erreur-nom", nom.length >= 3 ? "" : "Entrez votre nom (3 caractères minimum).");
}
function verifierEmail() {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(champEmail.value.trim());
  return erreurChamp(champEmail, "erreur-email", ok ? "" : "Entrez une adresse email valide.");
}
function verifierSujet() {
  return erreurChamp(champSujet, "erreur-sujet", valeurSelect(champSujet) !== "" ? "" : "Choisissez un sujet.");
}
function verifierMessage() {
  const message = champMessage.value.trim();
  return erreurChamp(champMessage, "erreur-message", message.length >= 10 ? "" : "Votre message doit contenir au moins 10 caractères.");
}

// Une fois qu'une erreur est affichée, elle disparaît dès que le champ devient correct
champNom.addEventListener("input", function () { if (champNom.classList.contains("invalide")) verifierNom(); });
champEmail.addEventListener("input", function () { if (champEmail.classList.contains("invalide")) verifierEmail(); });
champSujet.addEventListener("change", verifierSujet);
champMessage.addEventListener("input", function () { if (champMessage.classList.contains("invalide")) verifierMessage(); });

formContact.addEventListener("submit", function (e) {
  e.preventDefault();
  zoneConfirmation.hidden = true;

  // on vérifie tous les champs (sans s'arrêter au premier) pour afficher toutes les erreurs
  const resultats = [verifierNom(), verifierEmail(), verifierSujet(), verifierMessage()];
  if (resultats.indexOf(false) !== -1) {
    formContact.querySelector(".invalide").focus();     // le focus va sur la première erreur
    return;
  }

  const codeTemps = Date.now().toString(36).toUpperCase();
  const reference = "MSG-" + codeTemps.substring(codeTemps.length - 6);
  const nom = champNom.value.trim();

  // Simulation : le message est seulement gardé dans le navigateur, rien n'est envoyé
  const messages = lire(CLE_MESSAGES, []);
  messages.push({
    reference: reference,
    nom: nom,
    email: champEmail.value.trim(),
    sujet: valeurSelect(champSujet),
    message: champMessage.value.trim(),
    date: new Date().toISOString()
  });
  ecrire(CLE_MESSAGES, messages);

  formContact.reset();
  zoneConfirmation.textContent = "Merci " + nom + " ! Votre message est enregistré (réf. " + reference + "). Simulation : aucun email n'est réellement envoyé.";
  zoneConfirmation.hidden = false;
});
