/* AL-HASHIM - admin.js : page d'administration (étape 1 : connexion + actualités)

   URL de l'application Web Google Apps Script (finit par /exec), la même que pour inscription.js et contact.js.
   Tant qu'elle n'est pas renseignée, la page tourne en MODE DEMO (données fictives, mot de passe : demo). */
var ALH_ADMIN_ENDPOINT = "https://script.google.com/macros/s/AKfycbyvtG1OFTSaOj5uRpZ01DM87MVAgAXaRM9T92Gc_2X5qoTMHIpTCpMuBTEhrRMT0lM-KA/exec";

(function () {
  'use strict';

  var DEMO = !/^https:\/\//i.test(ALH_ADMIN_ENDPOINT);
  var TOKEN_KEY = 'alh_admin_tok';
  var ICONS = { annonces: '📢', evenements: '🎉', vie: '🏫' };
  var CATS = { annonces: 'Annonces', evenements: 'Événements', vie: 'Vie du centre' };

  function $(id) { return document.getElementById(id); }
  var loginBox = $('adLogin'), loginForm = $('adLoginForm'), loginErr = $('adLoginErr'), loginBtn = $('adLoginBtn');
  var panel = $('adPanel'), listView = $('adListView'), editView = $('adEditView');
  var listEl = $('adList'), stateEl = $('adState'), logoutBtn = $('adLogout');
  var form = $('adForm'), formErr = $('adFormErr'), saveBtn = $('adSave'), toast = $('adToast');

  var token = '', items = [], editing = null, toastTimer = null;
  try { token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}

  /* ---------- Donnees de demonstration ---------- */
  var demoItems = [
    { id: 'd3', date: '2026-12-15', categorie: 'annonces', titre: '[Démo] Titre d\'une annonce', resume: 'Exemple d\'annonce.', contenu: 'Exemple d\'annonce.\nSecond paragraphe.', image: '', une: true, publie: true },
    { id: 'd2', date: '2026-12-10', categorie: 'evenements', titre: '[Démo] Titre d\'un événement', resume: 'Exemple d\'événement.', contenu: 'Exemple d\'événement.', image: '', une: false, publie: true },
    { id: 'd1', date: '2026-12-05', categorie: 'vie', titre: '[Démo] Actualité masquée', resume: 'Exemple masqué.', contenu: 'Exemple masqué.', image: '', une: false, publie: false }
  ];

  /* ---------- Appels au serveur ---------- */
  function api(action, data) {
    data = data || {};
    if (DEMO) return demoApi(action, data);
    data.action = action;
    if (action !== 'login') data.token = token;
    return fetch(ALH_ADMIN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (j) {
      if (j && j.error === 'auth') { logout('Session expirée. Reconnecte-toi.'); throw new Error('auth'); }
      return j;
    });
  }
  function demoApi(action, d) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        if (action === 'login') return resolve(String(d.password) === 'demo' ? { ok: true, token: 'demo' } : { ok: false, error: 'badpass' });
        if (action === 'news_list') return resolve({ ok: true, items: JSON.parse(JSON.stringify(demoItems)) });
        if (action === 'news_save') {
          var it = d.item, i;
          if (it.id) { for (i = 0; i < demoItems.length; i++) if (demoItems[i].id === it.id) demoItems[i] = it; }
          else { it.id = 'd' + Date.now(); demoItems.push(it); }
          if (it.une) demoItems.forEach(function (x) { if (x.id !== it.id) x.une = false; });
          return resolve({ ok: true, id: it.id });
        }
        if (action === 'news_delete') { demoItems = demoItems.filter(function (x) { return x.id !== d.id; }); return resolve({ ok: true }); }
        if (demoMore(action, d, resolve)) return;
        resolve({ ok: false, error: 'unknown' });
      }, 250);
    });
  }

  /* ---------- Outils ---------- */
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function say(msg, bad) {
    toast.textContent = msg;
    toast.className = 'ad-toast' + (bad ? ' bad' : '');
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3500);
  }
  function fmtDate(d) {
    var dt = new Date(d + 'T12:00:00');
    return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function cleanImg(u) {
    u = (u || '').trim();
    if (!u) return '';
    var m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w200';
    return /^https:\/\//i.test(u) ? u : '';
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function ask(title, text, ok) {
    return new Promise(function (resolve) {
      $('adAskT').textContent = title; $('adAskP').textContent = text; $('adAskOk').textContent = ok;
      $('adAsk').hidden = false;
      function end(v) { $('adAsk').hidden = true; $('adAskOk').onclick = $('adAskNo').onclick = null; resolve(v); }
      $('adAskOk').onclick = function () { end(true); };
      $('adAskNo').onclick = function () { end(false); };
    });
  }
  $('adEye').addEventListener('click', function () {
    var p = $('adPass'), v = p.type === 'password';
    p.type = v ? 'text' : 'password'; this.textContent = v ? 'Cacher' : 'Voir';
  });

  /* ---------- Connexion ---------- */
  function show(view) {
    loginBox.hidden = view !== 'login';
    $('adPwBox').hidden = view !== 'pw';
    $('adAccount').hidden = view !== 'panel';
    panel.hidden = view !== 'panel';
    logoutBtn.hidden = view !== 'panel';
  }
  function logout(msg) {
    token = '';
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    show('login');
    $('adPass').value = '';
    if (msg) { loginErr.textContent = msg; loginErr.classList.add('show'); }
  }
  function applyRole() {
    var admin = true;
    try { admin = sessionStorage.getItem(TOKEN_KEY + '_role') !== 'editor'; } catch (e) {}
    document.body.classList.toggle('ad-editor', !admin);
    $('adTabUsers').hidden = !admin;
  }
  function enter() {
    var temp = false;
    try { temp = sessionStorage.getItem(TOKEN_KEY + '_temp') === '1'; } catch (e) {}
    if (temp) return openPw(true);
    applyRole();
    show('panel');
    showTab('news');
    loadRecs('ins', true);
    loadRecs('msg', true);
  }

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    loginErr.classList.remove('show');
    var pw = $('adPass').value;
    if (!pw || !$('adUser').value.trim()) { loginErr.textContent = 'Saisis l\'identifiant et le mot de passe.'; loginErr.classList.add('show'); return; }
    loginBtn.disabled = true; loginBtn.textContent = 'Connexion...';
    api('login', { user: $('adUser').value.trim(), password: pw }).then(function (j) {
      if (j.ok) {
        token = j.token;
        try { sessionStorage.setItem(TOKEN_KEY, token); sessionStorage.setItem(TOKEN_KEY + '_role', j.admin === false ? 'editor' : 'admin'); sessionStorage.setItem(TOKEN_KEY + '_temp', j.temp ? '1' : ''); } catch (x) {}
        $('adPass').value = '';
        enter();
        return;
      }
      var m = { badpass: 'Identifiant ou mot de passe incorrect.', locked: 'Trop d\'essais. Réessaie dans 15 minutes.', nosetup: 'Le mot de passe n\'est pas encore configuré dans le script.' };
      loginErr.textContent = m[j.error] || 'Connexion impossible.';
      loginErr.classList.add('show');
    }).catch(function () {
      loginErr.textContent = 'Connexion impossible. Vérifie ta connexion internet.';
      loginErr.classList.add('show');
    }).then(function () { loginBtn.disabled = false; loginBtn.textContent = 'Se connecter'; });
  });
  logoutBtn.addEventListener('click', function () { logout(); });

  /* ---------- Liste ---------- */
  function badge(txt, cls) { return el('span', 'ad-b ' + cls, txt); }

  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  $('adSearch').addEventListener('input', function () { renderList(); });
  function renderList() {
    listEl.textContent = '';
    stateEl.hidden = items.length > 0;
    if (!items.length) { stateEl.textContent = 'Aucune actualité. Clique sur "Nouvelle actualité" pour commencer.'; return; }
    var q = fold($('adSearch').value);
    var rows = items.filter(function (x) { return !q || fold(x.titre + ' ' + (CATS[x.categorie] || '') + ' ' + x.contenu).indexOf(q) >= 0; });
    if (!rows.length) { stateEl.hidden = false; stateEl.textContent = 'Aucun résultat.'; return; }
    rows.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }).forEach(function (it) {
      var row = el('article', 'ad-row' + (it.publie ? '' : ' off'));
      var th = el('div', 'ad-thumb');
      var src = cleanImg(it.image);
      if (src) {
        var im = document.createElement('img');
        im.src = src; im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
        im.onerror = function () { th.textContent = ICONS[it.categorie] || '📢'; };
        th.appendChild(im);
      } else th.textContent = ICONS[it.categorie] || '📢';

      var info = el('div', 'ad-info');
      info.appendChild(el('h3', null, it.titre));
      var meta = el('div', 'ad-meta');
      meta.appendChild(el('span', null, fmtDate(it.date)));
      meta.appendChild(el('span', null, CATS[it.categorie] || it.categorie));
      meta.appendChild(it.publie ? badge('Publiée', 'ok') : badge('Masquée', 'off'));
      if (it.une) meta.appendChild(badge('À la une', 'gold'));
      if (it.modifie) meta.appendChild(el('span', null, 'Modifié par ' + it.modifie));
      info.appendChild(meta);

      var act = el('div', 'ad-actions');
      var bEdit = el('button', 'ad-btn', 'Modifier'); bEdit.type = 'button';
      bEdit.addEventListener('click', function () { openEditor(it); });
      var bTog = el('button', 'ad-btn', it.publie ? 'Masquer' : 'Publier'); bTog.type = 'button';
      bTog.addEventListener('click', function () { togglePublie(it, bTog); });
      var bDel = el('button', 'ad-btn danger', 'Supprimer'); bDel.type = 'button';
      bDel.addEventListener('click', function () { removeItem(it, bDel); });
      act.appendChild(bEdit); act.appendChild(bTog); act.appendChild(bDel);

      row.appendChild(th); row.appendChild(info); row.appendChild(act);
      listEl.appendChild(row);
    });
  }

  function loadList() {
    stateEl.hidden = false; stateEl.textContent = 'Chargement...';
    listEl.textContent = '';
    return api('news_list').then(function (j) {
      if (!j.ok) throw new Error('list');
      items = j.items || [];
      renderList();
    }).catch(function (e) {
      if (e && e.message === 'auth') return;
      stateEl.hidden = false; stateEl.textContent = 'Impossible de charger les actualités. Réessaie.';
    });
  }

  function togglePublie(it, btn) {
    var copy = JSON.parse(JSON.stringify(it)); copy.publie = !it.publie;
    btn.disabled = true;
    api('news_save', { item: copy }).then(function (j) {
      if (!j.ok) throw new Error('save');
      say(copy.publie ? 'Actualité publiée.' : 'Actualité masquée.');
      return loadList();
    }).catch(function (e) { if (!e || e.message !== 'auth') { say('Action impossible. Réessaie.', true); btn.disabled = false; } });
  }
  function removeItem(it, btn) {
    ask('Supprimer cette actualité ?', '« ' + it.titre + ' » sera supprimée du site. Cette action est définitive.', 'Supprimer').then(function (yes) {
      if (!yes) return;
      btn.disabled = true;
      api('news_delete', { id: it.id }).then(function (j) {
        if (!j.ok) throw new Error('del');
        say('Actualité supprimée.');
        return loadList();
      }).catch(function (e) { if (!e || e.message !== 'auth') { say('Suppression impossible. Réessaie.', true); btn.disabled = false; } });
    });
  }

  /* ---------- Editeur ---------- */
  function backToList() {
    editView.hidden = true; document.body.classList.remove('ad-lock');
    editing = null;
    loadList();
    window.scrollTo(0, 0);
  }
  var sending = false, imgJob = 0;
  function preview(src) {
    var box = $('adPv'); box.textContent = src ? '' : 'Aucune photo';
    if (src) { var im = document.createElement('img'); im.src = src; im.alt = ''; im.referrerPolicy = 'no-referrer'; box.appendChild(im); }
    $('adImgRm').hidden = !src;
  }
  function imgDone(msg) { sending = false; saveBtn.disabled = false; $('adImgSt').textContent = msg; }
  $('adImgFile').addEventListener('change', function () {
    var file = this.files[0]; this.value = '';
    if (!file) return;
    var job = ++imgJob;
    sending = true; saveBtn.disabled = true; $('adImgSt').textContent = 'Envoi de la photo...';
    resizeToJpeg(file).then(function (b64) {
      return api('img_upload', { data: b64 }).then(function (j) {
        if (job !== imgJob) return;
        if (!j.ok) throw new Error(j.error);
        form.elements.image.value = j.url; preview('data:image/jpeg;base64,' + b64); imgDone('Photo prête. Pense à enregistrer.');
      });
    }).catch(function () { if (job === imgJob) imgDone('Envoi impossible. Réessaie avec une autre photo.'); });
  });
  $('adImgRm').addEventListener('click', function () { imgJob++; form.elements.image.value = ''; preview(''); imgDone('Photo retirée.'); });
  form.elements.image.addEventListener('change', function () { preview(cleanImg(this.value)); });
  function openEditor(it) {
    editing = it || null;
    form.reset();
    form.querySelectorAll('.bad').forEach(function (n) { n.classList.remove('bad'); });
    formErr.classList.remove('show');
    $('adEditTitle').textContent = it ? 'Modifier l\'actualité' : 'Nouvelle actualité';
    form.elements.titre.value = it ? it.titre : '';
    form.elements.date.value = it ? it.date : today();
    form.elements.categorie.value = it ? it.categorie : 'annonces';
    form.elements.contenu.value = it ? it.contenu : '';
    form.elements.image.value = it ? it.image : '';
    form.elements.une.checked = it ? !!it.une : false;
    form.elements.publie.checked = it ? !!it.publie : true;
    imgJob++; imgDone('La photo est réduite automatiquement avant l\'envoi.');
    preview(cleanImg(form.elements.image.value));
    editView.hidden = false; editView.scrollTop = 0; document.body.classList.add('ad-lock');
    form.elements.titre.focus();
  }
  form.addEventListener('input', function (e) { var b = e.target.closest('.fld'); if (b) b.classList.remove('bad'); });
  $('adNew').addEventListener('click', function () { openEditor(null); });
  $('adCancel').addEventListener('click', backToList);
  $('adCancel2').addEventListener('click', backToList);

  function mark(name, msg) {
    var b = form.elements[name].closest('.fld');
    b.classList.add('bad');
    b.querySelector('.err').textContent = msg;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    formErr.classList.remove('show');
    form.querySelectorAll('.bad').forEach(function (n) { n.classList.remove('bad'); });
    var f = form.elements;
    var it = {
      id: editing ? editing.id : '',
      titre: f.titre.value.trim(), date: f.date.value, categorie: f.categorie.value,
      contenu: f.contenu.value.trim(), image: f.image.value.trim(),
      une: f.une.checked, publie: f.publie.checked
    };
    var ok = true;
    ['titre', 'date', 'contenu'].forEach(function (k) { if (!it[k]) { mark(k, 'Ce champ est obligatoire.'); ok = false; } });
    if (it.image && !/^https:\/\/\S+$/i.test(it.image)) { mark('image', 'Le lien doit commencer par https://'); ok = false; }
    if (!ok) { var first = form.querySelector('.bad input, .bad textarea'); if (first) first.focus(); return; }

    saveBtn.disabled = true; saveBtn.textContent = 'Enregistrement...';
    api('news_save', { item: it }).then(function (j) {
      if (!j.ok) {
        var m = { missing: 'Remplis tous les champs obligatoires.', date: 'Date invalide.', image: 'Lien de photo invalide.', categorie: 'Catégorie invalide.', notfound: 'Cette actualité n\'existe plus.' };
        throw new Error(m[j.error] || 'Enregistrement impossible.');
      }
      say('Actualité enregistrée.');
      backToList();
    }).catch(function (err) {
      if (err && err.message === 'auth') return;
      formErr.textContent = (err && err.message && err.message.length > 5 && err.message !== 'http') ? err.message : 'Enregistrement impossible. Vérifie ta connexion et réessaie.';
      formErr.classList.add('show');
    }).then(function () { saveBtn.disabled = false; saveBtn.textContent = 'Enregistrer'; });
  });

  /* ---------- Donnees de demonstration (inscriptions, messages, galerie) ---------- */
  var demoIns = [
    { row: 3, date: '2026-12-18 14:20', type: 'Nouvelle inscription', nom: 'DEMO', prenom: 'Aminata', naissance: '2014-05-12', sexe: 'Fille', metier: 'Couture', parent: 'Parent Démo', tel: '97 00 00 01', wa: '97 00 00 01', email: 'parent@exemple.com', message: 'Peut-on visiter le centre ?', lang: 'fr', statut: 'Nouveau' },
    { row: 2, date: '2026-12-17 09:05', type: 'Réinscription', nom: 'EXEMPLE', prenom: 'Ibrahim', naissance: '2012-09-03', sexe: 'Garçon', metier: 'Électricité et solaire', parent: 'Autre Parent', tel: '96 00 00 02', wa: '', email: '', message: '', lang: 'fr', statut: 'Traité' }
  ];
  var demoMsg = [
    { row: 3, date: '2026-12-18 16:40', nom: 'Visiteur Démo', contact: 'visiteur@exemple.com', sujet: 'Formations', message: 'Quels sont les horaires des cours ?', lang: 'fr', statut: 'Nouveau' },
    { row: 2, date: '2026-12-16 11:10', nom: 'Autre Démo', contact: '95 00 00 03', sujet: 'Visite du centre', message: 'Je voudrais passer samedi.', lang: 'fr', statut: 'Traité' }
  ];
  var demoGal = [];
  function demoMore(action, d, resolve) {
    function setSt(list) { for (var i = 0; i < list.length; i++) if (list[i].row === d.row) list[i].statut = d.statut; resolve({ ok: true }); }
    if (action === 'inscr_list') { resolve({ ok: true, items: JSON.parse(JSON.stringify(demoIns)) }); return true; }
    if (action === 'msg_list') { resolve({ ok: true, items: JSON.parse(JSON.stringify(demoMsg)) }); return true; }
    if (action === 'inscr_status') { setSt(demoIns); return true; }
    if (action === 'msg_status') { setSt(demoMsg); return true; }
    if (action === 'msg_delete') { demoMsg = demoMsg.filter(function (x) { return x.row !== d.row; }); resolve({ ok: true }); return true; }
    if (action === 'inscr_delete') { demoIns = demoIns.filter(function (x) { return x.row !== d.row; }); resolve({ ok: true }); return true; }
    if (action === 'gal_list') { resolve({ ok: true, items: demoGal.slice() }); return true; }
    if (action === 'gal_add') { demoGal.unshift({ id: 'g' + Date.now() + Math.random(), date: today(), fileId: '', nom: d.name, dataUrl: 'data:image/jpeg;base64,' + d.data }); resolve({ ok: true }); return true; }
    if (action === 'gal_delete') { demoGal = demoGal.filter(function (x) { return x.id !== d.id; }); resolve({ ok: true }); return true; }
    return false;
  }

  /* ---------- Onglets ---------- */
  var tabBtns = document.querySelectorAll('.ad-tabs button');
  var VIEWS = { news: 'adListView', gal: 'adGalView', ins: 'adInsView', msg: 'adMsgView', usr: 'adUsrView' };
  function showTab(name) {
    tabBtns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === name); });
    Object.keys(VIEWS).forEach(function (k) { $(VIEWS[k]).hidden = k !== name; });
    editView.hidden = true; document.body.classList.remove('ad-lock');
    window.scrollTo(0, 0);
    if (name === 'news') loadList();
    else if (name === 'gal') loadGal();
    else if (name === 'usr') loadUsers();
    else loadRecs(name);
  }
  tabBtns.forEach(function (b) { b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); }); });

  /* ---------- Inscriptions et messages ---------- */
  var REC = {
    ins: { list: 'inscr_list', status: 'inscr_status', box: 'adInsList', state: 'adInsState', fil: 'adInsFilters', n: 'adNIns', items: [], f: 'all' },
    msg: { list: 'msg_list', status: 'msg_status', box: 'adMsgList', state: 'adMsgState', fil: 'adMsgFilters', n: 'adNMsg', items: [], f: 'all' }
  };
  function digits(s) { return String(s || '').replace(/[^\d+]/g, ''); }
  function waNum(s) {
    var d = digits(s);
    if (d.indexOf('+') === 0) return d.slice(1);
    if (d.indexOf('00') === 0) return d.slice(2);
    return d.length <= 10 ? '229' + d : d;
  }
  function isMail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '')); }
  function isPhone(s) { return /^\+?[\d\s().-]{8,20}$/.test(String(s || '')); }
  function link(txt, href, cls) {
    var a = el('a', 'ad-btn' + (cls ? ' ' + cls : ''), txt);
    a.href = href;
    if (/^https:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function kv(box, label, value) {
    if (!value) return;
    var r = el('div', 'ad-kv'); r.appendChild(el('b', null, label)); r.appendChild(el('span', null, value)); box.appendChild(r);
  }
  function contactLinks(box, tel, wa, mail) {
    if (isPhone(tel)) box.appendChild(link('Appeler', 'tel:' + digits(tel)));
    var w = isPhone(wa) ? wa : (isPhone(tel) ? tel : '');
    if (w) box.appendChild(link('WhatsApp', 'https://wa.me/' + waNum(w)));
    if (isMail(mail)) box.appendChild(link('Email', 'mailto:' + mail));
  }
  function recCard(kind, it) {
    var R = REC[kind], done = it.statut === 'Traité';
    var c = el('article', 'ad-rec' + (done ? ' done' : ''));
    var head = el('div', 'ad-rec-h');
    head.appendChild(el('h3', null, kind === 'ins' ? it.nom + ' ' + it.prenom : it.nom));
    head.appendChild(badge(done ? 'Traité' : 'Nouveau', done ? 'ok' : 'gold'));
    c.appendChild(head);
    var body = el('div', 'ad-kvs');
    if (kind === 'ins') {
      kv(body, 'Type', it.type); kv(body, 'Métier', it.metier);
      kv(body, 'Naissance', (it.naissance ? fmtDate(it.naissance) : '') + (it.sexe ? ' (' + it.sexe + ')' : ''));
      kv(body, 'Parent', it.parent); kv(body, 'Téléphone', it.tel); kv(body, 'WhatsApp', it.wa); kv(body, 'Email', it.email);
    } else {
      kv(body, 'Contact', it.contact); kv(body, 'Sujet', it.sujet);
    }
    kv(body, 'Message', it.message);
    c.appendChild(body);
    c.appendChild(el('div', 'ad-meta', 'Reçu le ' + it.date));
    var act = el('div', 'ad-actions left');
    var next = done ? 'Nouveau' : 'Traité';
    var bs = el('button', 'ad-btn', done ? 'Remettre en nouveau' : 'Marquer comme traité'); bs.type = 'button';
    bs.addEventListener('click', function () {
      bs.disabled = true;
      api(R.status, { row: it.row, statut: next }).then(function (j) {
        if (!j.ok) throw new Error('st');
        it.statut = next; renderRecs(kind); setN(kind);
      }).catch(function (e) { if (!e || e.message !== 'auth') { say('Action impossible. Réessaie.', true); bs.disabled = false; } });
    });
    act.appendChild(bs);
    if (kind === 'ins') contactLinks(act, it.tel, it.wa, it.email);
    else if (isMail(it.contact)) contactLinks(act, '', '', it.contact);
    else contactLinks(act, it.contact, '', '');
    if (kind === 'msg' || kind === 'ins') {
      var bx = el('button', 'ad-btn danger', 'Supprimer'); bx.type = 'button';
      bx.addEventListener('click', function () {
        var ins = kind === 'ins';
        ask(ins ? 'Supprimer cette inscription ?' : 'Supprimer ce message ?', 'De : ' + it.nom + (ins ? ' ' + it.prenom : '') + '. Cette action est définitive.', 'Supprimer').then(function (yes) {
          if (!yes) return;
        bx.disabled = true;
        api(ins ? 'inscr_delete' : 'msg_delete', { row: it.row, date: it.date, nom: it.nom, prenom: it.prenom, contact: it.contact, message: it.message }).then(function (j) {
          if (j.error === 'unknown') { say('Mets à jour le script (nouvelle version).', true); bx.disabled = false; return; }
          if (j.error === 'stale') say('La liste avait changé, elle est rechargée. Recommence.', true);
          else if (!j.ok) throw new Error('del');
          else say(ins ? 'Inscription supprimée.' : 'Message supprimé.');
          loadRecs(kind);   /* les numéros de ligne ont changé : on recharge */
        }).catch(function (e) { if (!e || e.message !== 'auth') { say('Suppression impossible. Réessaie.', true); bx.disabled = false; } });
        });
      });
      act.appendChild(bx);
    }
    c.appendChild(act);
    return c;
  }
  var openMsg = {};
  function msgCard(it) {
    var done = it.statut === 'Traité', key = it.date + '|' + it.contact;
    var c = recCard('msg', it);
    var d = el('details', 'ad-msg' + (done ? ' done' : ''));
    d.open = !!openMsg[key];
    d.addEventListener('toggle', function () { openMsg[key] = d.open; });
    var sm = el('summary');
    sm.appendChild(el('span', 'ad-av', (it.nom || '?').charAt(0).toUpperCase()));
    var mid = el('span', 'ad-mid');
    mid.appendChild(el('b', null, it.nom));
    mid.appendChild(el('span', 'ad-sub', (it.sujet ? it.sujet + ' - ' : '') + (it.message || '')));
    sm.appendChild(mid);
    var end = el('span', 'ad-end');
    end.appendChild(el('small', null, String(it.date).slice(0, 10).split('-').reverse().join('/')));
    if (!done) end.appendChild(el('i', 'ad-dot'));
    sm.appendChild(end);
    d.appendChild(sm);
    var bd = el('div', 'ad-msg-b');
    if (it.message) bd.appendChild(el('p', 'ad-bubble', it.message));
    var info = el('div', 'ad-meta');
    info.appendChild(el('span', null, it.contact));
    info.appendChild(el('span', null, 'Reçu le ' + it.date));
    bd.appendChild(info);
    bd.appendChild(c.querySelector('.ad-actions'));
    d.appendChild(bd);
    return d;
  }
  function setN(kind) {
    var R = REC[kind], n = R.items.filter(function (x) { return x.statut !== 'Traité'; }).length, b = $(R.n);
    b.textContent = n; b.hidden = n === 0;
  }
  function renderRecs(kind) {
    var R = REC[kind], box = $(R.box), st = $(R.state);
    box.textContent = '';
    var list = R.items.filter(function (x) { return R.f === 'all' || (x.statut || 'Nouveau') === R.f; });
    st.hidden = list.length > 0;
    if (!list.length) st.textContent = R.items.length ? 'Aucun élément dans ce filtre.' : (kind === 'ins' ? 'Aucune inscription reçue pour le moment.' : 'Aucun message reçu pour le moment.');
    list.forEach(function (it) { box.appendChild(kind === 'msg' ? msgCard(it) : recCard(kind, it)); });
  }
  function loadRecs(kind, silent) {
    var R = REC[kind];
    if (!silent) { $(R.state).hidden = false; $(R.state).textContent = 'Chargement...'; $(R.box).textContent = ''; }
    return api(R.list).then(function (j) {
      if (!j.ok) throw new Error('list');
      R.items = j.items || []; setN(kind);
      if (!silent) renderRecs(kind);
    }).catch(function (e) {
      if (!silent && !(e && e.message === 'auth')) { $(R.state).hidden = false; $(R.state).textContent = 'Impossible de charger. Réessaie.'; }
    });
  }
  Object.keys(REC).forEach(function (kind) {
    var R = REC[kind];
    $(R.fil).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      R.f = b.getAttribute('data-f');
      $(R.fil).querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderRecs(kind);
    });
  });

  /* ---------- Comptes (admin principal) ---------- */
  var USR_ERR = { user: 'Identifiant : 3 à 20 caractères (minuscules sans accent, chiffres, . _ -), différent de "admin".', exists: 'Cet identifiant existe déjà.', full: '20 comptes maximum.', forbidden: 'Réservé à l\'administrateur.', unknown: 'Mets à jour le script (nouvelle version).' };
  function userCall(action, data, title) {
    return api(action, data).then(function (j) {
      if (!j.ok) { say(USR_ERR[j.error] || 'Action impossible.', true); return false; }
      if (j.password) {
        $('adUsrPwTxt').textContent = title + ' - identifiant : ' + j.user + '. Mot de passe provisoire :';
        $('adUsrPwVal').textContent = j.password;
        $('adUsrPw').hidden = false;
      } else say(title + '.');
      loadUsers(); return true;
    }).catch(function (e) { if (!e || e.message !== 'auth') say('Action impossible. Réessaie.', true); return false; });
  }
  function userBtn(box, txt, cls, fn) {
    var b = el('button', 'ad-btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button';
    b.addEventListener('click', fn); box.appendChild(b);
  }
  function renderUsers(list) {
    var box = $('adUsrList'); box.textContent = '';
    $('adUsrState').hidden = true;
    var me = el('article', 'ad-row ad-acc');
    me.appendChild(el('div', 'ad-thumb', 'A'));
    var mi = el('div', 'ad-info'); mi.appendChild(el('h3', null, 'Administrateur'));
    var mm = el('div', 'ad-meta'); mm.appendChild(badge('Admin', 'ok')); mm.appendChild(el('span', null, 'Identifiant : admin'));
    mi.appendChild(mm); me.appendChild(mi); box.appendChild(me);
    list.forEach(function (u) {
      var c = el('article', 'ad-row ad-acc');
      c.appendChild(el('div', 'ad-thumb', (u.name || '?').charAt(0).toUpperCase()));
      var info = el('div', 'ad-info'); info.appendChild(el('h3', null, u.name));
      var m = el('div', 'ad-meta');
      m.appendChild(badge('Éditeur', 'gold')); m.appendChild(el('span', null, 'Identifiant : ' + u.user));
      if (u.temp) m.appendChild(badge('Mot de passe provisoire non changé', 'off'));
      info.appendChild(m); c.appendChild(info);
      var act = el('div', 'ad-actions left');
      userBtn(act, 'Réinitialiser le mot de passe', '', function () {
        ask('Réinitialiser le mot de passe ?', 'Un nouveau mot de passe provisoire sera créé pour ' + u.name + '.', 'Réinitialiser').then(function (y) { if (y) userCall('user_reset', { user: u.user }, 'Mot de passe réinitialisé'); });
      });
      userBtn(act, 'Retirer', 'danger', function () {
        ask('Retirer ce compte ?', u.name + ' ne pourra plus se connecter. Ce qui a été publié reste sur le site.', 'Retirer').then(function (y) { if (y) userCall('user_delete', { user: u.user }, 'Compte retiré'); });
      });
      c.appendChild(act); box.appendChild(c);
    });
  }
  function loadUsers() {
    var st = $('adUsrState'); st.hidden = false; st.textContent = 'Chargement...';
    return api('user_list').then(function (j) {
      if (!j.ok) { st.textContent = USR_ERR[j.error] || 'Impossible de charger.'; return; }
      renderUsers(j.items || []);
    }).catch(function (e) { if (!e || e.message !== 'auth') st.textContent = 'Impossible de charger. Réessaie.'; });
  }
  $('adUsrForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    userCall('user_add', { name: f.elements.name.value, user: f.elements.user.value }, 'Compte créé').then(function (ok) { if (ok) { f.reset(); $('adAccOv').hidden = true; } });
  });
  var idTouched = false;
  $('adUsrNew').addEventListener('click', function () { $('adUsrForm').reset(); idTouched = false; $('adAccOv').hidden = false; $('u_name').focus(); });
  $('adAccX').addEventListener('click', function () { $('adAccOv').hidden = true; });
  $('adPwOk').addEventListener('click', function () { $('adUsrPw').hidden = true; $('adUsrPwVal').textContent = ''; });
  $('u_user').addEventListener('input', function () { idTouched = true; });
  $('u_name').addEventListener('input', function () {
    if (!idTouched) $('u_user').value = fold(this.value).split(/\s+/)[0].replace(/[^a-z0-9._-]/g, '').slice(0, 20);
  });
  $('adUsrCopy').addEventListener('click', function () {
    navigator.clipboard.writeText($('adUsrPwVal').textContent).then(function () { say('Copié.'); }, function () { say('Copie impossible.', true); });
  });

  /* ---------- Mon compte : changer son mot de passe ---------- */
  function openPw(forced) {
    show('pw');
    $('adPwForm').reset(); $('adPwErr').classList.remove('show');
    $('adPwTitle').textContent = forced ? 'Choisis ton mot de passe' : 'Changer mon mot de passe';
    $('adPwBack').hidden = forced;
    logoutBtn.hidden = false;
  }
  $('adAccount').addEventListener('click', function () { openPw(false); });
  $('adPwBack').addEventListener('click', function () { enter(); });
  $('adPwForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements, err = $('adPwErr');
    function bad(m) { err.textContent = m; err.classList.add('show'); }
    if (f.neu.value.length < 10) return bad('10 caractères minimum.');
    if (f.neu.value !== f.neu2.value) return bad('Les deux mots de passe ne sont pas identiques.');
    api('pw_change', { old: f.old.value, neu: f.neu.value }).then(function (j) {
      if (!j.ok) return bad({ badpass: 'Mot de passe actuel incorrect.', same: 'Choisis un mot de passe différent.' }[j.error] || 'Changement impossible.');
      token = j.token;
      try { sessionStorage.setItem(TOKEN_KEY, token); sessionStorage.removeItem(TOKEN_KEY + '_temp'); } catch (x) {}
      say('Mot de passe changé.'); enter();
    }).catch(function (x) { if (!x || x.message !== 'auth') bad('Changement impossible. Réessaie.'); });
  });

  /* ---------- Installation (PWA) ---------- */
  var installEv = null, installBtn = $('adInstall');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; installBtn.hidden = false; });
  installBtn.addEventListener('click', function () {
    if (!installEv) return;
    installEv.prompt();
    installEv.userChoice.finally(function () { installEv = null; installBtn.hidden = true; });
  });
  window.addEventListener('appinstalled', function () { installBtn.hidden = true; });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) $('adIos').hidden = false;

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' }).catch(function () {});

  /* ---------- Galerie ---------- */
  var galGrid = $('adGalGrid'), galState = $('adGalState'), galProg = $('adGalProg'), fileInput = $('adFile');
  function galSrc(it, w) {
    return it.dataUrl || ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(it.fileId) + '&sz=w' + w);
  }
  function renderGal(list) {
    galGrid.textContent = '';
    galState.hidden = list.length > 0;
    if (!list.length) galState.textContent = 'Aucune photo ajoutée pour le moment. Les photos déjà présentes sur le site restent affichées.';
    list.forEach(function (it) {
      var box = el('div', 'ad-gitem');
      var im = document.createElement('img');
      im.src = galSrc(it, 400); im.alt = ''; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
      box.appendChild(im);
      var d = el('button', 'ad-gdel', 'Supprimer'); d.type = 'button';
      d.addEventListener('click', function () {
        if (!window.confirm('Supprimer cette photo du site ?')) return;
        d.disabled = true;
        api('gal_delete', { id: it.id }).then(function (j) {
          if (!j.ok) throw new Error('del');
          say('Photo supprimée.'); loadGal();
        }).catch(function (e) { if (!e || e.message !== 'auth') { say('Suppression impossible.', true); d.disabled = false; } });
      });
      box.appendChild(d);
      galGrid.appendChild(box);
    });
  }
  function loadGal() {
    galState.hidden = false; galState.textContent = 'Chargement...';
    return api('gal_list').then(function (j) {
      if (!j.ok) throw new Error('gal');
      renderGal(j.items || []);
    }).catch(function (e) {
      if (!(e && e.message === 'auth')) { galState.hidden = false; galState.textContent = 'Impossible de charger la galerie. Réessaie.'; }
    });
  }
  function drawToJpeg(src, w, h) {
    var s = Math.min(1, 1600 / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82).split(',')[1];
  }
  /* Lecture sans URL blob: (bloquée par la politique de sécurité du site) */
  function resizeToJpeg(file) {
    function viaReader() {
      return new Promise(function (resolve, reject) {
        var r = new FileReader();
        r.onload = function () {
          var im = new Image();
          im.onload = function () { try { resolve(drawToJpeg(im, im.width, im.height)); } catch (e) { reject(e); } };
          im.onerror = function () { reject(new Error('img')); };
          im.src = r.result;
        };
        r.onerror = function () { reject(new Error('read')); };
        r.readAsDataURL(file);
      });
    }
    if (window.createImageBitmap) {
      return createImageBitmap(file).then(function (bmp) {
        var out = drawToJpeg(bmp, bmp.width, bmp.height);
        if (bmp.close) bmp.close();
        return out;
      }).catch(viaReader);
    }
    return viaReader();
  }
  fileInput.addEventListener('change', function () {
    var files = Array.prototype.slice.call(fileInput.files || [], 0, 30);
    fileInput.value = '';
    if (!files.length) return;
    var ok = 0, ko = 0, i = 0, why = '';
    var ERR = { size: 'photo trop lourde', format: 'format non reconnu', full: 'galerie pleine', server: 'erreur du script Google (voir Exécutions dans Apps Script)', auth: 'session expirée' };
    function fail(msg) { ko++; if (!why) why = msg; }
    galProg.hidden = false;
    (function next() {
      if (i >= files.length) {
        galProg.hidden = true;
        say(ok + ' photo(s) ajoutée(s)' + (ko ? ', ' + ko + ' échec(s) : ' + why : '') + '.', ok === 0);
        loadGal(); return;
      }
      var f = files[i++];
      galProg.textContent = 'Envoi de la photo ' + i + ' sur ' + files.length + '...';
      if (!/^image\//.test(f.type)) { fail('"' + f.name + '" n\'est pas reconnue comme une image (type : ' + (f.type || 'inconnu') + ')'); return next(); }
      if (f.size > 30 * 1024 * 1024) { fail('"' + f.name + '" dépasse 30 Mo'); return next(); }
      resizeToJpeg(f).then(function (b64) {
        return api('gal_add', { name: f.name, data: b64 }).then(function (j) {
          if (j && j.ok) ok++; else fail(ERR[j && j.error] || ('réponse du script : ' + (j && j.error)));
          next();
        }, function (e) {
          if (e && e.message === 'auth') { galProg.hidden = true; return; }
          fail('connexion impossible avec le script Google'); next();
        });
      }, function () { fail('"' + f.name + '" n\'a pas pu être lue par le navigateur'); next(); });
    })();
  });

  /* ---------- Demarrage ---------- */
  if (DEMO) $('adDemo').hidden = false;
  if (token) enter(); else show('login');
})();
