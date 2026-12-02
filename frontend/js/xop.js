/* "XO‘P" ochilish effekti.
   Sahifa ochilishi bilan katta XO‘P yozuvi pastdan tepaga tekis siljib o‘tadi.
   Harflarning har bir chizig‘i (X ning ikki chizig‘i, O ning halqasi, P ning tayog‘i va qorni...)
   mayda "xo‘p" so‘zlaridan yig‘ilgan. Rangi yumshoq, rangma-rang.
   Tugagach yozuv so‘nadi va "Taklifnomani ochish" tugmasi chiqadi. Ekranga tegilsa o‘tkazib yuboriladi. */
(function () {
  "use strict";

  var SOZ = "xo‘p";
  var intro = document.getElementById("intro");
  if (!intro) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var body = document.body;
  body.classList.add("xop-bor");           // tugma yozuv tugaguncha yashirin

  var qoplama = document.createElement("div");
  qoplama.id = "xop";
  qoplama.setAttribute("aria-hidden", "true");
  var kanvas = document.createElement("canvas");
  qoplama.appendChild(kanvas);
  intro.appendChild(qoplama);

  var tugadi = false;
  function yakunla() {
    if (tugadi) return;
    tugadi = true;
    body.classList.remove("xop-bor");
    qoplama.classList.add("ketdi");
    setTimeout(function () { if (qoplama.parentNode) qoplama.remove(); }, 700);
  }
  qoplama.addEventListener("click", yakunla);
  // Xatolik bo‘lsa ham tugma yo‘qolib qolmasin
  setTimeout(yakunla, 15000);

  // ---------- Yordamchi: chiziqni (nuqtalar ketma-ketligi) perpendikulyar siljitish ----------
  function siljit(pts, d, yopiq) {
    var n = pts.length, out = [];
    for (var i = 0; i < n; i++) {
      var a = pts[yopiq ? (i - 1 + n) % n : Math.max(i - 1, 0)];
      var b = pts[yopiq ? (i + 1) % n : Math.min(i + 1, n - 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      out.push([pts[i][0] + (-dy / l) * d, pts[i][1] + (dx / l) * d]);
    }
    return out;
  }
  function togri(x1, y1, x2, y2) {
    var n = 24, p = [];
    for (var i = 0; i <= n; i++) p.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]);
    return p;
  }
  function yoy(cx, cy, rx, ry, a0, a1, n) {
    var p = [];
    for (var i = 0; i <= n; i++) {
      var a = a0 + (a1 - a0) * i / n;
      p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return p;
  }

  // ---------- Harflar: har biri chiziqlar ro‘yxati ----------
  // box = {w, h}, m = chetdan masofa (chiziq qalinligining yarmi)
  function harfChiziqlari(h, w, hh, m) {
    if (h === "X") {
      return [{ p: togri(m, m, w - m, hh - m) }, { p: togri(w - m, m, m, hh - m) }];
    }
    if (h === "O") {
      return [{ p: yoy(w / 2, hh / 2, w / 2 - m, hh / 2 - m, 0, Math.PI * 2, 90), yopiq: true }];
    }
    if (h === "'") {
      return [{ p: togri(w * 0.58, m, w * 0.42, hh - m) }];
    }
    // P: tayoq va qorin
    var r = (hh * 0.56 - 2 * m) / 2, cx = w - m - r, top = m;
    var bx = m * 2.1;
    var qorin = togri(bx, top, cx, top)
      .concat(yoy(cx, top + r, r, r, -Math.PI / 2, Math.PI / 2, 30))
      .concat(togri(cx, top + 2 * r, bx, top + 2 * r));
    return [{ p: togri(m, m, m, hh - m) }, { p: qorin }];
  }

  // ---------- Chizilgan yo‘l bo‘ylab "xo‘p" so‘zlarini terish ----------
  function yolBoylab(ctx, pts, yopiq, soz, qadam, faza, rang) {
    var n = pts.length, kum = [0], i;
    for (i = 1; i < n; i++) kum.push(kum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var jami = kum[n - 1];
    if (yopiq) {                                     // halqa: oxiri boshiga ulansin
      jami += Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]);
      kum.push(jami);
      pts = pts.concat([pts[0]]);
      n++;
    }
    var k = yopiq ? Math.max(1, Math.round(jami / qadam)) : Math.floor((jami - qadam * 0.2) / qadam);
    var q = yopiq ? jami / k : qadam;               // halqada bir tekis taqsimlash
    var j = 0;
    for (var s = 0; s <= k; s++) {
      var pos = (faza ? q / 2 : 0) + s * q;
      if (!yopiq && (pos < q * 0.35 || pos > jami - q * 0.35)) continue;
      if (yopiq && pos >= jami) pos -= jami;
      while (j < n - 2 && kum[j + 1] < pos) j++;
      while (j > 0 && kum[j] > pos) j--;
      var seg = (kum[j + 1] - kum[j]) || 1, t = (pos - kum[j]) / seg;
      var x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t;
      var y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t;
      var ang = Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]);
      while (ang > Math.PI / 2 + 0.05) ang -= Math.PI;  // yozuv teskari bo‘lib qolmasin
      while (ang <= -Math.PI / 2 + 0.05) ang += Math.PI;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = rang(x, y);
      ctx.fillText(soz, 0, 0);
      ctx.restore();
    }
  }

  function chiz() {
    var W = window.innerWidth, H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Harf o‘lchami: telefonda ham, kompyuterda ham chiroyli
    var s = Math.max(180, Math.min(W * 0.66, H * 0.5, 340));
    var f = s * 0.082;                               // so‘z shrifti
    var qator = 4, oraliq = f * 1.12;                // bir chiziqda 3 qator so‘z
    var yarim = (qator - 1) / 2 * oraliq + f * 0.55; // chiziq qalinligining yarmi
    var harflar = ["X", "O", "'", "P"];
    var balandlik = { X: s * 1.12, O: s * 1.12, "'": s * 0.62, P: s * 1.12 };
    var gap = s * 0.2;
    var jami = gap, i;
    for (i = 0; i < harflar.length; i++) jami += balandlik[harflar[i]] + gap;

    kanvas.width = Math.round(W * dpr);
    kanvas.height = Math.round(jami * dpr);
    kanvas.style.width = W + "px";
    kanvas.style.height = jami + "px";
    var ctx = kanvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.font = "600 " + f + "px 'Cormorant Garamond', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var qadam = ctx.measureText(SOZ).width + f * 0.3;

    var burchak = Math.random() * 360;
    function rang(x, y) {                            // yumshoq, rangma-rang
      var h = (burchak + y * 0.22 + x * 0.12) % 360;
      return "hsl(" + h.toFixed(0) + ", 58%, 52%)";
    }

    var y0 = gap;
    var x0 = (W - s) / 2;
    for (i = 0; i < harflar.length; i++) {
      var hh = balandlik[harflar[i]];
      var ch = harfChiziqlari(harflar[i], s, hh, yarim);
      ctx.save();
      ctx.translate(x0, y0);
      for (var c = 0; c < ch.length; c++) {
        for (var r = 0; r < qator; r++) {
          var d = (r - (qator - 1) / 2) * oraliq;
          yolBoylab(ctx, siljit(ch[c].p, d, ch[c].yopiq), ch[c].yopiq, SOZ, qadam, r % 2, function (x, y) {
            return rang(x + x0, y + y0);
          });
        }
      }
      ctx.restore();
      y0 += hh + gap;
    }

    // Pastdan tepaga tekis (bir xil tezlikda) siljish
    var masofa = H + jami;
    var davom = Math.max(3800, Math.min(7000, masofa / 0.34));
    var harakat = kanvas.animate(
      [{ transform: "translateY(" + H + "px)" }, { transform: "translateY(" + (-jami) + "px)" }],
      { duration: davom, easing: "linear", fill: "forwards" }
    );
    harakat.onfinish = yakunla;
  }

  var tayyor = false;
  function boshla() {
    if (tayyor || tugadi) return;
    tayyor = true;
    try { chiz(); } catch (e) { yakunla(); }
  }
  // Shrift yuklanishini biroz kutamiz (ko‘pi bilan 1.2 soniya), keyin boshlaymiz
  if (document.fonts && document.fonts.load) {
    Promise.race([
      document.fonts.load("600 20px 'Cormorant Garamond'", SOZ),
      new Promise(function (r) { setTimeout(r, 1200); })
    ]).then(boshla, boshla);
  } else {
    boshla();
  }
})();
