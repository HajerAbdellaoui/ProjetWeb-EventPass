// ===== Éléments de la page =====
const zoneBillets = document.getElementById("billets");
const champRef = document.getElementById("recherche-ref");
const compteurBillets = document.getElementById("compteur-billets");

// Icônes
const ICONE_DATE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
const ICONE_LIEU = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const ICONE_IMPRIMER = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/></svg>';
const ICONE_CORBEILLE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';


// ===== Outils =====

// Protège contre le HTML tapé dans le formulaire (le nom est saisi par l'utilisateur)
function echapper(texte) {
  return String(texte).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function formaterDate(texte) {
  return new Date(texte).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}
function deuxChiffres(n) {
  return n < 10 ? "0" + n : String(n);
}
function heure(texte) {                            // "2026-12-12T19:00" -> "19h00"
  const d = new Date(texte);
  return deuxChiffres(d.getHours()) + "h" + deuxChiffres(d.getMinutes());
}
function simplifier(texte) {                       // minuscules, sans tirets ni espaces : "ep-2026" = "EP 2026"
  return texte.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// QR code : il ne contient que la référence du billet (voir sujet)
function creerQR(reference) {
  if (typeof qrcode !== "function") return "";     // bibliothèque absente : on n'affiche pas de QR
  const qr = qrcode(0, "M");
  qr.addData(reference);
  qr.make();
  return qr.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
}


// ===== Création d'un billet =====
function creerCarte(r) {
  let ev = null;
  for (const e of evenements) {
    if (e.id === r.idEvenement) {
      ev = e;
      break;
    }
  }
  const lieu = ev && ev.lieu ? ev.lieu + ", " + r.ville : r.ville;
  const image = (ev && ev.image) || (r.image && r.image.indexOf("images/") === 0 ? "../" + r.image : r.image);

  const carte = document.createElement("article");
  carte.className = "billet";
  carte.dataset.reference = r.reference;
  carte.innerHTML = `
    <img class="billet-img" src="${echapper(image)}" alt="${echapper(r.titre)}">
    <div class="billet-infos">
      <p class="billet-ref">Réf. : ${echapper(r.reference)}</p>
      <h3>${echapper(r.titre)}</h3>
      <p class="ligne">${ICONE_DATE} ${formaterDate(r.date)} – ${heure(r.date)}</p>
      <p class="ligne">${ICONE_LIEU} ${echapper(lieu)}</p>
      <p class="billet-nom">${echapper(r.nom)} · ${r.quantite} billet(s)</p>
      <span class="etiquette">Catégorie : ${echapper(r.billet)}</span>
    </div>
    <div class="billet-qr">
      <div class="qr" role="img" aria-label="QR code du billet ${echapper(r.reference)}">${creerQR(r.reference)}</div>
      <button type="button" class="lien-imprimer">${ICONE_IMPRIMER} Imprimable</button>
    </div>
    <div class="billet-actions">
      <button type="button" class="btn-annuler">${ICONE_CORBEILLE} Annuler</button>
    </div>
  `;
  return carte;
}


// ===== Affichage (avec recherche par référence) =====
function afficher() {
  const toutes = lireReservations();
  const motCle = simplifier(champRef.value);
  // Les plus récentes d'abord
  const resultats = [];
  for (const r of toutes) {
    if (simplifier(r.reference).indexOf(motCle) !== -1) {
      resultats.push(r);
    }
  }
  resultats.reverse();

  compteurBillets.textContent = toutes.length === 0 ? "" :
    resultats.length + (resultats.length > 1 ? " billets" : " billet");

  zoneBillets.innerHTML = "";

  if (toutes.length === 0) {
    zoneBillets.innerHTML = `
      <div class="vide">
        <p>Vous n'avez pas encore de billet.</p>
        <a class="bouton" href="evenements.html">Découvrir les événements</a>
      </div>`;
    return;
  }
  if (resultats.length === 0) {
    zoneBillets.innerHTML = '<div class="vide"><p>Aucun billet ne correspond à cette référence.</p></div>';
    return;
  }
  for (const r of resultats) {
    zoneBillets.appendChild(creerCarte(r));
  }
}

champRef.addEventListener("input", afficher);      // recherche instantanée


// ===== Boutons "Imprimable" et "Annuler" (un seul écouteur pour tous les billets) =====
zoneBillets.addEventListener("click", function (ev) {
  const carte = ev.target.closest(".billet");
  if (!carte) return;
  const reference = carte.dataset.reference;

  if (ev.target.closest(".lien-imprimer")) {
    carte.classList.add("a-imprimer");             // on n'imprime que ce billet
    document.body.classList.add("impr-un");
    window.print();
  }

  if (ev.target.closest(".btn-annuler")) {
    if (confirm("Annuler la réservation " + reference + " ?\nLes places seront remises en vente.")) {
      supprimerReservation(reference);
      afficher();
    }
  }
});

// Après l'impression (ou si on la ferme) : retour à l'affichage normal
window.addEventListener("afterprint", function () {
  document.body.classList.remove("impr-un");
  const imprimes = document.querySelectorAll(".a-imprimer");
  for (const c of imprimes) {
    c.classList.remove("a-imprimer");
  }
});

afficher();
