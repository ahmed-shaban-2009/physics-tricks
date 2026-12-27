/* تركات الفيزيا — التطبيق */
(function () {
  "use strict";

  var DATA = window.DATA;
  var KEY_READ = "tp_read_v1", KEY_QUIZ = "tp_quiz_v1";
  var read = load(KEY_READ, {});
  var quizBest = load(KEY_QUIZ, {});
  var quizState = null;

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
    el.style.width = total ? Math.round(done / total * 100) + "%" : "0%";
  }

  /* ---------- home ---------- */
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  function ord(num) {
    var n = String(num).replace(/[٠-٩]/g, function (d) { return AR_DIGITS.indexOf(d); });
    return parseInt(n, 10) || 99;
  }
  function sortedChapters() {
    return DATA.chapters.slice().sort(function (a, b) { return ord(a.num) - ord(b.num); });
  }

  function renderHome() {
    var tricks = allTricks();
    var done = tricks.filter(function (t) { return read[t.id]; }).length;
    bar($("homeBar"), done, tricks.length);
    $("homeProgress").textContent = done
      ? "خلصت " + done + " من " + tricks.length + " تركة."
      : "لسه ما بدأتش — افتح الباب التاني وابدأ من أول تركة.";

    var host = $("chapters");
    host.innerHTML = "";
    sortedChapters().forEach(function (c) {
      var b = document.createElement("button");
      b.className = "chapter";
      var badge = c.status === "live"
        ? '<span class="badge">متاح · ' + c.tricks.length + " تركة</span>"
        : '<span class="badge soon">قريبًا</span>';
      var best = quizBest[c.id] ? ' · أفضل نتيجة ' + quizBest[c.id].score + "/" + quizBest[c.id].total : "";
      b.innerHTML =
        '<div class="row"><span class="num">' + c.num + "</span>" +
        '<div class="grow"><h3 style="margin:0">' + esc(c.title) + "</h3>" +
        '<p class="muted" style="margin:2px 0 0">' + esc(c.sub || "") + "</p></div></div>" +
        '<div class="row" style="margin-top:8px">' + badge +
        '<span class="muted">' + (c.status === "live" ? readCount(c) + "/" + c.tricks.length + " متعلم عليها" + best : "هينزل بعد كده") + "</span></div>";
      if (c.status === "live") {
        b.onclick = function () { location.hash = "#/" + c.id; };
      } else {
        b.disabled = true;
      }
      host.appendChild(b);
    });
  }

  /* ---------- chapter ---------- */
  function trickHTML(t, i) {
    var ex = t.ex || {};
    var steps = (ex.steps || []).map(function (s) { return "<li>" + s + "</li>"; }).join("");
    return '<article class="trick" id="' + t.id + '">' +
      '<div class="head"><span class="idx">' + (i + 1) + "</span>" +
      '<div class="grow"><h3>' + esc(t.title) + "</h3></div></div>" +
      '<div class="rule">' + t.rule + "</div>" +
      '<p class="when"><b>امتى تستخدمها:</b> ' + t.when + "</p>" +
      '<div class="ex"><b>مثال محلول</b><p style="margin:6px 0 0">' + ex.q + "</p>" +
      "<ol>" + steps + "</ol>" +
      (ex.a ? '<p class="ans" style="margin:6px 0 0">الإجابة: <bdi>' + ex.a + "</bdi></p>" : "") + "</div>" +
      '<div class="mis"><b>الغلطة الشائعة:</b> ' + t.mis + "</div>" +
      (t.check ? '<div class="check" data-check><p style="margin:0"><b>سؤال سريع:</b> ' + t.check.q + "</p>" +
        '<button type="button" data-reveal>اعرض الإجابة</button>' +
        '<div class="a">' + t.check.a + "</div></div>" : "") +
      '<div class="row" style="margin-top:10px"><button type="button" class="opt" data-mark="' + t.id +
      '" style="width:auto;margin:0;padding:8px 12px;font-size:14px">' +
      (read[t.id] ? "✓ متعلم عليها — شيل العلامة" : "علّمها كمراجعة ✓") + "</button></div>" +
      "</article>";
  }

  function renderChapter(ch) {
    $("chTitle").textContent = "الفصل " + ch.num + ": " + ch.title;
    $("chSub").textContent = ch.sub || "";
    var done = readCount(ch);
    bar($("chBar"), done, ch.tricks.length);
    $("chProgress").textContent = "خلصت " + done + " من " + ch.tricks.length + " تركة في الباب ده.";
    var best = quizBest[ch.id];
    if (best) $("chProgress").textContent += " · أفضل نتيجة في الامتحان " + best.score + "/" + best.total;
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
  function renderQuiz(ch) {
    quizState = { ch: ch, i: 0, answers: [], answered: false };
    drawQuestion();
  }

  function drawQuestion() {
    var ch = quizState.ch, i = quizState.i, item = ch.quiz[i], host = $("quiz");
    var opts = item.opts.map(function (o, k) {
      return '<button type="button" class="opt" data-opt="' + k + '"><span dir="auto">' + esc(o) + "</span></button>";
    }).join("");
    host.innerHTML =
      '<div class="card"><div class="row"><div class="grow"><h2>اختبر نفسك — الفصل ' + ch.num + "</h2>" +
      '<p class="muted">سؤال ' + (i + 1) + " من " + ch.quiz.length + "</p></div></div>" +
      '<div class="progress"><i style="width:' + Math.round(i / ch.quiz.length * 100) + '%"></i></div></div>' +
      '<div class="card"><p style="font-weight:600">' + esc(item.q) + "</p>" + opts + '<div id="fb"></div></div>';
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
      (trick ? ' <button type="button" class="link" data-goto="' + trick.id + '">راجع التركة: ' + esc(trick.title) + "</button>" : "") +
      "</div>" +
      '<button type="button" class="cta" id="nextQ">' + (last ? "شوف النتيجة" : "السؤال اللي بعده") + "</button>";
    $("nextQ").onclick = function () {
      if (last) { finishQuiz(); } else { quizState.i++; quizState.answered = false; drawQuestion(); }
    };
    var g = $("fb").querySelector("[data-goto]");
    if (g) g.onclick = function () {
      location.hash = "#/" + ch.id;
      setTimeout(function () {
        var el = document.getElementById(g.getAttribute("data-goto"));
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    };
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
          return '<div class="miss"><b>' + esc(a.q.q) + '</b><br>الإجابة الصح: <bdi>' + esc(a.q.opts[a.q.c]) +
            "</bdi><br><bdi>" + esc(a.q.why) + "</bdi>" +
            (t ? '<br><button type="button" class="link" data-goto="' + t.id + '">راجع التركة: ' + esc(t.title) + "</button>" : "") + "</div>";
        }).join("")
      : '<p class="muted">مفيش ولا غلطة. الباب ده تمام.</p>';
    $("quiz").innerHTML =
      '<div class="card"><h2>نتيجتك في الفصل ' + ch.num + "</h2>" +
      '<p class="score">' + score + " / " + total + "</p>" +
      '<p class="muted">' + (score === total ? "كامل. جرّب الباب اللي بعده لما ينزل." : "اللي غلطت فيه تحت، وراجع التركة بتاعته.") + "</p>" +
      '<button type="button" class="cta" id="again">أعد الامتحان</button>' +
      '<button type="button" class="cta ghost" id="backCh">ارجع للباب</button></div>' +
      '<div class="card"><h3>اللي محتاج مراجعة</h3>' + missHTML + "</div>";
    $("again").onclick = function () { renderQuiz(ch); };
    $("backCh").onclick = function () { location.hash = "#/" + ch.id; };
    Array.prototype.forEach.call($("quiz").querySelectorAll("[data-goto]"), function (b) {
      b.onclick = function () {
        location.hash = "#/" + ch.id;
        setTimeout(function () {
          var el = document.getElementById(b.getAttribute("data-goto"));
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      };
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
    if (rv) { rv.parentNode.classList.toggle("open"); rv.textContent = rv.parentNode.classList.contains("open") ? "اقفل الإجابة" : "اعرض الإجابة"; return; }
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
