/* عزيز — portfolio interactions */
(function () {
  "use strict";

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ---------- year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var links = document.getElementById("navLinks");

  function onScrollNav() {
    if (nav) nav.classList.toggle("solid", window.scrollY > 40);
  }
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  if (burger) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  var rvs = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- showreel: HUD timecode + progress come from the video itself ---------- */
  var reel = document.getElementById("reel");
  var reelTime = document.getElementById("reelTime");
  var reelProg = document.getElementById("reelProg");

  function fmt(t) {
    var f = Math.floor((t % 1) * 24);
    var s = Math.floor(t);
    return "00:" + pad(Math.floor(s / 60)) + ":" + pad(s % 60) + ":" + pad(f);
  }

  function reelTick() {
    if (!reel) return;
    var d = reel.duration || 24;
    var t = reel.currentTime || 0;
    if (reelTime) reelTime.textContent = fmt(t);
    if (reelProg) reelProg.style.width = Math.min(100, (t / d) * 100) + "%";
  }

  if (reel) {
    reel.addEventListener("timeupdate", reelTick);
    reel.addEventListener("loadedmetadata", reelTick);
    var p = reel.play();
    if (p && typeof p.catch === "function") p.catch(function () { /* poster stays */ });
    reelTick();
  }

  /* ---------- craft stage switcher ---------- */
  var monitor = document.getElementById("monitor");
  var rows = Array.prototype.slice.call(document.querySelectorAll(".stage-row"));
  var monName = document.getElementById("monName");
  var monTc = document.getElementById("monTc");
  var monHint = document.getElementById("monHint");

  var STAGES = [
    { ar: "الفيرست كت", en: "First cut", hintAr: "قص → هيكل", hintEn: "trim → structure", tc: "00:00:04:12" },
    { ar: "الإيقاع", en: "Rhythm", hintAr: "نبض → تنفس", hintEn: "beat → breath", tc: "00:00:09:03" },
    { ar: "النص", en: "Type", hintAr: "يتقرأ في نص ثانية", hintEn: "readable in a blink", tc: "00:00:13:20" },
    { ar: "الجرافيك", en: "Graphics", hintAr: "يشرح، مش يزيّن", hintEn: "explain, don't decorate", tc: "00:00:17:08" },
    { ar: "الصوت", en: "Sound", hintAr: "تنضيف → ليفل → موازنة", hintEn: "clean → level → balance", tc: "00:00:20:16" },
    { ar: "الألوان", en: "Colour", hintAr: "تدرّج واحد للصورة", hintEn: "one grade, one look", tc: "00:00:23:11" }
  ];

  function setStage(idx) {
    if (!monitor || !STAGES[idx]) return;
    var lang = html.getAttribute("data-lang") || "ar";
    var k = lang === "en" ? "en" : "ar";
    monitor.setAttribute("data-stage", String(idx));
    if (monName) monName.textContent = STAGES[idx][k];
    if (monHint) monHint.textContent = STAGES[idx][lang === "en" ? "hintEn" : "hintAr"];
    if (monTc) monTc.textContent = STAGES[idx].tc;
    rows.forEach(function (r, i) { r.classList.toggle("on", i === idx); });
  }

  rows.forEach(function (row, i) {
    row.setAttribute("tabindex", "0");
    row.addEventListener("mouseenter", function () { setStage(i); });
    row.addEventListener("focus", function () { setStage(i); });
    row.addEventListener("click", function () { setStage(i); });
    row.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStage(i); }
    });
  });
  setStage(0);

  if ("IntersectionObserver" in window && rows.length) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var idx = rows.indexOf(en.target);
          if (idx > -1 && window.innerWidth < 1081) setStage(idx);
        }
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    rows.forEach(function (r) { sio.observe(r); });
  }

  /* ---------- language ---------- */
  var langBtn = document.getElementById("langBtn");

  function applyLang(lang) {
    html.setAttribute("data-lang", lang);
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "en" ? "ltr" : "rtl");

    document.querySelectorAll("[data-en]").forEach(function (el) {
      if (!el.dataset.ar) el.dataset.ar = el.innerHTML;
      el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.ar;
    });

    if (langBtn) langBtn.textContent = lang === "en" ? "ع" : "EN";
    document.title = lang === "en"
      ? "Aziz — Video editor & motion designer"
      : "عزيز — مونتير وموشن جرافيك";

    if (monitor) setStage(Number(monitor.getAttribute("data-stage")) || 0);
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      var next = (html.getAttribute("data-lang") || "ar") === "ar" ? "en" : "ar";
      applyLang(next);
      try { localStorage.setItem("aziz-lang", next); } catch (err) {}
    });
  }

  var saved = null;
  try { saved = localStorage.getItem("aziz-lang"); } catch (err) {}
  if (saved === "en") applyLang("en");
})();
