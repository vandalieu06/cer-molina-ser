/* ==========================================================================
   CER Molina Segura — prototipo · Dirección C · Cartel de colonia
   Shell único de 6 pantallas. HTML + CSS + JS vanilla, sin dependencias.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Datos reales (embebidos desde prototypes/data/cats.json) ---------- */
  var SITE = {
    email: "cermolinadesegura@gmail.com",
    form: "https://docs.google.com/forms/d/e/1FAIpQLSdki74okfXOeDqiX-YLepdKr16wm3xGk-8C0uN4wyFbni9ymQ/viewform"
  };

  var CATS = [
    { slug: "blas", name: "Blas", sex: "m", age: "1 año", bucket: "joven", character: "Sociable y cariñoso", note: null },
    { slug: "carlitos", name: "Carlitos", sex: "m", age: "1 año", bucket: "joven", character: "Sociable y cariñoso", note: null },
    { slug: "lila", name: "Lila", sex: "h", age: "4 años", bucket: "adulto", character: "Extremadamente cariñosa", note: "Caso especial: está en la calle y necesita una familia que la acoja y le enseñe lo que es un hogar. Adopción preferible en Murcia." },
    { slug: "lorna", name: "Lorna", sex: "h", age: "2 meses", bucket: "gatito", character: "Gatita de colonia", note: null },
    { slug: "noa", name: "Noa", sex: "h", age: "1 año", bucket: "joven", character: "Extremadamente cariñosa", note: "Caso especial: está en la calle y necesita una familia que la acoja y le enseñe lo que es un hogar. Adopción solo en Murcia." },
    { slug: "principe", name: "Príncipe", sex: "m", age: "1 año y medio", bucket: "joven", character: "Cariñoso y súper sociable", note: null },
    { slug: "romeo", name: "Romeo", sex: "m", age: "4 años", bucket: "adulto", character: "Cariñoso", note: null },
    { slug: "rosita", name: "Rosita", sex: "h", age: "3 años", bucket: "adulto", character: "Buena y tranquila", note: null },
    { slug: "salem", name: "Salem", sex: "m", age: "2 años", bucket: "joven", character: "Súper sociable", note: null },
    { slug: "saly", name: "Saly", sex: "h", age: "8 meses", bucket: "joven", character: "Cariñosa y sociable", note: null },
    { slug: "tarzan", name: "Tarzán", sex: "m", age: "4 años", bucket: "adulto", character: "Extremadamente cariñoso y curioso", note: "Caso especial: está en la calle y necesita una familia que lo acoja y le enseñe lo que es un hogar." },
    { slug: "teo", name: "Teo", sex: "m", age: "2 años", bucket: "joven", character: "Sociable", note: null },
    { slug: "wanda", name: "Wanda", sex: "h", age: "2 meses", bucket: "gatito", character: "Cariñosa y juguetona", note: null },
    { slug: "zoe", name: "Zoe", sex: "h", age: "8 meses", bucket: "joven", character: "Sociable y tranquilo", note: null }
  ];

  var SCREENS = ["portada", "listado", "ficha", "adoptar", "nosotros", "donaciones"];
  var SCREEN_TITLES = {
    portada: "CER Molina Segura · 14 gatos buscan familia",
    listado: "Gatos en adopción · CER Molina Segura",
    adoptar: "Cómo adoptar · CER Molina Segura",
    nosotros: "Sobre nosotros · CER Molina Segura",
    donaciones: "Donaciones · CER Molina Segura"
  };
  var BUCKET_LABEL = { gatito: "Gatito", joven: "Joven", adulto: "Adulto" };
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  var params = new URLSearchParams(window.location.search);
  var shotMode = params.get("shot") === "1";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var state = {
    screen: "portada",
    cat: "blas",
    invalid: false,
    filters: { sex: "todos", age: "todos", q: "" }
  };

  var lastScreen = null;
  var lastFocus = null;
  var revealObserver = null;
  var counterObserver = null;

  /* ---------- Utilidades ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function norm(value) {
    return String(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function sexLabel(cat) { return cat.sex === "m" ? "Macho" : "Hembra"; }
  function sexWord(cat) { return cat.sex === "m" ? "gato" : "gata"; }
  function catIndex(cat) { return CATS.indexOf(cat); }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function findCat(slug) { return CATS.filter(function (c) { return c.slug === slug; })[0] || null; }
  function currentCat() { return findCat(state.cat) || CATS[0]; }

  function addListFilters(p) {
    if (state.filters.sex !== "todos") p.set("sex", state.filters.sex);
    if (state.filters.age !== "todos") p.set("age", state.filters.age);
    var q = state.filters.q.trim();
    if (q) p.set("q", q);
    return p;
  }

  function routeParams(screen, cat) {
    var p = new URLSearchParams();
    p.set("screen", screen);
    if (screen === "ficha") p.set("c", cat || state.cat);
    if (screen === "listado") addListFilters(p);
    if (shotMode) p.set("shot", "1");
    return p;
  }

  function fichaUrl(slug) {
    return "index.html?" + routeParams("ficha", slug).toString();
  }

  function buildUrl(screen) {
    return "index.html?" + routeParams(screen || state.screen, state.cat).toString();
  }

  /* ---------- URL / estado ---------- */
  function parseUrl() {
    var p = new URLSearchParams(window.location.search);
    var screen = p.get("screen");
    state.screen = SCREENS.indexOf(screen) !== -1 ? screen : "portada";

    var slug = p.get("c");
    var found = slug ? findCat(slug) : null;
    if (state.screen === "ficha") {
      if (found) {
        state.cat = found.slug;
        state.invalid = false;
      } else {
        state.cat = CATS[0].slug;
        state.invalid = Boolean(slug);
      }
    } else {
      if (found) state.cat = found.slug;
      state.invalid = false;
    }

    var sex = p.get("sex");
    var age = p.get("age");
    state.filters.sex = sex === "m" || sex === "h" ? sex : "todos";
    state.filters.age = ["gatito", "joven", "adulto"].indexOf(age) !== -1 ? age : "todos";
    state.filters.q = p.get("q") || "";
  }

  /* ---------- Navegación ---------- */
  function navigate(screen, options) {
    options = options || {};
    if (SCREENS.indexOf(screen) === -1) screen = "portada";

    state.screen = screen;
    state.invalid = false;
    if (screen === "ficha") {
      var cat = options.cat ? findCat(options.cat) : currentCat();
      state.cat = cat ? cat.slug : CATS[0].slug;
    }

    var url = buildUrl(screen);
    if (options.replace) {
      window.history.replaceState({ screen: screen }, "", url);
    } else {
      window.history.pushState({ screen: screen }, "", url);
    }
    render({ scroll: options.scroll !== false, focus: options.focus !== false });
  }

  function goDirection(dir) {
    var p = routeParams(state.screen, state.cat);
    window.location.href = "../dir-" + dir + "/index.html?" + p.toString();
  }

  /* ---------- Render general ---------- */
  function render(options) {
    options = options || {};
    var screen = state.screen;
    var section = $('[data-screen="' + screen + '"]');
    if (!section) return;
    var changed = lastScreen !== screen;

    $$("[data-screen]").forEach(function (sec) {
      var on = sec === section;
      sec.hidden = !on;
      if (on && changed) {
        sec.classList.remove("is-enter");
        void sec.offsetWidth;
        sec.classList.add("is-enter");
      }
    });
    lastScreen = screen;

    if (screen === "listado") renderListado({ syncUI: true });
    if (screen === "ficha") renderFicha(state.cat);

    updateNav();
    updateProtoBar();
    updateTitle();

    setupReveals(section);
    runCounters(section);

    if (options.scroll) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    if (options.focus) {
      var h1 = $("h1", section);
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        try { h1.focus({ preventScroll: true }); } catch (err) { h1.focus(); }
      }
    }
  }

  function updateTitle() {
    var title;
    if (state.screen === "ficha") {
      title = currentCat().name + " · CER Molina Segura";
    } else {
      title = SCREEN_TITLES[state.screen] || SCREEN_TITLES.portada;
    }
    document.title = title;
  }

  function updateNav() {
    var adopcionScreens = ["listado", "ficha", "adoptar"];

    $$("[data-nav]").forEach(function (el) {
      el.classList.remove("is-section");
      var key = el.dataset.nav;
      var current =
        (key === "inicio" && state.screen === "portada") ||
        (key === "nosotros" && state.screen === "nosotros") ||
        (key === "donaciones" && state.screen === "donaciones");

      if (current) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");

      if (key === "adopciones" && adopcionScreens.indexOf(state.screen) !== -1) {
        el.classList.add("is-section");
      }
    });

    var subKey = state.screen === "listado" || state.screen === "ficha" ? "listado" : state.screen === "adoptar" ? "adoptar" : null;
    $$("[data-subnav]").forEach(function (el) {
      if (subKey && el.dataset.subnav === subKey) {
        el.setAttribute("aria-current", "page");
      } else {
        el.removeAttribute("aria-current");
      }
    });
  }

  function updateProtoBar() {
    if (shotMode) return;
    var current = routeParams(state.screen, state.cat);

    $$("[data-dir]").forEach(function (a) {
      var dir = a.dataset.dir;
      var q = new URLSearchParams(current);
      var base = dir === "c" ? "index.html" : "../dir-" + dir + "/index.html";
      a.href = base + "?" + q.toString();
      var isCurrent = dir === "c";
      a.classList.toggle("is-active", isCurrent);
      if (isCurrent) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });

    $$("[data-proto-screen]").forEach(function (a) {
      var s = a.dataset.protoScreen;
      var q = routeParams(s, state.cat);
      a.href = "index.html?" + q.toString();
      var active = s === state.screen;
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    var protoSelect = $("#proto-screen-select");
    if (protoSelect) protoSelect.value = state.screen;
  }

  /* ---------- Listado ---------- */
  function cardHTML(cat) {
    var index = catIndex(cat);
    var alt = cat.name + ", " + sexWord(cat) + " en adopción";
    return '<a class="cat-card" data-route="ficha" data-c="' + cat.slug + '" href="' + fichaUrl(cat.slug) + '">' +
      '<span class="cat-photo">' +
        '<img src="../../web/assets/cats-photo/' + cat.slug + '.webp" alt="' + esc(alt) + '" width="520" height="520" loading="lazy" decoding="async">' +
        '<span class="cat-no">' + pad2(index + 1) + '</span>' +
        (cat.note ? '<span class="cat-badge">Caso especial</span>' : "") +
      "</span>" +
      '<span class="cat-body">' +
        '<span class="cat-name">' + esc(cat.name) + "</span>" +
        '<span class="cat-meta">' + sexLabel(cat) + " · " + esc(cat.age) + "</span>" +
        '<span class="cat-char">' + esc(cat.character) + "</span>" +
      "</span>" +
    "</a>";
  }

  function filteredCats() {
    var q = norm(state.filters.q.trim());
    return CATS.filter(function (cat) {
      if (state.filters.sex !== "todos" && cat.sex !== state.filters.sex) return false;
      if (state.filters.age !== "todos" && cat.bucket !== state.filters.age) return false;
      if (q && norm(cat.name).indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderListado(options) {
    options = options || {};
    var grid = $("#cat-grid");
    if (!grid) return;

    if (options.syncUI) syncFiltersUI();

    var list = filteredCats();
    var hasFilters = state.filters.sex !== "todos" || state.filters.age !== "todos" || state.filters.q.trim() !== "";

    grid.innerHTML = list.map(cardHTML).join("");
    grid.hidden = list.length === 0;

    var empty = $("#empty");
    if (empty) empty.hidden = list.length !== 0;

    var count = $("#result-count");
    if (count) count.textContent = String(list.length);

    var line = $("#results-line");
    if (line) {
      line.textContent = !hasFilters
        ? "Las " + CATS.length + " fichas"
        : "Mostrando " + list.length + " de " + CATS.length + " fichas";
    }

    $$(".cat-card", grid).forEach(function (card, i) {
      card.style.setProperty("--d", Math.min(i, 10) * 40 + "ms");
    });
  }

  function syncFiltersUI() {
    var q = $("#q");
    if (q) q.value = state.filters.q;
    $$('input[name="sex"]').forEach(function (radio) { radio.checked = radio.value === state.filters.sex; });
    $$('input[name="age"]').forEach(function (radio) { radio.checked = radio.value === state.filters.age; });
  }

  function announceResults() {
    var live = $("#filters-live");
    if (!live) return;
    var n = filteredCats().length;
    live.textContent = n === 0
      ? "Ningún gato coincide con los filtros."
      : n + (n === 1 ? " gato en el listado." : " gatos en el listado.");
  }

  function bumpCount() {
    var count = $("#result-count");
    if (!count) return;
    count.classList.remove("is-bump");
    void count.offsetWidth;
    count.classList.add("is-bump");
  }

  function updateFilters(patch, options) {
    options = options || {};
    Object.assign(state.filters, patch);
    window.history.replaceState({ screen: "listado" }, "", buildUrl("listado"));
    renderListado({ syncUI: false });
    if (options.announce !== false) {
      announceResults();
      bumpCount();
    }
  }

  function resetFilters(focusSearch) {
    state.filters = { sex: "todos", age: "todos", q: "" };
    window.history.replaceState({ screen: "listado" }, "", buildUrl("listado"));
    renderListado({ syncUI: true });
    announceResults();
    bumpCount();
    if (focusSearch) {
      var q = $("#q");
      if (q) q.focus();
    }
  }

  function initFilters() {
    var form = $("#filters");
    var q = $("#q");
    if (!form || !q) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      q.blur();
    });

    q.addEventListener("input", function () {
      updateFilters({ q: q.value });
    });

    $$('input[name="sex"]', form).forEach(function (radio) {
      radio.addEventListener("change", function () {
        updateFilters({ sex: radio.value });
      });
    });

    $$('input[name="age"]', form).forEach(function (radio) {
      radio.addEventListener("change", function () {
        updateFilters({ age: radio.value });
      });
    });

    var reset = $("#reset-filters");
    if (reset) reset.addEventListener("click", function () { resetFilters(true); });
  }

  /* ---------- Ficha ---------- */
  function renderFicha(slug) {
    var root = $("#ficha-root");
    if (!root) return;

    var cat = findCat(slug);
    var invalid = state.invalid || !cat;
    if (!cat) cat = CATS[0];
    state.cat = cat.slug;

    var index = catIndex(cat);
    var num = pad2(index + 1);
    var note = cat.note ? cat.note.replace(/^Caso especial:\s*/i, "") : "";
    var related = [1, 2, 3, 4].map(function (step) { return CATS[(index + step) % CATS.length]; });

    var html =
      '<nav class="crumbs crumbs--dark" aria-label="Ruta de navegación">' +
        '<a data-route="portada" href="index.html?screen=portada">Inicio</a><span>/</span>' +
        '<a data-route="listado" href="index.html?screen=listado">Gatos en adopción</a><span>/</span>' +
        '<span aria-current="page">' + esc(cat.name) + "</span>" +
      "</nav>" +
      (invalid
        ? '<p class="notice" role="status"><strong>Ese gato no está en el directorio.</strong> Te mostramos la ficha de ' + esc(CATS[0].name) + ".</p>"
        : "") +
      '<header class="ficha-head">' +
        '<p class="eyebrow">Ficha ' + num + " / " + CATS.length + " · En adopción</p>" +
        '<h1 class="ficha-name" tabindex="-1">' + esc(cat.name) + "</h1>" +
        '<p class="ficha-sub">' + sexLabel(cat) + " · " + esc(cat.age) + " · " + esc(cat.character) + "</p>" +
      "</header>" +
      '<div class="ficha-grid">' +
        '<figure class="ficha-photo">' +
          '<div class="frame">' +
            '<img src="../../web/assets/cats-photo/' + cat.slug + '.webp" alt="Retrato de ' + esc(cat.name) + ", " + sexWord(cat) + ' en adopción" width="520" height="520">' +
            '<span class="tape">En adopción</span>' +
            '<span class="frame-no">' + num + "</span>" +
          "</div>" +
          "<figcaption>Fotografía de " + esc(cat.name) + " · CER Molina Segura</figcaption>" +
        "</figure>" +
        '<div class="ficha-info">' +
          '<dl class="data-table">' +
            "<div><dt>Sexo</dt><dd><strong>" + sexLabel(cat) + "</strong></dd></div>" +
            "<div><dt>Edad</dt><dd>" + esc(cat.age) + " · " + BUCKET_LABEL[cat.bucket] + "</dd></div>" +
            "<div><dt>Carácter</dt><dd>" + esc(cat.character) + "</dd></div>" +
            '<div><dt>Estado</dt><dd><span class="badge">En adopción</span></dd></div>' +
            '<div><dt>Ficha médica</dt><dd class="pending">Pendiente de CER</dd></div>' +
            '<div><dt>Fecha de entrada</dt><dd class="pending">Pendiente de CER</dd></div>' +
            '<div><dt>Aportación</dt><dd class="pending">Pendiente de CER</dd></div>' +
          "</dl>" +
          (note
            ? '<div class="special"><p class="eyebrow">Caso especial</p><p>' + esc(note) + "</p></div>"
            : "") +
          '<div class="ficha-cta">' +
            '<p class="eyebrow">Siguiente paso</p>' +
            "<h2>Adoptar a " + esc(cat.name) + "</h2>" +
            "<p>Rellena el formulario de adopción de CER y cuéntales que te interesa " + esc(cat.name) + ".</p>" +
            '<a class="btn btn-gold" href="' + SITE.form + '" target="_blank" rel="noopener">Solicitar adopción' + ARROW + "</a>" +
            '<a class="btn btn-line-light" href="mailto:' + SITE.email + '" target="_blank" rel="noopener">Escribir a CER</a>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<section class="related" aria-labelledby="related-h">' +
        '<div class="section-head">' +
          '<div><p class="section-index">Otros expedientes</p><h2 id="related-h">Sigue mirando</h2></div>' +
          '<a class="link-arrow" data-route="listado" href="index.html?screen=listado">Ver los 14 gatos' + ARROW + "</a>" +
        "</div>" +
        '<div class="cat-grid">' + related.map(cardHTML).join("") + "</div>" +
      "</section>" +
      '<p class="pending-note">Ficha médica, fecha de entrada y aportación: pendientes de CER. Si necesitas estos datos antes de adoptar, escribe a ' + SITE.email + ".</p>";

    root.classList.remove("is-swap");
    root.innerHTML = html;
    void root.offsetWidth;
    root.classList.add("is-swap");
  }

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    var menu = $("#mobile-menu");
    var toggle = $("#menu-toggle");
    if (!menu || !toggle) return;
    var closeBtn = $("[data-menu-close]", menu);
    var subBtn = $(".m-sub-btn", menu);
    var sub = $("#m-sub-adopciones");
    var pageShell = [$(".site-header"), $("#main"), $(".site-footer"), $(".topline"), $("#proto-bar")];

    function setShellInert(on) {
      pageShell.forEach(function (el) {
        if (!el) return;
        if (on) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
    }

    function focusables() {
      return $$('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])', menu).filter(function (el) {
        return el.offsetParent !== null && !el.closest("[hidden]");
      });
    }

    function onKeydown(e) {
      if (e.key !== "Tab") return;
      var list = focusables();
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    window.openMenu = function () {
      lastFocus = document.activeElement;
      menu.classList.add("is-open");
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("menu-open");
      setShellInert(true);
      document.addEventListener("keydown", onKeydown);
      var focusTarget = closeBtn || toggle;
      window.requestAnimationFrame(function () {
        focusTarget.focus({ preventScroll: true });
      });
      window.setTimeout(function () {
        if (menu.classList.contains("is-open")) focusTarget.focus({ preventScroll: true });
      }, 60);
    };

    window.closeMenu = function (restoreFocus) {
      if (!menu.classList.contains("is-open")) return;
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      setShellInert(false);
      document.removeEventListener("keydown", onKeydown);
      if (restoreFocus !== false && lastFocus && lastFocus.focus) {
        lastFocus.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) window.closeMenu();
      else window.openMenu();
    });

    if (closeBtn) closeBtn.addEventListener("click", function () { window.closeMenu(); });

    if (subBtn && sub) {
      subBtn.addEventListener("click", function () {
        var open = subBtn.getAttribute("aria-expanded") === "true";
        subBtn.setAttribute("aria-expanded", String(!open));
        sub.hidden = open;
      });
    }

    menu.addEventListener("click", function (e) {
      if (e.target === menu) window.closeMenu();
    });

    menu.addEventListener("transitionend", function () {
      if (!menu.classList.contains("is-open")) menu.setAttribute("aria-hidden", "true");
    });
  }

  /* ---------- Reveals ---------- */
  function initReveals() {
    if (!("IntersectionObserver" in window)) return;
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  }

  function setupReveals(root) {
    var items = $$(".reveal:not(.is-in)", root);
    items.forEach(function (el, i) {
      el.style.setProperty("--d", Math.min(i, 8) * 50 + "ms");
      if (reduceMotion.matches || shotMode || !revealObserver) {
        el.classList.add("is-in");
      } else {
        revealObserver.observe(el);
      }
    });
  }

  /* ---------- Contadores ---------- */
  function initCounters() {
    if (!("IntersectionObserver" in window)) return;
    counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        counterObserver.unobserve(el);
        if (el.dataset.done) return;
        el.dataset.done = "1";
        animateCount(el);
      });
    }, { threshold: 0.4 });
  }

  function animateCount(el) {
    var target = Number(el.dataset.count) || 0;
    if (reduceMotion.matches) {
      el.textContent = String(target);
      return;
    }
    var duration = 850;
    var start = performance.now();
    el.textContent = "0";
    function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(tick);
      else el.textContent = String(target);
    }
    window.requestAnimationFrame(tick);
  }

  function runCounters(root) {
    $$("[data-count]", root).forEach(function (el) {
      if (el.dataset.done) return;
      if (reduceMotion.matches || shotMode || !counterObserver) {
        el.textContent = el.dataset.count;
        el.dataset.done = "1";
        return;
      }
      counterObserver.observe(el);
    });
  }

  /* ---------- Copiar IBAN ---------- */
  function initCopyIban() {
    var buttons = $$("[data-copy-iban]");
    if (!buttons.length) return;

    function statusFor(btn) {
      var block = btn.closest ? btn.closest("[data-iban-block]") : null;
      return block ? $("[data-iban-status]", block) : null;
    }

    function confirm(btn, ok) {
      var status = statusFor(btn);
      if (!status) return;
      var iban = btn.getAttribute("data-copy-iban") || "";
      status.textContent = ok
        ? "IBAN copiado: " + iban
        : "No se pudo copiar. El IBAN es " + iban;
      window.clearTimeout(btn.ibanTimer);
      btn.ibanTimer = window.setTimeout(function () { status.textContent = ""; }, 6000);
    }

    function legacyCopy(value) {
      var field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.top = "-1000px";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(field);
      return ok;
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var iban = btn.getAttribute("data-copy-iban") || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(iban).then(function () {
            confirm(btn, true);
          }, function () {
            confirm(btn, legacyCopy(iban));
          });
        } else {
          confirm(btn, legacyCopy(iban));
        }
      });
    });
  }

  /* ---------- Barra de prototipo ---------- */
  function initProtoBar() {
    if (shotMode) {
      var bar = $("#proto-bar");
      if (bar) bar.hidden = true;
      document.body.classList.add("shot");
      return;
    }
    $$("[data-proto-screen]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(a.dataset.protoScreen, { cat: state.cat, replace: true });
      });
    });
    var protoSelect = $("#proto-screen-select");
    if (protoSelect) protoSelect.addEventListener("change", function () {
      var link = document.querySelector('a[data-proto-screen="' + protoSelect.value + '"]');
      if (link) link.click();
    });
  }

  /* ---------- Eventos globales ---------- */
  function initGlobalEvents() {
    document.addEventListener("click", function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest ? e.target.closest("a[data-route]") : null;
      if (!link) return;
      e.preventDefault();
      if (window.closeMenu) window.closeMenu(false);
      navigate(link.dataset.route, { cat: link.dataset.c || state.cat });
    });

    window.addEventListener("popstate", function () {
      parseUrl();
      render({ scroll: false, focus: true });
    });

    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      var menu = $("#mobile-menu");
      if (e.key === "Escape" && menu && menu.classList.contains("is-open")) {
        e.preventDefault();
        if (window.closeMenu) window.closeMenu();
        return;
      }

      var target = e.target;
      if (target && target.closest && target.closest("input,textarea,select,[contenteditable='true'],[contenteditable='']")) return;
      if (menu && menu.classList.contains("is-open")) return;

      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var i = SCREENS.indexOf(state.screen);
        var next = e.key === "ArrowRight"
          ? SCREENS[(i + 1) % SCREENS.length]
          : SCREENS[(i + SCREENS.length - 1) % SCREENS.length];
        navigate(next, { cat: state.cat });
        return;
      }

      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e.preventDefault();
        goDirection({ "1": "a", "2": "b", "3": "c" }[e.key]);
      }
    });
  }

  /* ---------- Arranque ---------- */
  function init() {
    parseUrl();

    if (shotMode) document.body.classList.add("shot");

    var rawScreen = new URLSearchParams(window.location.search).get("screen");
    if (!rawScreen || SCREENS.indexOf(rawScreen) === -1) {
      window.history.replaceState({ screen: state.screen }, "", buildUrl(state.screen));
    } else if (state.screen === "ficha" && (state.invalid || !new URLSearchParams(window.location.search).get("c"))) {
      window.history.replaceState({ screen: "ficha" }, "", buildUrl("ficha"));
    }

    initMenu();
    initFilters();
    initReveals();
    initCounters();
    initCopyIban();
    initProtoBar();
    initGlobalEvents();
    render({ scroll: false, focus: false });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
