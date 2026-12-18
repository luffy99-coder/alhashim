/* ==========================================================
   AL HASHIM - apps-script.gs
   Reçoit le formulaire d'inscription du site, l'écrit dans
   le Google Sheet et envoie un email au centre.

   INSTALLATION (compte Google du centre) :
   1. Créer un Google Sheet nommé "Inscriptions AL HASHIM".
   2. Extensions > Apps Script, coller ce fichier en entier.
   3. Choisir la fonction "setup" et cliquer Exécuter
      (accepter les autorisations). Elle crée l'onglet et les colonnes.
   4. Déployer > Nouveau déploiement > type "Application Web" :
        - Exécuter en tant que : Moi
        - Qui a accès : Tout le monde
   5. Copier l'URL de l'application Web (finit par /exec)
      et la coller dans inscription.js, à la ligne ENDPOINT.
   6. Si tu modifies ce script plus tard : Déployer > Gérer les
      déploiements > modifier > Nouvelle version.
   ========================================================== */

var CENTER_EMAIL = 'centrealhashim2022@gmail.com';
var SHEET_NAME = 'Inscriptions';
var HEADERS = [
  'Date', 'Type', 'Nom élève', 'Prénom élève', 'Date de naissance', 'Sexe', 'Métier',
  'Parent ou tuteur', 'Téléphone', 'WhatsApp', 'Email', 'Message', 'Langue', 'Statut'
];
var METIERS = {
  couture: 'Couture',
  savonnerie: 'Savonnerie',
  graphisme: 'Graphisme et vidéo',
  electricite: 'Électricité et solaire',
  elevage: 'Élevage et maraîchage',
  coiffure: 'Coiffure'
};
var TYPES = { nouvelle: 'Nouvelle inscription', reinscription: 'Réinscription' };
var SEXES = { garcon: 'Garçon', fille: 'Fille' };

/* A lancer une seule fois pour préparer le Sheet */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#0B1F4D').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
}

function doGet() {
  return json_({ ok: true, service: 'AL HASHIM inscriptions' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    /* Anti-spam : champ piège rempli = on ignore sans erreur */
    if (d.website) return json_({ ok: true });

    var r = {
      type: TYPES[d.type] || '',
      nom: clean_(d.nom, 60),
      prenom: clean_(d.prenom, 60),
      naissance: clean_(d.naissance, 12),
      sexe: SEXES[d.sexe] || '',
      metier: METIERS[d.metier] || '',
      parent: clean_(d.parent, 100),
      tel: clean_(d.tel, 25),
      wa: clean_(d.wa, 25),
      email: clean_(d.email, 120),
      message: clean_(d.message, 800),
      lang: clean_(d.lang, 3)
    };

    if (!r.type || !r.nom || !r.prenom || !r.naissance || !r.sexe || !r.metier || !r.parent || !r.tel) {
      return json_({ ok: false, error: 'missing' });
    }
    if (r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) r.email = '';

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { setup(); sh = ss.getSheetByName(SHEET_NAME); }

    sh.appendRow([
      new Date(), r.type, r.nom, r.prenom, r.naissance, r.sexe, r.metier,
      r.parent, r.tel, r.wa, r.email, r.message, r.lang, 'Nouveau'
    ]);

    var body =
      'Nouvelle demande d\'inscription\n\n' +
      'Type : ' + r.type + '\n' +
      'Élève : ' + r.nom + ' ' + r.prenom + '\n' +
      'Naissance : ' + r.naissance + '\n' +
      'Sexe : ' + r.sexe + '\n' +
      'Métier choisi : ' + r.metier + '\n\n' +
      'Parent ou tuteur : ' + r.parent + '\n' +
      'Téléphone : ' + r.tel + '\n' +
      'WhatsApp : ' + (r.wa || '-') + '\n' +
      'Email : ' + (r.email || '-') + '\n\n' +
      'Message : ' + (r.message || '-') + '\n\n' +
      'Reçu via le site AL HASHIM. Retrouvez toutes les demandes dans le Google Sheet.';

    var opts = { name: 'Site AL HASHIM' };
    if (r.email) opts.replyTo = r.email;
    MailApp.sendEmail(CENTER_EMAIL, 'Nouvelle inscription - ' + r.nom + ' ' + r.prenom + ' (' + r.metier + ')', body, opts);

    /* Accusé de réception au parent si son email est donné */
    if (r.email) {
      try {
        MailApp.sendEmail(r.email, 'AL HASHIM - Votre demande d\'inscription est bien reçue',
          'Bonjour,\n\nNous avons bien reçu la demande d\'inscription de ' + r.prenom + ' ' + r.nom +
          ' (' + r.metier + ').\nLe centre vous contactera très bientôt pour la confirmer.\n\n' +
          'AL HASHIM - Atelier d\'apprentissage du Quran et des métiers\nQuartier Gah, Djougou, Bénin\n' +
          'Tél : +229 97 59 39 57', { name: 'AL HASHIM' });
      } catch (err) { /* l'accusé est facultatif */ }
    }

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/* Nettoie un texte : coupe la longueur et neutralise les formules Sheets (= + - @) */
function clean_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
