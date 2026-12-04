// Pictogrammes des œuvres, dessinés par l'équipe en SVG (aucune image externe, aucun droit à céder).
// Chaque pictogramme tient dans une boîte de 40 × 40 ; la clé est le champ « visuel » de oeuvres.json
// (« svg:fusee » → « fusee »). Couleurs : E = encre, C = couleur principale, D = couleur d'accent.

const P = {
  telephone: [['rect', { x: 11, y: 2, width: 18, height: 36, rx: 3, fill: 'C', stroke: 'E' }], ['rect', { x: 14, y: 7, width: 12, height: 22, fill: '#e9f1ff' }], ['circle', { cx: 20, cy: 33, r: 1.8, fill: 'E' }]],
  chaine: [['rect', { x: 2, y: 14, width: 10, height: 10, fill: 'C', stroke: 'E' }], ['rect', { x: 15, y: 14, width: 10, height: 10, fill: 'D', stroke: 'E' }], ['rect', { x: 28, y: 14, width: 10, height: 10, fill: 'C', stroke: 'E' }], ['line', { x1: 12, y1: 19, x2: 15, y2: 19, stroke: 'E', 'stroke-width': 2 }], ['line', { x1: 25, y1: 19, x2: 28, y2: 19, stroke: 'E', 'stroke-width': 2 }]],
  atome: [['ellipse', { cx: 20, cy: 20, rx: 17, ry: 6, fill: 'none', stroke: 'C', 'stroke-width': 2 }], ['ellipse', { cx: 20, cy: 20, rx: 17, ry: 6, fill: 'none', stroke: 'C', 'stroke-width': 2, transform: 'rotate(60 20 20)' }], ['ellipse', { cx: 20, cy: 20, rx: 17, ry: 6, fill: 'none', stroke: 'C', 'stroke-width': 2, transform: 'rotate(-60 20 20)' }], ['circle', { cx: 20, cy: 20, r: 3.5, fill: 'D' }]],
  adn: [['path', { d: 'M10 2 C 30 12, 10 28, 30 38', fill: 'none', stroke: 'C', 'stroke-width': 2.5 }], ['path', { d: 'M30 2 C 10 12, 30 28, 10 38', fill: 'none', stroke: 'D', 'stroke-width': 2.5 }], ['line', { x1: 14, y1: 8, x2: 26, y2: 8, stroke: 'E' }], ['line', { x1: 15, y1: 20, x2: 25, y2: 20, stroke: 'E' }], ['line', { x1: 14, y1: 32, x2: 26, y2: 32, stroke: 'E' }]],
  comete: [['polygon', { points: '4,36 26,12 30,18', fill: 'D', opacity: 0.7 }], ['circle', { cx: 29, cy: 12, r: 8, fill: 'C', stroke: 'E' }]],
  ondes: [['path', { d: 'M2 20 Q 7 6, 12 20 T 22 20 T 32 20 T 40 20', fill: 'none', stroke: 'C', 'stroke-width': 2.5 }], ['circle', { cx: 8, cy: 30, r: 3, fill: 'D' }], ['circle', { cx: 32, cy: 30, r: 3, fill: 'D' }]],
  anneau: [['ellipse', { cx: 20, cy: 20, rx: 17, ry: 12, fill: 'none', stroke: 'D', 'stroke-width': 5 }], ['circle', { cx: 20, cy: 20, r: 8, fill: '#0b0b14' }]],
  seringue: [['rect', { x: 6, y: 16, width: 22, height: 8, fill: '#e9f1ff', stroke: 'E' }], ['rect', { x: 6, y: 16, width: 12, height: 8, fill: 'C' }], ['line', { x1: 28, y1: 20, x2: 38, y2: 20, stroke: 'E', 'stroke-width': 1.5 }], ['line', { x1: 2, y1: 20, x2: 6, y2: 20, stroke: 'E', 'stroke-width': 3 }]],
  telescope: [['rect', { x: 6, y: 12, width: 26, height: 9, fill: 'C', stroke: 'E', transform: 'rotate(-25 19 16)' }], ['line', { x1: 19, y1: 20, x2: 11, y2: 38, stroke: 'E', 'stroke-width': 2 }], ['line', { x1: 19, y1: 20, x2: 27, y2: 38, stroke: 'E', 'stroke-width': 2 }]],
  go: [['rect', { x: 2, y: 2, width: 36, height: 36, fill: '#e8c98a', stroke: 'E' }], ['path', { d: 'M2 14 H38 M2 26 H38 M14 2 V38 M26 2 V38', stroke: 'E', 'stroke-width': 0.8 }], ['circle', { cx: 14, cy: 14, r: 4.5, fill: '#111' }], ['circle', { cx: 26, cy: 26, r: 4.5, fill: '#fff', stroke: 'E' }], ['circle', { cx: 26, cy: 14, r: 4.5, fill: '#111' }]],
  ile: [['path', { d: 'M4 32 Q 20 18, 36 32 Z', fill: 'C', stroke: 'E' }], ['line', { x1: 20, y1: 26, x2: 22, y2: 8, stroke: 'E', 'stroke-width': 2 }], ['path', { d: 'M22 8 Q 30 6, 34 12 M22 8 Q 14 5, 10 11 M22 8 Q 26 2, 32 3', fill: 'none', stroke: 'D', 'stroke-width': 2.5 }], ['path', { d: 'M0 37 Q 5 34, 10 37 T 20 37 T 30 37 T 40 37', fill: 'none', stroke: '#2b5aa8', 'stroke-width': 1.5 }]],
  fusee: [['path', { d: 'M20 2 C 28 10, 28 24, 25 30 H15 C 12 24, 12 10, 20 2 Z', fill: '#e9f1ff', stroke: 'E' }], ['circle', { cx: 20, cy: 14, r: 3.5, fill: 'C', stroke: 'E' }], ['polygon', { points: '15,24 9,32 15,30', fill: 'C' }], ['polygon', { points: '25,24 31,32 25,30', fill: 'C' }], ['polygon', { points: '16,30 20,39 24,30', fill: 'D' }]],
  distorsion: [['path', { d: 'M2 10 Q 20 22, 38 10 M2 20 Q 20 32, 38 20 M2 30 Q 20 42, 38 30', fill: 'none', stroke: 'C', 'stroke-width': 2 }], ['polygon', { points: '14,18 26,22 14,26', fill: 'D', stroke: 'E' }]],
  galaxie: [['path', { d: 'M20 20 m-2 0 a2 2 0 1 1 4 0 a6 6 0 1 1 -10 2 a10 10 0 1 1 16 -6 a14 14 0 1 1 -22 6', fill: 'none', stroke: 'C', 'stroke-width': 2 }], ['circle', { cx: 20, cy: 20, r: 3, fill: 'D' }], ['circle', { cx: 6, cy: 6, r: 1, fill: 'E' }], ['circle', { cx: 35, cy: 33, r: 1, fill: 'E' }]],
  code: [['rect', { x: 2, y: 6, width: 36, height: 28, rx: 2, fill: '#1d1b17' }], ['text', { x: 20, y: 25, 'text-anchor': 'middle', 'font-size': 12, 'font-family': 'Consolas, monospace', fill: 'D' }, '</>']],
  signal: [['path', { d: 'M6 34 Q 6 16, 22 14', fill: 'none', stroke: 'E', 'stroke-width': 2.5 }], ['line', { x1: 8, y1: 30, x2: 14, y2: 38, stroke: 'E', 'stroke-width': 2 }], ['path', { d: 'M26 10 Q 32 14, 30 20 M29 5 Q 38 12, 35 22', fill: 'none', stroke: 'C', 'stroke-width': 2 }], ['circle', { cx: 22, cy: 14, r: 2.5, fill: 'D' }]],
  refus: [['circle', { cx: 20, cy: 20, r: 15, fill: 'none', stroke: 'C', 'stroke-width': 4 }], ['line', { x1: 9, y1: 31, x2: 31, y2: 9, stroke: 'C', 'stroke-width': 4 }]],
  conflit: [['line', { x1: 6, y1: 6, x2: 34, y2: 34, stroke: 'E', 'stroke-width': 3 }], ['line', { x1: 34, y1: 6, x2: 6, y2: 34, stroke: 'E', 'stroke-width': 3 }], ['line', { x1: 10, y1: 26, x2: 14, y2: 30, stroke: 'C', 'stroke-width': 5 }], ['line', { x1: 30, y1: 26, x2: 26, y2: 30, stroke: 'C', 'stroke-width': 5 }]],
  traite: [['rect', { x: 8, y: 3, width: 24, height: 32, fill: '#f4efe0', stroke: 'E' }], ['path', { d: 'M12 10 H28 M12 15 H28 M12 20 H24', stroke: 'E' }], ['circle', { cx: 25, cy: 29, r: 5, fill: 'C', stroke: 'E' }]],
  victoire: [['line', { x1: 10, y1: 2, x2: 10, y2: 38, stroke: 'E', 'stroke-width': 2.5 }], ['path', { d: 'M10 4 H34 L28 11 L34 18 H10 Z', fill: 'C', stroke: 'E' }]],
  president: [['polygon', { points: '20,3 24,15 37,15 26,23 30,36 20,28 10,36 14,23 3,15 16,15', fill: 'D', stroke: 'E' }]],
  trahison: [['path', { d: 'M20 36 L5 20 A8 8 0 0 1 20 10 A8 8 0 0 1 35 20 Z', fill: 'C', stroke: 'E' }], ['path', { d: 'M20 10 L16 18 L23 23 L18 32', fill: 'none', stroke: '#f4efe0', 'stroke-width': 2.5 }]],
  fin: [['path', { d: 'M12 10 A12 12 0 1 0 28 10', fill: 'none', stroke: 'C', 'stroke-width': 4, 'stroke-linecap': 'round' }], ['line', { x1: 20, y1: 3, x2: 20, y2: 19, stroke: 'C', 'stroke-width': 4, 'stroke-linecap': 'round' }]],
};

/** Renvoie la liste des éléments SVG du pictogramme, ou null si l'œuvre n'en a pas. */
export function pictogramme(visuel, creer, couleurs) {
  const motif = P[String(visuel || '').replace(/^svg:/, '')];
  if (!motif) return null;
  const valeur = (v) => (v === 'E' || v === 'C' || v === 'D' ? couleurs[v] : v);
  return motif.map(([nom, attrs, texte]) => {
    const a = {};
    for (const [k, v] of Object.entries(attrs)) a[k] = valeur(v);
    const n = creer(nom, a);
    if (texte) n.textContent = texte;
    return n;
  });
}
