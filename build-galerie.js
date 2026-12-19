/* AL-HASHIM - build-galerie.js
   Lancé automatiquement par Vercel à chaque déploiement (voir vercel.json).
   Il lit le dossier galerie/ et écrit galerie-data.js avec la liste des photos.
   Pour ajouter une photo : la mettre dans galerie/ (webp, jpg, jpeg, png ou avif), n'importe quel nom. */
const fs = require('fs');
const path = require('path');

const DIR = 'galerie';
const OK = /\.(webp|jpe?g|png|avif)$/i;

let files = [];
try {
  files = fs.readdirSync(path.join(__dirname, DIR))
    .filter((f) => OK.test(f) && !f.startsWith('.'))
    .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' }));
} catch (e) {
  console.log('[galerie] dossier "' + DIR + '" introuvable, galerie vide.');
}

const out =
  '/* AL-HASHIM - galerie-data.js : fichier GENERE par build-galerie.js, ne pas modifier a la main. */\n' +
  'var ALH_GALERIE = ' + JSON.stringify({ dir: DIR + '/', files: files }) + ';\n';

fs.writeFileSync(path.join(__dirname, 'galerie-data.js'), out);
console.log('[galerie] ' + files.length + ' photo(s) listee(s) dans galerie-data.js');
