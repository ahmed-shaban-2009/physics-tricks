/* رسومات الفيزياء — SVG داخلي، بدون ملفات صور */
(function () {
  "use strict";
  var uid = 0;

  function V(w, h, body, label) {
    var id = "ar" + (++uid);
    var defs = '<defs>' +
      '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--ink)"/></marker>' +
      '<marker id="' + id + 'b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--brand)"/></marker>' +
      '<marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="var(--accent)"/></marker>' +
      '</defs>';
    var out = body.replace(/@A/g, id);
    return '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + label + '">' + defs + out + "</svg>";
  }
  function A(x1, y1, x2, y2, cls) {
    return '<path class="stroke ' + (cls || "") + '" d="M' + x1 + " " + y1 + " L" + x2 + " " + y2 + '" marker-end="url(#@A' + (cls === "brand" ? "b" : cls === "accent" ? "a" : "") + ')"/>';
  }
  function L(x1, y1, x2, y2, cls) { return '<path class="stroke ' + (cls || "") + '" d="M' + x1 + " " + y1 + " L" + x2 + " " + y2 + '"/>'; }
  function P(d, cls) { return '<path class="stroke ' + (cls || "") + '" d="' + d + '"/>'; }
  function T(x, y, s, cls) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" class="' + (cls || "") + '">' + s + "</text>"; }
  function R(x, y, w, h, cls) { return '<rect class="stroke ' + (cls || "") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/>'; }
  function C(cx, cy, r, cls) { return '<circle class="stroke ' + (cls || "") + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>'; }
  function outOf(x, y, r) { return C(x, y, r || 8) + '<circle class="fill-ink" cx="' + x + '" cy="' + y + '" r="2.4"/>'; }
  function into(x, y, r) { r = r || 8; return C(x, y, r) + P("M" + (x - r * .55) + " " + (y - r * .55) + " L" + (x + r * .55) + " " + (y + r * .55), "thin") + P("M" + (x + r * .55) + " " + (y - r * .55) + " L" + (x - r * .55) + " " + (y + r * .55), "thin"); }
  function batt(x, y) {
    return L(x, y - 12, x, y + 12) + L(x + 7, y - 6, x + 7, y + 6, "thin") + L(x - 7, y - 6, x - 7, y + 6, "thin") +
      L(x - 7, y - 12, x + 7, y - 12, "thin") + L(x - 7, y + 12, x + 7, y + 12, "thin");
  }
  function res(x, y, w, h, label) {
    return R(x, y, w, h) + (label ? T(x + w / 2, y + h / 2 + 4, label, "sm") : "");
  }
  function axes(x0, y0, w, h, xl, yl) {
    return A(x0, y0, x0, y0 - h) + A(x0, y0, x0 + w, y0) +
      (xl ? T(x0 + w - 8, y0 + 16, xl, "sm") : "") + (yl ? T(x0 - 4, y0 - h + 2, yl, "sm") : "");
  }

  /* ---------- كهربية ---------- */
  function chargeWire() {
    var b = L(30, 75, 310, 75) + L(30, 60, 30, 90, "thin") + L(310, 60, 310, 90, "thin");
    b += A(70, 75, 120, 75, "brand");
    for (var i = 0; i < 6; i++) b += '<circle class="fill-brand" cx="' + (70 + i * 40) + '" cy="75" r="5"/>';
    b += T(170, 45, "Q = n e", "lbl") + T(170, 108, "I = Q / t", "sm");
    b += T(170, 130, "الشحنة اللي بتعدّي في الثانية = التيار", "sm");
    return V(340, 150, b, "سلك بيمر فيه تيار وشحنة");
  }
  function drift() {
    var b = L(40, 55, 300, 55) + L(40, 105, 300, 105);
    for (var i = 0; i < 8; i++) b += '<circle class="fill-ink" cx="' + (60 + i * 32) + '" cy="' + (68 + (i % 2) * 24) + '" r="3.4"/>';
    b += A(150, 138, 205, 138, "brand") + T(128, 142, "v", "lbl");
    b += T(170, 32, "الإلكترونات بتتحرك ببطء", "sm");
    b += T(255, 142, "مللي متر/ث", "sm");
    return V(340, 155, b, "سرعة انسياق الإلكترونات داخل سلك");
  }
  function wireRho() {
    var b = R(50, 62, 210, 26) + '<circle class="stroke" cx="290" cy="75" r="17"/>' + C(290, 75, 5, "thin");
    b += A(50, 40, 260, 40) + T(155, 32, "L", "lbl");
    b += T(290, 118, "A", "lbl") + T(290, 136, "مساحة المقطع", "sm");
    b += T(170, 112, "R = ρ L / A", "lbl");
    return V(340, 150, b, "سلك طوله L ومساحة مقطعه A");
  }
  function series(n) {
    var b = "", y = 55, x = 70, step = 200 / n;
    b += L(40, y, 300, y) + L(40, y, 40, 115) + L(300, y, 300, 115) + L(40, 115, 300, 115);
    for (var i = 0; i < n; i++) b += res(x + i * step, y - 13, step - 18, 26, "R" + (i + 1));
    b += batt(170, 115) + A(215, 100, 260, 100, "brand") + T(170, 140, "نفس التيار في كل المقاومات", "sm");
    return V(340, 155, b, "مقاومات على التوالي");
  }
  function parallel(n) {
    var b = L(40, 42, 300, 42) + L(40, 122, 300, 122) + L(40, 42, 40, 122) + L(300, 42, 300, 122);
    for (var i = 0; i < n; i++) {
      var x = 92 + i * (116 / Math.max(1, n - 1));
      b += L(x, 42, x, 62, "thin") + res(x - 13, 62, 26, 40, "") + L(x, 102, x, 122, "thin");
      b += T(x, 88, "R" + (i + 1), "sm");
    }
    b += T(170, 146, "نفس الجهد على كل مقاومة", "sm");
    return V(340, 158, b, "مقاومات على التوازي");
  }
  function equalRes() {
    var b = T(85, 20, "توالي: n R", "lbl");
    b += L(25, 40, 145, 40) + L(25, 40, 25, 62) + L(145, 40, 145, 62) + L(25, 62, 145, 62);
    for (var i = 0; i < 3; i++) b += res(40 + i * 35, 33, 24, 14, "R");
    b += T(255, 20, "توازي: R / n", "lbl");
    b += L(195, 40, 315, 40) + L(195, 62, 315, 62) + L(195, 40, 195, 62) + L(315, 40, 315, 62);
    for (var j = 0; j < 3; j++) b += L(215 + j * 40, 40, 215 + j * 40, 47, "thin") + res(207 + j * 40, 47, 16, 8, "") + L(215 + j * 40, 55, 215 + j * 40, 62, "thin");
    b += T(85, 90, "R = 3R", "sm") + T(255, 90, "R = R/3", "sm");
    return V(340, 105, b, "مقاومات متساوية في التوالي والتوازي");
  }
  function batteryInternal(open) {
    var b = L(60, 45, 280, 45) + L(60, 45, 60, 108) + L(280, 45, 280, 108) + L(60, 108, 280, 108);
    b += '<rect class="stroke dash thin" x="40" y="80" width="52" height="48" rx="8"/>';
    b += batt(66, 100) + T(66, 144, "r", "lbl") + T(28, 104, "ε", "lbl");
    if (!open) {
      b += res(160, 37, 60, 16, "R");
      b += A(170, 26, 215, 26, "brand") + T(150, 30, "I", "lbl");
      b += T(170, 158, "V = ε − I r", "lbl");
    } else {
      b += '<path class="stroke dash thin" d="M160 45 L160 22 L226 22"/>';
      b += C(236, 22, 9, "thin") + T(236, 26, "V", "sm");
      b += T(262, 20, "V = ε", "sm");
      b += T(170, 158, "الدايرة مفتوحة فمفيش هبوط داخلي", "sm");
    }
    return V(340, 168, b, open ? "فولتميتر على بطارية مفتوحة" : "بطارية بمقاومة داخلية وحمل خارجي");
  }
  function kirchhoff() {
    var b = L(60, 30, 170, 30) + L(170, 30, 170, 78) + L(170, 78, 280, 78) + L(170, 78, 170, 128);
    b += A(90, 30, 140, 30, "brand") + T(95, 20, "3 A", "lbl");
    b += A(200, 78, 250, 78, "brand") + T(228, 68, "1 A", "lbl");
    b += A(170, 96, 170, 122, "accent") + T(196, 118, "2 A", "lbl");
    b += C(170, 78, 4.5);
    b += T(170, 152, "الداخل = الخارج عند نقطة التفرع", "sm");
    return V(340, 162, b, "نقطة تفرع وتيارات كيرشوف");
  }
  function powerFig() {
    var b = res(120, 50, 100, 34, "R");
    b += A(40, 67, 115, 67, "brand") + T(60, 58, "I", "lbl");
    b += A(225, 40, 225, 30, "accent") + T(240, 34, "V", "lbl");
    b += L(120, 50, 120, 40, "thin") + L(220, 50, 220, 40, "thin") + L(120, 40, 220, 40, "thin");
    b += T(170, 112, "P = V I = I² R", "lbl") + T(170, 132, "القدرة = حرارة بتطلع من المقاومة", "sm");
    return V(340, 145, b, "مقاومة بيمر فيها تيار وجهد");
  }
  function energyMeter() {
    var b = '<rect class="stroke" x="95" y="35" width="150" height="70" rx="10"/>';
    b += '<rect class="stroke thin" x="110" y="48" width="80" height="30" rx="5"/>';
    b += T(150, 68, "kWh", "lbl");
    b += C(225, 63, 12, "thin") + A(225, 63, 225, 52, "brand");
    b += T(170, 130, "الطاقة = القدرة × الزمن", "sm");
    b += T(170, 148, "2 كيلووات × 3 ساعات = 6 kWh", "sm");
    return V(340, 158, b, "عدّاد كهرباء بالكيلووات ساعة");
  }
  function tempGraph() {
    var b = axes(50, 125, 240, 85, "T", "R");
    b += P("M55 120 L280 55", "brand");
    b += P("M55 70 L280 118", "accent");
    b += T(255, 45, "معدن", "sm") + T(255, 105, "شبه موصل", "sm");
    return V(340, 145, b, "المقاومة مع الحرارة في المعدن وشبه الموصل");
  }

  /* ---------- مغناطيسية وأجهزة قياس ---------- */
  function wireField() {
    var b = C(170, 92, 30, "thin") + C(170, 92, 50, "thin") + C(170, 92, 70, "thin");
    b += outOf(170, 92, 11);
    b += A(200, 92, 200, 74, "brand") + A(140, 92, 140, 110, "brand");
    b += T(170, 20, "التيار خارج من الصفحة", "sm");
    b += T(170, 182, "خطوط المجال دواير: عكس عقارب الساعة", "sm");
    return V(340, 190, b, "المجال المغناطيسي حوالين سلك التيار خارج من الصفحة");
  }
  function wireDistance() {
    var b = L(90, 25, 90, 130) + A(90, 25, 90, 45, "brand");
    b += T(72, 35, "I", "lbl");
    b += L(90, 75, 230, 75, "dash thin");
    b += T(160, 68, "d", "lbl");
    b += '<circle class="fill-accent" cx="230" cy="75" r="4.5"/>' + T(230, 62, "P", "lbl");
    b += A(230, 95, 230, 118, "accent") + T(250, 112, "B", "lbl");
    b += T(170, 145, "B = μ I / (2π d)", "sm");
    return V(340, 152, b, "نقطة على بعد d من سلك يمر به تيار");
  }
  function coilFig() {
    var b = C(170, 92, 52, "brand") + C(170, 92, 56, "thin");
    b += P("M170 40 A52 52 0 0 1 214 66", "brand") + A(210, 64, 214, 66, "brand");
    b += outOf(170, 92, 11);
    b += L(170, 92, 208, 124, "dash thin") + T(196, 116, "r", "lbl");
    b += A(170, 92, 170, 42, "accent") + T(206, 34, "B", "lbl");
    b += T(170, 176, "B = μ N I / (2 r)", "sm");
    return V(340, 184, b, "ملف دائري والمجال عند مركزه خارج من الصفحة");
  }
  function solenoidFig(core) {
    var b = '<rect class="stroke" x="80" y="50" width="180" height="50" rx="8"/>';
    for (var i = 0; i < 7; i++) b += P("M" + (92 + i * 24) + " 50 A 12 25 0 0 1 " + (92 + i * 24) + " 100", "brand thin");
    if (core) b += '<rect class="stroke dash thin" x="86" y="58" width="168" height="34" rx="4"/>' + T(170, 82, "قلب حديدي μr", "sm");
    else b += A(120, 75, 220, 75, "accent");
    b += T(170, 38, "N لفة", "sm") + T(170, 122, "L", "sm");
    b += T(170, 145, "B = μ N I / L", "sm");
    return V(340, 152, b, core ? "لولب بقلب حديدي" : "لولب والمجال جوّه");
  }
  function twoWires(mode) {
    var b = L(120, 34, 120, 118) + L(220, 34, 220, 118);
    b += A(120, 34, 120, 56, "brand") + A(220, 34, 220, 56, "brand");
    b += T(103, 48, "I₁", "sm") + T(237, 48, "I₂", "sm");
    if (mode === "attract") {
      b += A(134, 78, 162, 78, "accent") + A(206, 78, 178, 78, "accent") + T(170, 104, "تجاذب", "sm");
    } else {
      b += A(162, 78, 134, 78, "accent") + A(178, 78, 206, 78, "accent") + T(170, 104, "تنافر", "sm");
    }
    b += T(170, 142, mode === "attract" ? "التياران في نفس الاتجاه" : "التياران متعاكسان", "sm");
    return V(340, 152, b, mode === "attract" ? "سلكان متوازيان وتيارهما في نفس الاتجاه" : "سلكان متوازيان وتيارهما متعاكسان");
  }
  function wireForce() {
    var b = "";
    for (var i = 0; i < 4; i++) b += A(40, 34 + i * 26, 300, 34 + i * 26, "thin");
    b += T(312, 28, "B", "sm");
    b += P("M96 128 L246 58", "brand");
    b += A(150, 103, 196, 81, "brand") + T(146, 116, "I", "sm");
    b += P("M120 128 A54 54 0 0 1 133 110", "dash thin") + T(140, 122, "θ", "lbl");
    b += outOf(272, 92, 10) + T(272, 116, "F", "lbl");
    b += T(150, 156, "F = B I L sin θ", "sm");
    return V(340, 166, b, "سلك في مجال مغناطيسي بزاوية والقوة عليه خارج الصفحة");
  }
  function fingerRule() {
    var b = A(90, 100, 230, 100, "brand") + T(235, 88, "I", "lbl");
    b += A(90, 100, 90, 30, "accent") + T(105, 30, "F", "lbl");
    b += into(60, 60, 12) + T(60, 40, "B", "lbl");
    b += T(170, 135, "السبابة B · الوسطى I · الإبهام F", "sm");
    return V(340, 145, b, "قاعدة الأصابع الثلاثة لاتجاه القوة");
  }
  function galvo() {
    var b = P("M76 116 A94 94 0 0 1 264 116", "thin");
    for (var i = 0; i <= 8; i++) {
      var a = Math.PI * (1 - i / 8), x1 = 170 + 92 * Math.cos(a), y1 = 116 - 92 * Math.sin(a);
      var x2 = 170 + 83 * Math.cos(a), y2 = 116 - 83 * Math.sin(a);
      b += L(x1, y1, x2, y2, "thin");
    }
    b += A(170, 116, 214, 60, "brand") + C(170, 116, 5);
    b += T(70, 138, "0", "sm") + T(270, 138, "I_g", "lbl");
    b += T(170, 158, "انحراف المؤشر ∝ التيار", "sm");
    return V(340, 168, b, "جلفانومتر بمؤشر وتدريج من الصفر لأقصى تيار");
  }
  function galvoCircuit(mode) {
    var b = L(60, 50, 280, 50) + L(60, 50, 60, 112) + L(280, 50, 280, 112) + L(60, 112, 280, 112);
    b += C(110, 50, 17, "brand") + T(110, 55, "G", "lbl");
    if (mode === "shunt") {
      b += L(110, 50, 110, 96, "thin") + res(92, 89, 36, 14, "Rs") + L(128, 96, 128, 50, "thin");
      b += T(170, 140, "الشنت على التوازي: أميتر", "sm");
    } else if (mode === "mult") {
      b += L(127, 50, 150, 50, "thin") + res(150, 42, 54, 16, "Rm") + L(204, 50, 240, 50, "thin");
      b += T(170, 140, "المضاعف على التوالي: فولتميتر", "sm");
    } else {
      b += batt(150, 112);
      b += res(206, 42, 44, 16, "R") + T(228, 80, "مقاومة متغيرة", "sm");
      b += T(170, 140, "اضبط الصفر والطرفين متلمسين", "sm");
    }
    return V(340, 150, b, "دايرة جلفانومتر مع شنت أو مضاعف أو ضبط صفر");
  }
  function metersFig() {
    var b = L(50, 45, 290, 45) + L(50, 45, 50, 118) + L(290, 45, 290, 118) + L(50, 118, 290, 118);
    b += C(86, 45, 13, "brand") + T(86, 50, "A", "sm");
    b += L(99, 45, 120, 45, "thin") + res(120, 37, 56, 16, "R") + L(176, 45, 220, 45, "thin");
    b += C(240, 82, 13, "brand") + T(240, 87, "V", "sm");
    b += L(240, 69, 240, 45, "thin") + L(240, 95, 240, 118, "thin");
    b += batt(120, 118);
    b += T(110, 148, "الأميتر على التوالي", "sm") + T(250, 148, "الفولتميتر على التوازي", "sm");
    return V(340, 158, b, "أميتر على التوالي مع مقاومة وفولتميتر على التوازي");
  }

  /* ---------- حث ---------- */
  function fluxArea() {
    var b = "";
    for (var i = 0; i < 4; i++) b += A(30, 40 + i * 25, 310, 40 + i * 25, "thin");
    b += '<path class="stroke brand" d="M120 105 L215 65 L255 115 L160 152 Z"/>';
    b += T(195, 118, "A", "lbl");
    b += P("M215 65 L215 40", "dash thin") + P("M215 65 L245 50", "dash thin");
    b += T(232, 52, "θ", "sm");
    b += T(170, 30, "B", "sm");
    return V(340, 165, b, "مساحة داخل مجال مغناطيسي بزاوية");
  }
  function faradayCoil() {
    var b = C(200, 80, 45, "brand");
    for (var i = 0; i < 3; i++) b += C(200, 80, 45 - i * 9, "thin");
    b += A(60, 80, 145, 80, "accent") + T(70, 68, "Φ", "lbl");
    b += T(200, 145, "emf = −N ΔΦ/Δt", "sm");
    b += A(255, 60, 285, 45, "brand");
    return V(340, 155, b, "ملف بيتغير عليه الفيض");
  }
  function fluxGraph() {
    var b = axes(50, 120, 240, 85, "t", "Φ");
    b += P("M50 120 L260 45", "brand") + P("M260 45 L285 45", "thin");
    b += P("M160 120 L160 87", "dash thin") + P("M50 87 L160 87", "dash thin");
    b += T(105, 100, "ΔΦ", "sm") + T(178, 132, "Δt", "sm");
    b += T(215, 30, "الميل = ΔΦ/Δt", "sm");
    return V(340, 145, b, "منحنى الفيض مع الزمن وميله");
  }
  function movingRod(mode) {
    var b = L(60, 45, 280, 45) + L(60, 105, 280, 105);
    b += L(180, 45, 180, 105, "brand");
    b += A(192, 30, 250, 30, "accent") + T(216, 22, "v", "lbl");
    for (var i = 0; i < 5; i++) b += '<circle class="fill-ink" cx="' + (85 + i * 45) + '" cy="75" r="2.2"/>';
    if (mode === "current") {
      b += A(160, 88, 80, 88, "brand") + A(60, 88, 60, 62, "brand") + A(60, 62, 150, 62, "brand");
      b += A(150, 105, 120, 128, "accent") + T(104, 142, "F", "lbl") + T(170, 145, "ضد الحركة", "sm");
    } else {
      b += T(170, 148, "emf = B L v", "sm");
    }
    return V(340, 158, b, mode === "current" ? "سلك متحرك وتيار مستحث وقوة معاكسة" : "سلك بيتحرك في مجال مغناطيسي");
  }
  function lenzFig() {
    var b = '<rect class="stroke" x="45" y="60" width="64" height="40" rx="6"/>';
    b += T(77, 86, "N", "lbl") + T(77, 52, "S", "sm");
    b += A(115, 80, 158, 80, "accent") + T(136, 68, "حركة", "sm");
    b += C(216, 80, 42, "brand") + C(216, 80, 34, "thin");
    b += A(190, 116, 170, 140, "brand") + T(150, 150, "تنافر", "sm");
    b += T(216, 24, "المجال المستحث يعارض الزيادة", "sm");
    return V(340, 160, b, "مغناطيس بيقرب من ملف والمجال المستحث يعارض الزيادة");
  }
  function rotatingCoil() {
    var b = '<rect class="stroke" x="40" y="50" width="34" height="70" rx="6"/>' + T(57, 90, "N", "lbl");
    b += '<rect class="stroke" x="266" y="50" width="34" height="70" rx="6"/>' + T(283, 90, "S", "lbl");
    b += '<rect class="stroke brand" x="120" y="60" width="100" height="50" rx="6"/>';
    b += P("M120 85 L220 85", "thin dash");
    b += A(150, 45, 200, 45, "accent") + T(175, 35, "ω", "lbl");
    b += T(170, 140, "emf = N B A ω sin(ωt)", "sm");
    return V(340, 150, b, "ملف بيدور بين قطبي مغناطيس");
  }
  function transformerFig(mode) {
    var b = '<rect class="stroke" x="60" y="30" width="220" height="12" rx="4"/>';
    b += '<rect class="stroke" x="60" y="108" width="220" height="12" rx="4"/>';
    b += '<rect class="stroke" x="130" y="42" width="14" height="66" rx="4"/>';
    b += '<rect class="stroke" x="196" y="42" width="14" height="66" rx="4"/>';
    for (var i = 0; i < 5; i++) b += P("M100 " + (48 + i * 13) + " A 14 8 0 0 1 100 " + (54 + i * 13), "brand thin");
    for (var j = 0; j < 3; j++) b += P("M240 " + (48 + j * 16) + " A 14 9 0 0 1 240 " + (57 + j * 16), "brand thin");
    b += T(100, 140, "Np · Vp", "sm") + T(240, 140, "Ns · Vs", "sm");
    if (mode === "current") b += T(170, 24, "Vp Ip = Vs Is", "sm");
    return V(340, 150, b, "محول بملفين على قلب حديدي");
  }
  function mutualFig() {
    var b = C(110, 75, 34, "brand") + C(110, 75, 26, "thin");
    b += C(230, 75, 34, "brand") + C(230, 75, 26, "thin");
    b += A(60, 75, 85, 75, "accent") + T(65, 62, "ΔI₁", "sm");
    b += A(170, 75, 200, 75, "brand") + T(185, 62, "Φ", "sm");
    b += T(170, 145, "emf₂ = −M ΔI₁/Δt", "sm");
    return V(340, 155, b, "ملفان والحث المتبادل بينهما");
  }
  function inductorFig() {
    var b = '<rect class="stroke" x="90" y="50" width="160" height="50" rx="8"/>';
    for (var i = 0; i < 6; i++) b += P("M" + (100 + i * 26) + " 50 A 13 25 0 0 1 " + (100 + i * 26) + " 100", "brand thin");
    b += A(120, 78, 220, 78, "accent");
    b += T(170, 36, "ΔI / Δt", "sm") + T(170, 128, "emf = −L ΔI/Δt", "sm");
    return V(340, 140, b, "ملف والحث الذاتي");
  }
  function acDc() {
    var b = axes(30, 60, 120, 40, "", "") + P("M30 60 Q60 20 90 60 T150 60", "brand");
    b += T(90, 95, "متردد", "sm");
    b += axes(190, 60, 120, 40, "", "");
    b += P("M190 60 Q205 22 220 60 Q235 22 250 60 Q265 22 280 60 Q295 22 310 60", "accent");
    b += T(250, 95, "مستمر (بعد المبادل)", "sm");
    return V(340, 110, b, "مقارنة التيار المتردد والمستمر");
  }

  /* ---------- تيار متردد ---------- */
  function sineRms() {
    var b = axes(40, 88, 250, 58, "t", "V");
    b += P("M40 88 Q72 32 104 88 T168 88 Q200 144 232 88 T290 88", "brand");
    b += P("M40 38 L290 38", "dash thin") + P("M40 138 L290 138", "dash thin");
    b += P("M40 57 L290 57", "dash accent") + P("M40 119 L290 119", "dash accent");
    b += T(75, 32, "Vmax", "sm") + T(75, 51, "Vrms", "sm");
    b += T(165, 158, "V_rms = V_max / √2", "sm");
    return V(340, 168, b, "موجة جهد متردد وقيمتها الفعالة");
  }
  function phaseFig() {
    var CURVE = "M0 0 C13 -22 26 -22 39 0 C52 22 65 22 78 0";
    function panel(base, title, dx, two) {
      var b = A(40, base, 40, base - 34) + A(40, base, 126, base);
      b += '<path class="stroke brand" transform="translate(40 ' + base + ')" d="' + CURVE + '"/>';
      if (two) b += '<path class="stroke accent" transform="translate(' + (40 + dx) + " " + base + ')" d="' + CURVE + '"/>';
      b += T(215, base - 6, title, "sm");
      return b;
    }
    var b = panel(50, "مقاومة: V و I في نفس الطور", 0, false);
    b += panel(110, "مكثف: التيار يسبق الجهد 90°", -19, true);
    b += panel(170, "ملف: الجهد يسبق التيار 90°", 19, true);
    return V(340, 190, b, "فرق الطور بين الجهد والتيار في المقاومة والمكثف والملف");
  }
  function impedanceTriangle() {
    var b = P("M60 115 L230 115", "brand") + P("M230 115 L230 45", "accent") + P("M60 115 L230 45", "stroke");
    b += T(145, 132, "R", "lbl") + T(248, 85, "Xl − Xc", "lbl") + T(120, 70, "Z", "lbl");
    b += P("M95 115 A35 35 0 0 0 84 97", "dash thin") + T(100, 104, "φ", "sm");
    b += T(170, 148, "Z = √(R² + (Xl − Xc)²)", "sm");
    return V(340, 155, b, "مثلث الممانعة");
  }
  function resonanceCurve() {
    var b = axes(45, 120, 250, 85, "f", "I");
    b += P("M50 118 C110 115 140 30 175 30 C210 30 235 110 290 118", "brand");
    b += P("M175 30 L175 120", "dash thin") + T(175, 136, "f_r", "lbl");
    b += T(215, 45, "أقصى تيار", "sm");
    return V(340, 148, b, "منحنى الرنين التيار مع التردد");
  }
  function rcCircuit() {
    var b = L(60, 45, 280, 45) + L(60, 45, 60, 105) + L(280, 45, 280, 105) + L(60, 105, 280, 105);
    b += res(108, 37, 60, 16, "R");
    b += L(210, 33, 210, 57, "thin") + L(232, 33, 232, 57, "thin") + L(210, 45, 232, 45, "thin");
    b += T(221, 26, "C", "sm");
    b += '<circle class="stroke" cx="170" cy="105" r="15"/>' + P("M163 102 Q170 96 177 102 T177 112", "thin");
    b += T(170, 142, "Z = √(R² + Xc²)", "sm");
    return V(340, 152, b, "دايرة مقاومة ومكثف على مصدر متردد");
  }
  function capDcAc() {
    var b = T(85, 20, "تيار مستمر", "sm");
    b += L(30, 40, 140, 40) + L(30, 40, 30, 80) + L(140, 40, 140, 80) + L(30, 80, 140, 80);
    b += L(80, 33, 80, 47, "thin") + L(92, 33, 92, 47, "thin");
    b += T(85, 100, "بعد الشحن: I = 0", "sm");
    b += T(255, 20, "تيار متردد", "sm");
    b += L(200, 40, 310, 40) + L(200, 40, 200, 80) + L(310, 40, 310, 80) + L(200, 80, 310, 80);
    b += L(250, 33, 250, 47, "thin") + L(262, 33, 262, 47, "thin");
    b += A(275, 60, 300, 60, "brand");
    b += T(255, 100, "بيعدّي التيار", "sm");
    return V(340, 112, b, "المكثف مع التيار المستمر والمتردد");
  }
  function capAc() {
    var b = L(55, 45, 285, 45) + L(55, 45, 55, 108) + L(285, 45, 285, 108) + L(55, 108, 285, 108);
    b += L(150, 34, 150, 56, "thin") + L(170, 34, 170, 56, "thin") + L(150, 45, 170, 45, "thin");
    b += T(160, 26, "C", "sm");
    b += '<circle class="stroke" cx="105" cy="108" r="16"/>' + P("M97 108 Q105 100 113 108 T113 116", "thin");
    b += A(205, 45, 245, 45, "brand");
    b += T(170, 140, "Xc = 1 / (2π f C)", "sm");
    return V(340, 152, b, "مكثف على مصدر تيار متردد ومفاعلته السعوية");
  }
  function indAc() {
    var b = L(55, 45, 285, 45) + L(55, 45, 55, 108) + L(285, 45, 285, 108) + L(55, 108, 285, 108);
    b += P("M140 45 A8 8 0 0 1 156 45", "brand") + P("M156 45 A8 8 0 0 1 172 45", "brand") + P("M172 45 A8 8 0 0 1 188 45", "brand");
    b += T(164, 26, "L", "sm");
    b += '<circle class="stroke" cx="105" cy="108" r="16"/>' + P("M97 108 Q105 100 113 108 T113 116", "thin");
    b += A(205, 45, 245, 45, "brand");
    b += T(170, 140, "Xl = 2π f L", "sm");
    return V(340, 152, b, "ملف على مصدر تيار متردد ومفاعلته الحثية");
  }
  function impedanceFreq() {
    var b = axes(50, 120, 240, 85, "f", "X");
    b += P("M55 118 L280 40", "brand") + T(265, 32, "Xl", "sm");
    b += P("M55 45 C110 55 200 105 280 118", "accent") + T(285, 112, "Xc", "sm");
    b += T(200, 60, "نقطة التقاطع", "sm");
    return V(340, 145, b, "المفاعلة مع التردد للملف والمكثف");
  }

  /* ---------- حديثة ---------- */
  function photonFig() {
    var b = P("M30 75 Q50 35 70 75 T110 75", "brand");
    b += A(115, 75, 175, 75, "accent");
    b += '<circle class="fill-accent" cx="195" cy="75" r="9"/>' + T(195, 79, "h f", "sm");
    b += T(110, 40, "λ", "sm");
    b += T(250, 70, "E = h f", "lbl");
    b += T(170, 115, "الطاقة بتعتمد على التردد", "sm");
    return V(340, 125, b, "فوتون وطاقته");
  }
  function evScale() {
    var b = '<rect class="stroke" x="30" y="35" width="110" height="45" rx="10"/>' + T(85, 63, "جول", "lbl");
    b += '<rect class="stroke brand" x="200" y="35" width="110" height="45" rx="10"/>' + T(255, 63, "eV", "lbl");
    b += A(150, 57, 190, 57, "brand") + A(190, 72, 150, 72, "accent");
    b += T(170, 100, "1 eV = 1.6×10⁻¹⁹ J", "sm");
    return V(340, 115, b, "التحويل بين الجول والإلكترون فولت");
  }
  function photonStream() {
    var b = '<rect class="stroke" x="30" y="45" width="40" height="50" rx="6"/>';
    for (var i = 0; i < 3; i++) b += A(78, 60 + i * 12, 150, 60 + i * 12, "accent");
    b += '<rect class="stroke" x="240" y="35" width="14" height="70" rx="4"/>';
    b += T(170, 30, "قدرة المصدر P", "sm") + T(170, 128, "n/t = P / (h f)", "sm");
    return V(340, 140, b, "شعاع فوتونات ساقط على سطح");
  }
  function thresholdFig() {
    var b = '<rect class="stroke" x="230" y="30" width="16" height="90" rx="4"/>';
    b += P("M40 50 Q60 35 80 50 T120 50", "accent") + A(130, 50, 215, 50, "accent");
    b += T(160, 38, "λ طويل · f < f₀", "sm");
    b += P("M40 95 Q55 82 70 95 T100 95", "brand") + A(110, 95, 215, 95, "brand");
    b += T(160, 112, "λ قصير · f > f₀", "sm");
    b += A(250, 95, 285, 95, "brand") + T(292, 90, "e⁻", "sm");
    b += T(170, 138, "الانبعاث بيتوقف على التردد مش على الشدة", "sm");
    return V(340, 148, b, "ترددين مختلفين على سطح معدني");
  }
  function energyBar() {
    var b = '<rect class="stroke brand" x="120" y="30" width="64" height="80" rx="6"/>';
    b += L(120, 78, 184, 78, "thin");
    b += T(152, 60, "Kmax", "sm") + T(152, 102, "W", "sm");
    b += P("M110 30 L110 110", "thin") + P("M104 30 L116 30", "thin") + P("M104 110 L116 110", "thin");
    b += T(96, 74, "hf", "lbl");
    b += A(196, 55, 240, 55, "accent") + T(262, 60, "Kmax", "sm");
    b += A(196, 95, 240, 95, "brand") + T(262, 100, "W", "sm");
    b += T(170, 140, "hf = W + Kmax", "sm");
    return V(340, 150, b, "طاقة الفوتون بتتقسم بين دالة الشغل وطاقة الحركة");
  }
  function stoppingFig() {
    var b = '<rect class="stroke" x="60" y="40" width="12" height="70" rx="4"/>';
    b += '<rect class="stroke" x="250" y="40" width="12" height="70" rx="4"/>';
    b += A(85, 75, 150, 75, "brand") + T(115, 64, "e⁻", "sm");
    b += A(250, 55, 250, 100, "accent");
    b += T(280, 70, "V₀", "lbl");
    b += T(170, 132, "e V₀ = Kmax", "sm");
    return V(340, 142, b, "جهد الإيقاف بين لوحين");
  }
  function levelsFig(transition) {
    function lvl(y, n, e) {
      return L(70, y, 300, y, "thin") + T(318, y + 4, "n=" + n, "sm") +
        '<text x="62" y="' + (y + 4) + '" text-anchor="end" class="sm" direction="ltr" style="unicode-bidi:isolate">' + e + "</text>";
    }
    var b = lvl(32, 3, "−1.51 eV") + lvl(74, 2, "−3.4 eV") + lvl(116, 1, "−13.6 eV");
    if (transition) {
      b += A(150, 74, 150, 116, "accent") + T(122, 98, "ΔE", "lbl");
      b += A(200, 116, 250, 116, "brand") + T(268, 111, "hf", "sm");
    }
    return V(340, 130, b, transition ? "انتقال إلكترون وفوتون منبعث" : "مستويات الطاقة في ذرة الهيدروجين");
  }
  function laserFig() {
    var b = '<rect class="stroke" x="70" y="55" width="200" height="40" rx="8"/>';
    b += L(70, 55, 70, 95) + L(270, 55, 270, 95, "thin");
    b += '<path class="stroke brand" d="M270 45 L270 105" />';
    for (var i = 0; i < 3; i++) b += '<circle class="fill-accent" cx="' + (110 + i * 45) + '" cy="75" r="5"/>';
    b += A(150, 75, 250, 75, "brand");
    b += T(170, 118, "مرايا · انبعاث مستحث · انقلاب سكاني", "sm");
    return V(340, 130, b, "تجويف الليزر والانبعاث المستحث");
  }
  function diodeFig() {
    var b = '<rect class="stroke" x="90" y="55" width="70" height="40" rx="4"/>' + T(125, 80, "p", "lbl");
    b += '<rect class="stroke" x="160" y="55" width="70" height="40" rx="4"/>' + T(195, 80, "n", "lbl");
    b += L(160, 55, 160, 95, "thin dash");
    b += A(40, 75, 85, 75, "brand") + A(235, 75, 290, 75, "brand");
    b += T(170, 120, "يمرر في اتجاه واحد: تقويم", "sm");
    return V(340, 130, b, "وصلة p-n والدايود");
  }

  var FIG = {
    p1: chargeWire, p2: drift, p3: wireRho, p4: function () { return series(3); }, p5: function () { return parallel(3); },
    p6: equalRes, p7: function () { return batteryInternal(false); }, p8: function () { return batteryInternal(true); },
    p9: powerFig, p10: energyMeter, p11: kirchhoff, p12: tempGraph,
    t1: wireField, t2: wireDistance, t3: coilFig, t4: function () { return solenoidFig(false); },
    t5: function () { return twoWires("attract"); }, t6: wireForce, t7: fingerRule, t8: function () { return twoWires("attract"); },
    t9: galvo, t10: function () { return galvoCircuit("shunt"); }, t11: function () { return galvoCircuit("mult"); },
    t12: metersFig, t13: function () { return galvoCircuit("ohm"); },
    i1: fluxArea, i2: faradayCoil, i3: fluxGraph, i4: function () { return movingRod("emf"); },
    i5: function () { return movingRod("current"); }, i6: lenzFig, i7: rotatingCoil, i8: function () { return transformerFig("volt"); },
    i9: function () { return transformerFig("current"); }, i10: inductorFig, i11: mutualFig, i12: faradayCoil, i13: acDc,
    a1: sineRms, a2: capAc, a3: indAc, a4: phaseFig, a5: impedanceTriangle, a6: rcCircuit,
    a7: resonanceCurve, a8: impedanceTriangle, a9: powerFig, a10: capDcAc, a11: metersFig, a12: impedanceFreq,
    m1: photonFig, m2: evScale, m3: photonStream, m4: thresholdFig, m5: energyBar, m6: energyBar,
    m7: stoppingFig, m8: thresholdFig, m9: function () { return levelsFig(false); }, m10: function () { return levelsFig(true); },
    m11: laserFig, m12: diodeFig
  };
  window.figureFor = function (id) {
    var fn = FIG[id];
    return fn ? fn() : "";
  };
})();
