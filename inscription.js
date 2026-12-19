/* AL-HASHIM - inscription.js : textes FR / EN / AR et envoi du formulaire d'inscription */

/* URL de l'application Web Google Apps Script (finit par /exec).
   Tant qu'elle n'est pas renseignée, le formulaire se termine par un message WhatsApp pré-rempli. */
var ALH_ENDPOINT = "https://script.google.com/macros/s/AKfycbyvtG1OFTSaOj5uRpZ01DM87MVAgAXaRM9T92Gc_2X5qoTMHIpTCpMuBTEhrRMT0lM-KA/exec";
var ALH_WHATSAPP = "22997593957";

ALH.i18n.extend({
  "fr": {
    "ins_meta_title": "Inscription - AL HASHIM, inscrire votre enfant à Djougou",
    "ins_hero_t": "Inscrivez votre enfant au centre",
    "ins_hero_p": "Remplissez le formulaire. Le centre vous recontacte pour confirmer l'inscription.",
    "ins_form_t": "Formulaire d'inscription",
    "ins_form_p": "Les champs marqués d'une étoile sont obligatoires.",
    "ins_sec_stu": "L'élève",
    "ins_sec_par": "Parent ou tuteur",
    "ins_sec_prog": "Formation",
    "ins_l_nom": "Nom",
    "ins_l_prenom": "Prénom",
    "ins_l_birth": "Date de naissance",
    "ins_l_sex": "Sexe",
    "ins_sex_ph": "Choisir",
    "ins_sex_m": "Garçon",
    "ins_sex_f": "Fille",
    "ins_l_metier": "Métier choisi",
    "ins_metier_ph": "Choisir un métier",
    "ins_m1": "Couture",
    "ins_m2": "Savonnerie",
    "ins_m3": "Graphisme et vidéo",
    "ins_m4": "Électricité et solaire",
    "ins_m5": "Élevage et maraîchage",
    "ins_m6": "Coiffure",
    "ins_l_type": "Type d'inscription",
    "ins_t_new": "Nouvelle inscription",
    "ins_t_re": "Réinscription",
    "ins_l_pnom": "Nom et prénom du parent ou tuteur",
    "ins_l_tel": "Téléphone",
    "ins_l_wa": "WhatsApp",
    "ins_l_mail": "Email",
    "ins_opt": "(facultatif)",
    "ins_l_msg": "Message",
    "ins_ph_msg": "Une question ou une précision ?",
    "ins_consent": "J'accepte que le centre me contacte au sujet de cette inscription.",
    "ins_send": "Envoyer l'inscription",
    "ins_sending": "Envoi en cours...",
    "ins_err_req": "Ce champ est obligatoire.",
    "ins_err_tel": "Numéro invalide.",
    "ins_err_mail": "Email invalide.",
    "ins_err_date": "Date invalide.",
    "ins_err_consent": "Veuillez cocher cette case.",
    "ins_err_send": "L'envoi a échoué. Réessayez, ou contactez-nous sur WhatsApp.",
    "ins_err_wait": "Veuillez patienter quelques secondes avant un nouvel envoi.",
    "ins_ok_t": "Inscription envoyée",
    "ins_ok_p": "Merci. Le centre vous contactera très bientôt pour confirmer l'inscription.",
    "ins_ok_wa_t": "Dernière étape",
    "ins_ok_wa_p": "Votre message est prêt sur WhatsApp. Il suffit de l'envoyer au centre pour terminer.",
    "ins_ok_wa_b": "Ouvrir WhatsApp",
    "ins_again": "Nouvelle inscription",
    "ins_aside_t": "Bon à savoir",
    "ins_i1": "Inscription et réinscription : 5 000 FCFA.",
    "ins_i2": "350 000 FCFA par an, en 3 tranches : 120 000, 120 000 puis 110 000 FCFA.",
    "ins_i3": "Hébergement, repas, assurance et 3 uniformes inclus.",
    "ins_i4": "Cours du dimanche au jeudi, repos le vendredi et le samedi.",
    "ins_contact_t": "Une question ?",
    "ins_contact_p": "Écrivez-nous ou passez nous voir à Gah, Djougou."
  },
  "en": {
    "ins_meta_title": "Enrollment - AL HASHIM, enroll your child in Djougou",
    "ins_hero_t": "Enroll your child at the center",
    "ins_hero_p": "Fill in the form. The center will contact you to confirm the enrollment.",
    "ins_form_t": "Enrollment form",
    "ins_form_p": "Fields marked with a star are required.",
    "ins_sec_stu": "The student",
    "ins_sec_par": "Parent or guardian",
    "ins_sec_prog": "Program",
    "ins_l_nom": "Last name",
    "ins_l_prenom": "First name",
    "ins_l_birth": "Date of birth",
    "ins_l_sex": "Gender",
    "ins_sex_ph": "Choose",
    "ins_sex_m": "Boy",
    "ins_sex_f": "Girl",
    "ins_l_metier": "Chosen trade",
    "ins_metier_ph": "Choose a trade",
    "ins_m1": "Sewing",
    "ins_m2": "Soap making",
    "ins_m3": "Graphic design and video",
    "ins_m4": "Electricity and solar",
    "ins_m5": "Livestock and market gardening",
    "ins_m6": "Hairdressing",
    "ins_l_type": "Enrollment type",
    "ins_t_new": "New enrollment",
    "ins_t_re": "Re-enrollment",
    "ins_l_pnom": "Full name of the parent or guardian",
    "ins_l_tel": "Phone",
    "ins_l_wa": "WhatsApp",
    "ins_l_mail": "Email",
    "ins_opt": "(optional)",
    "ins_l_msg": "Message",
    "ins_ph_msg": "A question or a detail?",
    "ins_consent": "I agree that the center may contact me about this enrollment.",
    "ins_send": "Send enrollment",
    "ins_sending": "Sending...",
    "ins_err_req": "This field is required.",
    "ins_err_tel": "Invalid number.",
    "ins_err_mail": "Invalid email.",
    "ins_err_date": "Invalid date.",
    "ins_err_consent": "Please tick this box.",
    "ins_err_send": "Sending failed. Please try again, or contact us on WhatsApp.",
    "ins_err_wait": "Please wait a few seconds before sending again.",
    "ins_ok_t": "Enrollment sent",
    "ins_ok_p": "Thank you. The center will contact you very soon to confirm the enrollment.",
    "ins_ok_wa_t": "Last step",
    "ins_ok_wa_p": "Your message is ready on WhatsApp. Just send it to the center to finish.",
    "ins_ok_wa_b": "Open WhatsApp",
    "ins_again": "New enrollment",
    "ins_aside_t": "Good to know",
    "ins_i1": "Enrollment and re-enrollment: 5,000 FCFA.",
    "ins_i2": "350,000 FCFA per year, in 3 installments: 120,000, 120,000 then 110,000 FCFA.",
    "ins_i3": "Accommodation, meals, insurance and 3 uniforms included.",
    "ins_i4": "Classes Sunday to Thursday, rest on Friday and Saturday.",
    "ins_contact_t": "A question?",
    "ins_contact_p": "Write to us or visit us in Gah, Djougou."
  },
  "ar": {
    "ins_meta_title": "التسجيل - AL HASHIM، سجّل طفلك في جوغو",
    "ins_hero_t": "سجّل طفلك في المركز",
    "ins_hero_p": "املأ الاستمارة وسيتصل بك المركز لتأكيد التسجيل.",
    "ins_form_t": "استمارة التسجيل",
    "ins_form_p": "الحقول المعلَّمة بنجمة إلزامية.",
    "ins_sec_stu": "التلميذ",
    "ins_sec_par": "الوالد أو الوصي",
    "ins_sec_prog": "التكوين",
    "ins_l_nom": "اللقب",
    "ins_l_prenom": "الاسم",
    "ins_l_birth": "تاريخ الميلاد",
    "ins_l_sex": "الجنس",
    "ins_sex_ph": "اختر",
    "ins_sex_m": "ذكر",
    "ins_sex_f": "أنثى",
    "ins_l_metier": "الحرفة المختارة",
    "ins_metier_ph": "اختر حرفة",
    "ins_m1": "الخياطة",
    "ins_m2": "صناعة الصابون",
    "ins_m3": "التصميم الغرافيكي والفيديو",
    "ins_m4": "الكهرباء والطاقة الشمسية",
    "ins_m5": "تربية المواشي والزراعة البستانية",
    "ins_m6": "الحلاقة وتصفيف الشعر",
    "ins_l_type": "نوع التسجيل",
    "ins_t_new": "تسجيل جديد",
    "ins_t_re": "إعادة تسجيل",
    "ins_l_pnom": "الاسم الكامل للوالد أو الوصي",
    "ins_l_tel": "الهاتف",
    "ins_l_wa": "واتساب",
    "ins_l_mail": "البريد الإلكتروني",
    "ins_opt": "(اختياري)",
    "ins_l_msg": "رسالة",
    "ins_ph_msg": "سؤال أو توضيح؟",
    "ins_consent": "أوافق على أن يتصل بي المركز بخصوص هذا التسجيل.",
    "ins_send": "إرسال التسجيل",
    "ins_sending": "جارٍ الإرسال...",
    "ins_err_req": "هذا الحقل إلزامي.",
    "ins_err_tel": "رقم غير صالح.",
    "ins_err_mail": "بريد إلكتروني غير صالح.",
    "ins_err_date": "تاريخ غير صالح.",
    "ins_err_consent": "يرجى تحديد هذه الخانة.",
    "ins_err_send": "فشل الإرسال. أعد المحاولة أو تواصل معنا عبر واتساب.",
    "ins_err_wait": "يرجى الانتظار بضع ثوانٍ قبل إرسال جديد.",
    "ins_ok_t": "تم إرسال التسجيل",
    "ins_ok_p": "شكرًا لك. سيتصل بك المركز قريبًا جدًا لتأكيد التسجيل.",
    "ins_ok_wa_t": "الخطوة الأخيرة",
    "ins_ok_wa_p": "رسالتك جاهزة على واتساب. يكفي إرسالها إلى المركز لإنهاء التسجيل.",
    "ins_ok_wa_b": "فتح واتساب",
    "ins_again": "تسجيل جديد",
    "ins_aside_t": "معلومات مفيدة",
    "ins_i1": "التسجيل وإعادة التسجيل: 5 000 فرنك.",
    "ins_i2": "350 000 فرنك في السنة على 3 أقساط: 120 000 و120 000 ثم 110 000 فرنك.",
    "ins_i3": "الإيواء والوجبات والتأمين و3 بزّات مدرسية مشمولة.",
    "ins_i4": "الدروس من الأحد إلى الخميس، والراحة يوم الجمعة والسبت.",
    "ins_contact_t": "هل لديك سؤال؟",
    "ins_contact_p": "راسلنا أو زرنا في حي غاه، جوغو."
  }
});

