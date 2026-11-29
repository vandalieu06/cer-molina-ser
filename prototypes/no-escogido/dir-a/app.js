/* =========================================================
   CER Molina Segura · Dirección A · Tablón vivo
   Shell de 6 pantallas: portada, listado, ficha, adoptar,
   sobre nosotros y donaciones.
   Datos reales embebidos (prototypes/data/cats.json).
   ========================================================= */
(function () {
  "use strict";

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

  var ADOPTED = ["abigail", "akira", "anko", "apolo", "ariel", "bella", "betty", "bruma", "cosmo", "cristal"];
  var SCREENS = ["portada", "listado", "ficha", "adoptar", "nosotros", "donaciones"];
  var TOTAL = CATS.length;
  var IBAN = "ES27 0049 4677 2128 1617 3399";

  var state = {
    screen: "portada",
    sex: "",
    age: "",
    q: "",
    slug: "blas",
    shot: false
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var revealObserver = null;
  var revealDone = new WeakSet();
  var counted = new WeakSet();
  var countObservers = new WeakMap();

  function sexLabel(sex) { return sex === "h" ? "Hembra" : "Macho"; }
  function stageLabel(bucket, sex) {
    if (bucket === "gatito") return sex === "h" ? "Gatita" : "Gatito";
    if (bucket === "adulto") return sex === "h" ? "Adulta" : "Adulto";
    return "Joven";
  }
  function normalize(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function validScreen(value) { return SCREENS.indexOf(value) !== -1 ? value : null; }
  function findCat(slug) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i];
    return null;
  }
  function catPhoto(slug) { return "../../web/assets/cats-photo/" + slug + ".webp"; }

  /* ---------- URL y estado ---------- */
  function readParams(params) {
    var screen = validScreen(params.get("screen"));
    if (screen) state.screen = screen;
    state.sex = params.get("sex") === "m" || params.get("sex") === "h" ? params.get("sex") : "";
    state.age = ["joven", "adulto", "gatito"].indexOf(params.get("age")) !== -1 ? params.get("age") : "";
    state.q = (params.get("q") || "").slice(0, 60);
    var slug = (params.get("c") || "").toLowerCase().trim();
    state.slug = slug || "blas";
    if (params.has("shot")) state.shot = params.get("shot") === "1";
  }

  function writeURL() {
    var params = new URLSearchParams();
    params.set("screen", state.screen);
    if (state.screen === "ficha") params.set("c", state.slug);
    if (state.screen === "listado") {
      if (state.sex) params.set("sex", state.sex);
      if (state.age) params.set("age", state.age);
      if (state.q) params.set("q", state.q);
    }
    if (state.shot) params.set("shot", "1");
    var next = location.pathname + "?" + params.toString();
    if (next !== location.pathname + location.search) {
      history.replaceState(null, "", next);
    }
  }

  /* ---------- chrome (título, aria-current, barra) ---------- */
  function updateChrome() {
    var cat = findCat(state.slug) || CATS[0];
    var titles = {
      portada: "CER Molina Segura · Gatos en adopción en Molina de Segura",
      listado: "Gatos en adopción · CER Molina Segura",
      ficha: cat.name + " busca familia · CER Molina Segura",
      adoptar: "Cómo adoptar · CER Molina Segura",
      nosotros: "Sobre nosotros · CER Molina Segura",
      donaciones: "Donaciones · CER Molina Segura"
    };
    document.title = titles[state.screen];

    $$("[data-nav]").forEach(function (el) {
      if (el.dataset.nav.split(" ").indexOf(state.screen) !== -1) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    $$(".has-sub").forEach(function (el) {
      var active = state.screen === "adoptar" || state.screen === "listado" || state.screen === "ficha";
      el.classList.toggle("is-section", active);
    });

    $$("[data-proto-screen]").forEach(function (el) {
      if (el.dataset.protoScreen === state.screen) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    });
    var protoSelect = $("#proto-screen-select");
    if (protoSelect) protoSelect.value = state.screen;
    $$("[data-dir]").forEach(function (el) {
      var dir = el.dataset.dir;
      var suffix = state.screen === "ficha" ? "?screen=ficha&c=" + encodeURIComponent(state.slug) : "?screen=" + state.screen;
      el.setAttribute("href", "../dir-" + dir + "/index.html" + suffix);
      if (dir === "a") el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    });
  }

  /* ---------- reveals ---------- */
  function applyStagger() {
    $$("[data-stagger]").forEach(function (group) {
      $$(".reveal", group).forEach(function (el, i) {
        el.style.setProperty("--d", Math.min(i * 50, 280) + "ms");
      });
    });
  }

  function initReveals(root) {
    var scope = root || document;
    var items = $$(".reveal", scope).filter(function (el) { return !revealDone.has(el) && !el.classList.contains("is-in"); });
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || reduced.matches) {
      items.forEach(function (el) { el.classList.add("is-in"); revealDone.add(el); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealDone.add(entry.target);
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -2% 0px", threshold: 0.02 });
    }
    items.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- contadores ---------- */
  function initCounters(root) {
    var scope = root || document;
    $$(".count[data-count]", scope).forEach(function (el) {
      if (counted.has(el) || countObservers.has(el)) return;
      var target = parseInt(el.dataset.count, 10) || 0;
      if (reduced.matches || state.shot) { el.textContent = target; counted.add(el); return; }

      var obs = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        countObservers.delete(el);
        counted.add(el);
        if (reduced.matches) { el.textContent = target; return; }
        el.textContent = "0";
        var start = 0;
        var duration = 780;
        function tick(now) {
          if (!start) start = now;
          var progress = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = target;
        }
        requestAnimationFrame(tick);
      }, { threshold: 0.35 });
      countObservers.set(el, obs);
      obs.observe(el);
    });
  }

  /* ---------- tarjetas de aviso ---------- */
  var arrowSVG = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
  var alertSVG = '<svg class="ico" aria-hidden="true"><use href="#i-alert"/></svg>';

  function noticeHTML(cat, opts) {
    opts = opts || {};
    var index = typeof opts.index === "number" ? opts.index : null;
    var animated = !!opts.animate;
    var rotation = typeof opts.rot === "number" ? "--rot:" + opts.rot + "deg;" : "";
    var delay = animated ? "--i:" + Math.min(index || 0, 20) + ";" : "";
    var meta = sexLabel(cat.sex) + " · " + cat.age + (cat.bucket === "gatito" ? " · " + stageLabel(cat.bucket, cat.sex) : "");

    return '<a class="notice' + (animated ? " notice-anim" : "") + '" href="?screen=ficha&amp;c=' + cat.slug + '"' +
      (rotation || delay ? ' style="' + rotation + delay + '"' : "") + ">" +
      '<span class="notice-photo"><img src="' + catPhoto(cat.slug) + '" alt="" width="520" height="520" loading="lazy" decoding="async">' +
      (index !== null ? '<span class="notice-num" aria-hidden="true">' + pad(index + 1) + "</span>" : "") +
      "</span>" +
      '<span class="notice-body">' +
      '<span class="notice-meta">' + meta + "</span>" +
      '<span class="notice-name">' + cat.name + "</span>" +
      '<span class="notice-char">' + cat.character + "</span>" +
      (cat.note ? '<span class="notice-note">' + alertSVG + " Caso especial</span>" : "") +
      '<span class="notice-foot">Ver ficha ' + arrowSVG + "</span>" +
      "</span></a>";
  }

  /* ---------- listado ---------- */
  var grid = null;
  var emptyState = null;
  var countLine = null;
  var clearAll = null;
  var searchInput = null;
  var chips = [];

  function filteredCats() {
    var q = normalize(state.q.trim());
    return CATS.filter(function (cat) {
      if (state.sex && cat.sex !== state.sex) return false;
      if (state.age && cat.bucket !== state.age) return false;
      if (q && normalize(cat.name).indexOf(q) === -1) return false;
      return true;
    });
  }

  function syncFilterUI() {
    chips.forEach(function (chip) {
      var on = state[chip.dataset.filter] === chip.dataset.value;
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (searchInput && document.activeElement !== searchInput) searchInput.value = state.q;
    if (clearAll) clearAll.hidden = !(state.sex || state.age || state.q);
  }

  function renderList(opts) {
    opts = opts || {};
    if (!grid) return;
    var list = filteredCats();
    var rots = [-0.55, 0.45, -0.35, 0.6, -0.5, 0.35, -0.45, 0.55];

    grid.innerHTML = list.map(function (cat, i) {
      return noticeHTML(cat, { index: i, animate: opts.animate !== false, rot: rots[i % rots.length] });
    }).join("");
    grid.hidden = list.length === 0;

    if (emptyState) emptyState.hidden = list.length !== 0;
    if (countLine) countLine.innerHTML = "Mostrando <strong>" + list.length + "</strong> de " + TOTAL + " avisos";
    syncFilterUI();
  }

  function clearFilters(focusSearch) {
    state.sex = "";
    state.age = "";
    state.q = "";
    renderList({ animate: true });
    writeURL();
    if (focusSearch && searchInput) searchInput.focus();
  }

  /* ---------- ficha ---------- */
  function renderFicha() {
    var found = findCat(state.slug);
    var cat = found || CATS[0];
    var invalid = !found;

    var flash = $("#ficha-invalid");
    if (flash) flash.hidden = !invalid;

    var nameEl = $("#ficha-name");
    if (nameEl) nameEl.textContent = cat.name;
    var crumb = $("#crumb-name");
    if (crumb) crumb.textContent = cat.name;

    var img = $("#ficha-img");
    if (img) {
      img.src = catPhoto(cat.slug);
      img.alt = "Retrato de " + cat.name;
    }
    var capMeta = $("#ficha-cap-meta");
    if (capMeta) capMeta.textContent = sexLabel(cat.sex) + " · " + cat.age;

    var meta = $("#ficha-meta");
    if (meta) meta.textContent = sexLabel(cat.sex) + " · " + cat.age + " · " + stageLabel(cat.bucket, cat.sex);

    var quote = $("#ficha-char");
    if (quote) quote.textContent = cat.character;

    var note = $("#ficha-note");
    var noteText = $("#ficha-note-text");
    if (note) note.hidden = !cat.note;
    if (noteText) noteText.textContent = cat.note ? cat.note.replace(/^Caso especial:\s*/, "") : "";

    var rows = [
      ["Sexo", sexLabel(cat.sex), false],
      ["Edad", cat.age, false],
      ["Etapa", stageLabel(cat.bucket, cat.sex), false],
      ["Carácter", cat.character, false],
      ["Estado", "En adopción", false],
      ["Fecha de entrada", "Pendiente de CER", true],
      ["Ficha médica", "Pendiente de CER", true],
      ["Aportación", "Pendiente de CER", true]
    ];
    var data = $("#ficha-data");
    if (data) {
      data.innerHTML = rows.map(function (row) {
        return "<div><dt>" + row[0] + "</dt><dd" + (row[2] ? ' class="pend"' : "") + ">" + row[1] + "</dd></div>";
      }).join("");
    }

    var related = $("#ficha-related");
    if (related) {
      var pos = CATS.indexOf(cat);
      var steps = [1, 3, 5];
      var cards = [];
      steps.forEach(function (step) {
        var other = CATS[(pos + step) % CATS.length];
        if (other && other.slug !== cat.slug) cards.push(other);
      });
      related.innerHTML = cards.map(function (other, i) {
        return noticeHTML(other, { rot: [-0.5, 0.45, -0.35][i], index: null });
      }).join("");
    }
  }

  /* ---------- pantallas ---------- */
  function showScreen(name, opts) {
    opts = opts || {};
    var animate = opts.animate !== false;
    state.screen = name;

    $$(".screen").forEach(function (section) {
      var on = section.dataset.screen === name;
      section.hidden = !on;
      if (on && animate) {
        section.classList.remove("screen-in");
        void section.offsetWidth;
        section.classList.add("screen-in");
      }
    });
    document.body.dataset.screen = name;

    if (name === "listado") {
      syncFilterUI();
      renderList({ animate: false });
    }
    if (name === "ficha") renderFicha();

    updateChrome();

    var section = $('.screen[data-screen="' + name + '"]');
    if (section) {
      initReveals(section);
      initCounters(section);
      if (animate) {
        window.scrollTo(0, 0);
        section.focus({ preventScroll: true });
      }
    }
  }

  /* ---------- menú móvil ---------- */
  var menu = null;
  var menuToggle = null;
  var lastFocus = null;

  function openMenu() {
    if (!menu || !menuToggle) return;
    lastFocus = document.activeElement;
    menu.inert = false;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Cerrar menú");
    window.setTimeout(function () {
      var first = $("a[href], button", menu);
      if (first && document.body.classList.contains("menu-open")) first.focus();
    }, 60);
  }

  function closeMenu(restoreFocus) {
    if (!menu || !menuToggle) return;
    var wasOpen = document.body.classList.contains("menu-open");
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    if (wasOpen) menu.inert = true;
    if (restoreFocus && wasOpen) {
      var target = lastFocus && document.contains(lastFocus) ? lastFocus : menuToggle;
      target.focus();
    }
  }

  function initMenu() {
    menu = $("#mobile-menu");
    menuToggle = $(".menu-toggle");
    if (!menu || !menuToggle) return;

    menu.inert = true;
    menuToggle.addEventListener("click", function () {
      if (document.body.classList.contains("menu-open")) closeMenu(true);
      else openMenu();
    });

    var subToggle = $(".mobile-sub-toggle", menu);
    var sub = $("#m-adopciones");
    if (subToggle && sub) {
      subToggle.addEventListener("click", function () {
        var open = subToggle.getAttribute("aria-expanded") === "true";
        subToggle.setAttribute("aria-expanded", open ? "false" : "true");
        sub.hidden = open;
      });
    }

    document.addEventListener("keydown", function (event) {
      if (!document.body.classList.contains("menu-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== "Tab") return;
      var items = $$("a[href], button:not([disabled])", menu).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (!menu.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    var desktop = window.matchMedia("(min-width: 1180px)");
    var onChange = function (event) { if (event.matches) closeMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* ---------- enlaces internos ---------- */
  function handleInternalClick(event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest ? event.target.closest("a[href]") : null;
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;
    var rawHref = link.getAttribute("href") || "";
    if (rawHref.charAt(0) === "#") return; // ancla interna: la maneja el navegador

    var url;
    try { url = new URL(link.getAttribute("href"), location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname !== location.pathname) return;
    if (!url.searchParams.has("screen")) return;

    event.preventDefault();
    var wasShot = state.shot;
    closeMenu(false);
    readParams(url.searchParams);
    if (!url.searchParams.has("shot")) state.shot = wasShot;
    writeURL();
    showScreen(state.screen, { animate: true });
  }

  /* ---------- teclado ---------- */
  function initKeyboard() {
    document.addEventListener("keydown", function (event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      var target = event.target;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (target && target.closest && target.closest(".adopted-strip")) return;
      if (document.body.classList.contains("menu-open")) return;

      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        var index = SCREENS.indexOf(state.screen);
        var step = event.key === "ArrowRight" ? 1 : SCREENS.length - 1;
        var next = SCREENS[(index + step) % SCREENS.length];
        if (next === "listado" || next === "ficha") {
          // conserva los filtros solo mientras se está en el listado
          if (state.screen !== "listado") { state.sex = ""; state.age = ""; state.q = ""; }
        }
        state.screen = next;
        writeURL();
        showScreen(next, { animate: true });
      }
      if (event.key === "1" || event.key === "2" || event.key === "3") {
        var dir = event.key === "1" ? "a" : event.key === "2" ? "b" : "c";
        var params = new URLSearchParams();
        params.set("screen", state.screen);
        if (state.screen === "ficha") params.set("c", state.slug);
        window.location.href = "../dir-" + dir + "/index.html?" + params.toString();
      }
    });
  }

  /* ---------- copiar IBAN ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(area);
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  function initCopyIBAN() {
    $$(".js-copy-iban").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.dataset.copy || IBAN;
        var status = document.getElementById(btn.dataset.status || "");
        copyText(text).then(function () {
          if (status) status.textContent = "IBAN copiado al portapapeles.";
        }).catch(function () {
          if (status) status.textContent = "No se pudo copiar. El IBAN está a la vista: " + text;
        });
      });
    });
  }

  /* ---------- hueco del pie bajo la barra ---------- */
  var protoBar = null;

  function measureProtoBar() {
    if (!protoBar) return;
    var h = document.body.classList.contains("is-shot") ? 0 : protoBar.offsetHeight;
    document.documentElement.style.setProperty("--proto-h", h + "px");
  }

  function initProtoBar() {
    protoBar = $("#proto-bar");
    if (!protoBar) return;
    var protoSelect = $("#proto-screen-select");
    if (protoSelect) {
      protoSelect.addEventListener("change", function () {
        var link = document.querySelector('a[data-proto-screen="' + protoSelect.value + '"]');
        if (link) link.click();
      });
    }
    measureProtoBar();
    if ("ResizeObserver" in window) new ResizeObserver(measureProtoBar).observe(protoBar);
    window.addEventListener("resize", measureProtoBar);
    window.addEventListener("load", measureProtoBar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureProtoBar);
  }

  /* ---------- inicio ---------- */
  function init() {
    grid = $("#listado-grid");
    emptyState = $("#empty-state");
    countLine = $("#results-count");
    clearAll = $("#clear-all");
    searchInput = $("#q");
    chips = $$(".chip[data-filter]");

    readParams(new URLSearchParams(location.search));
    if (state.shot) document.body.classList.add("is-shot");

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var key = chip.dataset.filter;
        var value = chip.dataset.value;
        state[key] = state[key] === value ? "" : value;
        syncFilterUI();
        renderList({ animate: true });
        writeURL();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.q = searchInput.value.trim();
        renderList({ animate: false });
        writeURL();
      });
      searchInput.addEventListener("search", function () {
        state.q = searchInput.value.trim();
        renderList({ animate: false });
        writeURL();
      });
    }

    if (clearAll) clearAll.addEventListener("click", function () { clearFilters(true); });
    var emptyClear = $("#empty-clear");
    if (emptyClear) emptyClear.addEventListener("click", function () { clearFilters(true); });

    initMenu();
    initKeyboard();
    initCopyIBAN();
    initProtoBar();
    document.addEventListener("click", handleInternalClick);

    applyStagger();
    showScreen(state.screen, { animate: false });
    initReveals(document);
    initCounters(document);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
