/* Démo de la vraie interface de SauveClone : onglets et détails cliquables, transitions douces. */
(function () {
  "use strict";
  var root = document.getElementById("demo");
  if (!root) return;
  var data = JSON.parse(document.getElementById("demo-data").textContent);
  var stage = root.querySelector(".demo-stage");
  var layer = root.querySelector(".demo-layer");
  var pop = root.querySelector(".demo-pop");
  var popWrap = root.querySelector(".demo-popwrap");
  var narrow = window.matchMedia("(max-width: 640px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var popT = pop.querySelector(".demo-pop-t");
  var popD = pop.querySelector(".demo-pop-d");
  var popGo = pop.querySelector(".demo-pop-go");
  var caption = root.querySelector(".demo-caption");
  var chips = root.querySelectorAll(".demo-chip");
  var imgs = {}, scrollers = {};
  root.querySelectorAll(".demo-shot").forEach(function (im) { imgs[im.dataset.state] = im; });
  var current = null, openSpot = null, pending = null, syncVer = function () {};
  var firstOf = {};
  data.order.forEach(function (s) { var p = data.states[s].page; if (!firstOf[p]) firstOf[p] = s; });

  var preloaded = false;
  function idle(f) { (window.requestIdleCallback || function (c) { setTimeout(c, 400); })(f); }
  function preloadAll() {
    // toute la démo se charge en arrière-plan, un écran après l'autre : chaque clic est instantané
    var list = data.order.slice(), next = function () {
      var k = list.shift();
      if (k) load(k).then(function () { idle(next); });
    };
    next();
  }

  function pct(v) { return (v * 100).toFixed(3) + "%"; }

  function ready(im) {
    // l'image est décodée avant d'apparaître : aucune saccade pendant le fondu
    if (!im.getAttribute("src")) im.setAttribute("src", im.dataset.src);
    if (!im._ready) im._ready = (im.decode ? im.decode() : Promise.resolve()).catch(function () {
      return new Promise(function (ok) {
        if (im.complete) ok(); else { im.addEventListener("load", ok, { once: true }); im.addEventListener("error", ok, { once: true }); }
      });
    });
    return im._ready;
  }

  function scrollerOf(state) {
    var sc = data.states[state].scroll;
    if (!sc) return null;
    if (scrollers[state]) return scrollers[state];
    // la page entière de l'application, qu'on fait défiler comme dans le logiciel
    var box = document.createElement("div");
    box.className = "demo-scroll";
    box.style.left = pct(sc.r[0]); box.style.top = pct(sc.r[1]);
    // un peu de marge à droite (où était la barre de défilement) : les points posés sur les coins restent visibles
    box.style.width = "calc(" + pct(sc.r[2]) + " + 1.6%)"; box.style.height = pct(sc.r[3]);
    box.setAttribute("tabindex", "-1");
    var inner = document.createElement("div");
    inner.className = "demo-scroll-in";
    var im = document.createElement("img");
    im.alt = ""; im.width = 1437; im.height = Math.round(1437 * sc.ratio);
    im.dataset.src = "demo/" + state + "_scroll.webp";
    im.decoding = "async";
    inner.appendChild(im);
    box.appendChild(inner);
    var fade = document.createElement("div");
    fade.className = "demo-scroll-fade";
    fade.style.left = box.style.left; fade.style.width = box.style.width;
    fade.style.top = pct(sc.r[1] + sc.r[3] - 0.09); fade.style.height = "9%";
    var hint = document.createElement("span");
    hint.className = "demo-scroll-hint";
    hint.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5"/></svg>Faire défiler';
    hint.style.left = pct(sc.r[0] + sc.r[2] / 2);
    hint.style.top = pct(sc.r[1] + sc.r[3] - 0.07);
    var o = { box: box, inner: inner, img: im, fade: fade, hint: hint, used: false };
    var tick = false;
    // l'explication se ferme quand on fait défiler soi-même (molette, doigt, clavier)
    var userScroll = function () { if (openSpot && openSpot.parentNode === inner) closePop(); };
    box.addEventListener("wheel", userScroll, { passive: true });
    box.addEventListener("touchmove", userScroll, { passive: true });
    box.addEventListener("keydown", userScroll);
    box.addEventListener("scroll", function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var end = box.scrollTop + box.clientHeight >= box.scrollHeight - 4;
        fade.classList.toggle("off", end);
        if (box.scrollTop > 8 && !o.used) { o.used = true; hint.classList.add("off"); }
      });
    }, { passive: true });
    hint.addEventListener("click", function (e) {
      e.stopPropagation();
      box.scrollBy({ top: box.clientHeight * 0.8, behavior: reduce.matches ? "auto" : "smooth" });
    });
    scrollers[state] = o;
    return o;
  }

  function load(state) {
    var im = imgs[state];
    if (!im) return Promise.resolve();
    var p = [ready(im)], o = scrollerOf(state);
    if (o) p.push(ready(o.img));
    return Promise.all(p);
  }

  function closePop() {
    if (!openSpot) return;
    pop.classList.remove("on");
    popWrap.classList.remove("on");
    pop.setAttribute("aria-hidden", "true");
    openSpot.classList.remove("open");
    openSpot.setAttribute("aria-expanded", "false");
    openSpot = null;
  }

  function show(state, focusFirst) {
    if (!data.states[state] || state === current) return;
    closePop();
    var want = state;
    pending = want;
    var go = function () {
      if (pending !== want) return;          // un autre onglet a été demandé entre-temps
      Object.keys(imgs).forEach(function (k) { imgs[k].classList.toggle("on", k === state); });
      Object.keys(scrollers).forEach(function (k) {
        var o = scrollers[k], on = k === state;
        [o.box, o.fade, o.hint].forEach(function (n) { n.classList.toggle("on", on); });
      });
      var so = scrollers[state];
      if (so) {
        var sc = data.states[state].scroll;
        so.box.scrollTop = Math.round((sc.top || 0) * so.inner.offsetHeight);
        so.fade.classList.remove("off");
      }
      current = state;
      syncVer();
      var page = data.states[state].page;
      root.querySelectorAll(".demo-nav").forEach(function (b) {
        var on = b.dataset.page === page;
        b.classList.toggle("on", on);
        b.setAttribute("aria-current", on ? "page" : "false");
      });
      chips.forEach(function (c) {
        var on = c.dataset.page === page;
        c.classList.toggle("on", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
        if (on && c.scrollIntoView && root.dataset.ready) {
          var row = c.parentNode, l = c.offsetLeft - (row.clientWidth - c.clientWidth) / 2;
          row.scrollTo({ left: l, behavior: "smooth" });
        }
      });
      caption.textContent = data.labels[state] || data.navText[page];
      buildSpots(state);
      if (focusFirst) { var f = layer.querySelector(".demo-spot"); if (f) f.focus({ preventScroll: true }); }
      // les écrans voisins se chargent en avance : le prochain clic est instantané
      data.states[state].spots.forEach(function (z) { if (z.go) load(z.go); });
      if (!preloaded) { preloaded = true; idle(preloadAll); }
    };
    var o = scrollerOf(state);
    if (o && !o.box.parentNode) {
      layer.parentNode.insertBefore(o.box, layer);
      stage.insertBefore(o.hint, layer.nextSibling);
    }
    load(state).then(function () { requestAnimationFrame(go); });
  }

  function buildSpots(state) {
    stage.querySelectorAll(".demo-spot").forEach(function (n) { n.remove(); });
    var st = data.states[state], so = scrollers[state];
    st.spots.forEach(function (z, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "demo-spot";
      b.style.left = pct(z.r[0]); b.style.top = pct(z.r[1]);
      b.style.width = pct(z.r[2]); b.style.height = pct(z.r[3]);
      b.style.setProperty("--i", i);
      b.setAttribute("aria-label", z.t);
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-controls", "demo-pop");
      var dot = document.createElement("span");
      // grande zone : le point dans son coin ; petit bouton : à côté, du côté où il y a de la place
      var sw = z.r[2], sh = z.r[3], sx = z.r[0];
      if (z.s && st.scroll) {                 // mesures dans la page qui défile → mesures dans la fenêtre
        var r = st.scroll.r;
        sw = z.r[2] * r[2]; sx = r[0] + z.r[0] * r[2];
        sh = z.r[3] * r[2] * st.scroll.ratio * (1240 / 780);
      }
      var place = sh >= 0.075 || sw >= 0.3 ? "in" : (sx + sw > 0.86 ? "left" : "right");
      // le point se pose sur le coin de la zone : il ne cache rien (badges, liens…)
      if (place === "in") place = "in corner";
      if (z.dot === "left" || z.dot === "right") place = z.dot;
      dot.className = "demo-dot " + place;
      if (z.rr) b.style.borderRadius = "calc(" + z.rr + "px * var(--k, 1))";
      dot.setAttribute("aria-hidden", "true");
      b.appendChild(dot);
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (openSpot === b) { closePop(); return; }
        openPop(b, z);
      });
      (z.s && so ? so.inner : layer).appendChild(b);
    });
  }

  function openPop(b, z) {
    closePop();
    popT.textContent = z.t;
    popD.textContent = z.d;
    if (z.go && data.states[z.go]) {
      popGo.hidden = false;
      popGo.textContent = data.goText[z.go] || "Voir ›";
      popGo.onclick = function (e) { e.stopPropagation(); show(z.go, true); };
      load(z.go);
    } else {
      popGo.hidden = true;
      popGo.onclick = null;
    }
    if (narrow.matches) {          // téléphone : l'explication s'ouvre sous la fenêtre, lisible
      if (pop.parentNode !== popWrap.firstElementChild) popWrap.firstElementChild.appendChild(pop);
      pop.classList.add("inline");
      pop.style.left = pop.style.top = "";
      void pop.offsetWidth;
      popWrap.classList.add("on");
      pop.classList.add("on");
      pop.setAttribute("aria-hidden", "false");
      b.classList.add("open");
      b.setAttribute("aria-expanded", "true");
      openSpot = b;
      return;
    }
    if (pop.parentNode !== stage) stage.appendChild(pop);
    pop.classList.remove("inline");
    // sous la zone s'il y a la place, sinon au-dessus ; jamais hors de la fenêtre
    pop.style.visibility = "hidden";
    pop.classList.add("measure");
    var W = stage.clientWidth, H = stage.clientHeight;
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.classList.remove("measure");
    var sr = stage.getBoundingClientRect(), br = b.getBoundingClientRect();
    var x = br.left - sr.left, y = br.top - sr.top, w = br.width, h = br.height, gap = 12;
    if (b.parentNode !== layer) {             // zone en partie hors de la page visible : on la ramène
      var box = b.parentNode.parentNode, vr = box.getBoundingClientRect();
      if (br.top < vr.top || br.bottom > vr.bottom) {
        box.scrollTop += br.top < vr.top ? br.top - vr.top - 16 : Math.min(br.top - vr.top - 16, br.bottom - vr.bottom + 16);
        br = b.getBoundingClientRect();
        y = br.top - sr.top;
      }
      var top0 = vr.top - sr.top, bot0 = vr.bottom - sr.top;
      var y2 = Math.max(y, top0), y3 = Math.min(y + h, bot0);
      y = y2; h = Math.max(0, y3 - y2);
    }
    var left, top, below, ax;
    var corner = b.querySelector(".demo-dot.corner");
    if (!corner && (y + h + gap + ph <= H - 8 || y - gap - ph >= 8)) {
      // sous la zone s'il y a la place, sinon au-dessus
      below = y + h + gap + ph <= H - 8;
      ax = x + w / 2;
      top = below ? y + h + gap : y - gap - ph;
    } else {
      // zone avec le point sur son coin : l'explication s'accroche au point « + », jamais au milieu
      var dr = b.querySelector(".demo-dot").getBoundingClientRect();
      var dx = dr.left - sr.left + dr.width / 2, dy = dr.top - sr.top, db = dy + dr.height;
      below = db + gap + ph <= H - 8 || dy - gap - ph < 8;
      ax = dx;
      top = below ? Math.min(db + gap, H - ph - 8) : dy - gap - ph;
    }
    left = Math.min(Math.max(8, ax - pw / 2), W - pw - 8);
    pop.style.left = left + "px";
    pop.style.top = Math.max(8, top) + "px";
    pop.style.setProperty("--ox", Math.min(Math.max(16, ax - left), pw - 16) + "px");
    pop.classList.toggle("up", !below);
    pop.style.visibility = "";
    void pop.offsetWidth;
    pop.classList.add("on");
    pop.setAttribute("aria-hidden", "false");
    b.classList.add("open");
    b.setAttribute("aria-expanded", "true");
    openSpot = b;
  }

  root.querySelectorAll(".demo-nav, .demo-chip").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); show(firstOf[b.dataset.page], false); });
    b.addEventListener("pointerenter", function () { load(firstOf[b.dataset.page]); });
    b.addEventListener("focus", function () { load(firstOf[b.dataset.page]); });
  });
  stage.addEventListener("click", closePop);
  pop.addEventListener("click", function (e) { e.stopPropagation(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openSpot) { var b = openSpot; closePop(); b.focus(); }
  });
  window.addEventListener("resize", closePop);

  // échelle de la fenêtre (1 = taille réelle du logiciel) : les contours suivent l'arrondi des cartes
  var scaleK = function () { stage.style.setProperty("--k", (stage.clientWidth / 1240).toFixed(4)); };
  scaleK();
  if (window.ResizeObserver) new ResizeObserver(scaleK).observe(stage); else window.addEventListener("resize", scaleK);

  // numéro de version en bas à gauche : celui de la dernière version publiée sur GitHub, dès qu'on arrive
  (function () {
    var v = data.ver;
    if (!v || !window.fetch) return;
    var KEY = "sauveclone-version", OK = /^\d{1,3}(\.\d{1,4}){1,3}$/;
    var box = document.createElement("div");
    box.className = "demo-ver";
    box.setAttribute("aria-hidden", "true");
    box.style.left = pct(v.r[0]); box.style.top = pct(v.r[1]);
    box.style.width = pct(v.r[2]); box.style.height = pct(v.r[3]);
    box.style.background = v.bg; box.style.color = v.color;
    box.style.paddingLeft = "calc(" + v.pad + "px * var(--k, 1))";
    box.style.fontSize = "calc(" + v.px + "px * var(--k, 1))";
    var apply = function (num) {
      if (!OK.test(num) || num === v.text) return;
      box.textContent = "Version " + num;
      if (!box.parentNode) stage.insertBefore(box, layer);
      sync();
    };
    var sync = function () {
      var st = current && data.states[current];
      box.classList.toggle("hide", !!(st && st.sheet));
    };
    syncVer = sync;
    try {
      var c = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (c && Date.now() - c.t < 3600e3 && OK.test(c.v)) { apply(c.v); return; }
    } catch (e) { /* stockage indisponible : on demande à GitHub */ }
    fetch("https://api.github.com/repos/Drayoxe/SauveClone-versions/releases/latest",
          { headers: { Accept: "application/vnd.github+json" }, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var num = j && typeof j.tag_name === "string" ? j.tag_name.replace(/^v/i, "").trim() : "";
        if (!OK.test(num)) return;
        try { sessionStorage.setItem(KEY, JSON.stringify({ v: num, t: Date.now() })); } catch (e) { /* rien */ }
        apply(num);
      })
      .catch(function () { /* hors ligne ou GitHub indisponible : le numéro de la capture reste affiché */ });
  })();

  show(data.order[0], false);
  root.dataset.ready = "1";
})();
