// ===== Stockage local (LocalStorage) =====
// À charger APRÈS data.js sur chaque page qui affiche des places restantes.
const CLE_RESERVATIONS = "eventpass_reservations";
const CLE_PLACES = "eventpass_places";

// Lit une valeur (et renvoie "defaut" si elle n'existe pas ou si le stockage est bloqué)
function lire(cle, defaut) {
  try {
    const valeur = JSON.parse(localStorage.getItem(cle));
    return valeur === null ? defaut : valeur;
  } catch (erreur) {
    return defaut;
  }
}

// Enregistre une valeur
function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (erreur) {
    console.warn("LocalStorage indisponible", erreur);
  }
}

function lireReservations() {
  return lire(CLE_RESERVATIONS, []);
}

function ajouterReservation(reservation) {
  const toutes = lireReservations();
  toutes.push(reservation);
  ecrire(CLE_RESERVATIONS, toutes);
}

// Change les places restantes d'un événement (delta négatif = réservation, positif = annulation)
function modifierPlaces(idEvenement, delta) {
  let e = null;
  for (const ev of evenements) {
    if (ev.id === idEvenement) {
      e = ev;
      break;
    }
  }
  if (!e) return;
  e.placesRestantes = Math.max(0, e.placesRestantes + delta);
  const places = lire(CLE_PLACES, {});
  places[idEvenement] = e.placesRestantes;
  ecrire(CLE_PLACES, places);
}
function retirerPlaces(idEvenement, nombre) { modifierPlaces(idEvenement, -nombre); }
function rendrePlaces(idEvenement, nombre) { modifierPlaces(idEvenement, nombre); }

// Annule une réservation : on la supprime et on remet les places en vente
function supprimerReservation(reference) {
  const toutes = lireReservations();
  let cible = null;
  const restantes = [];
  for (const r of toutes) {
    if (r.reference === reference) {
      cible = r;
    } else {
      restantes.push(r);
    }
  }
  if (!cible) return;
  ecrire(CLE_RESERVATIONS, restantes);
  rendrePlaces(cible.idEvenement, cible.quantite);
}

// Au chargement : on remplace les places de data.js par celles déjà modifiées
(function () {
  const places = lire(CLE_PLACES, {});
  for (const e of evenements) {
    if (places[e.id] !== undefined) e.placesRestantes = places[e.id];
  }
})();
