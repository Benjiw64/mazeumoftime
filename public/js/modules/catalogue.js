// Types et raretés des œuvres (champ "type" et "rarete" de oeuvres.json).
// La rareté ajoute des améliorations à la lecture : plus une œuvre est rare, plus elle vaut le détour.
export const TYPES = {
  sante: { nom: 'Santé', icone: '✚' },
  espace: { nom: 'Espace', icone: '☄' },
  science: { nom: 'Science fondamentale', icone: '⚛' },
  numerique: { nom: 'Numérique', icone: '⌨' },
  communication: { nom: 'Communication', icone: '✆' },
  climat: { nom: 'Climat et écologie', icone: '❦' },
  energie: { nom: 'Énergie', icone: 'ϟ' },
  societe: { nom: 'Société', icone: '☺' },
  'a-definir': { nom: 'Type à venir', icone: '?' },
};

export const RARETES = {
  commune: { nom: 'commune', bonus: 0 },
  rare: { nom: 'rare', bonus: 1 },
  epique: { nom: 'épique', bonus: 1 },
  legendaire: { nom: 'légendaire', bonus: 2 },
};

export const typeDe = (o) => TYPES[o.type] ?? TYPES['a-definir'];
export const rareteDe = (o) => RARETES[o.rarete] ?? RARETES.commune;
export const etiquette = (o) => `${typeDe(o).nom}, ${rareteDe(o).nom}`;