(function () {
  'use strict';
  var form = document.getElementById('insForm');
  if (!form) return;

  var errBox = document.getElementById('insErr');
  var okBox = document.getElementById('insOk');
  var okTitle = document.getElementById('insOkT');
  var okText = document.getElementById('insOkP');
  var okWa = document.getElementById('insOkWa');
  var btn = document.getElementById('insBtn');
  var started = Date.now();
  var LAST = 'alh_ins_last';

  var LABELS = {
    metier: { couture: 'Couture', savonnerie: 'Savonnerie', graphisme: 'Graphisme et vidéo', electricite: 'Électricité et solaire', elevage: 'Élevage et maraîchage', coiffure: 'Coiffure' },
    type: { nouvelle: 'Nouvelle inscription', reinscription: 'Réinscription' },
    sexe: { garcon: 'Garçon', fille: 'Fille' }
  };

  function t(k) { return ALH.i18n.t(k); }
  function val(n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; }

  function setBad(name, key) {
    var el = form.elements[name];
    if (!el) return;
    var box = el.closest('.fld') || el.closest('.check');
    if (!box) return;
    box.classList.add('bad');
    var e = box.querySelector('.err');
    if (e) e.setAttribute('data-i18n', key), e.textContent = t(key);
  }
  function clearBad() {
    form.querySelectorAll('.bad').forEach(function (n) { n.classList.remove('bad'); });
  }
  function showErr(key) {
    errBox.setAttribute('data-i18n', key);
    errBox.textContent = t(key);
    errBox.classList.add('show');
  }

  function validate() {
    var ok = true, first = null;
    function bad(n, k) { setBad(n, k); ok = false; if (!first) first = form.elements[n]; }
    ['nom', 'prenom', 'naissance', 'sexe', 'metier', 'type', 'parent', 'tel'].forEach(function (n) {
      if (!val(n)) bad(n, 'ins_err_req');
    });
    var d = val('naissance');
    if (d) {
      var dt = new Date(d), now = new Date();
      if (isNaN(dt.getTime()) || dt > now || dt.getFullYear() < 1990) bad('naissance', 'ins_err_date');
    }
    var phone = /^\+?[\d\s().-]{8,20}$/;
    if (val('tel') && !phone.test(val('tel'))) bad('tel', 'ins_err_tel');
    if (val('wa') && !phone.test(val('wa'))) bad('wa', 'ins_err_tel');
    if (val('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) bad('email', 'ins_err_mail');
    if (!form.elements.consent.checked) bad('consent', 'ins_err_consent');
    if (first && first.focus) first.focus();
    return ok;
  }

  function payload() {
    return {
      type: val('type'), nom: val('nom'), prenom: val('prenom'), naissance: val('naissance'),
      sexe: val('sexe'), metier: val('metier'), parent: val('parent'), tel: val('tel'),
      wa: val('wa'), email: val('email'), message: val('message'),
      lang: ALH.i18n.lang(), website: val('website')
    };
  }

  function waLink(p) {
    var lines = [
      'Bonjour, je souhaite inscrire un enfant à AL HASHIM.',
      'Type : ' + LABELS.type[p.type],
      'Élève : ' + p.nom + ' ' + p.prenom,
      'Naissance : ' + p.naissance,
      'Sexe : ' + LABELS.sexe[p.sexe],
      'Métier : ' + LABELS.metier[p.metier],
      'Parent ou tuteur : ' + p.parent,
      'Téléphone : ' + p.tel
    ];
    if (p.message) lines.push('Message : ' + p.message);
    return 'https://wa.me/' + ALH_WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function success(viaWa, link) {
    form.hidden = true;
    okBox.hidden = false;
    okTitle.setAttribute('data-i18n', viaWa ? 'ins_ok_wa_t' : 'ins_ok_t');
    okText.setAttribute('data-i18n', viaWa ? 'ins_ok_wa_p' : 'ins_ok_p');
    okTitle.textContent = t(viaWa ? 'ins_ok_wa_t' : 'ins_ok_t');
    okText.textContent = t(viaWa ? 'ins_ok_wa_p' : 'ins_ok_p');
    okWa.hidden = !viaWa;
    if (viaWa) okWa.href = link;
    okBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  form.addEventListener('input', function (e) {
    var box = e.target.closest('.fld, .check');
    if (box) box.classList.remove('bad');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.classList.remove('show');
    clearBad();
    if (!validate()) return;

    var p = payload();
    if (p.website) return success(false);

    var last = 0;
    try { last = parseInt(localStorage.getItem(LAST) || '0', 10); } catch (x) {}
    if (Date.now() - started < 3000 || Date.now() - last < 30000) return showErr('ins_err_wait');

    if (ALH_ENDPOINT.indexOf('http') !== 0) {
      try { localStorage.setItem(LAST, String(Date.now())); } catch (x) {}
      return success(true, waLink(p));
    }

    btn.disabled = true;
    btn.textContent = t('ins_sending');
    fetch(ALH_ENDPOINT, {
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
      showErr('ins_err_send');
    }).then(function () {
      btn.disabled = false;
      btn.textContent = t('ins_send');
    });
  });

  document.getElementById('insAgain').addEventListener('click', function () {
    form.reset();
    started = Date.now();
    okBox.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
