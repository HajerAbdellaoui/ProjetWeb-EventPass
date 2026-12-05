// ===== 1. PRÉPARATION DES DONNÉES =====

// Date lisible, ex : 12 déc. 2026
function formaterDate(texte) {
  return new Date(texte).toLocaleDateString("fr-FR", {
    day: "numeric", month: "short", year: "numeric"
  });
}

// Événements à venir : dates futures seulement, du plus proche au plus lointain
const maintenant = new Date();
const aVenir = [];
for (const e of evenements) {
  if (new Date(e.date) > maintenant) {
    aVenir.push(e);
  }
}
aVenir.sort(function (a, b) {
  return new Date(a.date) - new Date(b.date);
});


// ===== 2. SECTION "À VENIR" (3 cartes) =====

const zoneAvenir = document.getElementById("avenir");

for (let i = 0; i < 3 && i < aVenir.length; i++) {
  const e = aVenir[i];
  const carte = document.createElement("article");
  carte.className = "carte";

  carte.innerHTML = `
    <div class="vignette">
      <img src="${e.image}" alt="${e.titre}" loading="lazy">
    </div>
    <div class="infos">
      <h3>${e.titre}</h3>
      <div class="ligne">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>
        ${formaterDate(e.date)}
      </div>
      <div class="ligne">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
        ${e.ville}
      </div>
      <strong>à partir de ${e.prix} TND</strong>
      <a class="bouton" href="reservation.html?id=${e.id}">Réserver</a>
    </div>
  `;

  zoneAvenir.appendChild(carte);
}


// ===== 3. CARROUSEL DE LA BANNIÈRE =====

const phares = evenements;
const banniere = document.getElementById("banniere");
const affiche = document.getElementById("affiche");
const zonePoints = document.getElementById("points");
let courant = 0;
let minuteur;

// Précharge les images pour éviter le clignotement
for (const e of phares) {
  const img = new Image();
  img.src = e.image;
}

// Un point cliquable par événement
for (let i = 0; i < phares.length; i++) {
  const e = phares[i];
  const point = document.createElement("button");
  point.className = "point";
  point.setAttribute("aria-label", "Afficher " + e.titre);
  point.addEventListener("click", function () {
    afficherSlide(i);
    redemarrer();
  });
  zonePoints.appendChild(point);
}

// Affiche la slide numéro i
function afficherSlide(i) {
  courant = (i + phares.length) % phares.length;   // revient au début / à la fin
  const e = phares[courant];

  banniere.style.backgroundImage = `url("${e.image}")`;
  affiche.textContent = "À l'affiche : " + e.titre + " — " + formaterDate(e.date);

  const points = zonePoints.querySelectorAll(".point");
  for (let k = 0; k < points.length; k++) {
    points[k].classList.toggle("actif", k === courant);
    points[k].setAttribute("aria-current", k === courant ? "true" : "false");
  }
}

// Défilement automatique toutes les 5 secondes
function demarrer() {
  minuteur = setInterval(function () { afficherSlide(courant + 1); }, 5000);
}
function redemarrer() {
  clearInterval(minuteur);
  demarrer();
}

document.getElementById("precedent").addEventListener("click", function () {
  afficherSlide(courant - 1);
  redemarrer();
});
document.getElementById("suivant").addEventListener("click", function () {
  afficherSlide(courant + 1);
  redemarrer();
});

// Pause quand la souris est sur la bannière
banniere.addEventListener("mouseenter", function () { clearInterval(minuteur); });
banniere.addEventListener("mouseleave", demarrer);

afficherSlide(0);
demarrer();


// ===== 4. COMPTE À REBOURS vers le prochain événement =====

const elJours = document.getElementById("jours");
const elHeures = document.getElementById("heures");
const elMinutes = document.getElementById("minutes");

// Ajoute un zéro devant : 5 devient "05"
function deuxChiffres(n) {
  return n < 10 ? "0" + n : String(n);
}

function majCompteARebours() {
  if (aVenir.length === 0) return;                 // aucun événement futur : on laisse "--"

  const reste = new Date(aVenir[0].date) - new Date(); // millisecondes restantes
  if (reste <= 0) return;

  const minutesTotales = Math.floor(reste / 60000);
  elJours.textContent = deuxChiffres(Math.floor(minutesTotales / 1440));
  elHeures.textContent = deuxChiffres(Math.floor((minutesTotales % 1440) / 60));
  elMinutes.textContent = deuxChiffres(minutesTotales % 60);
}

majCompteARebours();
setInterval(majCompteARebours, 1000);   // mise à jour chaque seconde
