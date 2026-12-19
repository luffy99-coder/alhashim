/* AL-HASHIM - contact.js : textes FR / EN / AR et envoi du formulaire de contact */

/* Même URL que dans inscription.js (application Web Google Apps Script, finit par /exec).
   Tant qu'elle n'est pas renseignée, le message se termine par un WhatsApp pré-rempli. */
var ALH_CONTACT_ENDPOINT = "https://script.google.com/macros/s/AKfycbyvtG1OFTSaOj5uRpZ01DM87MVAgAXaRM9T92Gc_2X5qoTMHIpTCpMuBTEhrRMT0lM-KA/exec";
var ALH_CONTACT_WA = "22997593957";

ALH.i18n.extend({
  "fr": {
    "ct_meta_title": "Contact - AL HASHIM, nous joindre à Djougou",
    "ct_hero_t": "Contactez le centre",
    "ct_hero_p": "Une question sur les formations, l'inscription ou une visite ? Écrivez-nous ou appelez-nous.",
    "ct_wa_t": "WhatsApp",
    "ct_wa_p": "La façon la plus rapide de nous joindre.",
    "ct_call_t": "Téléphone",
    "ct_mail_t": "Email",
    "ct_addr_t": "Adresse",
    "ct_form_t": "Écrivez-nous",
    "ct_form_p": "Nous répondons dès que possible. Les champs marqués d'une étoile sont obligatoires.",
    "ct_l_nom": "Nom complet",
    "ct_l_contact": "Téléphone ou email",
    "ct_l_sujet": "Sujet",
    "ct_s_ph": "Choisir un sujet",
    "ct_s1": "Inscription",
    "ct_s2": "Formations",
    "ct_s3": "Visite du centre",
    "ct_s4": "Autre",
    "ct_l_msg": "Message",
    "ct_send": "Envoyer le message",
    "ct_sending": "Envoi en cours...",
    "ct_err_req": "Ce champ est obligatoire.",
    "ct_err_contact": "Numéro de téléphone ou email invalide.",
    "ct_err_send": "L'envoi a échoué. Réessayez, ou contactez-nous sur WhatsApp.",
    "ct_err_wait": "Veuillez patienter quelques secondes avant un nouvel envoi.",
    "ct_ok_t": "Message envoyé",
    "ct_ok_p": "Merci. Nous vous répondrons très bientôt.",
    "ct_ok_wa_t": "Dernière étape",
    "ct_ok_wa_p": "Votre message est prêt sur WhatsApp. Il suffit de l'envoyer au centre pour terminer.",
    "ct_ok_wa_b": "Ouvrir WhatsApp",
    "ct_again": "Nouveau message",
    "ct_map_t": "Nous trouver",
    "ct_route": "Itinéraire",
    "ct_hours_t": "Horaires d'accueil",
    "ct_h1": "Dimanche au jeudi",
    "ct_h1v": "08h00 - 17h00",
    "ct_h2": "Vendredi et samedi",
    "ct_h2v": "Fermé"
  },
  "en": {
    "ct_meta_title": "Contact - AL HASHIM, get in touch in Djougou",
    "ct_hero_t": "Contact the center",
    "ct_hero_p": "A question about programs, enrollment or a visit? Write to us or call us.",
    "ct_wa_t": "WhatsApp",
    "ct_wa_p": "The fastest way to reach us.",
    "ct_call_t": "Phone",
    "ct_mail_t": "Email",
    "ct_addr_t": "Address",
    "ct_form_t": "Write to us",
    "ct_form_p": "We reply as soon as possible. Fields marked with a star are required.",
    "ct_l_nom": "Full name",
    "ct_l_contact": "Phone or email",
    "ct_l_sujet": "Subject",
    "ct_s_ph": "Choose a subject",
    "ct_s1": "Enrollment",
    "ct_s2": "Programs",
    "ct_s3": "Visit the center",
    "ct_s4": "Other",
    "ct_l_msg": "Message",
    "ct_send": "Send message",
    "ct_sending": "Sending...",
    "ct_err_req": "This field is required.",
    "ct_err_contact": "Invalid phone number or email.",
    "ct_err_send": "Sending failed. Please try again, or contact us on WhatsApp.",
    "ct_err_wait": "Please wait a few seconds before sending again.",
    "ct_ok_t": "Message sent",
    "ct_ok_p": "Thank you. We will reply very soon.",
    "ct_ok_wa_t": "Last step",
    "ct_ok_wa_p": "Your message is ready on WhatsApp. Just send it to the center to finish.",
    "ct_ok_wa_b": "Open WhatsApp",
    "ct_again": "New message",
    "ct_map_t": "Find us",
    "ct_route": "Directions",
    "ct_hours_t": "Opening hours",
    "ct_h1": "Sunday to Thursday",
    "ct_h1v": "8:00 AM - 5:00 PM",
    "ct_h2": "Friday and Saturday",
    "ct_h2v": "Closed"
  },
  "ar": {
    "ct_meta_title": "اتصل بنا - AL HASHIM، تواصل معنا في جوغو",
    "ct_hero_t": "تواصل مع المركز",
    "ct_hero_p": "سؤال عن التكوينات أو التسجيل أو زيارة؟ راسلنا أو اتصل بنا.",
    "ct_wa_t": "واتساب",
    "ct_wa_p": "أسرع طريقة للتواصل معنا.",
    "ct_call_t": "الهاتف",
    "ct_mail_t": "البريد الإلكتروني",
    "ct_addr_t": "العنوان",
    "ct_form_t": "راسلنا",
    "ct_form_p": "نرد في أقرب وقت. الحقول المعلَّمة بنجمة إلزامية.",
    "ct_l_nom": "الاسم الكامل",
    "ct_l_contact": "الهاتف أو البريد الإلكتروني",
    "ct_l_sujet": "الموضوع",
    "ct_s_ph": "اختر موضوعًا",
    "ct_s1": "التسجيل",
    "ct_s2": "التكوينات",
    "ct_s3": "زيارة المركز",
    "ct_s4": "أخرى",
    "ct_l_msg": "الرسالة",
    "ct_send": "إرسال الرسالة",
    "ct_sending": "جارٍ الإرسال...",
    "ct_err_req": "هذا الحقل إلزامي.",
    "ct_err_contact": "رقم هاتف أو بريد إلكتروني غير صالح.",
    "ct_err_send": "فشل الإرسال. أعد المحاولة أو تواصل معنا عبر واتساب.",
    "ct_err_wait": "يرجى الانتظار بضع ثوانٍ قبل إرسال جديد.",
    "ct_ok_t": "تم إرسال الرسالة",
    "ct_ok_p": "شكرًا لك. سنرد عليك قريبًا جدًا.",
    "ct_ok_wa_t": "الخطوة الأخيرة",
    "ct_ok_wa_p": "رسالتك جاهزة على واتساب. يكفي إرسالها إلى المركز لإنهاء العملية.",
    "ct_ok_wa_b": "فتح واتساب",
    "ct_again": "رسالة جديدة",
    "ct_map_t": "موقعنا",
    "ct_route": "الاتجاهات",
    "ct_hours_t": "أوقات الاستقبال",
    "ct_h1": "من الأحد إلى الخميس",
    "ct_h1v": "08:00 - 17:00",
    "ct_h2": "الجمعة والسبت",
    "ct_h2v": "مغلق"
  }
});

