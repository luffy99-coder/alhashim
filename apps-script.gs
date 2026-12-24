/* ==========================================================
   AL HASHIM - apps-script.gs
   Reçoit le formulaire d'inscription du site, l'écrit dans
   le Google Sheet et envoie un email au centre.

   INSTALLATION (compte Google du centre) :
   1. Créer un Google Sheet nommé "Inscriptions AL HASHIM".
   2. Extensions > Apps Script, coller ce fichier en entier.
   3. Choisir la fonction "setup" et cliquer Exécuter
      (accepter les autorisations). Elle crée les onglets Inscriptions et Contacts.
   4. Déployer > Nouveau déploiement > type "Application Web" :
        - Exécuter en tant que : Moi
        - Qui a accès : Tout le monde
   5. Copier l'URL de l'application Web (finit par /exec)
      et la coller dans inscription.js (ALH_ENDPOINT) ET dans contact.js
      (ALH_CONTACT_ENDPOINT). C'est la même URL pour les deux.
   6. ADMINISTRATION (page admin.html) : voir la section "ADMIN" plus bas.
      Écrire le mot de passe dans NEW_ADMIN_PASSWORD (10 caractères minimum),
      exécuter la fonction "setAdminPassword", puis EFFACER le mot de passe
      de NEW_ADMIN_PASSWORD et enregistrer. Le mot de passe n'est jamais
      stocké en clair, seulement son empreinte.
   7. GALERIE : la fonction "setup" crée le dossier Drive "Galerie AL HASHIM"
      et demande l'autorisation Drive. Relancer "setup" après chaque mise à jour du script.
   8. Si tu modifies ce script plus tard : Déployer > Gérer les
      déploiements > modifier > Nouvelle version.
   ========================================================== */

var CENTER_EMAIL = 'dinetechnet@gmail.com';   /* TESTS : à remplacer par l'email du centre au passage en production */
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

var NEWS_SHEET = 'Actualites';
var NEWS_HEADERS = ['id', 'date', 'categorie', 'titre', 'resume', 'contenu', 'image', 'une', 'publie'];
var NEWS_CATS = ['annonces', 'evenements', 'vie'];
var SESSION_MS = 2 * 60 * 60 * 1000;   /* durée de connexion admin : 2 heures */
var NEW_ADMIN_PASSWORD = '';           /* à remplir UNE fois, puis à effacer */

var CONTACT_SHEET = 'Contacts';
var CONTACT_HEADERS = ['Date', 'Nom', 'Téléphone ou email', 'Sujet', 'Message', 'Langue', 'Statut'];
var GAL_SHEET = 'Galerie';
var GAL_HEADERS = ['id', 'date', 'fileId', 'nom'];
var GAL_FOLDER = 'Galerie AL HASHIM';

var SUJETS = { inscription: 'Inscription', formations: 'Formations', visite: 'Visite du centre', autre: 'Autre' };

/* A lancer une seule fois pour préparer le Sheet */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#0B1F4D').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  var sc = ss.getSheetByName(CONTACT_SHEET) || ss.insertSheet(CONTACT_SHEET);
  if (sc.getLastRow() === 0) {
    sc.appendRow(CONTACT_HEADERS);
    sc.getRange(1, 1, 1, CONTACT_HEADERS.length).setFontWeight('bold').setBackground('#0B1F4D').setFontColor('#ffffff');
    sc.setFrozenRows(1);
  }
  var sn = ss.getSheetByName(NEWS_SHEET) || ss.insertSheet(NEWS_SHEET);
  if (sn.getLastRow() === 0) {
    sn.appendRow(NEWS_HEADERS);
    sn.getRange(1, 1, 1, NEWS_HEADERS.length).setFontWeight('bold').setBackground('#0B1F4D').setFontColor('#ffffff');
    sn.setFrozenRows(1);
  }
  sn.getRange('B:B').setNumberFormat('@');
  var sg = ss.getSheetByName(GAL_SHEET) || ss.insertSheet(GAL_SHEET);
  if (sg.getLastRow() === 0) {
    sg.appendRow(GAL_HEADERS);
    sg.getRange(1, 1, 1, GAL_HEADERS.length).setFontWeight('bold').setBackground('#0B1F4D').setFontColor('#ffffff');
    sg.setFrozenRows(1);
  }
  sg.getRange('B:B').setNumberFormat('@');
  galFolder_();   /* crée le dossier Drive et déclenche l'autorisation Drive */
}

