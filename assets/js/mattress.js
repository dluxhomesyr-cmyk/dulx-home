(function () {
  "use strict";
  var form = document.getElementById("mattress-form");
  if (!form || !window.SITE_CONFIG) return;
  var $ = function (id) { return document.getElementById(id); };
  var summary = $("summary"), text = $("summary-text"), status = $("copy-status");

  // يحوّل الأرقام العربية والفارسية والفاصلة العربية إلى صيغة موحدة
  function normalize(v) {
    return String(v).trim()
      .replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x0660; })
      .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; })
      .replace(/[٫,،]/g, ".");
  }
  function setError(id, msg) {
    $(id).setAttribute("aria-invalid", msg ? "true" : "false");
    $(id + "-error").textContent = msg;
  }
  function validate() {
    var data = {}, first = null;
    [["length", "الطول"], ["width", "العرض"], ["height", "السماكة"]].forEach(function (f) {
      var v = normalize($(f[0]).value);
      var ok = /^\d+(\.\d+)?$/.test(v) && Number(v) > 0;
      setError(f[0], ok ? "" : "أدخل " + f[1] + " رقماً أكبر من صفر.");
      if (!ok && !first) first = f[0];
      data[f[0]] = ok ? Number(v) : v;
    });
    [["users", "اختر عدد المستخدمين."], ["area", "اكتب منطقتك."]].forEach(function (f) {
      var v = $(f[0]).value.trim();
      setError(f[0], v ? "" : f[1]);
      if (!v && !first) first = f[0];
      data[f[0]] = v;
    });
    data.firmness = $("firmness").value;
    data.notes = $("notes").value.trim();
    if (first) { $(first).focus(); return null; }
    return data;
  }
  function message(d) {
    var l = ["مرحباً Dlux Home، أريد تفصيل فرشة:",
      "📏 الطول: " + d.length + " سم",
      "↔️ العرض: " + d.width + " سم",
      "↕️ السماكة: " + d.height + " سم",
      "🛏️ القساوة المفضلة: " + d.firmness,
      "👥 المستخدمون: " + d.users,
      "📍 المنطقة: " + d.area];
    if (d.notes) l.push("📝 ملاحظات: " + d.notes);
    return l.join("\n");
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = validate();
    if (!d) return;
    var msg = message(d);
    text.value = msg;
    $("send-wa").href = window.dluxWaUrl(msg);
    status.textContent = "";
    form.hidden = true; summary.hidden = false;
    $("summary-title").focus();
  });
  $("edit").addEventListener("click", function () { summary.hidden = true; form.hidden = false; $("length").focus(); });
  $("copy").addEventListener("click", function () {
    function manual() { text.focus(); text.select(); status.textContent = "تعذر النسخ التلقائي. النص محدد، انسخه يدوياً."; }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(text.value).then(function () { status.textContent = "تم نسخ الرسالة."; }, manual);
  });
  $("wa-number").textContent = "+" + window.SITE_CONFIG.whatsapp;
  form.querySelector("[type=submit]").disabled = false;
})();