(function () {
  'use strict';
  var form = document.getElementById('ctForm');
  if (!form) return;

  var errBox = document.getElementById('ctErr');
  var okBox = document.getElementById('ctOk');
  var okTitle = document.getElementById('ctOkT');
  var okText = document.getElementById('ctOkP');
  var okWa = document.getElementById('ctOkWa');
  var btn = document.getElementById('ctBtn');
  var started = Date.now();
  var LAST = 'alh_ct_last';
  var SUJETS = { inscription: 'Inscription', formations: 'Formations', visite: 'Visite du centre', autre: 'Autre' };

  function t(k) { return ALH.i18n.t(k); }
  function val(n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; }

  function setBad(name, key) {
    var el = form.elements[name], box = el && el.closest('.fld');
    if (!box) return;
    box.classList.add('bad');
    var e = box.querySelector('.err');
    if (e) { e.setAttribute('data-i18n', key); e.textContent = t(key); }
  }
  function showErr(key) {
    errBox.setAttribute('data-i18n', key);
    errBox.textContent = t(key);
    errBox.classList.add('show');
  }

  function validate() {
    var ok = true, first = null;
    function bad(n, k) { setBad(n, k); ok = false; if (!first) first = form.elements[n]; }
    ['nom', 'contact', 'sujet', 'message'].forEach(function (n) { if (!val(n)) bad(n, 'ct_err_req'); });
    var c = val('contact');
    if (c && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) && !/^\+?[\d\s().-]{8,20}$/.test(c)) bad('contact', 'ct_err_contact');
    if (first && first.focus) first.focus();
    return ok;
  }

  function waLink(p) {
    var txt = 'Bonjour, je suis ' + p.nom + '.\nSujet : ' + SUJETS[p.sujet] + '\n' + p.message + '\nContact : ' + p.contact;
    return 'https://wa.me/' + ALH_CONTACT_WA + '?text=' + encodeURIComponent(txt);
  }

  function success(viaWa, link) {
    form.hidden = true;
    okBox.hidden = false;
    var kt = viaWa ? 'ct_ok_wa_t' : 'ct_ok_t', kp = viaWa ? 'ct_ok_wa_p' : 'ct_ok_p';
    okTitle.setAttribute('data-i18n', kt); okTitle.textContent = t(kt);
    okText.setAttribute('data-i18n', kp); okText.textContent = t(kp);
    okWa.hidden = !viaWa;
    if (viaWa) okWa.href = link;
    okBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('input', function (e) {
    var box = e.target.closest('.fld');
    if (box) box.classList.remove('bad');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.classList.remove('show');
    form.querySelectorAll('.bad').forEach(function (n) { n.classList.remove('bad'); });
    if (!validate()) return;

    var p = { form: 'contact', nom: val('nom'), contact: val('contact'), sujet: val('sujet'), message: val('message'), lang: ALH.i18n.lang(), website: val('website') };
    if (p.website) return success(false);

    var last = 0;
    try { last = parseInt(localStorage.getItem(LAST) || '0', 10); } catch (x) {}
    if (Date.now() - started < 3000 || Date.now() - last < 30000) return showErr('ct_err_wait');

    if (ALH_CONTACT_ENDPOINT.indexOf('http') !== 0) {
      try { localStorage.setItem(LAST, String(Date.now())); } catch (x) {}
      return success(true, waLink(p));
    }

    btn.disabled = true;
    btn.textContent = t('ct_sending');
    fetch(ALH_CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(p)
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok || (j && j.ok === false)) throw new Error('send');
        try { localStorage.setItem(LAST, String(Date.now())); } catch (x) {}
        success(false);
      });
    }).catch(function () {
      showErr('ct_err_send');
    }).then(function () {
      btn.disabled = false;
      btn.textContent = t('ct_send');
    });
  });

  document.getElementById('ctAgain').addEventListener('click', function () {
    form.reset();
    started = Date.now();
    okBox.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
