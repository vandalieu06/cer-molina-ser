/* ═══════════════════════════════════════════════════════════════
   CER Molina Segura · prototipo B · Casa de acogida
   Datos reales embebidos. Sin dependencias.
   ═══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSdki74okfXOeDqiX-YLepdKr16wm3xGk-8C0uN4wyFbni9ymQ/viewform";
  const SCREENS = ["portada", "listado", "ficha", "adoptar", "nosotros", "donaciones", "colonias", "voluntariado"];

  const CATS = [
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

  const ADOPTED = [
    { slug: "abigail", name: "Abigail" },
    { slug: "akira", name: "Akira" },
    { slug: "anko", name: "Anko" },
    { slug: "apolo", name: "Apolo" },
    { slug: "ariel", name: "Ariel" },
    { slug: "bella", name: "Bella" },
    { slug: "betty", name: "Betty" },
    { slug: "bruma", name: "Bruma" },
    { slug: "cosmo", name: "Cosmo" },
    { slug: "cristal", name: "Cristal" }
  ];

  const FEATURED = ["blas", "lila", "salem", "wanda"];
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const getCat = (slug) => CATS.find((cat) => cat.slug === slug) || null;
  const normalize = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const prefersReduced = () => reducedQuery.matches;

  const screens = $$("[data-screen]");
  const header = $("#site-header");
  const menu = $("#mobile-menu");
  const menuToggle = $("#menu-toggle");
  const menuLabel = $(".menu-btn-label");
  const mainEl = $("#main");
  const subToggle = $("#m-sub-toggle");
  const submenu = $("#m-adopciones");
  const proto = $("#proto");
  const adoptBar = $("#adopt-bar");
  const adoptBarKicker = $("#adopt-bar-kicker");
  const adoptBarTitle = $("#adopt-bar-title");
  const adoptBarBtn = $("#adopt-bar-btn");
  const footer = $(".site-footer");

  const catGrid = $("#cat-grid");
  const featuredRail = $("#featured-rail");
  const otherRail = $("#other-rail");
  const adoptedRails = $$("[data-adopted-rail]");
  const countNum = $("#result-count");
  const countLabel = $(".count-label");
  const resultsLive = $("#results-live");
  const resetFilters = $("#reset-filters");
  const emptyState = $("#empty-state");
  const emptyReset = $("#empty-reset");
  const searchInput = $("#search-q");
  const searchClear = $("#search-clear");

  const params = new URLSearchParams(window.location.search);
  const validScreen = SCREENS.includes(params.get("screen")) ? params.get("screen") : "portada";
  const rawCat = params.get("c");
  const requestedCat = rawCat ? getCat(rawCat) : null;

  const state = {
    screen: validScreen,
    visibleScreen: validScreen,
    cat: requestedCat ? requestedCat.slug : "blas",
    sex: ["todos", "m", "h"].includes(params.get("sex")) ? params.get("sex") : "todos",
    age: ["todos", "joven", "adulto", "gatito"].includes(params.get("age")) ? params.get("age") : "todos",
    q: (params.get("q") || "").trim(),
    shot: params.get("shot") === "1",
    invalidCat: validScreen === "ficha" && Boolean(rawCat) && !requestedCat
  };

  let visibleScreen = state.visibleScreen;
  let menuOpen = false;
  let lastFocus = null;
  let footerVisible = false;
  let screenToken = 0;
  let filterTimer = 0;

  /* ── utilidades de URL ─────────────────────────────────────── */
  function queryStringFor(screen, { filters = true } = {}) {
    const query = new URLSearchParams();
    query.set("screen", screen);
    if (screen === "ficha") query.set("c", state.cat);
    if (screen === "listado" && filters) {
      if (state.sex !== "todos") query.set("sex", state.sex);
      if (state.age !== "todos") query.set("age", state.age);
      if (state.q.trim()) query.set("q", state.q.trim());
    }
    if (state.shot) query.set("shot", "1");
    return query.toString();
  }

  function writeUrl() {
    const path = window.location.pathname;
    window.history.replaceState(null, "", `${path}?${queryStringFor(state.screen)}`);
    updateProtoLinks();
  }

  function updateProtoLinks() {
    $$("#proto a[data-dir]").forEach((link) => {
      const dir = link.dataset.dir;
      link.href = `../dir-${dir}/index.html?${queryStringFor(state.screen)}`;
    });
    $$("[data-proto-screen]").forEach((link) => {
      const target = link.dataset.protoScreen;
      link.href = `?${queryStringFor(target)}`;
      link.setAttribute("aria-current", String(target === state.screen));
    });
    const protoSelect = document.querySelector("#proto-screen-select");
    if (protoSelect) protoSelect.value = state.screen;
  }

  /* ── tarjetas ──────────────────────────────────────────────── */
  function catCard(cat) {
    const gender = cat.sex === "h" ? "gata" : "gato";
    const special = cat.note
      ? `<span class="cat-badge">Caso especial</span>`
      : "";
    const query = new URLSearchParams();
    query.set("screen", "ficha");
    query.set("c", cat.slug);
    if (state.shot) query.set("shot", "1");
    const href = `?${query.toString().replace(/&/g, "&amp;")}`;
    return `
      <a class="cat-card" href="${href}" data-screen-link="ficha" data-cat="${cat.slug}" data-reveal>
        <div class="cat-media">
          ${special}
          <img src="../assets/cats-photo/${cat.slug}.webp" alt="Retrato de ${cat.name}, ${gender} en adopción" width="520" height="520" loading="lazy" decoding="async">
        </div>
        <div class="cat-body">
          <h2 class="cat-name"><span>${cat.name}</span><span class="cat-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span></h2>
          <p class="cat-meta">${cat.sex === "h" ? "Hembra" : "Macho"} · ${cat.age}</p>
          <p class="cat-char">${cat.character}</p>
        </div>
      </a>`;
  }

  function adoptedItem(cat) {
    return `
      <div class="adopted-item" data-reveal>
        <span class="adopted-face"><img src="../assets/casa-photo/${cat.slug}.webp" alt="Retrato de ${cat.name}, ya en casa" width="480" height="480" loading="lazy" decoding="async"></span>
        <span class="adopted-name">${cat.name}</span>
        <small>Ya en casa</small>
      </div>`;
  }

  function renderLists() {
    featuredRail.innerHTML = FEATURED.map(getCat).filter(Boolean).map(catCard).join("");
    catGrid.innerHTML = CATS.map(catCard).join("");
    adoptedRails.forEach((rail) => {
      rail.innerHTML = ADOPTED.map(adoptedItem).join("");
    });
    applyStagger();
  }

  function renderOtherCats() {
    const index = CATS.findIndex((cat) => cat.slug === state.cat);
    const ordered = index >= 0
      ? [...CATS.slice(index + 1), ...CATS.slice(0, index)]
      : CATS;
    otherRail.innerHTML = ordered.slice(0, 4).map(catCard).join("");
    setStagger(otherRail);
    observeReveals(otherRail);
  }

  /* ── ficha ─────────────────────────────────────────────────── */
  function renderFicha() {
    const cat = getCat(state.cat) || getCat("blas");
    state.cat = cat.slug;

    const isFemale = cat.sex === "h";
    const gender = isFemale ? "gata" : "gato";
    $("#ficha-name").textContent = cat.name;
    $("#crumb-cat").textContent = cat.name;
    $("#ficha-meta").textContent = `${isFemale ? "Hembra" : "Macho"} · ${cat.age}`;
    $("#ficha-char").textContent = cat.character;
    $("#fact-sex").textContent = isFemale ? "Hembra" : "Macho";
    $("#fact-age").textContent = cat.age;

    const image = $("#ficha-img");
    image.src = `../assets/cats-photo/${cat.slug}.webp`;
    image.alt = `Retrato de ${cat.name}, ${gender} en adopción`;

    const note = $("#ficha-note");
    const noteText = $("#ficha-note-text");
    if (cat.note) {
      note.hidden = false;
      noteText.textContent = cat.note.replace(/^Caso especial:\s*/i, "");
    } else {
      note.hidden = true;
      noteText.textContent = "";
    }

    $("#ficha-notice").hidden = !state.invalidCat;
    $("#ficha-form").href = FORM_URL;
    renderOtherCats();

    document.title = `${cat.name} · CER Molina Segura`;
  }

  /* ── filtros ───────────────────────────────────────────────── */
  function getMatches() {
    const q = normalize(state.q);
    return CATS.filter((cat) => {
      if (state.sex !== "todos" && cat.sex !== state.sex) return false;
      if (state.age !== "todos" && cat.bucket !== state.age) return false;
      if (q && !normalize(cat.name).includes(q)) return false;
      return true;
    });
  }

  function syncFilterButtonStates() {
    $$("[data-filter]").forEach((button) => {
      const group = button.dataset.filter;
      button.setAttribute("aria-pressed", String(state[group] === button.dataset.value));
    });
  }

  function isFiltered() {
    return state.sex !== "todos" || state.age !== "todos" || state.q.trim() !== "";
  }

  function applyFilters({ animate = true, updateUrl = true } = {}) {
    const matches = getMatches();
    const matchedSlugs = new Set(matches.map((cat) => cat.slug));
    const cards = $$(".cat-card", catGrid);

    cards.forEach((card) => {
      card.hidden = !matchedSlugs.has(card.dataset.cat);
    });

    countNum.textContent = String(matches.length);
    countLabel.innerHTML = matches.length === 1 ? "gato<br>en adopción" : "gatos<br>en adopción";
    resultsLive.innerHTML = `<strong>${matches.length}</strong> ${matches.length === 1 ? "gato" : "gatos"} con estos filtros`;
    resetFilters.hidden = !isFiltered();
    emptyState.hidden = matches.length !== 0;
    catGrid.hidden = matches.length === 0;
    searchClear.hidden = !state.q.trim();

    syncFilterButtonStates();

    if (animate && !prefersReduced()) {
      countNum.classList.remove("pop");
      void countNum.offsetWidth;
      countNum.classList.add("pop");
      resultsLive.classList.remove("pop");
      void resultsLive.offsetWidth;
      resultsLive.classList.add("pop");

      const visibleCards = cards.filter((card) => !card.hidden);
      visibleCards.forEach((card, index) => {
        card.classList.remove("is-in");
        card.style.setProperty("--delay", `${Math.min(index, 8) * 45}ms`);
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          visibleCards.forEach((card) => card.classList.add("is-in"));
        });
      });
    }

    if (updateUrl && state.screen === "listado") writeUrl();
    updateAdoptBar();
  }

  function resetFilterState() {
    state.sex = "todos";
    state.age = "todos";
    state.q = "";
    if (searchInput) searchInput.value = "";
  }

  function clearFilters() {
    resetFilterState();
    applyFilters({ animate: true, updateUrl: true });
    if (searchInput) searchInput.focus({ preventScroll: true });
  }

  function setFilter(group, value) {
    if (!["sex", "age"].includes(group)) return;
    state[group] = value;
    applyFilters({ animate: true, updateUrl: true });
  }

  /* ── barra de adopción móvil ───────────────────────────────── */
  function updateAdoptBar() {
    const cat = getCat(state.cat) || getCat("blas");
    const matches = getMatches().length;
    adoptBarBtn.removeAttribute("target");
    adoptBarBtn.removeAttribute("rel");

    if (state.screen === "ficha") {
      adoptBarKicker.textContent = "En adopción";
      adoptBarTitle.textContent = `${cat.name} · ${cat.age}`;
      adoptBarBtn.textContent = "Solicitar";
      adoptBarBtn.href = FORM_URL;
      adoptBarBtn.target = "_blank";
      adoptBarBtn.rel = "noopener";
      adoptBarBtn.dataset.external = "1";
      adoptBarBtn.removeAttribute("data-screen-link");
      return;
    }

    adoptBarBtn.dataset.external = "0";
    if (state.screen === "adoptar") {
      adoptBarKicker.textContent = "Adopción responsable";
      adoptBarTitle.textContent = "Empieza por el formulario";
      adoptBarBtn.textContent = "Empezar";
      adoptBarBtn.href = FORM_URL;
      adoptBarBtn.target = "_blank";
      adoptBarBtn.rel = "noopener";
      adoptBarBtn.dataset.external = "1";
      adoptBarBtn.removeAttribute("data-screen-link");
      return;
    }

    if (state.screen === "listado") {
      adoptBarKicker.textContent = "Directorio";
      adoptBarTitle.textContent = `${matches} ${matches === 1 ? "gato" : "gatos"}`;
      adoptBarBtn.textContent = "Cómo adoptar";
      adoptBarBtn.href = `?${queryStringFor("adoptar")}`;
      adoptBarBtn.dataset.screenLink = "adoptar";
      return;
    }

    if (state.screen === "donaciones") {
      adoptBarKicker.textContent = "Donaciones";
      adoptBarTitle.textContent = "Transferencia y Teaming";
      adoptBarBtn.textContent = "Cómo donar";
      adoptBarBtn.href = "#formas-donar";
      adoptBarBtn.removeAttribute("data-screen-link");
      return;
    }

    if (state.screen === "colonias") {
      adoptBarKicker.textContent = "Colonias felinas";
      adoptBarTitle.textContent = "¿Conoces una colonia?";
      adoptBarBtn.textContent = "Informar";
      adoptBarBtn.href = "mailto:cermolinadesegura@gmail.com";
      adoptBarBtn.target = "_blank";
      adoptBarBtn.rel = "noopener";
      adoptBarBtn.dataset.external = "1";
      adoptBarBtn.removeAttribute("data-screen-link");
      return;
    }

    if (state.screen === "voluntariado") {
      adoptBarKicker.textContent = "Voluntariado";
      adoptBarTitle.textContent = "Cinco formas de ayudar";
      adoptBarBtn.textContent = "Escríbenos";
      adoptBarBtn.href = "mailto:cermolinadesegura@gmail.com";
      adoptBarBtn.target = "_blank";
      adoptBarBtn.rel = "noopener";
      adoptBarBtn.dataset.external = "1";
      adoptBarBtn.removeAttribute("data-screen-link");
      return;
    }

    adoptBarKicker.textContent = "En adopción";
    adoptBarTitle.textContent = "14 gatos esperan";
    adoptBarBtn.textContent = "Ver los gatos";
    adoptBarBtn.href = `?${queryStringFor("listado")}`;
    adoptBarBtn.dataset.screenLink = "listado";
  }

  function updateAdoptBarVisibility() {
    const shouldShow = !menuOpen && !footerVisible && window.scrollY > 320;
    adoptBar.classList.toggle("is-visible", shouldShow);
    adoptBar.setAttribute("aria-hidden", String(!shouldShow));
  }

  /* ── reveals y contadores ──────────────────────────────────── */
  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 })
    : null;

  function observeReveals(root = document) {
    $$("[data-reveal]", root).forEach((element) => {
      if (!revealObserver) {
        element.classList.add("is-in");
        return;
      }
      revealObserver.observe(element);
    });
  }

  function applyStagger(root = document) {
    $$("[data-stagger]", root).forEach((group) => {
      const items = $$("[data-reveal]", group);
      items.forEach((item, index) => {
        if (!item.style.getPropertyValue("--delay")) {
          item.style.setProperty("--delay", `${Math.min(index, 6) * 50}ms`);
        }
      });
    });
  }

  function setStagger(root) {
    if (!root) return;
    $$("[data-reveal]", root).forEach((item, index) => {
      item.style.setProperty("--delay", `${Math.min(index, 6) * 50}ms`);
    });
  }

  const counterObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          counterObserver.unobserve(entry.target);
          animateCounter(entry.target);
        });
      }, { threshold: 0.45 })
    : null;

  function prepareCounters(root) {
    $$("[data-count]", root).forEach((element) => {
      if (state.shot || prefersReduced() || !counterObserver) {
        element.textContent = element.dataset.count;
        return;
      }
      counterObserver.unobserve(element);
      counterObserver.observe(element);
    });
  }

  function animateCounter(element) {
    const target = Number(element.dataset.count) || 0;
    if (state.shot || prefersReduced()) {
      element.textContent = String(target);
      return;
    }
    element.textContent = "0";
    const duration = 900;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
      else element.textContent = String(target);
    };
    requestAnimationFrame(step);
  }

  function prepareSection(section) {
    $$("[data-reveal]", section).forEach((element) => element.classList.remove("is-in"));
    applyStagger(section);
    observeReveals(section);
    prepareCounters(section);
  }

  /* ── navegación entre pantallas ────────────────────────────── */
  function updateChrome() {
    $$("[data-active-for]").forEach((link) => {
      const active = link.dataset.activeFor.split(/\s+/).includes(state.screen);
      link.classList.toggle("is-active", active);
      const currentFor = link.dataset.currentFor || link.dataset.screenLink || "";
      const isLeaf = !link.hasAttribute("aria-haspopup");
      if (active && isLeaf && currentFor.split(/\s+/).includes(state.screen)) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const cat = getCat(state.cat) || getCat("blas");
    const titles = {
      portada: "CER Molina Segura · Gatos en adopción en Molina de Segura",
      listado: "Gatos en adopción · CER Molina Segura",
      ficha: `${cat.name} · CER Molina Segura`,
      adoptar: "Cómo adoptar · CER Molina Segura",
      nosotros: "Sobre nosotros · CER Molina Segura",
      donaciones: "Donaciones · CER Molina Segura",
      colonias: "Colonias felinas · CER Molina Segura",
      voluntariado: "Voluntariado · CER Molina Segura"
    };
    document.title = titles[state.screen] || titles.portada;

    updateProtoLinks();
    updateAdoptBar();
  }

  function focusHeading(section) {
    const heading = $("h1", section);
    if (!heading) return;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  function setScreen(next, { animate = true, updateUrl = true, focus = true } = {}) {
    if (!SCREENS.includes(next)) next = "portada";
    if (next === "listado" && state.screen !== "listado" && state.screen !== "ficha") {
      resetFilterState();
      applyFilters({ animate: false, updateUrl: false });
    }
    state.invalidCat = false;
    if (next === "ficha") renderFicha();

    state.screen = next;
    if (updateUrl) writeUrl();
    updateChrome();

    if (next === "ficha") {
      const cat = getCat(state.cat);
      document.title = `${cat.name} · CER Molina Segura`;
    }

    const currentIndex = visibleScreen;
    const currentEl = $(`[data-screen="${currentIndex}"]`);
    const nextEl = $(`[data-screen="${next}"]`);

    $$(".screen").forEach((section) => section.classList.remove("is-leaving", "is-entering", "is-ready"));

    if (next === currentIndex) {
      screens.forEach((section) => {
        section.hidden = section.dataset.screen !== next;
      });
      window.scrollTo({ top: 0, behavior: "auto" });
      prepareSection(nextEl);
      updateAdoptBarVisibility();
      if (focus) window.setTimeout(() => focusHeading(nextEl), 40);
      return;
    }

    if (!animate || prefersReduced() || !nextEl || !currentEl) {
      screens.forEach((section) => {
        section.hidden = section.dataset.screen !== next;
      });
      visibleScreen = next;
      window.scrollTo({ top: 0, behavior: "auto" });
      prepareSection(nextEl);
      updateAdoptBarVisibility();
      if (focus) focusHeading(nextEl);
      return;
    }

    const token = ++screenToken;
    currentEl.hidden = true;
    currentEl.classList.remove("is-leaving", "is-entering", "is-ready");
    nextEl.hidden = false;
    visibleScreen = next;
    window.scrollTo({ top: 0, behavior: "auto" });
    nextEl.classList.add("is-entering");
    prepareSection(nextEl);
    updateAdoptBarVisibility();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (token !== screenToken) return;
        nextEl.classList.add("is-ready");
        window.setTimeout(() => {
          if (token !== screenToken) return;
          nextEl.classList.remove("is-entering", "is-ready");
        }, 240);
      });
    });

    if (focus) window.setTimeout(() => {
      if (token === screenToken) focusHeading(nextEl);
    }, 40);
  }

  /* ── menú móvil ────────────────────────────────────────────── */
  function openMenu() {
    lastFocus = document.activeElement;
    menuOpen = true;
    menu.inert = false;
    menu.removeAttribute("inert");
    menu.setAttribute("aria-hidden", "false");
    menu.classList.add("is-open");
    document.body.classList.add("menu-open");
    if (mainEl) mainEl.inert = true;
    if (footer) footer.inert = true;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Cerrar menú");
    if (menuLabel) menuLabel.textContent = "Cerrar";
    if (subToggle && submenu && ["listado", "ficha", "adoptar"].includes(state.screen)) {
      subToggle.setAttribute("aria-expanded", "true");
      submenu.hidden = false;
    }
    updateAdoptBarVisibility();
    window.setTimeout(() => {
      const first = $("a[href], button:not([disabled])", menu);
      if (first) first.focus({ preventScroll: true });
    }, 80);
  }

  function closeMenu({ restore = true } = {}) {
    menuOpen = false;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    menu.inert = true;
    menu.setAttribute("inert", "");
    document.body.classList.remove("menu-open");
    if (mainEl) mainEl.inert = false;
    if (footer) footer.inert = false;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    if (menuLabel) menuLabel.textContent = "Menú";
    if (subToggle && submenu) {
      subToggle.setAttribute("aria-expanded", "false");
      submenu.hidden = true;
    }
    updateAdoptBarVisibility();
    if (restore && lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function trapMenuFocus(event) {
    const focusables = $$("a[href], button:not([disabled])", menu)
      .filter((element) => element.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    const inside = menu.contains(active);

    if (event.shiftKey && (active === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ── eventos ───────────────────────────────────────────────── */
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-screen-link]");
    if (!link) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = link.dataset.screenLink;
    if (!SCREENS.includes(target)) return;
    event.preventDefault();

    if (menuOpen) closeMenu({ restore: false });

    if (target === "ficha") {
      const cat = link.dataset.cat;
      if (cat && getCat(cat)) {
        state.cat = cat;
        state.invalidCat = false;
      }
    }
    setScreen(target);
  });

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      if (menuOpen) closeMenu();
      else openMenu();
    });
  }

  if (subToggle && submenu) {
    subToggle.addEventListener("click", () => {
      const open = subToggle.getAttribute("aria-expanded") === "true";
      subToggle.setAttribute("aria-expanded", String(!open));
      submenu.hidden = open;
    });
  }

  if (menu) {
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a[data-screen-link]")) closeMenu({ restore: false });
    });
  }

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = target instanceof Element && (
      target.matches("input, textarea, select") || target.isContentEditable
    );

    if (menuOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key === "Tab") {
        trapMenuFocus(event);
        return;
      }
      return;
    }

    const inRail = target instanceof Element && Boolean(target.closest("[data-adopted-rail]"));
    if (typing || inRail || event.altKey || event.ctrlKey || event.metaKey) return;

    const index = SCREENS.indexOf(state.screen);

    if (event.key === "ArrowRight") {
      event.preventDefault();
      setScreen(SCREENS[(index + 1) % SCREENS.length]);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setScreen(SCREENS[(index - 1 + SCREENS.length) % SCREENS.length]);
      return;
    }
    if (event.key === "1" || event.key === "2" || event.key === "3") {
      event.preventDefault();
      const dir = ["a", "b", "c"][Number(event.key) - 1];
      const query = new URLSearchParams(queryStringFor(state.screen));
      window.location.href = `../dir-${dir}/index.html?${query.toString()}`;
    }
  });

  $$("[data-proto-screen]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (menuOpen) closeMenu({ restore: false });
      setScreen(link.dataset.protoScreen);
    });
  });

  const protoSelect = document.querySelector("#proto-screen-select");
  if (protoSelect) {
    protoSelect.addEventListener("change", () => {
      const link = document.querySelector(`#proto a[data-proto-screen="${protoSelect.value}"]`);
      if (link) link.click();
    });
  }

  /* ── copiar IBAN ───────────────────────────────────────────── */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-1000px";
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    helper.remove();
    return ok;
  }

  $$("[data-copy-iban]").forEach((button) => {
    const label = button.textContent;
    let resetTimer = 0;
    button.addEventListener("click", async () => {
      const status = button.parentElement.querySelector("[data-copy-status]");
      const iban = button.dataset.iban || "";
      let ok = false;
      try {
        ok = await copyText(iban);
      } catch (error) {
        ok = false;
      }
      button.textContent = ok ? "IBAN copiado" : "No se pudo copiar";
      if (status) {
        status.textContent = ok
          ? "IBAN copiado al portapapeles."
          : `Copia el IBAN a mano: ${iban}`;
      }
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        button.textContent = label;
        if (status) status.textContent = "";
      }, ok ? 2600 : 5000);
    });
  });

  if (catGrid) {
    const filterForm = $("#filters");
    if (filterForm) {
      filterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        window.clearTimeout(filterTimer);
        if (searchInput) state.q = searchInput.value;
        applyFilters({ animate: true, updateUrl: true });
      });
    }

    $$("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => setFilter(button.dataset.filter, button.dataset.value));
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        window.clearTimeout(filterTimer);
        filterTimer = window.setTimeout(() => {
          state.q = searchInput.value;
          applyFilters({ animate: true, updateUrl: true });
        }, 150);
      });
    }

    if (searchClear) {
      searchClear.addEventListener("click", () => {
        state.q = "";
        searchInput.value = "";
        applyFilters({ animate: true, updateUrl: true });
        searchInput.focus({ preventScroll: true });
      });
    }

    if (resetFilters) resetFilters.addEventListener("click", clearFilters);
    if (emptyReset) emptyReset.addEventListener("click", clearFilters);
  }

  let scrollFrame = 0;
  function onScroll() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      updateAdoptBarVisibility();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver((entries) => {
      footerVisible = entries.some((entry) => entry.isIntersecting);
      updateAdoptBarVisibility();
    }, { threshold: 0.01 });
    if (footer) footerObserver.observe(footer);
  }

  function syncProtoHeight() {
    if (!proto || state.shot) {
      document.documentElement.style.setProperty("--proto-h", "0px");
      return;
    }
    const height = Math.ceil(proto.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--proto-h", `${height + 10}px`);
  }

  if ("ResizeObserver" in window && proto) {
    const protoObserver = new ResizeObserver(syncProtoHeight);
    protoObserver.observe(proto);
  }
  window.addEventListener("resize", syncProtoHeight);
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1200 && menuOpen) closeMenu({ restore: false });
  });
  window.addEventListener("load", syncProtoHeight);

  /* ── arranque ──────────────────────────────────────────────── */
  function init() {
    if (state.shot) {
      document.body.classList.add("is-shot");
      if (proto) proto.hidden = true;
      document.documentElement.style.setProperty("--proto-h", "0px");
    }

    screens.forEach((section) => {
      section.hidden = section.dataset.screen !== state.screen;
    });
    visibleScreen = state.screen;

    renderLists();
    if (state.screen === "ficha") renderFicha();

    if (searchInput) searchInput.value = state.q;
    syncFilterButtonStates();
    applyFilters({ animate: false, updateUrl: false });

    updateChrome();
    updateAdoptBar();
    updateAdoptBarVisibility();
    syncProtoHeight();

    const activeSection = $(`[data-screen="${state.screen}"]`);
    applyStagger();
    observeReveals(document);
    prepareCounters(activeSection);
    if (state.screen === "ficha") prepareSection(activeSection);

    header.classList.toggle("is-scrolled", window.scrollY > 8);
    document.body.classList.remove("booting");
  }

  try {
    init();
  } catch (error) {
    console.error("Error al iniciar el prototipo:", error);
    document.body.classList.remove("booting");
  }
})();
