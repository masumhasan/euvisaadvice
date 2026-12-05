/* EU Visa Advice — course app -------------------------------------------- */
(function () {
  "use strict";

  var MODULES = (window.COURSE_A || []).concat(window.COURSE_B || []);
  var LESSONS = [];
  MODULES.forEach(function (m) {
    m.lessons.forEach(function (l) { LESSONS.push({ m: m, l: l }); });
  });

  var DISCLAIMER =
    '<b>General information only.</b> EU Visa Advice provides consulting and general information on ' +
    'German and EU immigration procedures. This course is not individual legal advice, does not create ' +
    'an attorney–client relationship and cannot replace advice on your specific case. Rules, fees, ' +
    'processing times and portal features differ by mission and change frequently — always verify on the ' +
    'website of the mission responsible for you before you act.';

  /* ---------- progress (in-memory; the preview iframe blocks web storage) ---------- */
  var state = { done: {}, checks: {} };
  function save() { /* no-op: progress lives for the session only */ }

  var el = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

  /* ---------- icons ---------- */
  var ICON = {
    chev: '<svg class="mod__chev" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>',
    tick: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.2 5 8.6l4.5-5"/></svg>',
    warn: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M10 2.6 18.2 17H1.8L10 2.6Z"/><path d="M10 8v4"/><circle cx="10" cy="14.6" r=".9" fill="currentColor" stroke="none"/></svg>',
    play: '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.4v9.2a.6.6 0 0 0 .92.5l7-4.6a.6.6 0 0 0 0-1l-7-4.6a.6.6 0 0 0-.92.5Z"/></svg>',
    pause: '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3" width="3.2" height="10" rx="1"/><rect x="8.8" y="3" width="3.2" height="10" rx="1"/></svg>',
    arrowL: '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.5 5 7.5l4 4"/></svg>',
    arrowR: '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 3.5 4 4-4 4"/></svg>'
  };

  /* ---------- progress helpers ---------- */
  function totalLessons() { return LESSONS.length; }
  function doneCount() { return Object.keys(state.done).filter(function (k) { return state.done[k]; }).length; }
  function moduleDone(m) { return m.lessons.every(function (l) { return state.done[l.id]; }); }

  function paintProgress() {
    var d = doneCount(), t = totalLessons();
    el("progRing").style.setProperty("--v", t ? Math.round((d / t) * 100) : 0);
    el("progText").textContent = d + " of " + t + " lessons";
  }

  /* ---------- sidebar ---------- */
  function buildNav() {
    var html = MODULES.map(function (m) {
      var lis = m.lessons.map(function (l) {
        return '<button class="lsn" data-go="' + l.id + '" id="nav-' + l.id + '">' +
          '<span class="lsn__dot"></span><span>' + esc(l.title) + "</span></button>";
      }).join("");
      var quizBtn = m.quiz && m.quiz.length
        ? '<button class="lsn" data-go="' + m.id + '-quiz" id="nav-' + m.id + '-quiz">' +
          '<span class="lsn__dot"></span><span>Module check · ' + m.quiz.length + " questions</span></button>"
        : "";
      return '<div class="mod" id="mod-' + m.id + '">' +
        '<button class="mod__head" data-mod="' + m.id + '">' +
          '<span class="mod__num">' + esc(m.number) + "</span>" +
          '<span class="mod__title">' + esc(m.title) + "</span>" + ICON.chev +
        "</button>" +
        '<div class="mod__list"><div>' + lis + quizBtn + "</div></div>" +
        "</div>";
    }).join("");
    el("nav").innerHTML = html;
  }

  function paintNav(activeId, activeModId) {
    MODULES.forEach(function (m) {
      var node = el("mod-" + m.id);
      node.classList.toggle("is-open", m.id === activeModId);
      node.classList.toggle("is-active", m.id === activeModId);
      node.classList.toggle("is-done", moduleDone(m));
      m.lessons.forEach(function (l) {
        var b = el("nav-" + l.id);
        b.classList.toggle("is-active", l.id === activeId);
        b.classList.toggle("is-done", !!state.done[l.id]);
      });
      var q = el("nav-" + m.id + "-quiz");
      if (q) q.classList.toggle("is-active", activeId === m.id + "-quiz");
    });
    paintProgress();
  }

  /* ---------- views ---------- */
  function homeView() {
    var cards = MODULES.map(function (m) {
      return '<button class="card reveal" data-go="' + m.lessons[0].id + '">' +
        '<span class="card__num">' + esc(m.number) + "</span>" +
        '<span class="card__title">' + esc(m.title) + "</span>" +
        '<span class="card__meta">' + m.lessons.length + " lessons · " + m.minutes + " min</span>" +
        "<p>" + esc(m.promise) + "</p></button>";
    }).join("");

    return '<section class="hero">' +
      '<span class="eyebrow">Self-paced course · 27 lessons</span>' +
      "<h1>The German<br>National Visa <em>Playbook</em></h1>" +
      '<p class="lede">From the Consular Services Portal to the day your residence permit is in your hand — ' +
      "the sequence, the deadlines and the mistakes that quietly cost people months.</p>" +
      '<div class="hero__cta">' +
        '<button class="btn btn--primary" data-go="' + LESSONS[0].l.id + '">Start module 00 ' + ICON.arrowR + "</button>" +
        '<a class="btn btn--ghost" href="#curriculum" style="border-bottom:1px solid rgba(255,255,255,.18)">See the curriculum</a>' +
      "</div>" +
      '<div class="hero__meta">' +
        '<span class="stat"><b>' + MODULES.length + '</b><span>Modules</span></span>' +
        '<span class="stat"><b>' + totalLessons() + '</b><span>Lessons</span></span>' +
        '<span class="stat"><b>' + MODULES.reduce(function (a, m) { return a + m.minutes; }, 0) + '</b><span>Minutes</span></span>' +
        '<span class="stat"><b>2026</b><span>Legal status</span></span>' +
      "</div></section>" +

      '<section class="wrap" id="curriculum">' +
        '<div class="yellow-bar" style="margin-left:0"></div>' +
        "<h3 style=\"margin-top:0\">What you will be able to do</h3>" +
        '<ul class="points reveal">' +
          "<li>Read the actual chain of decision-makers behind your file — mission, external service provider, immigration office, Federal Employment Agency — and know which one is holding it.</li>" +
          "<li>Register, file and submit through the Consular Services Portal without the errors that make an application legally ineffective.</li>" +
          "<li>Assemble a document file that survives a formal completeness check the first time.</li>" +
          "<li>Act correctly when the file stalls, when a document is questioned, or when the visa is refused.</li>" +
        "</ul>" +
        '<h3>Curriculum</h3>' +
        '<div class="grid-cards">' + cards + "</div>" +
        '<div class="cta-band reveal">' +
          '<div class="yellow-bar"></div>' +
          "<h3>Take the first module now</h3>" +
          "<p>Module 00 explains the machinery — 22 minutes, and everything after it makes sense.</p>" +
          '<button class="btn btn--primary" data-go="' + LESSONS[0].l.id + '">Begin ' + ICON.arrowR + "</button>" +
        "</div>" +
        '<p class="disclaimer">' + DISCLAIMER + "</p>" +
        '<p class="disclaimer" style="border-style:solid;text-align:center">www.euvisaadvice.com</p>' +
      "</section>";
  }

  function lessonView(idx) {
    var m = LESSONS[idx].m, l = LESSONS[idx].l;
    var n = m.lessons.indexOf(l) + 1;

    var audio = '<div class="audio" data-audio="audio/' + l.id + '.mp3">' +
      '<button class="audio__btn" aria-label="Play narration">' + ICON.play + "</button>" +
      '<span class="audio__body"><b>Listen to this lesson</b>' +
      "<span>Narrated walkthrough · available for module 00 in this preview</span></span>" +
      '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>';

    var points = '<ul class="points">' + l.points.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>";

    var mistake = '<div class="mistake reveal">' + ICON.warn +
      "<div><h4>The mistake that costs people months</h4><p>" + l.mistake + "</p></div></div>";

    var checks = '<h3>Do this before you move on</h3><ul class="checks">' +
      l.checklist.map(function (c, i) {
        var k = l.id + ":" + i, on = state.checks[k] ? " on" : "";
        return '<li><button class="check' + on + '" data-check="' + k + '">' +
          '<span class="check__box">' + ICON.tick + "</span><span>" + c + "</span></button></li>";
      }).join("") + "</ul>";

    var sources = l.sources && l.sources.length
      ? '<div class="sources reveal"><h4>Sources for this lesson</h4><ol>' +
        l.sources.map(function (s) {
          return "<li>" + esc(s[0]) + ' — <a href="' + s[1] + '" target="_blank" rel="noopener">' + s[1] + "</a></li>";
        }).join("") + "</ol></div>"
      : "";

    return '<article class="wrap">' +
      '<p class="crumb"><b>Module ' + esc(m.number) + "</b> · " + esc(m.title) + " · Lesson " + n + " of " + m.lessons.length + "</p>" +
      "<h2>" + esc(l.title) + "</h2>" +
      audio +
      '<p class="hook">' + l.hook + "</p>" +
      points + mistake + checks + sources +
      '<p class="disclaimer">' + DISCLAIMER + "</p>" +
      pager(idx) +
      "</article>";
  }

  function quizView(m) {
    var qs = m.quiz.map(function (q, i) {
      var opts = q.a.map(function (a, j) {
        return '<button class="opt" data-q="' + m.id + ":" + i + '" data-i="' + j + '">' +
          '<span class="opt__k">' + "ABC".charAt(j) + "</span><span>" + esc(a) + "</span></button>";
      }).join("");
      return '<div class="quiz reveal" id="q-' + m.id + "-" + i + '" data-correct="' + q.correct + '">' +
        '<p class="quiz__q">' + (i + 1) + ". " + esc(q.q) + "</p>" +
        '<div class="opts">' + opts + "</div>" +
        '<p class="why">' + esc(q.why) + "</p></div>";
    }).join("");

    var next = MODULES.indexOf(m) + 1;
    var nextBtn = next < MODULES.length
      ? '<button class="btn btn--primary" data-go="' + MODULES[next].lessons[0].id + '">Module ' + esc(MODULES[next].number) + " " + ICON.arrowR + "</button>"
      : '<button class="btn btn--primary" data-go="home">Back to the curriculum ' + ICON.arrowR + "</button>";

    return '<article class="wrap">' +
      '<p class="crumb"><b>Module ' + esc(m.number) + "</b> · Module check</p>" +
      "<h2>Check yourself: " + esc(m.title) + "</h2>" +
      '<p class="hook">Three questions. Every answer comes with the reason, so a wrong pick is worth more than a right one.</p>' +
      qs +
      '<p class="disclaimer">' + DISCLAIMER + "</p>" +
      '<div class="pager">' +
        '<button class="btn btn--ghost" data-go="' + m.lessons[m.lessons.length - 1].id + '">' + ICON.arrowL + " Previous</button>" +
        nextBtn +
      "</div></article>";
  }

  function pager(idx) {
    var m = LESSONS[idx].m, l = LESSONS[idx].l;
    var isLast = m.lessons.indexOf(l) === m.lessons.length - 1;
    var prev = idx > 0
      ? '<button class="btn btn--ghost" data-go="' + LESSONS[idx - 1].l.id + '">' + ICON.arrowL + " Previous</button>"
      : '<button class="btn btn--ghost" data-go="home">' + ICON.arrowL + " Overview</button>";
    var nextTarget = isLast && m.quiz && m.quiz.length
      ? m.id + "-quiz"
      : (idx + 1 < LESSONS.length ? LESSONS[idx + 1].l.id : "home");
    var nextLabel = isLast && m.quiz && m.quiz.length ? "Module check" : "Mark done & continue";
    return '<div class="pager"><span style="flex:1;display:flex">' + prev + "</span>" +
      '<button class="btn btn--primary" data-go="' + nextTarget + '" data-done="' + l.id + '">' + nextLabel + " " + ICON.arrowR + "</button></div>";
  }

  /* ---------- routing ---------- */
  function render() {
    var hash = (location.hash || "#/").replace(/^#\/?/, "");
    var main = el("main");

    if (!hash || hash === "home") {
      main.innerHTML = homeView();
      paintNav(null, null);
    } else if (/-quiz$/.test(hash)) {
      var mid = hash.replace(/-quiz$/, "");
      var mod = MODULES.filter(function (m) { return m.id === mid; })[0];
      if (!mod) { location.hash = "#/"; return; }
      main.innerHTML = quizView(mod);
      paintNav(hash, mod.id);
    } else {
      var idx = -1;
      LESSONS.forEach(function (x, i) { if (x.l.id === hash) idx = i; });
      if (idx < 0) { location.hash = "#/"; return; }
      main.innerHTML = lessonView(idx);
      paintNav(hash, LESSONS[idx].m.id);
    }

    document.body.classList.remove("nav-open");
    el("navToggle").setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    main.focus({ preventScroll: true });
    observeReveals();
  }

  /* ---------- reveal ---------- */
  var io = null;
  function observeReveals() {
    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add("in"); });
      return;
    }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (e.isIntersecting) {
          setTimeout(function () { e.target.classList.add("in"); }, i * 60);
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(nodes, function (n) { io.observe(n); });
  }

  /* ---------- audio ---------- */
  var player = new Audio();
  var activeBox = null;
  function stopAudio() {
    player.pause();
    if (activeBox) {
      activeBox.classList.remove("playing");
      activeBox.querySelector(".audio__btn").innerHTML = ICON.play;
      activeBox = null;
    }
  }
  player.addEventListener("ended", stopAudio);
  player.addEventListener("error", function () {
    if (activeBox) {
      activeBox.querySelector(".audio__body span").textContent =
        "Narration for this lesson is not part of the preview yet.";
      stopAudio();
    }
  });

  function toggleAudio(box) {
    if (activeBox === box) { stopAudio(); return; }
    stopAudio();
    activeBox = box;
    box.classList.add("playing");
    box.querySelector(".audio__btn").innerHTML = ICON.pause;
    player.src = box.getAttribute("data-audio");
    player.play().catch(function () {
      box.querySelector(".audio__body span").textContent =
        "Narration for this lesson is not part of the preview yet.";
      stopAudio();
    });
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-go],[data-check],[data-mod],[data-q],.audio__btn") : null;
    if (!t) return;

    if (t.classList.contains("audio__btn")) { toggleAudio(t.parentElement); return; }

    if (t.hasAttribute("data-mod")) {
      var node = el("mod-" + t.getAttribute("data-mod"));
      node.classList.toggle("is-open");
      return;
    }

    if (t.hasAttribute("data-check")) {
      var k = t.getAttribute("data-check");
      state.checks[k] = !state.checks[k];
      t.classList.toggle("on", state.checks[k]);
      save();
      return;
    }

    if (t.hasAttribute("data-q")) {
      var box = t.closest(".quiz");
      if (box.classList.contains("answered")) return;
      box.classList.add("answered");
      var correct = parseInt(box.getAttribute("data-correct"), 10);
      var picked = parseInt(t.getAttribute("data-i"), 10);
      Array.prototype.forEach.call(box.querySelectorAll(".opt"), function (o, j) {
        o.disabled = true;
        if (j === correct) o.classList.add("correct");
        else if (j === picked) o.classList.add("wrong");
      });
      box.querySelector(".why").classList.add("show");
      return;
    }

    if (t.hasAttribute("data-go")) {
      stopAudio();
      var d = t.getAttribute("data-done");
      if (d) { state.done[d] = true; save(); }
      var go = t.getAttribute("data-go");
      location.hash = go === "home" ? "#/" : "#/" + go;
      if (go === (location.hash || "").replace(/^#\/?/, "")) render();
      return;
    }
  });

  el("navToggle").addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });
  el("scrim").hidden = false;
  el("scrim").addEventListener("click", function () {
    document.body.classList.remove("nav-open");
    el("navToggle").setAttribute("aria-expanded", "false");
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { document.body.classList.remove("nav-open"); stopAudio(); }
  });

  document.addEventListener("mousemove", function (e) {
    var c = e.target.closest ? e.target.closest(".card") : null;
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  });

  window.addEventListener("hashchange", render);

  buildNav();
  render();
})();