function doGet(e) {
  var a = e && e.parameter && e.parameter.action;
  if (a === 'news') {
    try {
      var items = readNews_().filter(function (n) { return n.publie; }).map(function (n) {
        return { id: n.id, date: n.date, categorie: n.categorie, titre: n.titre, resume: n.resume,
                 contenu: n.contenu, image: n.image, une: n.une ? 'oui' : '' };
      });
      return json_({ ok: true, items: items });
    } catch (err) { return json_({ ok: false, error: 'server' }); }
  }
  if (a === 'gallery') {
    try {
      return json_({ ok: true, items: readGal_().map(function (p) { return { id: p.id, fileId: p.fileId }; }) });
    } catch (err) { return json_({ ok: false, error: 'server' }); }
  }
  return json_({ ok: true, service: 'AL HASHIM' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    /* Administration (page admin.html) */
    if (d.action) return handleAdmin_(d);

    /* Anti-spam : champ piège rempli = on ignore sans erreur */
    if (d.website) return json_({ ok: true });

    /* Formulaire de contact */
    if (d.form === 'contact') return handleContact_(d);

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
      'Téléphone : ' + plain_(r.tel) + '\n' +
      'WhatsApp : ' + (plain_(r.wa) || '-') + '\n' +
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

/* Message du formulaire de contact : écrit dans l'onglet Contacts et prévient le centre par email */
function handleContact_(d) {
  var r = {
    nom: clean_(d.nom, 100),
    contact: clean_(d.contact, 120),
    sujet: SUJETS[d.sujet] || '',
    message: clean_(d.message, 800),
    lang: clean_(d.lang, 3)
  };
  if (!r.nom || !r.contact || !r.sujet || !r.message) return json_({ ok: false, error: 'missing' });

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CONTACT_SHEET);
  if (!sh) { setup(); sh = ss.getSheetByName(CONTACT_SHEET); }
  sh.appendRow([new Date(), r.nom, r.contact, r.sujet, r.message, r.lang, 'Nouveau']);

  var isMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.contact);
  var body =
    'Nouveau message depuis le site\n\n' +
    'Nom : ' + r.nom + '\n' +
    'Contact : ' + plain_(r.contact) + '\n' +
    'Sujet : ' + r.sujet + '\n\n' +
    'Message :\n' + r.message + '\n\n' +
    'Retrouvez tous les messages dans l\'onglet Contacts du Google Sheet.';
  var opts = { name: 'Site AL HASHIM' };
  if (isMail) opts.replyTo = r.contact;
  MailApp.sendEmail(CENTER_EMAIL, 'Nouveau message - ' + r.nom + ' (' + r.sujet + ')', body, opts);
  return json_({ ok: true });
}


/* ==========================================================
   ADMIN - connexion et gestion des actualités
   ========================================================== */

/* A lancer une seule fois (après avoir rempli NEW_ADMIN_PASSWORD). Relancer pour changer le mot de passe. */
function setAdminPassword() {
  var pw = NEW_ADMIN_PASSWORD;
  if (!pw || pw.length < 10) throw new Error('Mot de passe trop court : 10 caractères minimum dans NEW_ADMIN_PASSWORD.');
  var p = PropertiesService.getScriptProperties();
  var salt = Utilities.getUuid();
  p.setProperty('ADMIN_SALT', salt);
  p.setProperty('ADMIN_HASH', hash_(salt, pw));
  p.deleteProperty('ADMIN_V');
  p.setProperty('TOKEN_SECRET', Utilities.getUuid() + Utilities.getUuid());  /* déconnecte les sessions en cours */
  CacheService.getScriptCache().remove('f_admin');
  Logger.log('Mot de passe admin enregistré. Efface-le maintenant de NEW_ADMIN_PASSWORD.');
}

function handleAdmin_(d) {
  var action = String(d.action || '');
  if (action === 'login') return login_(d);
  var ses = checkToken_(d.token);
  if (!ses) return json_({ ok: false, error: 'auth' });
  /* Suppressions et gestion des comptes : administrateur principal uniquement */
  if ((/_delete$/.test(action) || /^user_/.test(action)) && !ses.admin) return json_({ ok: false, error: 'forbidden' });
  if (action === 'pw_change') return json_(changePw_(ses, d));
  if (ses.temp) return json_({ ok: false, error: 'temp' });   /* mot de passe provisoire : à changer d'abord */
  if (action === 'user_list') return json_({ ok: true, items: listUsers_() });
  if (action === 'user_add') return json_(userAdd_(d));
  if (action === 'user_reset' || action === 'user_delete') return json_(userEdit_(action, d));

  if (action === 'img_upload') return json_(imgUpload_(d));
  if (action === 'news_list') {
    return json_({ ok: true, items: readNews_().map(adminItem_) });
  }
  if (action === 'news_save') {
    var res = saveNews_(d.item || {}, ses.admin ? 'Administrateur' : users_()[ses.user].name);
    return json_(res);
  }
  if (action === 'news_delete') {
    var id = clean_(d.id, 30);
    var sh = newsSheet_();
    var ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues();
    for (var i = 1; i < ids.length; i++) {
      if (String(ids[i][0]) === id) { sh.deleteRow(i + 1); return json_({ ok: true }); }
    }
    return json_({ ok: false, error: 'notfound' });
  }
  if (action === 'inscr_list') return json_({ ok: true, items: listInscr_() });
  if (action === 'msg_list') return json_({ ok: true, items: listMsgs_() });
  if (action === 'inscr_status') return json_(setStatus_(SHEET_NAME, 14, d));
  if (action === 'msg_status') return json_(setStatus_(CONTACT_SHEET, 7, d));
  if (action === 'msg_delete') return json_(msgDelete_(d));
  if (action === 'inscr_delete') return json_(inscrDelete_(d));
  if (action === 'gal_list') return json_({ ok: true, items: readGal_() });
  if (action === 'gal_add') return json_(galAdd_(d));
  if (action === 'gal_delete') return json_(galDelete_(d));
  return json_({ ok: false, error: 'unknown' });
}

/* Comptes : "admin" (mot de passe de setAdminPassword) + comptes secondaires stockés avec empreinte du mot de passe */
var USER_RE = /^[a-z0-9._-]{3,20}$/;
var MAX_USERS = 20;

function users_() {
  return JSON.parse(PropertiesService.getScriptProperties().getProperty('USERS') || '{}');
}
function saveUsers_(u) {
  PropertiesService.getScriptProperties().setProperty('USERS', JSON.stringify(u));
}
function has_(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function userId_(v) { return String(v || '').trim().toLowerCase(); }
function listUsers_() {
  var u = users_();
  return Object.keys(u).sort().map(function (k) { return { user: k, name: u[k].name, active: u[k].active, temp: u[k].temp === true }; });
}
/* Mot de passe provisoire lisible (sans 0/O, 1/l) */
function tempPw_() {
  var a = 'abcdefghjkmnpqrstuvwxyz23456789', h = Utilities.getUuid().replace(/-/g, ''), s = '';
  for (var i = 0; i < 12; i++) s += a.charAt(parseInt(h.substr(i * 2, 2), 16) % a.length);
  return s;
}
function setPw_(o, pw, temp) {
  o.salt = Utilities.getUuid();
  o.hash = hash_(o.salt, pw);
  o.temp = temp;
  o.v = Utilities.getUuid().slice(0, 8);   /* déconnecte les anciennes sessions de ce compte */
}
function userAdd_(d) {
  var id = userId_(d.user), u = users_();
  if (!USER_RE.test(id) || id === 'admin') return { ok: false, error: 'user' };
  if (has_(u, id)) return { ok: false, error: 'exists' };
  if (Object.keys(u).length >= MAX_USERS) return { ok: false, error: 'full' };
  var pw = tempPw_();
  u[id] = { name: clean_(d.name, 60) || id, active: true };
  setPw_(u[id], pw, true);
  saveUsers_(u);
  return { ok: true, user: id, password: pw };
}
function userEdit_(action, d) {
  var id = userId_(d.user), u = users_();
  if (!has_(u, id)) return { ok: false, error: 'notfound' };
  if (action === 'user_delete') { delete u[id]; saveUsers_(u); return { ok: true }; }
  var pw = tempPw_();
  setPw_(u[id], pw, true);
  u[id].active = true;
  saveUsers_(u);
  CacheService.getScriptCache().remove('f_' + id);
  return { ok: true, user: id, password: pw };
}
function changePw_(ses, d) {
  var old = String(d.old || ''), neu = String(d.neu || '');
  if (neu.length < 10) return { ok: false, error: 'short' };
  if (neu === old) return { ok: false, error: 'same' };
  var p = PropertiesService.getScriptProperties(), u = users_();
  var o = ses.admin ? { salt: p.getProperty('ADMIN_SALT'), hash: p.getProperty('ADMIN_HASH') } : u[ses.user];
  if (!same_(hash_(o.salt, old), o.hash)) return { ok: false, error: 'badpass' };
  setPw_(o, neu, false);
  if (ses.admin) p.setProperties({ ADMIN_SALT: o.salt, ADMIN_HASH: o.hash, ADMIN_V: o.v });
  else saveUsers_(u);
  return { ok: true, token: makeToken_(ses.user, o.v) };
}

function login_(d) {
  var id = userId_(d.user) || 'admin';
  if (!USER_RE.test(id)) return json_({ ok: false, error: 'badpass' });
  var cache = CacheService.getScriptCache();
  var fails = parseInt(cache.get('f_' + id) || '0', 10);
  if (fails >= 5) return json_({ ok: false, error: 'locked' });   /* 5 échecs = blocage 15 minutes pour ce compte */
  var p = PropertiesService.getScriptProperties();
  var salt, stored, temp = false, version = p.getProperty('ADMIN_V') || '0';
  if (id === 'admin') {
    salt = p.getProperty('ADMIN_SALT'); stored = p.getProperty('ADMIN_HASH');
    if (!salt || !stored) return json_({ ok: false, error: 'nosetup' });
  } else {
    var u = users_();
    if (has_(u, id) && u[id].active) { salt = u[id].salt; stored = u[id].hash; version = u[id].v; temp = u[id].temp === true; }
  }
  if (stored && same_(hash_(salt, String(d.password || '')), stored)) {
    cache.remove('f_' + id);
    return json_({ ok: true, token: makeToken_(id, version), admin: id === 'admin', temp: temp });
  }
  cache.put('f_' + id, String(fails + 1), 900);
  Utilities.sleep(800);
  return json_({ ok: false, error: 'badpass' });
}

function hex_(bytes) {
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}
function hash_(salt, pw) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + pw, Utilities.Charset.UTF_8));
}
function same_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var r = 0;
  for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function sign_(payload) {
  var secret = PropertiesService.getScriptProperties().getProperty('TOKEN_SECRET') || '';
  return hex_(Utilities.computeHmacSha256Signature(payload, secret));
}
/* Jeton : expiration ~ identifiant en base64 ~ version ~ signature */
function makeToken_(id, version) {
  var payload = [Date.now() + SESSION_MS, Utilities.base64EncodeWebSafe(id), version].join('~');
  return payload + '~' + sign_(payload);
}
function checkToken_(t) {
  var p = String(t || '').split('~');
  if (p.length !== 4 || !/^\d+$/.test(p[0]) || parseInt(p[0], 10) < Date.now()) return null;
  if (!PropertiesService.getScriptProperties().getProperty('TOKEN_SECRET')) return null;
  if (!same_(sign_(p.slice(0, 3).join('~')), p[3])) return null;
  var id = Utilities.newBlob(Utilities.base64DecodeWebSafe(p[1])).getDataAsString();
  if (id === 'admin') return p[2] === (PropertiesService.getScriptProperties().getProperty('ADMIN_V') || '0') ? { user: id, admin: true } : null;
  var u = users_();
  if (!has_(u, id) || !u[id].active || u[id].v !== p[2]) return null;
  return { user: id, admin: false, temp: u[id].temp === true };
}

function newsSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(NEWS_SHEET);
  if (!sh) { setup(); sh = ss.getSheetByName(NEWS_SHEET); }
  return sh;
}
function cell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return plain_(String(v == null ? '' : v));
}
function readNews_() {
  var vals = newsSheet_().getDataRange().getValues();
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    var r = vals[i];
    if (!r[0]) continue;
    out.push({
      id: cell_(r[0]), date: cell_(r[1]), categorie: cell_(r[2]), titre: cell_(r[3]), resume: cell_(r[4]),
      contenu: cell_(r[5]), image: cell_(r[6]), modifie: cell_(r[9]),
      une: /^(oui|yes|1|true)$/i.test(cell_(r[7])), publie: !/^(non|no|0|false)$/i.test(cell_(r[8]))
    });
  }
  return out;
}
function adminItem_(n) { return n; }

function saveNews_(it, auteur) {
  var n = {
    id: clean_(it.id, 30),
    date: String(it.date || '').trim(),
    categorie: String(it.categorie || '').trim(),
    titre: clean_(it.titre, 120),
    resume: '',
    contenu: clean_(it.contenu, 4000),
    image: String(it.image || '').trim().slice(0, 500),
    une: it.une === true,
    publie: it.publie !== false
  };
  /* Le résumé des cartes du site est tiré du texte */
  var txt = plain_(n.contenu).replace(/\s+/g, ' ');
  n.resume = clean_(txt.length > 180 ? txt.slice(0, 180).replace(/\s+\S*$/, '') + '...' : txt, 300);
  if (!n.titre || !n.contenu) return { ok: false, error: 'missing' };
  if (NEWS_CATS.indexOf(n.categorie) < 0) return { ok: false, error: 'categorie' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date) || isNaN(new Date(n.date + 'T12:00:00').getTime())) return { ok: false, error: 'date' };
  if (n.image && !/^https:\/\/[^\s"'<>]+$/.test(n.image)) return { ok: false, error: 'image' };

  var sh = newsSheet_();
  var last = Math.max(sh.getLastRow(), 1);
  var ids = sh.getRange(1, 1, last, 1).getValues();
  var row = 0;
  if (n.id) {
    for (var i = 1; i < ids.length; i++) { if (String(ids[i][0]) === n.id) { row = i + 1; break; } }
    if (!row) return { ok: false, error: 'notfound' };
  } else {
    n.id = 'n' + Date.now().toString(36);
    row = last + 1;
  }
  sh.getRange(row, 1, 1, 9).setValues([[n.id, n.date, n.categorie, n.titre, n.resume, n.contenu, n.image, n.une ? 'oui' : '', n.publie ? 'oui' : 'non']]);
  sh.getRange(1, 10).setValue('modifie_par');
  sh.getRange(row, 10).setValue(clean_(auteur, 60));

  /* Une seule actualité à la une */
  if (n.une) {
    for (var j = 1; j < ids.length; j++) {
      if (String(ids[j][0]) !== n.id) sh.getRange(j + 1, 8).setValue('');
    }
  }
  return { ok: true, id: n.id };
}

/* ==========================================================
   ADMIN - inscriptions, messages et galerie
   ========================================================== */
function fmtDT_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  return plain_(String(v == null ? '' : v));
}
function listInscr_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sh) return [];
  var vals = sh.getDataRange().getValues(), out = [];
  for (var i = vals.length - 1; i >= 1; i--) {
    var r = vals[i];
    out.push({
      row: i + 1, date: fmtDT_(r[0]), type: cell_(r[1]), nom: cell_(r[2]), prenom: cell_(r[3]), naissance: cell_(r[4]),
      sexe: cell_(r[5]), metier: cell_(r[6]), parent: cell_(r[7]), tel: cell_(r[8]), wa: cell_(r[9]), email: cell_(r[10]),
      message: cell_(r[11]), lang: cell_(r[12]), statut: cell_(r[13]) || 'Nouveau'
    });
  }
  return out;
}
function listMsgs_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONTACT_SHEET);
  if (!sh) return [];
  var vals = sh.getDataRange().getValues(), out = [];
  for (var i = vals.length - 1; i >= 1; i--) {
    var r = vals[i];
    out.push({
      row: i + 1, date: fmtDT_(r[0]), nom: cell_(r[1]), contact: cell_(r[2]), sujet: cell_(r[3]),
      message: cell_(r[4]), lang: cell_(r[5]), statut: cell_(r[6]) || 'Nouveau'
    });
  }
  return out;
}
function setStatus_(sheetName, col, d) {
  var statut = d.statut === 'Traité' ? 'Traité' : (d.statut === 'Nouveau' ? 'Nouveau' : '');
  var row = parseInt(d.row, 10);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!statut || !sh || !(row >= 2) || row > sh.getLastRow()) return { ok: false, error: 'bad' };
  sh.getRange(row, col).setValue(statut);
  return { ok: true };
}

