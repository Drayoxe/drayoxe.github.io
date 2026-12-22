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
  var popT = pop.querySelector(".demo-pop-t");
  var popD = pop.querySelector(".demo-pop-d");
  var popGo = pop.querySelector(".demo-pop-go");
  var caption = root.querySelector(".demo-caption");
  var chips = root.querySelectorAll(".demo-chip");
  var imgs = {};
  root.querySelectorAll(".demo-shot").forEach(function (im) { imgs[im.dataset.state] = im; });
  var current = null, openSpot = null;
  var firstOf = {};
  data.order.forEach(function (s) { var p = data.states[s].page; if (!firstOf[p]) firstOf[p] = s; });

  function pct(v) { return (v * 100).toFixed(3) + "%"; }

  function load(state) {
    var im = imgs[state];
    if (im && !im.getAttribute("src")) im.setAttribute("src", im.dataset.src);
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
    load(state);
    var im = imgs[state];
    var go = function () {
      Object.keys(imgs).forEach(function (k) { imgs[k].classList.toggle("on", k === state); });
      current = state;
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
    };
    if (im.complete && im.naturalWidth) go();
    else { im.addEventListener("load", go, { once: true }); im.addEventListener("error", go, { once: true }); }
  }

  function buildSpots(state) {
    layer.querySelectorAll(".demo-spot").forEach(function (n) { n.remove(); });
    data.states[state].spots.forEach(function (z, i) {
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
      dot.className = "demo-dot " + (z.r[3] >= 0.075 || z.r[2] >= 0.3 ? "in" : (z.r[0] + z.r[2] > 0.86 ? "left" : "right"));
      dot.setAttribute("aria-hidden", "true");
      b.appendChild(dot);
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (openSpot === b) { closePop(); return; }
        openPop(b, z);
      });
      layer.appendChild(b);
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
    var x = z.r[0] * W, y = z.r[1] * H, w = z.r[2] * W, h = z.r[3] * H, gap = 12;
    var left = Math.min(Math.max(8, x + w / 2 - pw / 2), W - pw - 8);
    var below = y + h + gap + ph <= H - 8;
    var top = below ? y + h + gap : Math.max(8, y - gap - ph);
    if (!below && y - gap - ph < 8) top = Math.max(8, Math.min(H - ph - 8, y + h / 2 - ph / 2));
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    pop.style.setProperty("--ox", Math.min(Math.max(16, x + w / 2 - left), pw - 16) + "px");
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

  show(data.order[0], false);
  root.dataset.ready = "1";
})();
