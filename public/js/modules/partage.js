// Boutons de partage : simples liens vers les pages de partage des réseaux.
// Aucun script ni SDK tiers n'est chargé : aucune donnée ne part avant le clic du visiteur.
export function installerPartage() {
  const url = encodeURIComponent(`${location.origin}/`);
  const texte = encodeURIComponent("Je viens de visiter le Musée des réussites de l'Humanité, 2006 → 2046 !");
  const liens = {
    bluesky: `https://bsky.app/intent/compose?text=${texte}%20${url}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  };
  document.querySelectorAll('a[data-partage]').forEach((a) => {
    const lien = liens[a.dataset.partage];
    if (lien) a.href = lien;
  });

  // Partage natif du téléphone (menu du système, aucun tiers)
  const natif = document.querySelector('[data-partage-natif]');
  if (natif && navigator.share) {
    natif.hidden = false;
    natif.addEventListener('click', () => {
      navigator.share({ title: document.title, url: `${location.origin}/` }).catch(() => {});
    });
  }
}
