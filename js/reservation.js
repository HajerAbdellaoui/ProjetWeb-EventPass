// ===== Menu : "Réservation" est toujours souligné sur cette page =====
const params = new URLSearchParams(window.location.search);
document.querySelector('nav a[href="reservation.html"]').classList.add("actif");

// ===== Constantes =====
const MAX_BILLETS = 5;
const PROMOS = { ETUDIANT10: 10, EVENTPASS20: 20 };           // codes fictifs (% de réduction)
const COEFFICIENTS = { "Normal": 1, "Étudiant": 0.75, "VIP": 1.75 }; // par rapport au prix de l'événement

// ===== Éléments =====
const boutonEvt = document.getElementById("evt-bouton");
const listeEvt = document.getElementById("evt-liste");
const champQte = document.getElementById("qte");
const champNom = document.getElementById("nom");
const champEmail = document.getElementById("email");
const champPromo = document.getElementById("promo");

let courant = null;   // événement choisi
let promoPct = 0;     // pourcentage de réduction appliqué


// ===== Outils =====
function formaterDate(texte) {
  return new Date(texte).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}
function fmt(n) {                                   // 40 -> "40", 12.5 -> "12,5"
  return String(Math.round(n * 100) / 100).replace(".", ",");
}
function fmtPrix(n) { return n === 0 ? "Gratuit" : fmt(n) + " TND"; }
function typeChoisi() {
  const radios = document.getElementsByName("billet");
  for (const radio of radios) {
    if (radio.checked) return radio.value;
  }
  return "Normal";
}
function prixUnitaire(e, type) { return Math.round(e.prix * COEFFICIENTS[type]); }
function quantite() {                               // quantité toujours comprise entre 1 et le maximum
  const max = Number(champQte.max) || 1;
  return Math.min(max, Math.max(1, parseInt(champQte.value, 10) || 1));
}


// ===== Choix de l'événement =====
for (const e of evenements) {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.disabled = e.placesRestantes === 0;             // événement complet : non sélectionnable
  b.innerHTML = `<img src="${e.image}" alt="" width="52" height="38"><span>${e.titre} – ${formaterDate(e.date)}${e.placesRestantes === 0 ? " (Complet)" : ""}</span>`;
  b.addEventListener("click", function () { choisirEvenement(e); fermerListe(); });
  li.appendChild(b);
  listeEvt.appendChild(li);
}

function fermerListe() {
  listeEvt.hidden = true;
  boutonEvt.setAttribute("aria-expanded", "false");
}
boutonEvt.addEventListener("click", function () {
  listeEvt.hidden = !listeEvt.hidden;
  boutonEvt.setAttribute("aria-expanded", String(!listeEvt.hidden));
});
document.addEventListener("click", function (ev) { if (!ev.target.closest(".choix-evt")) fermerListe(); });
document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") fermerListe(); });

function choisirEvenement(e) {
  courant = e;
  document.getElementById("evt-image").src = e.image;
  document.getElementById("evt-texte").textContent = e.titre + " – " + formaterDate(e.date);

  // Prix de chaque type de billet
  const elementsPrix = document.querySelectorAll("[data-prix]");
  for (const s of elementsPrix) {
    s.textContent = fmtPrix(prixUnitaire(e, s.dataset.prix));
  }

  // Quantité limitée à 5 et aux places restantes
  champQte.max = Math.min(MAX_BILLETS, e.placesRestantes);
  champQte.value = quantite();
  document.getElementById("places").textContent = "Places disponibles : " + e.placesRestantes;
  majRecap();
}


// ===== Récapitulatif =====
function majRecap() {
  const type = typeChoisi(), q = quantite();
  const sous = prixUnitaire(courant, type) * q;
  const reduc = Math.round(sous * promoPct) / 100;  // arrondi au centime

  document.getElementById("recap-image").src = courant.image;
  document.getElementById("recap-titre").textContent = courant.titre;
  document.getElementById("recap-infos").textContent = formaterDate(courant.date) + " – " + courant.ville;
  document.getElementById("recap-billet").textContent = "Billet : " + type;
  document.getElementById("recap-qte").textContent = "Quantité : " + q;
  document.getElementById("recap-sous").textContent = fmtPrix(sous);
  document.getElementById("recap-reduc").textContent = "-" + fmt(reduc) + " TND";
  document.getElementById("recap-total").textContent = fmtPrix(sous - reduc);
}

