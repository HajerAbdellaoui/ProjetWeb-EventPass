// ===== ÉLÉMENTS DE LA PAGE =====
const liste = document.getElementById("liste");
const champRecherche = document.getElementById("recherche");
const filtreCategorie = document.getElementById("filtre-categorie");
const filtreDate = document.getElementById("filtre-date");
const filtreVille = document.getElementById("filtre-ville");
const filtreTarif = document.getElementById("filtre-tarif");
const choixTri = document.getElementById("tri");
const compteur = document.getElementById("compteur");

// Icônes des cartes
const ICONE_LIEU = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const ICONE_DATE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';


// ===== OUTILS =====

// Date lisible, ex : 12 déc. 2026
function formaterDate(texte) {
  return new Date(texte).toLocaleDateString("fr-FR", {
    day: "numeric", month: "short", year: "numeric"
  });
}

// Minuscules et sans accents : "Théâtre" devient "theatre" (la recherche trouve les deux écritures)
function simplifier(texte) {
  return texte.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Lit l'option sélectionnée d'un <select> (méthode du cours : options[selectedIndex].value)
function valeurSelect(select) {
  return select.options[select.selectedIndex].value;
}

// Remplit une liste déroulante : "Tous..." puis une option par valeur
function remplirListe(select, texteTous, options) {
  let html = '<option value="">' + texteTous + "</option>";
  for (const o of options) {
    html += '<option value="' + o.valeur + '">' + o.texte + "</option>";
  }
  select.innerHTML = html;
}


// ===== REMPLISSAGE DES FILTRES À PARTIR DES DONNÉES =====

// Catégories (sans doublons, en ordre alphabétique)
const categories = [];
for (const e of evenements) {
  if (categories.indexOf(e.categorie) === -1) {
    categories.push(e.categorie);
  }
}
categories.sort();
const optionsCategories = [];
for (const c of categories) {
  optionsCategories.push({ valeur: c, texte: c });
}
remplirListe(filtreCategorie, "Toutes catégories", optionsCategories);

// Mois (ex : "2026-12" devient "Décembre 2026")
const mois = [];
for (const e of evenements) {
  const m = e.date.substring(0, 7);
  if (mois.indexOf(m) === -1) {
    mois.push(m);
  }
}
mois.sort();
const optionsMois = [];
for (const m of mois) {
  const parties = m.split("-");
  const annee = parseInt(parties[0], 10);
  const numero = parseInt(parties[1], 10);
  const nom = new Date(annee, numero - 1, 1)
    .toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  optionsMois.push({ valeur: m, texte: nom.charAt(0).toUpperCase() + nom.substring(1) });
}
remplirListe(filtreDate, "Toutes les dates", optionsMois);

// Villes
const villes = [];
for (const e of evenements) {
  if (villes.indexOf(e.ville) === -1) {
    villes.push(e.ville);
  }
}
villes.sort(function (a, b) {
  return a.localeCompare(b, "fr");
});
const optionsVilles = [];
for (const v of villes) {
  optionsVilles.push({ valeur: v, texte: v });
}
remplirListe(filtreVille, "Toutes les villes", optionsVilles);

// Si on arrive depuis l'accueil avec ?categorie=Concert, on présélectionne le filtre
const categorieUrl = new URLSearchParams(window.location.search).get("categorie");
if (categorieUrl && categories.indexOf(categorieUrl) !== -1) {
  filtreCategorie.value = categorieUrl;
}


// ===== FILTRAGE, TRI ET AFFICHAGE =====

// Vrai si le prix correspond à la tranche choisie
function correspondTarif(prix, choix) {
  switch (choix) {
    case "gratuit": return prix === 0;
    case "moins20": return prix > 0 && prix < 20;
    case "20-30":   return prix >= 20 && prix <= 30;
    case "plus30":  return prix > 30;
    default:        return true;   // "Tous les tarifs"
  }
}

// Fabrique la carte d'un événement
function creerCarte(e) {
  const carte = document.createElement("article");
  carte.className = "carte";
  carte.dataset.id = e.id;                       // pour retrouver l'événement au clic
  carte.tabIndex = 0;                            // la carte peut recevoir le focus (clavier)
  carte.setAttribute("role", "button");
  carte.setAttribute("aria-label", "Voir les détails de " + e.titre);

  const badge = e.placesRestantes === 0
    ? '<span class="badge complet">Complet</span>'
    : '<span class="badge dispo">Places : ' + e.placesRestantes + "</span>";
  const prix = e.prix === 0 ? "Gratuit" : e.prix + " TND";

  carte.innerHTML = `
    <div class="vignette">
      <img src="${e.image}" alt="${e.titre}" loading="lazy">
    </div>
    <div class="infos">
      <h3>${e.titre}</h3>
      <span class="etiquette">${e.categorie}</span>
      <div class="ligne">${ICONE_LIEU} ${e.ville}</div>
      <div class="ligne">${ICONE_DATE} ${formaterDate(e.date)}</div>
    </div>
    <div class="bas">
      <strong>${prix}</strong>
      ${badge}
    </div>
  `;
  return carte;
}

// Applique recherche + filtres + tri, puis redessine la grille
function afficher() {
  const motCle = simplifier(champRecherche.value.trim());
  const catChoisie = valeurSelect(filtreCategorie);
  const dateChoisie = valeurSelect(filtreDate);
  const villeChoisie = valeurSelect(filtreVille);
  const tarifChoisi = valeurSelect(filtreTarif);
  const triChoisi = valeurSelect(choixTri);

  // 1. Filtrage combiné : toutes les conditions doivent être vraies
  const resultats = [];
  for (const e of evenements) {
    const texte = simplifier(e.titre + " " + e.categorie + " " + e.ville);
    if (texte.indexOf(motCle) !== -1
      && (catChoisie === "" || e.categorie === catChoisie)
      && (dateChoisie === "" || e.date.substring(0, 7) === dateChoisie)
      && (villeChoisie === "" || e.ville === villeChoisie)
      && correspondTarif(e.prix, tarifChoisi)) {
      resultats.push(e);
    }
  }

  // 2. Tri
  resultats.sort(function (a, b) {
    switch (triChoisi) {
      case "prix-asc":  return a.prix - b.prix;
      case "prix-desc": return b.prix - a.prix;
      default:          return new Date(a.date) - new Date(b.date);   // par date (défaut)
    }
  });

  // 3. Compteur
  compteur.textContent = resultats.length + (resultats.length > 1 ? " résultats trouvés" : " résultat trouvé");

  // 4. Affichage
  liste.innerHTML = "";
  if (resultats.length === 0) {
    liste.innerHTML = `
      <div class="aucun">
        <p>Aucun événement ne correspond à votre recherche.</p>
        <button type="button" class="bouton" id="reinitialiser">Réinitialiser les filtres</button>
      </div>`;
    document.getElementById("reinitialiser").addEventListener("click", reinitialiser);
    return;
  }
  for (const e of resultats) {
    liste.appendChild(creerCarte(e));
  }
}

// Remet tous les filtres à zéro
function reinitialiser() {
  champRecherche.value = "";
  filtreCategorie.value = "";
  filtreDate.value = "";
  filtreVille.value = "";
  filtreTarif.value = "";
  choixTri.value = "date";
  afficher();
}


// ===== ÉVÉNEMENTS =====
champRecherche.addEventListener("input", afficher);   // recherche instantanée à chaque lettre
const filtres = [filtreCategorie, filtreDate, filtreVille, filtreTarif, choixTri];
for (const s of filtres) {
  s.addEventListener("change", afficher);
}

afficher();   // premier affichage


// ===== FENÊTRE DE DÉTAILS (modale) =====
const modale = document.getElementById("modale");
const modaleOnglets = modale.querySelectorAll("[data-onglet]");
const modaleContenu = document.getElementById("modale-contenu");
const modaleReserver = document.getElementById("modale-reserver");
let evenementOuvert = null;   // l'événement affiché dans la fenêtre

function deuxChiffres(n) {
  return n < 10 ? "0" + n : String(n);
}

// "2026-12-12T19:00" devient "19h00"
function heure(texte) {
  const d = new Date(texte);
  return deuxChiffres(d.getHours()) + "h" + deuxChiffres(d.getMinutes());
}

// Affiche le contenu de l'onglet choisi : programme, lieu ou conditions
function afficherOnglet(nom) {
  const e = evenementOuvert;
  for (const b of modaleOnglets) {
    const actif = (b.dataset.onglet === nom);
    b.classList.toggle("actif", actif);
    b.setAttribute("aria-selected", actif);
    b.tabIndex = actif ? 0 : -1;
  }

  switch (nom) {
    case "programme": {
      let html = "<ul>";
      for (const l of e.programme) {
        html += "<li>" + l + "</li>";
      }
      html += "</ul>";
      modaleContenu.innerHTML = html;
      break;
    }
    case "lieu":
      modaleContenu.innerHTML = "<p>" + e.lieu + ", " + e.ville + " — horaires : à partir de " + heure(e.date) + ".</p>";
      break;
    default:
      modaleContenu.innerHTML = "<p>" + e.conditions + "</p>";
  }
}

function ouvrirDetails(id) {
  let e = null;
  for (const ev of evenements) {
    if (ev.id === id) {
      e = ev;
      break;
    }
  }
  if (!e) return;
  evenementOuvert = e;

  document.getElementById("modale-image").src = e.image;
  document.getElementById("modale-image").alt = e.titre;
  document.getElementById("modale-titre").textContent = e.titre;
  document.getElementById("modale-categorie").textContent = e.categorie;
  document.getElementById("modale-date").textContent = formaterDate(e.date) + " – " + heure(e.date);
  document.getElementById("modale-lieu").textContent = e.lieu + ", " + e.ville;

  // Bouton "Réserver" : désactivé et renommé "Complet" s'il ne reste plus de place
  if (e.placesRestantes === 0) {
    modaleReserver.textContent = "Complet";
    modaleReserver.removeAttribute("href");
    modaleReserver.setAttribute("aria-disabled", "true");
    modaleReserver.classList.add("desactive");
  } else {
    modaleReserver.textContent = "Réserver";
    modaleReserver.href = "reservation.html?id=" + e.id;
    modaleReserver.removeAttribute("aria-disabled");
    modaleReserver.classList.remove("desactive");
  }

  afficherOnglet("programme");
  modale.showModal();   // <dialog> : fond assombri, touche Échap et focus gérés par le navigateur
}

// Clic (ou Entrée / Espace) sur une carte
liste.addEventListener("click", function (ev) {
  const carte = ev.target.closest(".carte");
  if (carte) ouvrirDetails(Number(carte.dataset.id));
});
liste.addEventListener("keydown", function (ev) {
  if (ev.key !== "Enter" && ev.key !== " ") return;
  const carte = ev.target.closest(".carte");
  if (!carte) return;
  ev.preventDefault();
  ouvrirDetails(Number(carte.dataset.id));
});

// Onglets de la fenêtre
for (const b of modaleOnglets) {
  b.addEventListener("click", function () { afficherOnglet(b.dataset.onglet); });
}

// Fermeture : croix, bouton "Fermer" ou clic sur le fond assombri
document.getElementById("modale-x").addEventListener("click", function () { modale.close(); });
document.getElementById("modale-fermer").addEventListener("click", function () { modale.close(); });
modale.addEventListener("click", function (ev) { if (ev.target === modale) modale.close(); });
