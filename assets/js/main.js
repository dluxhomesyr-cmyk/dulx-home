(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function waUrl(msg) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg); }
  window.dluxWaUrl = waUrl;

  if (!C) { // خطأ في ملف الإعدادات
    $$(".needs-config").forEach(function (e) { e.hidden = false; });
    return;
  }

  $$("[data-wa]").forEach(function (a) { a.href = waUrl(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-delivery]").forEach(function (e) { e.textContent = C.delivery; });

  // أيقونات عامة مرسومة خصيصاً للموقع (ليست الشعارات الرسمية للمنصات)
  var P = {
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    phone: '<path d="M7 3l3 5-2 2c1.5 3 3 4.500 6 6l2-2 5 3-2 4C10 21 3 14 3 5z"/>',
    spare: '<path d="M6 5l3 5-2 2c1.200 2.500 2.500 3.800 5 5l2-2 5 3-2 3C9 21 3 14 3 6z"/><path d="M17 3v7M13.500 6.500h7"/>',
    youtube: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
    tiktok: '<path d="M10 17V5l9-2v12"/><circle cx="7" cy="17" r="3"/><circle cx="16" cy="15" r="3"/>',
    instagram: '<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
    facebook: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-8 12-8 12 0M16 5a3 3 0 010 6M17 14c3 0 4 3 4 6"/>',
    telegram: '<path d="M3 11l18-8-5 18-4-7z"/><path d="M12 14l9-11"/>'
  };
  function icon(n) { return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + "</svg>"; }

  function link(cls, ic, label, href, extra, external) {
    var a = document.createElement("a");
    a.className = cls; a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = icon(ic) + '<span class="fab-text"><span></span></span>';
    var box = a.lastChild; box.firstChild.textContent = label;
    (extra || []).forEach(function (x) {
      var s = document.createElement("small"); s.textContent = x.text;
      if (x.ltr) s.dir = "ltr";
      box.appendChild(s);
    });
    return a;
  }

  var wrap = $("#fab"), btn = $("#fab-toggle"), menu = $("#fab-menu");
  menu.appendChild(link("fab-item fab-wa", "chat", "واتساب الأعمال: الطلب المباشر", waUrl("مرحباً Dlux Home، أريد الاستفسار."), null, true));
  var p = C.phones.primary, b = C.phones.backup;
  menu.appendChild(link("fab-item", "phone", "اتصال: الرقم الأساسي", "tel:" + p.tel, [{ text: p.display, ltr: true }]));
  menu.appendChild(link("fab-item fab-backup", "spare", "اتصال: الرقم الاحتياطي", "tel:" + b.tel, [{ text: b.display, ltr: true }, { text: b.note }]));
  var grid = document.createElement("div"); grid.className = "fab-grid";
  [["youtube", "يوتيوب"], ["tiktok", "تيك توك"], ["instagram", "إنستغرام"], ["facebook", "فيسبوك"], ["telegram", "تيليجرام"]].forEach(function (s) {
    var url = (C.social[s[0]] || "").trim();
    if (/^https:\/\//.test(url)) grid.appendChild(link("fab-social", s[0], s[1], url, null, true));
  });
  menu.appendChild(grid);

  function setOpen(open, refocus) {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    $("#fab-label").textContent = open ? "إغلاق" : "تواصل معنا";
    wrap.classList.toggle("open", open);
    if (!open && refocus) btn.focus();
  }
  wrap.hidden = false;
  btn.addEventListener("click", function () { setOpen(menu.hidden); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) setOpen(false, true); });
  document.addEventListener("click", function (e) { if (!menu.hidden && !wrap.contains(e.target)) setOpen(false); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  wrap.addEventListener("focusout", function (e) { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false); });

  var range = $("#ba-range");
  if (range) {
    var ba = $("#ba"); ba.classList.add("js");
    var upd = function () { $("#ba-before").style.clipPath = "inset(0 " + (100 - range.value) + "% 0 0)"; };
    range.addEventListener("input", upd); upd();
  }

  var contact = $("#contact-form");
  if (contact) {
    contact.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = contact.elements.namedItem("name").value.trim();
      var body = contact.elements.namedItem("message").value.trim();
      var status = $("#contact-status");
      if (!name || !body) { status.textContent = "اكتب اسمك ورسالتك."; return; }
      var url = waUrl("مرحباً Dlux Home، أنا " + name + ".\n" + body);
      status.textContent = "لم تُرسل بعد. اضغط «إرسال» داخل واتساب. ";
      var a = document.createElement("a");
      a.href = url; a.textContent = "إن لم يفتح واتساب اضغط هنا";
      status.appendChild(a);
      window.location.href = url;
    });
  }
})();
