/* Moviment i interacció de la v2 (sense llibreries). Tot el contingut és visible encara que no s'execute. */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Variables CSS des d'atributs data-* (la CSP no permet estils en línia)
  d.querySelectorAll("[data-i]").forEach(function (el) { el.style.setProperty("--i", el.dataset.i); });
  d.querySelectorAll("[data-v]").forEach(function (el) { el.style.setProperty("--v", el.dataset.v); });
  d.querySelectorAll("[data-k]").forEach(function (el) { el.style.setProperty("--k", el.dataset.k); });

  // Pàgines interiors: apartats, taules i figures apareixen en entrar en pantalla
  d.querySelectorAll(".part, .taula, .figura, .targeta-enllac").forEach(function (el) {
    if (!el.closest("[data-r]") && !el.hasAttribute("data-r")) el.setAttribute("data-r", "");
  });

  // Titular paraula a paraula
  d.querySelectorAll(".split").forEach(function (h) {
    h.setAttribute("aria-label", h.textContent.trim());
    var frag = d.createDocumentFragment(), i = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      var em = n.nodeType === 1;
      n.textContent.trim().split(/\s+/).forEach(function (w) {
        if (!w) return;
        var s = d.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true");
        s.style.setProperty("--i", i++);
        if (em) { var e = d.createElement("em"); e.textContent = w; s.appendChild(e); } else { s.textContent = w; }
        frag.appendChild(s); frag.appendChild(d.createTextNode(" "));
      });
    });
    h.textContent = ""; h.appendChild(frag);
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add("in"); }); });
    setTimeout(function () { h.classList.add("in"); }, 400);
  });

  // Comptadors (el valor final ja és a l'HTML)
  function fmt(v, dec) { return new Intl.NumberFormat("ca-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v); }
  function compta(el) {
    var to = +el.dataset.count, dec = +(el.dataset.dec || 0);
    if (reduce || to === 0) { el.textContent = fmt(to, dec); return; }
    var t0 = performance.now(), D = 1300;
    (function pas(t) { var p = Math.min((t - t0) / D, 1), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e, dec); if (p < 1) requestAnimationFrame(pas); })(t0);
  }

  // Anell del GAP
  var anell = d.querySelector(".anell");
  function dibuixa(mostra) {
    if (!anell) return;
    var total = +anell.dataset.total, C = 2 * Math.PI * 39, off = 0;
    anell.querySelectorAll(".seg").forEach(function (c) {
      var len = C * (+c.dataset.n) / total;
      c.style.strokeDasharray = len + " " + C;
      c.style.strokeDashoffset = mostra ? -off : C;
      off += len;
    });
  }
  dibuixa(reduce);

  // Aparicions
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; t.classList.add("in");
      t.querySelectorAll("[data-count]").forEach(compta);
      if (t.matches("[data-count]")) compta(t);
      if (t.classList.contains("anell")) dibuixa(true);
      io.unobserve(t);
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  d.querySelectorAll("[data-r]").forEach(function (el) { io.observe(el); });

  // Capçalera: vidre, barra de progrés, apartat actiu i fons fosc
  var cap = d.querySelector(".cap"), prog = d.querySelector(".cap .progres");
  var links = Array.prototype.slice.call(d.querySelectorAll('.cap nav a[href^="#"]'));
  var secs = links.map(function (a) { return d.querySelector(a.getAttribute("href")); });
  var fosques = Array.prototype.slice.call(d.querySelectorAll(".fosca"));
  function mostraAlMenu(a) {
    var n = a.closest(".subnav ol") || a.parentElement, ra = a.getBoundingClientRect(), rn = n.getBoundingClientRect();
    if (ra.left < rn.left || ra.right > rn.right) n.scrollLeft += ra.left - rn.left - 24;
  }
  function pad() {
    if (!cap) return;
    root.style.scrollPaddingTop = (cap.offsetHeight + 8) + "px";
    root.style.setProperty("--cap-h", cap.offsetHeight + "px");
  }

  // Pàgines interiors: pestanyes d'apartats amb l'actiu marcat
  var subLinks = Array.prototype.slice.call(d.querySelectorAll('.subnav a[href^="#"]'));
  var subSecs = subLinks.map(function (a) { return d.querySelector(a.getAttribute("href")); });
  var barra = d.querySelector(".lateral");
  // Mètode de la portada: línia de temps que s'omple en fer scroll
  var metode = d.querySelector(".metode"), passos = metode ? metode.querySelectorAll("li") : [];
  // Targetes d'enllaç entre pàgines amb vora degradada
  d.querySelectorAll(".pager a, .targeta-enllac").forEach(function (a) { a.classList.add("vora-g"); });

  function onScroll() {
    if (!cap) return;
    var y = window.scrollY, hh = cap.offsetHeight;
    if (subLinks.length) {
      var lim = hh + (barra ? barra.offsetHeight : 0) + 40, sc = -1;
      subSecs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < lim) sc = i; });
      subLinks.forEach(function (a, i) { a.classList.toggle("on", i === sc); });
      if (sc >= 0) mostraAlMenu(subLinks[sc]);
    }
    if (metode) {
      var r = metode.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.55)));
      metode.style.setProperty("--prog", reduce ? 1 : p);
      passos.forEach(function (li, i) { li.classList.toggle("ple", p >= (i + 0.5) / passos.length || reduce); });
    }
    cap.style.setProperty("--g", Math.min(y / 120, 1));
    if (prog) prog.style.setProperty("--p", y / Math.max(1, root.scrollHeight - window.innerHeight));
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
    if (cur >= 0 && window.innerWidth < 900) mostraAlMenu(links[cur]);
    cap.classList.toggle("fosc", fosques.some(function (f) { var r = f.getBoundingClientRect(); return r.top < hh && r.bottom > hh + 24; }));
  }
  var actual = d.querySelector('.cap nav a[aria-current="page"]');
  if (actual) { mostraAlMenu(actual); window.addEventListener("load", function () { mostraAlMenu(actual); }); }
  pad(); window.addEventListener("resize", pad);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Commutador AS-IS / TO-BE
  var sw = d.querySelector(".commutador");
  if (sw) {
    var vistes = d.querySelectorAll("[data-vista]"), titol = d.getElementById("titol-model"), nota = d.getElementById("nota-model");
    sw.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.dataset.v; sw.dataset.v = v;
        sw.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        vistes.forEach(function (img) { img.classList.toggle("off", img.dataset.vista !== v); });
        if (titol) titol.textContent = b.dataset.titol;
        if (nota) nota.textContent = b.dataset.nota;
      });
    });
  }
})();