/* Supprime un message. On vérifie que la ligne contient toujours le même message (la liste affichée peut être ancienne). */
function msgDelete_(d) {
  var found = listMsgs_().filter(function (m) {
    return m.row === parseInt(d.row, 10) && m.date === d.date && m.contact === d.contact && m.message === d.message;
  })[0];
  if (!found) return { ok: false, error: 'stale' };
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONTACT_SHEET).deleteRow(found.row);
  return { ok: true };
}

/* Supprime une inscription, avec la même vérification que pour les messages */
function inscrDelete_(d) {
  var found = listInscr_().filter(function (x) {
    return x.row === parseInt(d.row, 10) && x.date === d.date && x.nom === d.nom && x.prenom === d.prenom;
  })[0];
  if (!found) return { ok: false, error: 'stale' };
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME).deleteRow(found.row);
  return { ok: true };
}

function galSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(GAL_SHEET);
  if (!sh) { setup(); sh = ss.getSheetByName(GAL_SHEET); }
  return sh;
}
function galFolder_() {
  var it = DriveApp.getFoldersByName(GAL_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(GAL_FOLDER);
}
function readGal_() {
  var vals = galSheet_().getDataRange().getValues(), out = [];
  for (var i = vals.length - 1; i >= 1; i--) {
    var r = vals[i];
    if (!r[0] || !/^[\w-]+$/.test(String(r[2]))) continue;
    out.push({ id: cell_(r[0]), date: fmtDT_(r[1]), fileId: String(r[2]), nom: cell_(r[3]) });
  }
  return out;
}
function galAdd_(d) {
  var data = String(d.data || '');
  if (!data || data.length > 4000000) return { ok: false, error: 'size' };
  var bytes;
  try { bytes = Utilities.base64Decode(data); } catch (e) { return { ok: false, error: 'format' }; }
  if (bytes.length < 4 || (bytes[0] & 255) !== 255 || (bytes[1] & 255) !== 216 || (bytes[2] & 255) !== 255) return { ok: false, error: 'format' };
  var sh = galSheet_();
  if (sh.getLastRow() > 600) return { ok: false, error: 'full' };
  var id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  var file = galFolder_().createFile(Utilities.newBlob(bytes, 'image/jpeg', id + '.jpg'));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  sh.appendRow([id, Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'), file.getId(), clean_(d.name, 80)]);
  return { ok: true, id: id };
}
/* Photo d'une actualité : enregistrée sur Drive, renvoie son lien */
function imgUpload_(d) {
  var data = String(d.data || '');
  if (!data || data.length > 4000000) return { ok: false, error: 'size' };
  var bytes;
  try { bytes = Utilities.base64Decode(data); } catch (e) { return { ok: false, error: 'format' }; }
  if (bytes.length < 4 || (bytes[0] & 255) !== 255 || (bytes[1] & 255) !== 216) return { ok: false, error: 'format' };
  var file = galFolder_().createFile(Utilities.newBlob(bytes, 'image/jpeg', 'actu-' + Date.now().toString(36) + '.jpg'));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, url: 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1200' };
}

function galDelete_(d) {
  var id = clean_(d.id, 40), sh = galSheet_();
  var vals = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 3).getValues();
  for (var i = 1; i < vals.length; i++) {
    if (String(vals[i][0]) === id) {
      try { DriveApp.getFileById(String(vals[i][2])).setTrashed(true); } catch (e) {}
      sh.deleteRow(i + 1);
      return { ok: true };
    }
  }
  return { ok: false, error: 'notfound' };
}

/* Nettoie un texte : coupe la longueur et neutralise les formules Sheets (= + - @) */
function clean_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

/* Retire l'apostrophe de protection pour l'affichage dans les emails */
function plain_(s) { return String(s || '').replace(/^'/, ''); }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
