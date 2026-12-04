// Sons synthétisés avec la Web Audio API : aucun fichier audio, donc aucun problème de droits.
let contexte = null;
let muet = false;

export function basculerMuet() {
  muet = !muet;
  return muet;
}

function obtenirContexte() {
  if (!contexte) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    contexte = new AC();
  }
  return contexte;
}

function note(c, frequence, debut, duree, type = 'square', fin = frequence) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  const t = c.currentTime + debut;
  osc.type = type;
  osc.frequency.setValueAtTime(frequence, t);
  osc.frequency.exponentialRampToValueAtTime(fin, t + duree);
  gain.gain.setValueAtTime(0.06, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + duree);
}

const MOTIFS = {
  porte: [[440, 0, 0.06]],
  jeton: [[880, 0, 0.06], [1175, 0.06, 0.1]],
  succes: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.18]],
  echec: [[311, 0, 0.15], [208, 0.15, 0.3]],
  jackpot: [[523, 0, 0.08], [659, 0.08, 0.08], [784, 0.16, 0.08], [1047, 0.24, 0.3]],
  bizarre: [[1200, 0, 0.6, 'sawtooth', 90]],
};

export function jouerSon(nom) {
  if (muet || !MOTIFS[nom]) return;
  const c = obtenirContexte();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  for (const [f, debut, duree, type, fin] of MOTIFS[nom]) note(c, f, debut, duree, type, fin);
}
