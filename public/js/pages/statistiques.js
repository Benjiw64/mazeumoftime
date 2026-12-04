// Statistiques publiques : preuve de fonctionnement de la mesure d'audience (visite témoin).
const tbody = document.querySelector('#tableau-stats tbody');
const etat = document.querySelector('#etat-stats');

async function charger() {
  etat.textContent = 'Chargement…';
  try {
    const r = await fetch('/api/stats', { cache: 'no-store' });
    if (!r.ok) throw new Error();
    const { pages, genereLe } = await r.json();
    tbody.replaceChildren();
    for (const p of pages) {
      const ligne = tbody.insertRow();
      const derniere = p.derniereVisite ? new Date(p.derniereVisite).toLocaleString('fr-FR') : '—';
      [p.page, p.aujourdhui, p.total, derniere].forEach((v) => { ligne.insertCell().textContent = String(v); });
    }
    etat.textContent = `Mis à jour le ${new Date(genereLe).toLocaleString('fr-FR')}.`;
  } catch {
    etat.textContent = 'Statistiques momentanément indisponibles.';
  }
}

document.querySelector('#rafraichir').addEventListener('click', charger);
charger();