const radiosBillet = document.getElementsByName("billet");
for (const r of radiosBillet) {
  r.addEventListener("change", majRecap);
}
document.getElementById("moins").addEventListener("click", function () {
  champQte.value = Math.max(1, quantite() - 1);
  majRecap();
});
document.getElementById("plus").addEventListener("click", function () {
  champQte.value = Math.min(Number(champQte.max), quantite() + 1);
  majRecap();
});
champQte.addEventListener("input", function () {
  if (champQte.value !== "") { champQte.value = quantite(); majRecap(); }
});
champQte.addEventListener("blur", function () {
  champQte.value = quantite();
  majRecap();
});


// ===== Code promo =====
function appliquerPromo() {
  const code = champPromo.value.trim().toUpperCase();
  const msg = document.getElementById("promo-msg");
  if (code === "") { promoPct = 0; msg.textContent = "Entrez un code."; msg.className = "promo-msg ko"; }
  else if (PROMOS[code]) { promoPct = PROMOS[code]; msg.textContent = "Code appliqué : -" + promoPct + " %"; msg.className = "promo-msg ok"; }
  else { promoPct = 0; msg.textContent = "Code invalide."; msg.className = "promo-msg ko"; }
  majRecap();
}
document.getElementById("appliquer").addEventListener("click", appliquerPromo);
champPromo.addEventListener("keydown", function (ev) {
  if (ev.key === "Enter") { ev.preventDefault(); appliquerPromo(); }   // Entrée applique le code, n'envoie pas le formulaire
});


// ===== Validation et confirmation =====
function erreurChamp(champ, idErreur, message) {
  document.getElementById(idErreur).textContent = message;
  champ.classList.toggle("invalide", message !== "");
  champ.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  return message === "";
}

function creerReference() {
  const reservations = lireReservations();
  const existantes = [];
  for (const r of reservations) {
    existantes.push(r.reference);
  }
  let ref;
  do {
    ref = "EP-" + new Date().getFullYear() + "-" + Math.random().toString(36).substring(2, 7).toUpperCase();
  } while (existantes.indexOf(ref) !== -1);           // garantit l'unicité
  return ref;
}

document.getElementById("formulaire").addEventListener("submit", function (ev) {
  ev.preventDefault();
  document.getElementById("message-resa").textContent = "";

  const nom = champNom.value.trim(), email = champEmail.value.trim();
  const nomOk = erreurChamp(champNom, "erreur-nom", nom.length >= 3 ? "" : "Entrez votre nom complet (3 caractères minimum).");
  const emailOk = erreurChamp(champEmail, "erreur-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Entrez une adresse email valide.");
  if (!nomOk || !emailOk) return;

  const q = quantite();
  if (courant.placesRestantes < q) {
    document.getElementById("message-resa").textContent = "Il ne reste pas assez de places pour cet événement.";
    return;
  }

  const type = typeChoisi();
  const sous = prixUnitaire(courant, type) * q;
  const reduc = Math.round(sous * promoPct) / 100;
  const reference = creerReference();

  ajouterReservation({
    reference: reference, nom: nom, email: email,
    idEvenement: courant.id, titre: courant.titre, date: courant.date,
    ville: courant.ville, image: courant.image,
    billet: type, quantite: q, total: sous - reduc,
    dateReservation: new Date().toISOString()
  });
  retirerPlaces(courant.id, q);                     // met à jour les places restantes

  document.getElementById("conf-details").textContent = q + " billet" + (q > 1 ? "s" : "") + " " + type + " pour « " + courant.titre + " » – total : " + fmtPrix(sous - reduc);
  document.getElementById("conf-ref").textContent = reference;
  document.getElementById("grille").hidden = true;
  document.getElementById("confirmation").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});


// ===== Démarrage : événement de l'URL (?id=3) ou premier événement disponible =====
const idUrl = Number(params.get("id"));
let evtDepart = null;
for (const e of evenements) {
  if (e.id === idUrl && e.placesRestantes > 0) {
    evtDepart = e;
    break;
  }
}
if (!evtDepart) {
  for (const e of evenements) {
    if (e.placesRestantes > 0) {
      evtDepart = e;
      break;
    }
  }
}
choisirEvenement(evtDepart);
