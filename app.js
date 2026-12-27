/* تركات الفيزيا — التطبيق */
(function () {
  "use strict";

  var DATA = window.DATA;
  var KEY_READ = "tp_read_v1", KEY_QUIZ = "tp_quiz_v1";
  var read = load(KEY_READ, {});
  var quizBest = load(KEY_QUIZ, {});
  var quizState = null;
  var LETTERS = ["أ", "ب", "ج", "د"];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };
  /* stops a Latin/number run from swallowing the sentence's full stop in RTL */
  var bidi = function (s) {
    return String(s).replace(/([A-Za-z0-9])\s*\.\s+/g, "$1" + String.fromCharCode(0x200f) + ". ");
  };

  var ICONS = {
    ch1: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h5l2-6 3 12 2-6h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ch2: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v8a5 5 0 0 0 10 0V4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M7 8h10M7 12h10" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    ch3: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c3-6 6-6 9 0s6 6 9 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    ch4: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4 18h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    ch5: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><ellipse cx="12" cy="12" rx="10" ry="4.2" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4.2" fill="none" stroke="currentColor" stroke-width="1.5" transform="rotate(60 12 12)"/></svg>'
  };

  function load(k, d) {
    try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; }
  }
  function save(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function chapterById(id) {
    for (var i = 0; i < DATA.chapters.length; i++) if (DATA.chapters[i].id === id) return DATA.chapters[i];
    return null;
  }
  function liveChapters() {
    return DATA.chapters.filter(function (c) { return c.status === "live"; });
  }
  function allTricks() {
    var out = [];
    liveChapters().forEach(function (c) { c.tricks.forEach(function (t) { out.push(t); }); });
    return out;
  }
  function readCount(ch) {
    return ch.tricks.filter(function (t) { return read[t.id]; }).length;
  }
  function bar(el, done, total) {
    if (el) el.style.width = total ? Math.round(done / total * 100) + "%" : "0%";
  }
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  function ord(num) {
    var n = String(num).replace(/[٠-٩]/g, function (d) { return AR_DIGITS.indexOf(d); });
    return parseInt(n, 10) || 99;
  }
  function sortedChapters() {
    return DATA.chapters.slice().sort(function (a, b) { return ord(a.num) - ord(b.num); });
  }
  function figHTML(id) {
    if (!window.figureFor) return "";
    var svg = window.figureFor(id);
    return svg ? '<div class="fig">' + svg + "</div>" : "";
  }

  /* ---------- home ---------- */
  function renderHome() {
    var tricks = allTricks();
    var done = tricks.filter(function (t) { return read[t.id]; }).length;
    var questions = 0;
    liveChapters().forEach(function (c) { questions += c.quiz.length; });
    $("kpis").innerHTML =
      '<span class="kpi">' + liveChapters().length + " أبواب</span>" +
      '<span class="kpi">' + tricks.length + " تركة</span>" +
      '<span class="kpi">' + questions + " سؤال امتحان</span>";
    bar($("homeBar"), done, tricks.length);
    $("homeProgress").textContent = done
      ? "خلصت " + done + " من " + tricks.length + " تركة."
      : "لسه ما بدأتش — افتح أي باب وابدأ من أول تركة.";

    var host = $("chapters");
    host.innerHTML = "";
    sortedChapters().forEach(function (c) {
      var b = document.createElement("button");
      b.className = "chapter";
      var badge = c.status === "live"
        ? '<span class="pill">متاح · ' + c.tricks.length + " تركة</span>"
        : '<span class="pill soon">قريبًا</span>';
      var best = quizBest[c.id] ? '<span class="pill warn">أفضل نتيجة ' + quizBest[c.id].score + "/" + quizBest[c.id].total + "</span>" : "";
      var prog = c.status === "live" ? '<div class="bar"><i style="width:' + Math.round(readCount(c) / c.tricks.length * 100) + '%"></i></div>' : "";
      b.innerHTML =
        '<div class="top"><span class="chip">' + c.num + "</span>" +
        '<div class="grow"><h3>' + esc(c.title) + "</h3>" +
        '<p class="muted" style="margin:2px 0 0">' + esc(c.sub || "") + "</p></div>" +
        '<span class="ico">' + (ICONS[c.id] || "") + "</span></div>" +
        prog +
        '<div class="meta">' + badge + best +
        '<span class="muted">' + (c.status === "live" ? readCount(c) + "/" + c.tricks.length + " متعلم عليها" : "هينزل بعد كده") + "</span></div>";
      if (c.status === "live") b.onclick = function () { location.hash = "#/" + c.id; };
      else b.disabled = true;
      host.appendChild(b);
    });
  }

  /* ---------- chapter ---------- */
  function trickHTML(t, i) {
    var ex = t.ex || {};
    var steps = (ex.steps || []).map(function (s) { return "<li>" + s + "</li>"; }).join("");
    return '<article class="trick" id="' + t.id + '">' +
      '<div class="head"><span class="idx">' + (i + 1) + "</span>" +
      '<h3 class="grow">' + esc(t.title) + "</h3></div>" +
      figHTML(t.id) +
      '<div class="rule">' + t.rule + "</div>" +
      '<p class="when"><b>امتى تستخدمها:</b> ' + t.when + "</p>" +
      '<div class="ex"><b>مثال محلول</b><p style="margin:6px 0 0">' + ex.q + "</p>" +
      "<ol>" + steps + "</ol>" +
      (ex.a ? '<p class="ans">الإجابة: <bdi>' + ex.a + "</bdi></p>" : "") + "</div>" +
      '<div class="mis"><b>الغلطة الشائعة:</b> ' + t.mis + "</div>" +
      (t.check ? '<div class="q" data-check><p style="margin:0"><b>سؤال سريع:</b> ' + t.check.q + "</p>" +
        '<button type="button" data-reveal>اعرض الإجابة</button>' +
        '<div class="a">' + t.check.a + "</div></div>" : "") +
      '<button type="button" class="markbtn' + (read[t.id] ? " on" : "") + '" data-mark="' + t.id + '">' +
      (read[t.id] ? "✓ متعلم عليها — شيل العلامة" : "علّمها كمراجعة") + "</button>" +
      "</article>";
  }

  function renderChapter(ch) {
    $("chTitle").textContent = "الفصل " + ch.num + ": " + ch.title;
    $("chSub").textContent = ch.sub || "";
    var done = readCount(ch);
    bar($("chBar"), done, ch.tricks.length);
    var txt = "خلصت " + done + " من " + ch.tricks.length + " تركة في الباب ده.";
    var best = quizBest[ch.id];
    if (best) txt += " · أفضل نتيجة " + best.score + "/" + best.total;
    $("chProgress").textContent = txt;
    drawTricks(ch, $("search").value);
    $("startQuiz").textContent = "اختبر نفسك في الباب (" + ch.quiz.length + " سؤال)";
    $("startQuiz").onclick = function () { location.hash = "#/" + ch.id + "/quiz"; };
  }

  function drawTricks(ch, q) {
    var host = $("tricks");
    var needle = (q || "").trim();
    var list = ch.tricks.map(function (t, i) { return { t: t, i: i }; });
    if (needle) {
      list = list.filter(function (o) {
        var hay = [o.t.title, o.t.rule, o.t.when, o.t.mis, (o.t.ex || {}).q, (o.t.ex || {}).a].join(" ");
        return hay.indexOf(needle) !== -1;
      });
    }
    host.innerHTML = list.length
      ? list.map(function (o) { return trickHTML(o.t, o.i); }).join("")
      : '<div class="card"><p>مفيش تركة فيها «' + esc(needle) + "». جرّب كلمة تانية زي «مجزئ» أو «لولب».</p></div>";
  }

  /* ---------- quiz ---------- */
  function shuffle(a) {
    for (var j = a.length - 1; j > 0; j--) {
      var t = Math.floor(Math.random() * (j + 1));
      var tmp = a[j]; a[j] = a[t]; a[t] = tmp;
    }
    return a;
  }

  /* options are shuffled on every attempt, so a chapter whose data happens to
     keep the right answer first cannot be aced by always picking أ */
  function optionOrder(q) {
    var idx = [];
    for (var k = 0; k < q.opts.length; k++) idx.push(k);
    return shuffle(idx);
  }

  function renderQuiz(ch) {
    quizState = { ch: ch, i: 0, answers: [], answered: false, order: ch.quiz.map(optionOrder) };
    drawQuestion();
  }

  function drawQuestion() {
    var ch = quizState.ch, i = quizState.i, item = ch.quiz[i], host = $("quiz");
    var ord = quizState.order[i];
    var opts = ord.map(function (k, pos) {
      return '<button type="button" class="opt" data-opt="' + k + '"><span class="k">' + LETTERS[pos] + "</span><span dir=\"auto\">" + esc(item.opts[k]) + "</span></button>";
    }).join("");
    host.innerHTML =
      '<div class="card"><div class="qhead"><span class="num">سؤال ' + (i + 1) + " من " + ch.quiz.length + '</span></div>' +
      '<div class="bar"><i style="width:' + Math.round((i + 1) / ch.quiz.length * 100) + '%"></i></div></div>' +
      '<div class="card"><p style="font-weight:700; font-size:17px">' + bidi(esc(item.q)) + "</p>" + opts + '<div id="fb"></div></div>';
    Array.prototype.forEach.call(host.querySelectorAll("[data-opt]"), function (b) {
      b.onclick = function () { answer(parseInt(b.getAttribute("data-opt"), 10)); };
    });
  }

  function answer(k) {
    if (quizState.answered) return;
    quizState.answered = true;
    var ch = quizState.ch, item = ch.quiz[quizState.i];
    var ok = k === item.c;
    quizState.answers.push({ q: item, picked: k, ok: ok });
    var btns = $("quiz").querySelectorAll("[data-opt]");
    Array.prototype.forEach.call(btns, function (b) {
      var idx = parseInt(b.getAttribute("data-opt"), 10);
      b.disabled = true;
      if (idx === item.c) b.classList.add("right");
      else if (idx === k) b.classList.add("wrong");
    });
    var trick = ch.tricks.filter(function (t) { return t.id === item.t; })[0];
    var last = quizState.i === ch.quiz.length - 1;
    $("fb").innerHTML =
      '<div class="why ' + (ok ? "ok" : "no") + '"><b>' + (ok ? "صح ✓" : "غلط ✗") + "</b> <bdi>" + esc(item.why) + "</bdi>" +
      (trick ? ' <button type="button" class="link" data-goto="' + trick.id + '">راجع التركة</button>' : "") +
      "</div>" +
      '<button type="button" class="cta" id="nextQ">' + (last ? "شوف النتيجة" : "السؤال اللي بعده") + "</button>";
    $("nextQ").onclick = function () {
      if (last) finishQuiz(); else { quizState.i++; quizState.answered = false; drawQuestion(); }
    };
    var g = $("fb").querySelector("[data-goto]");
    if (g) g.onclick = function () { goTrick(ch, g.getAttribute("data-goto")); };
  }

  function goTrick(ch, id) {
    location.hash = "#/" + ch.id;
    setTimeout(function () {
      var el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function ring(score, total) {
    var r = 30, c = 2 * Math.PI * r, on = total ? c * score / total : 0;
    return '<svg class="ring" viewBox="0 0 74 74" aria-hidden="true">' +
      '<circle cx="37" cy="37" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="8"/>' +
      '<circle cx="37" cy="37" r="' + r + '" fill="none" stroke="var(--brand)" stroke-width="8" stroke-linecap="round" ' +
      'stroke-dasharray="' + on.toFixed(1) + " " + (c - on).toFixed(1) + '" transform="rotate(-90 37 37)"/></svg>';
  }

  function finishQuiz() {
    var ch = quizState.ch;
    var score = quizState.answers.filter(function (a) { return a.ok; }).length;
    var total = ch.quiz.length;
    var prev = quizBest[ch.id];
    if (!prev || score > prev.score) { quizBest[ch.id] = { score: score, total: total }; save(KEY_QUIZ, quizBest); }
    var missed = quizState.answers.filter(function (a) { return !a.ok; });
    var missHTML = missed.length
      ? missed.map(function (a) {
          var t = ch.tricks.filter(function (x) { return x.id === a.q.t; })[0];
          return '<div class="miss"><b>' + bidi(esc(a.q.q)) + '</b><br>الإجابة الصح: <bdi>' + esc(a.q.opts[a.q.c]) +
            "</bdi><br><bdi>" + esc(a.q.why) + "</bdi>" +
            (t ? '<br><button type="button" class="link" data-goto="' + t.id + '">راجع التركة: ' + esc(t.title) + "</button>" : "") + "</div>";
        }).join("")
      : '<p class="muted">مفيش ولا غلطة. الباب ده تمام.</p>';
    $("quiz").innerHTML =
      '<div class="card"><h2>نتيجتك في الفصل ' + ch.num + "</h2>" +
      '<div class="score">' + ring(score, total) +
      '<div><div class="big"><bdi dir="ltr">' + score + " / " + total + "</bdi></div>" +
      '<p class="muted" style="margin:2px 0 0">' + (score === total ? "كامل — تمام." : "راجع اللي تحت.") + "</p></div></div>" +
      '<button type="button" class="cta" id="again">أعد الامتحان</button>' +
      '<button type="button" class="cta ghost" id="backCh">ارجع للباب</button></div>' +
      '<div class="card"><h3 style="margin-bottom:8px">اللي محتاج مراجعة</h3>' + missHTML + "</div>";
    $("again").onclick = function () { renderQuiz(ch); };
    $("backCh").onclick = function () { location.hash = "#/" + ch.id; };
    Array.prototype.forEach.call($("quiz").querySelectorAll("[data-goto]"), function (b) {
      b.onclick = function () { goTrick(ch, b.getAttribute("data-goto")); };
    });
  }

  /* ---------- routing ---------- */
  function route() {
    var h = (location.hash || "#/").replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    $("view-home").hidden = true;
    $("view-chapter").hidden = true;
    $("view-quiz").hidden = true;
    $("backBtn").hidden = parts.length === 0;
    window.scrollTo(0, 0);

    if (parts.length === 0) {
      $("view-home").hidden = false;
      $("crumb").textContent = "تالتة ثانوي · يا هندسة";
      renderHome();
      return;
    }
    var ch = chapterById(parts[0]);
    if (!ch || ch.status !== "live") { location.hash = "#/"; return; }
    if (parts[1] === "quiz") {
      $("view-quiz").hidden = false;
      $("crumb").textContent = "الفصل " + ch.num + " · امتحان الباب";
      renderQuiz(ch);
    } else {
      $("view-chapter").hidden = false;
      $("crumb").textContent = "الفصل " + ch.num + " · " + ch.tricks.length + " تركة";
      $("search").value = "";
      renderChapter(ch);
    }
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var rv = e.target.closest("[data-reveal]");
    if (rv) {
      var box = rv.closest("[data-check]");
      box.classList.toggle("open");
      rv.textContent = box.classList.contains("open") ? "اقفل الإجابة" : "اعرض الإجابة";
      return;
    }
    var mk = e.target.closest("[data-mark]");
    if (mk) {
      var id = mk.getAttribute("data-mark");
      if (read[id]) delete read[id]; else read[id] = 1;
      save(KEY_READ, read);
      var ch = chapterById((location.hash.replace(/^#\/?/, "").split("/")[0]) || "");
      if (ch) renderChapter(ch);
      return;
    }
  });

  $("backBtn").onclick = function () {
    var parts = (location.hash || "#/").replace(/^#\/?/, "").split("/").filter(Boolean);
    if (parts.length > 1) location.hash = "#/" + parts[0];
    else location.hash = "#/";
  };

  var searchTimer = null;
  $("search").addEventListener("input", function () {
    clearTimeout(searchTimer);
    var v = this.value;
    searchTimer = setTimeout(function () {
      var ch = chapterById((location.hash.replace(/^#\/?/, "").split("/")[0]) || "");
      if (ch) drawTricks(ch, v);
    }, 120);
  });

  window.addEventListener("hashchange", route);
  route();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
