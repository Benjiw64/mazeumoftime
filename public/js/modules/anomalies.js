// « La Matrice des souvenirs » (défi CESI) : détails erronés glissés volontairement dans le musée.
// Il n'y a pas de mode enquête : ce sont de simples incohérences à remarquer (une date impossible,
// une horloge qui indique 20:46…). La liste complète, pour le jury, est dans docs/anomalies-CESI.md.
// Avec ?jury=2046 dans l'adresse, chaque détail erroné est entouré en pointillés.
// Aucune anomalie dans les pages légales ni dans le panneau « Gérer mes cookies ».

export const modeJury = () => new URLSearchParams(location.search).get('jury') === '2046';
