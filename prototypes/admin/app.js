/* ═══════════════════════════════════════════════════════════════
   CER Molina Segura · Panel de gestión
   Prototipo local. Sin backend, sin Firestore, sin Cloudinary.
   Los datos son reales del repositorio o muestras etiquetadas.
   ═══════════════════════════════════════════════════════════════ */

const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const esc = (value) => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

const icon = (name, cls = "ico") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

const ACCENTS = {
  principe: "Príncipe",
  tarzan: "Tarzán",
  ambar: "Ámbar",
  felix: "Félix",
  lia: "Lía",
  lulu: "Lulú",
};

const prettyName = (slug) => ACCENTS[slug] || slug.charAt(0).toUpperCase() + slug.slice(1);

const slugify = (value) => String(value ?? "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

const AVAILABLE_CATS = [
  { slug: "blas", name: "Blas", sex: "m", age: "1 año", character: "Sociable y cariñoso", note: "" },
  { slug: "carlitos", name: "Carlitos", sex: "m", age: "1 año", character: "Sociable y cariñoso", note: "" },
  { slug: "lila", name: "Lila", sex: "h", age: "4 años", character: "Extremadamente cariñosa", note: "Está en la calle y necesita una familia que la acoja y le enseñe lo que es un hogar. Adopción preferible en Murcia." },
  { slug: "lorna", name: "Lorna", sex: "h", age: "2 meses", character: "Gatita de colonia", note: "" },
  { slug: "noa", name: "Noa", sex: "h", age: "1 año", character: "Extremadamente cariñosa", note: "Está en la calle y necesita una familia que la acoja y le enseñe lo que es un hogar. Adopción solo en Murcia." },
  { slug: "principe", name: "Príncipe", sex: "m", age: "1 año y medio", character: "Cariñoso y súper sociable", note: "" },
  { slug: "romeo", name: "Romeo", sex: "m", age: "4 años", character: "Cariñoso", note: "" },
  { slug: "rosita", name: "Rosita", sex: "h", age: "3 años", character: "Buena y tranquila", note: "" },
  { slug: "salem", name: "Salem", sex: "m", age: "2 años", character: "Súper sociable", note: "" },
  { slug: "saly", name: "Saly", sex: "h", age: "8 meses", character: "Cariñosa y sociable", note: "" },
  { slug: "tarzan", name: "Tarzán", sex: "m", age: "4 años", character: "Extremadamente cariñoso y curioso", note: "Está en la calle y necesita una familia que lo acoja y le enseñe lo que es un hogar." },
  { slug: "teo", name: "Teo", sex: "m", age: "2 años", character: "Sociable", note: "" },
  { slug: "wanda", name: "Wanda", sex: "h", age: "2 meses", character: "Cariñosa y juguetona", note: "" },
  { slug: "zoe", name: "Zoe", sex: "h", age: "8 meses", character: "Sociable y tranquilo", note: "" },
];

const SAMPLE_ADOPTED = [
  "abigail", "akira", "anko", "apolo", "ariel",
  "bella", "betty", "bruma", "cosmo", "cristal",
];

const BASE_COUNTS = { adopted: 103, memory: 1 };

const CATS = [
  ...AVAILABLE_CATS.map((cat, index) => ({
    id: cat.slug,
    slug: cat.slug,
    name: cat.name,
    sex: cat.sex,
    age: cat.age,
    color: "",
    character: cat.character,
    note: cat.note,
    description: "",
    status: "available",
    photo: `../web/assets/cats-photo/${cat.slug}.webp`,
    alt: `Retrato de ${cat.name}, un gato en adopción`,
    gallery: [],
    published: true,
    featured: ["blas", "lila", "salem", "wanda"].includes(cat.slug),
    order: index + 1,
  })),
  ...SAMPLE_ADOPTED.map((slug, index) => ({
    id: slug,
    slug,
    name: prettyName(slug),
    sex: "",
    age: "",
    color: "",
    character: "",
    note: "",
    description: "",
    status: "adopted",
    photo: `../web/assets/casa-photo/${slug}.webp`,
    alt: `Retrato de ${prettyName(slug)}, ya en casa`,
    gallery: [],
    published: true,
    featured: false,
    order: 20 + index,
  })),
  {
    id: "ernes",
    slug: "ernes",
    name: "Ernes",
    sex: "",
    age: "",
    color: "",
    character: "",
    note: "",
    description: "",
    status: "memory",
    photo: "../../src/assets/fichas_gatos/fallecidos_desaparecidos/ernes.webp",
    alt: "Retrato de Ernes",
    gallery: [],
    published: true,
    featured: false,
    order: 40,
  },
];

const POSTS = [
  {
    id: "campana-invierno",
    slug: "campana-invierno",
    title: "Campaña de Invierno: Refugios que salvan vidas",
    tag: "Campaña",
    date: "2025-12-24",
    excerpt: "Buscamos mantas térmicas y materiales aislantes para proteger nuestras colonias felinas de las heladas nocturnas en Molina de Segura.",
    cover: "../web/assets/web/blog-sample-img.webp",
    coverAlt: "Gato atigrado tumbado sobre una tabla de madera, con una malla metálica desenfocada al fondo",
    content: "El frío extremo de este diciembre está poniendo en riesgo a los gatos más vulnerables de nuestras colonias. Desde **CER Molina Segura** lanzamos una petición urgente de ayuda.\n\n## ¿Qué necesitamos?\n\n- **Mantas y toallas:** no importa que sean viejas, siempre que estén limpias.\n- **Cajas de porexpán:** ideales para fabricar refugios térmicos caseros.\n- **Alimento húmedo:** ayuda a los gatos a mantener mejor su temperatura corporal.\n\nSi quieres donar, puedes pasar por cualquiera de nuestros puntos de recogida oficiales.",
    published: true,
  },
  {
    id: "nueva-zona-juegos",
    slug: "nueva-zona-juegos",
    title: "Inauguramos el nuevo «Gaticat»: Espacio de socialización",
    tag: "Éxito",
    date: "2025-12-15",
    excerpt: "Gracias a los socios, hemos transformado el refugio con nuevas estructuras verticales para mejorar el bienestar emocional de los gatos.",
    cover: "../web/assets/casa-photo/bruma.webp",
    coverAlt: "Portada provisional: retrato de Bruma, ya en casa",
    content: "La verticalidad es clave para un gato. Estamos felices de anunciar que nuestra zona de tránsito ya cuenta con puentes colgantes y rascadores de techo. ¡Los resultados se notan! Gatos que antes eran tímidos ahora exploran con confianza.",
    published: true,
  },
  {
    id: "record-adocpiones",
    slug: "record-adocpiones",
    title: "Diciembre histórico: 15 gatos encuentran su hogar definitivo",
    tag: "Adopción",
    date: "2025-12-08",
    excerpt: "Nunca habíamos tenido un mes con tanta generosidad. Familias de toda la región han abierto sus puertas a nuestros veteranos.",
    cover: "../web/assets/casa-photo/abigail.webp",
    coverAlt: "Portada provisional: retrato de Abigail, ya en casa",
    content: "No hay nada más gratificante que ver a un gato «invisible», aquellos que llevan años con nosotros, salir por la puerta camino a su sofá. Queremos agradecer a las familias por elegir la adopción responsable.",
    published: true,
  },
  {
    id: "ley-benestiar",
    slug: "ley-benestiar",
    title: "Nuevas normativas municipales: ¿Cómo afectan a las colonias?",
    tag: "Legal",
    date: "2025-12-01",
    excerpt: "Analizamos los últimos cambios en la ordenanza de Molina de Segura respecto a la protección de los gatos comunitarios.",
    cover: "../web/assets/casa-photo/cosmo.webp",
    coverAlt: "Portada provisional: retrato de Cosmo, ya en casa",
    content: "Es oficial. La alimentación de colonias registradas ahora tiene protección legal reforzada. Esto significa que cualquier acto de hostilidad hacia los alimentadores autorizados puede ser sancionado. Seguiremos trabajando con el Ayuntamiento para mejorar la convivencia.",
    published: false,
    demoDraft: true,
  },
];

const TEAM_ROLES = [
  "Coordinación",
  "Alimentación de colonias",
  "Capturas y traslados",
  "Adopciones",
  "Casas de acogida",
  "Carnets de alimentador",
  "Redes sociales",
  "Eventos y mercadillos",
  "Documentación y censos",
  "Formación de voluntariado",
];

const TEAM = TEAM_ROLES.map((role, index) => ({
  id: `equipo-${index + 1}`,
  name: "",
  role,
  bio: "",
  photo: index === 0 ? "../web/assets/web/avatar-ejemplo.webp" : "",
  photoExample: index === 0,
  alt: index === 0 ? "Retrato de ejemplo. Así se verá la foto de una persona del equipo" : "",
  published: true,
  order: index + 1,
}));

const RESOURCES = [
  {
    id: "guia-buenas-practicas",
    title: "Guía de Buenas Prácticas",
    description: "Manual completo sobre la gestión ética de colonias felinas y convivencia urbana.",
    section: "recursos",
    icon: "book",
    url: "",
    active: true,
    order: 1,
  },
  {
    id: "protocolo-capturas",
    title: "Protocolo de Capturas CER",
    description: "Instrucciones técnicas paso a paso para realizar capturas seguras y éticas.",
    section: "recursos",
    icon: "clipboard",
    url: "",
    active: true,
    order: 2,
  },
  {
    id: "modelo-denuncia",
    title: "Modelo de Denuncia Administrativa",
    description: "Plantilla para denunciar casos de abandono, maltrato o envenenamiento en la vía pública.",
    section: "recursos",
    icon: "shield",
    url: "",
    active: true,
    order: 3,
  },
  {
    id: "acuerdo-voluntariado",
    title: "Acuerdo de Voluntariado",
    description: "Documento oficial de compromiso y derechos del voluntario de CER Molina Segura.",
    section: "recursos",
    icon: "signature",
    url: "",
    active: true,
    order: 4,
  },
  {
    id: "guia-voluntario",
    title: "Guía del Voluntario 2025",
    description: "Qué se espera de una persona voluntaria y cómo acompañamos su entrada.",
    section: "voluntariado",
    icon: "file",
    url: "",
    active: true,
    order: 1,
  },
  {
    id: "protocolo-seguridad",
    title: "Protocolo de Seguridad Alimentadores",
    description: "Pautas de seguridad para el cuidado diario de las colonias.",
    section: "voluntariado",
    icon: "heart",
    url: "",
    active: true,
    order: 2,
  },
  {
    id: "estatutos",
    title: "Estatutos de la Asociación",
    description: "Documento fundacional y normas de funcionamiento de CER Molina Segura.",
    section: "voluntariado",
    icon: "download",
    url: "",
    active: true,
    order: 3,
  },
];

const RESOURCE_ICONS = {
  book: "Libro",
  file: "Documento",
  shield: "Aviso legal",
  signature: "Acuerdo",
  clipboard: "Protocolo",
  download: "Descarga",
  heart: "Cuidados",
  stethoscope: "Salud",
};

const USERS = [
  { uid: "admin-1", email: "admin@ejemplo.com", role: "admin", active: true, invited: false, example: true },
  { uid: "editor-1", email: "editora@ejemplo.com", role: "editor", active: true, invited: false, example: true },
];

const SCREEN_IDS = [
  "login", "dashboard", "gatos", "gato", "noticias", "noticia",
  "equipo", "miembro", "recursos", "recurso", "usuarios", "estados",
];

const SCREEN_META = {
  login: { nav: null, proto: "login", title: "Acceso" },
  dashboard: { nav: "dashboard", proto: "dashboard", title: "Panel" },
  gatos: { nav: "gatos", proto: "gatos", title: "Gatos" },
  gato: { nav: "gatos", proto: "gato", title: "Editor de gato" },
  noticias: { nav: "noticias", proto: "noticias", title: "Noticias" },
  noticia: { nav: "noticias", proto: "noticia", title: "Editor de noticia" },
  equipo: { nav: "equipo", proto: "equipo", title: "Equipo" },
  miembro: { nav: "equipo", proto: "miembro", title: "Editor de equipo" },
  recursos: { nav: "recursos", proto: "recursos", title: "Recursos" },
  recurso: { nav: "recursos", proto: "recurso", title: "Editor de recurso" },
  usuarios: { nav: "usuarios", proto: "usuarios", title: "Usuarios" },
  estados: { nav: "estados", proto: "estados", title: "Estados y piezas" },
};

const mdHistory = { stack: [], index: -1, applying: false };
let easyMDE = null;

const state = {
  screen: "dashboard",
  role: "admin",
  catStatus: "all",
  catQuery: "",
  catSex: "all",
  postStatus: "all",
  postQuery: "",
  teamFilter: "all",
  teamQuery: "",
  resourceSection: "recursos",
  resourceQuery: "",
  confirmCallback: null,
};

let draggedFocusReturn = null;

/* ── helpers ───────────────────────────────────────────────── */

function formatDate(value) {
  if (!value) return "Sin fecha";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function sexLabel(sex) {
  if (sex === "m") return "Macho";
  if (sex === "h") return "Hembra";
  return "Sin dato";
}

function statusMeta(status) {
  const map = {
    available: ["En adopción", "available"],
    adopted: ["Adoptado", "adopted"],
    foster: ["En acogida", "foster"],
    memory: ["Memoria", "memory"],
    published: ["Publicado", "published"],
    draft: ["Borrador", "draft"],
    pending: ["Pendiente", "pending"],
    active: ["Activo", "published"],
    inactive: ["Inactivo", "inactive"],
  };
  const [label, cls] = map[status] || ["Sin estado", "memory"];
  return { label, cls };
}

function statusPill(status) {
  const meta = statusMeta(status);
  return `<span class="status status-${meta.cls}">${meta.label}</span>`;
}

function tagPill(tag) {
  if (!tag) return `<span class="tag-pill">Sin etiqueta</span>`;
  return `<span class="tag-pill">${esc(tag)}</span>`;
}

function teamState(member) {
  if (!member.published) return "draft";
  if (!member.name.trim()) return "pending";
  return "published";
}

function resourceState(resource) {
  if (!resource.active) return "inactive";
  if (!resource.url) return "pending";
  return "active";
}

function resourceIcon(resource) {
  return `<span class="resource-icon">${icon(resource.icon || "file")}</span>`;
}

function userState(user) {
  if (user.invited) return "pending";
  if (!user.active) return "inactive";
  return "active";
}

function activeAdminCount() {
  return USERS.filter((user) => user.role === "admin" && user.active && !user.invited).length;
}

function thumb(src, alt, fallbackIcon = "paw") {
  if (!src) {
    return `<span class="thumb-ph">${icon(fallbackIcon)}</span>`;
  }
  return `<img class="thumb" src="${esc(src)}" alt="${esc(alt || "")}" width="48" height="48" loading="lazy" decoding="async">`;
}

function photoPreview(src, alt, width, height, fallbackIcon, fallbackLabel) {
  if (!src) {
    return `<div class="uploader-empty" style="width:${width}px;height:${height}px;border:1px dashed var(--line-strong);border-radius:14px;background:var(--paper)">${icon(fallbackIcon)}<span>${esc(fallbackLabel)}</span></div>`;
  }
  return `<img src="${esc(src)}" alt="${esc(alt || "")}" width="${width}" height="${height}" loading="lazy" decoding="async" style="width:${width}px;height:${height}px;object-fit:cover;border-radius:14px">`;
}

function counts() {
  const available = CATS.filter((cat) => cat.status === "available").length;
  const adopted = BASE_COUNTS.adopted + (CATS.filter((cat) => cat.status === "adopted").length - SAMPLE_ADOPTED.length);
  const memory = BASE_COUNTS.memory + (CATS.filter((cat) => cat.status === "memory").length - 1);
  const all = available + adopted + memory;
  const posts = POSTS.length;
  const postsPublished = POSTS.filter((post) => post.published).length;
  const drafts = posts - postsPublished;
  const team = TEAM.length;
  const teamNamed = TEAM.filter((member) => member.name.trim()).length;
  const teamPending = team - teamNamed;
  const resourcesRecursos = RESOURCES.filter((item) => item.section === "recursos").length;
  const resourcesVoluntariado = RESOURCES.filter((item) => item.section === "voluntariado").length;
  const resourcesPending = RESOURCES.filter((item) => !item.url).length;
  return {
    all, available, adopted, memory,
    posts, "posts-published": postsPublished, drafts,
    team, "team-named": teamNamed, "team-pending": teamPending,
    "resources-recursos": resourcesRecursos,
    "resources-voluntariado": resourcesVoluntariado,
    "resources-pending": resourcesPending,
    users: USERS.length,
  };
}

function updateCounts() {
  const values = counts();
  qsa("[data-count]").forEach((node) => {
    const key = node.dataset.count;
    if (key in values) node.textContent = values[key];
  });
  const navMap = {
    "nav-count-cats": values.all,
    "nav-count-posts": values.posts,
    "nav-count-team": values.team,
    "nav-count-resources": values["resources-recursos"] + values["resources-voluntariado"],
    "nav-count-users": values.users,
  };
  Object.entries(navMap).forEach(([id, value]) => {
    const node = qs(`#${id}`);
    if (node) node.textContent = value;
  });
  const marks = qsa("#pending-list .pending-mark");
  if (marks[0]) marks[0].textContent = values["team-pending"];
  if (marks[1]) marks[1].textContent = values["resources-pending"];
  if (marks[2]) marks[2].textContent = values.drafts;
}

/* ── render de listas ─────────────────────────────────────── */

function filteredCats() {
  const query = state.catQuery.trim().toLowerCase();
  return CATS.filter((cat) => {
    const statusMatch = state.catStatus === "all" || cat.status === state.catStatus;
    const sexMatch = state.catSex === "all" || cat.sex === state.catSex;
    const text = `${cat.name} ${cat.slug} ${cat.character} ${cat.note}`.toLowerCase();
    return statusMatch && sexMatch && (!query || text.includes(query));
  });
}

function renderCats() {
  const rows = filteredCats();
  const body = qs("#cats-body");
  body.innerHTML = rows.map((cat) => `
    <tr>
      <td data-label="Gato" class="cell-main">
        <div class="cell-main-inner">
          ${thumb(cat.photo, cat.alt, "paw")}
          <div>
            <a class="cell-title" href="?screen=gato&id=${encodeURIComponent(cat.id)}">${esc(cat.name)}</a>
            <span class="cell-sub">${esc(cat.slug)}</span>
          </div>
        </div>
      </td>
      <td data-label="Estado">${statusPill(cat.status)}</td>
      <td data-label="Sexo">${sexLabel(cat.sex)}</td>
      <td data-label="Edad">${esc(cat.age || "Sin dato")}</td>
      <td data-label="Acciones" class="cell-actions">
        <div class="row-actions">
          <a class="row-action" href="?screen=gato&id=${encodeURIComponent(cat.id)}">Editar</a>
          <button class="row-action" type="button" data-preview-cat="${esc(cat.id)}">Vista previa</button>
          <button class="row-action admin-only" type="button" data-archive-cat="${esc(cat.id)}">Archivar</button>
        </div>
      </td>
    </tr>
  `).join("");
  qs("#cats-empty").hidden = rows.length > 0;
  qs("#cat-results").textContent = `${rows.length} de ${CATS.length} fichas en la muestra`;
  qsa("[data-cat-status]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.catStatus === state.catStatus));
  });
}

function filteredPosts() {
  const query = state.postQuery.trim().toLowerCase();
  return POSTS.filter((post) => {
    const statusMatch = state.postStatus === "all"
      || (state.postStatus === "published" && post.published)
      || (state.postStatus === "draft" && !post.published);
    const text = `${post.title} ${post.slug} ${post.excerpt} ${post.tag}`.toLowerCase();
    return statusMatch && (!query || text.includes(query));
  });
}

function renderPosts() {
  const rows = filteredPosts();
  const body = qs("#posts-body");
  body.innerHTML = rows.map((post) => `
    <tr>
      <td data-label="Noticia" class="cell-main">
        <div class="cell-main-inner">
          ${thumb(post.cover, post.coverAlt, "news")}
          <div>
            <a class="cell-title" href="?screen=noticia&id=${encodeURIComponent(post.id)}">${esc(post.title)}</a>
            <span class="cell-sub">${esc(post.slug)}</span>
          </div>
        </div>
      </td>
      <td data-label="Etiqueta">${tagPill(post.tag)}</td>
      <td data-label="Fecha">${formatDate(post.date)}</td>
      <td data-label="Estado">${statusPill(post.published ? "published" : "draft")}</td>
      <td data-label="Acciones" class="cell-actions">
        <div class="row-actions">
          <a class="row-action" href="?screen=noticia&id=${encodeURIComponent(post.id)}">Editar</a>
          <button class="row-action" type="button" data-preview-post="${esc(post.id)}">Vista previa</button>
          <button class="row-action admin-only" type="button" data-archive-post="${esc(post.id)}">Archivar</button>
        </div>
      </td>
    </tr>
  `).join("");
  qs("#posts-empty").hidden = rows.length > 0;
  qs("#post-results").textContent = `${rows.length} de ${POSTS.length} noticias`;
  qsa("[data-post-status]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.postStatus === state.postStatus));
  });
}

function filteredTeam() {
  const query = state.teamQuery.trim().toLowerCase();
  return TEAM.filter((member) => {
    const named = Boolean(member.name.trim());
    const filterMatch = state.teamFilter === "all"
      || (state.teamFilter === "named" && named)
      || (state.teamFilter === "pending" && !named);
    const text = `${member.name} ${member.role} ${member.bio}`.toLowerCase();
    return filterMatch && (!query || text.includes(query));
  });
}

function renderTeam() {
  const rows = filteredTeam();
  const body = qs("#team-body");
  body.innerHTML = rows.map((member) => `
    <tr>
      <td data-label="Miembro" class="cell-main">
        <div class="cell-main-inner">
          ${thumb(member.photo, member.alt, "users")}
          <div>
            <a class="cell-title" href="?screen=miembro&id=${encodeURIComponent(member.id)}">${member.name.trim() ? esc(member.name) : "Sin nombre"}</a>
            <span class="cell-sub">${member.photoExample ? "Foto de ejemplo" : (member.name.trim() ? "Nombre real" : "Pendiente de CER")}</span>
          </div>
        </div>
      </td>
      <td data-label="Área">${esc(member.role)}</td>
      <td data-label="Estado">${statusPill(teamState(member))}</td>
      <td data-label="Orden">${member.order}</td>
      <td data-label="Acciones" class="cell-actions">
        <div class="row-actions">
          <a class="row-action" href="?screen=miembro&id=${encodeURIComponent(member.id)}">Editar</a>
          <button class="row-action" type="button" data-preview-team="${esc(member.id)}">Vista previa</button>
          <button class="row-action admin-only" type="button" data-archive-team="${esc(member.id)}">Archivar</button>
        </div>
      </td>
    </tr>
  `).join("");
  qs("#team-empty").hidden = rows.length > 0;
  qs("#team-results").textContent = `${rows.length} de ${TEAM.length} roles`;
  qsa("[data-team-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.teamFilter === state.teamFilter));
  });
}

function filteredResources() {
  const query = state.resourceQuery.trim().toLowerCase();
  return RESOURCES.filter((resource) => {
    const sectionMatch = resource.section === state.resourceSection;
    const text = `${resource.title} ${resource.description}`.toLowerCase();
    return sectionMatch && (!query || text.includes(query));
  });
}

function renderResources() {
  const rows = filteredResources();
  const body = qs("#resources-body");
  body.innerHTML = rows.map((resource) => {
    const stateKey = resourceState(resource);
    const linkLabel = stateKey === "active" ? "Activo" : (stateKey === "inactive" ? "Inactivo" : "Enlace pendiente");
    return `
      <tr>
        <td data-label="Recurso" class="cell-main">
          <div class="cell-main-inner">
            ${resourceIcon(resource)}
            <div>
              <a class="cell-title" href="?screen=recurso&id=${encodeURIComponent(resource.id)}">${esc(resource.title)}</a>
              <span class="cell-sub">${esc(resource.description)}</span>
            </div>
          </div>
        </td>
        <td data-label="Sección">${resource.section === "recursos" ? "Recursos" : "Voluntariado"}</td>
        <td data-label="Enlace"><span class="link-state ${stateKey === "active" ? "is-ready" : ""}">${linkLabel}</span></td>
        <td data-label="Orden">${resource.order}</td>
        <td data-label="Acciones" class="cell-actions">
          <div class="row-actions">
            <a class="row-action" href="?screen=recurso&id=${encodeURIComponent(resource.id)}">Editar</a>
            <button class="row-action" type="button" data-preview-resource="${esc(resource.id)}">Vista previa</button>
            <button class="row-action admin-only" type="button" data-archive-resource="${esc(resource.id)}">Archivar</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
  qs("#resources-empty").hidden = rows.length > 0;
  qs("#resource-results").textContent = `${rows.length} ${rows.length === 1 ? "recurso" : "recursos"}`;
  qsa("[data-resource-section]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.resourceSection === state.resourceSection));
  });
}

function renderUsers() {
  const isAdmin = state.role === "admin";
  qs("#users-admin-content").hidden = !isAdmin;
  qs("#users-forbidden").hidden = isAdmin;
  if (!isAdmin) return;

  const lastAdmin = activeAdminCount() === 1;
  const rows = [...USERS].sort((a, b) => (a.role === b.role ? a.email.localeCompare(b.email) : (a.role === "admin" ? -1 : 1)));
  const body = qs("#users-body");
  body.innerHTML = rows.map((user) => {
    const stateKey = userState(user);
    const isLastAdmin = lastAdmin && user.role === "admin" && user.active && !user.invited;
    const initial = (user.email || "?").charAt(0).toUpperCase();
    const actions = user.invited
      ? `<button class="row-action" type="button" data-user-resend="${esc(user.uid)}">Reenviar</button>
         <button class="row-action" type="button" data-user-remove="${esc(user.uid)}">Cancelar</button>`
      : `<button class="row-action" type="button" data-user-revoke="${esc(user.uid)}">Revocar sesiones</button>
         <button class="row-action" type="button" data-user-toggle="${esc(user.uid)}" ${isLastAdmin ? 'disabled title="No puedes dejar el panel sin administración"' : ""}>${user.active ? "Desactivar" : "Activar"}</button>`;
    return `
      <tr>
        <td data-label="Cuenta" class="cell-main">
          <div class="cell-main-inner">
            <span class="avatar avatar-sm" aria-hidden="true">${esc(initial)}</span>
            <div>
              <span class="cell-title">${esc(user.email)}</span>
              <span class="cell-sub">${user.example ? "Cuenta de ejemplo" : (user.invited ? "Invitación pendiente" : "Cuenta del equipo")}${isLastAdmin ? " · Único administrador" : ""}</span>
            </div>
          </div>
        </td>
        <td data-label="Rol">
          <select class="role-select" data-user-role="${esc(user.uid)}" aria-label="Rol de ${esc(user.email)}" ${isLastAdmin ? 'disabled title="No puedes dejar el panel sin administración"' : ""}>
            <option value="admin" ${user.role === "admin" ? "selected" : ""}>Administración</option>
            <option value="editor" ${user.role === "editor" ? "selected" : ""}>Editora</option>
          </select>
        </td>
        <td data-label="Estado">${statusPill(stateKey)}</td>
        <td data-label="Acciones" class="cell-actions">
          <div class="row-actions">${actions}</div>
        </td>
      </tr>
    `;
  }).join("");
  qs("#users-empty").hidden = rows.length > 0;
  qs("#user-results").textContent = `${rows.length} ${rows.length === 1 ? "cuenta" : "cuentas"}`;
  qs("#nav-count-users").textContent = USERS.length;
}

function renderAll() {
  updateCounts();
  renderCats();
  renderPosts();
  renderTeam();
  renderResources();
  renderUsers();
  applyRole();
}

/* ── rol y permisos ───────────────────────────────────────── */

function applyRole() {
  document.body.dataset.role = state.role;
  const isAdmin = state.role === "admin";
  const roleChip = qs("#role-chip");
  roleChip.className = `chip ${isAdmin ? "chip-admin" : "chip-editor"}`;
  roleChip.textContent = isAdmin ? "Administración" : "Editora";
  qs("#role-label").textContent = isAdmin ? "Administración" : "Editora";
  qs("#role-select").value = state.role;
  ["#cat-published", "#cat-featured", "#post-published", "#team-published", "#resource-active"].forEach((selector) => {
    const control = qs(selector);
    if (!control) return;
    control.disabled = !isAdmin;
    control.setAttribute("aria-disabled", String(!isAdmin));
  });
  ["#cat-role-note", "#post-role-note", "#team-role-note", "#resource-role-note"].forEach((selector) => {
    const note = qs(selector);
    if (note) note.hidden = isAdmin;
  });
}

function setRole(role, { toastMessage = true } = {}) {
  state.role = role === "editor" ? "editor" : "admin";
  const url = new URL(location.href);
  if (state.role === "admin") url.searchParams.delete("role");
  else url.searchParams.set("role", state.role);
  history.replaceState({}, "", url);
  applyRole();
  renderAll();
  if (toastMessage) {
    toast(state.role === "admin" ? "Vista de administración." : "Vista como editora. Sin publicar ni archivar.", "success");
  }
}

/* ── navegación ───────────────────────────────────────────── */

function navigate(screen, params = {}) {
  if (!SCREEN_IDS.includes(screen)) screen = "dashboard";
  const url = new URL(location.href);
  url.search = "";
  url.searchParams.set("screen", screen);
  if (screen !== "login" && state.role !== "admin") url.searchParams.set("role", state.role);
  if (document.body.classList.contains("shot")) url.searchParams.set("shot", "1");
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  });
  history.pushState({}, "", url);
  handleRoute();
}

function screenLabel(screen) {
  return SCREEN_META[screen]?.title || "Panel";
}

function setBreadcrumb(screen) {
  const items = [["Panel", "?screen=dashboard"]];
  if (screen === "gatos") items.push(["Gatos", null]);
  if (screen === "gato") {
    items.push(["Gatos", "?screen=gatos"]);
    items.push([qs("#cat-editor-title").textContent, null]);
  }
  if (screen === "noticias") items.push(["Noticias", null]);
  if (screen === "noticia") {
    items.push(["Noticias", "?screen=noticias"]);
    items.push([qs("#post-editor-title").textContent, null]);
  }
  if (screen === "equipo") items.push(["Equipo", null]);
  if (screen === "miembro") {
    items.push(["Equipo", "?screen=equipo"]);
    items.push([qs("#team-editor-title").textContent, null]);
  }
  if (screen === "recursos") items.push(["Recursos", null]);
  if (screen === "recurso") {
    items.push(["Recursos", "?screen=recursos"]);
    items.push([qs("#resource-editor-title").textContent, null]);
  }
  if (screen === "usuarios") items.push(["Usuarios", null]);
  if (screen === "estados") items.push(["Estados y piezas", null]);
  const breadcrumb = qs("#breadcrumb");
  breadcrumb.innerHTML = items.map(([label, href], index) => {
    const content = href ? `<a href="${href}">${esc(label)}</a>` : `<strong>${esc(label)}</strong>`;
    return `${index ? '<span class="sep">/</span>' : ""}${content}`;
  }).join("");
}

function setActiveNav(screen) {
  const key = SCREEN_META[screen]?.nav;
  qsa(".nav-link").forEach((link) => {
    const active = link.dataset.nav === key;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function setActiveProto(screen) {
  const key = SCREEN_META[screen]?.proto || screen;
  qsa("[data-proto-screen]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.protoScreen === key);
  });
}

function showScreen(screen) {
  const isLogin = screen === "login";
  qs("#login-screen").hidden = !isLogin;
  qs("#app-shell").hidden = isLogin;
  qsa(".screen").forEach((section) => {
    section.hidden = section.dataset.view !== screen;
  });
  document.body.dataset.screen = screen;
  setActiveNav(screen);
  setActiveProto(screen);
  setBreadcrumb(screen);
  closeDrawer();
  window.scrollTo(0, 0);
  document.title = `${screenLabel(screen)} · CER Molina Segura`;
}

function focusCurrentHeading() {
  if (state.screen === "login") {
    const email = qs("#login-email");
    if (email) email.focus();
    return;
  }
  const heading = qs(".screen:not([hidden]) h1");
  if (heading) {
    heading.focus({ preventScroll: true });
  }
}

function handleRoute() {
  const params = new URLSearchParams(location.search);
  let screen = params.get("screen") || "dashboard";
  if (!SCREEN_IDS.includes(screen)) screen = "dashboard";
  state.screen = screen;
  state.role = params.get("role") === "editor" ? "editor" : "admin";
  document.body.classList.toggle("shot", params.get("shot") === "1");

  showScreen(screen);
  if (screen === "gato") prepareCatEditor(params.get("id"), params.get("mode"));
  if (screen === "noticia") preparePostEditor(params.get("id"), params.get("mode"));
  if (screen === "miembro") prepareTeamEditor(params.get("id"), params.get("mode"));
  if (screen === "recurso") prepareResourceEditor(params.get("id"), params.get("mode"));
  renderAll();
  setBreadcrumb(screen);
  document.title = `${screenLabel(screen)} · CER Molina Segura`;
  focusCurrentHeading();
}

/* ── preparar editores ────────────────────────────────────── */

function setValue(selector, value) {
  const field = qs(selector);
  if (!field) return;
  field.value = value ?? "";
}

function setChecked(selector, checked) {
  const field = qs(selector);
  if (field) field.checked = Boolean(checked);
}

function clearErrorState(formSelector, errorSelector) {
  const form = qs(formSelector);
  const error = qs(errorSelector);
  if (form) qsa(".field.has-error", form).forEach((field) => field.classList.remove("has-error"));
  if (error) error.hidden = true;
}

function clearFormError(formSelector, errorSelector) {
  const form = qs(formSelector);
  clearErrorState(formSelector, errorSelector);
  if (form) form.dataset.dirty = "false";
}

function showFormError(errorSelector, message) {
  const error = qs(errorSelector);
  if (!error) return;
  qsa(".field.has-error").forEach((field) => field.classList.remove("has-error"));
  const text = error.querySelector("span");
  if (text) text.textContent = message;
  error.hidden = false;
  error.scrollIntoView({ behavior: "smooth", block: "center" });
}

function prepareCatEditor(id, mode) {
  const form = qs("#cat-form");
  const cat = id && mode !== "new" ? CATS.find((item) => item.id === id) : null;
  form.dataset.id = cat?.id || "";
  form.dataset.photo = cat?.photo || "";
  form.dataset.gallery = JSON.stringify(cat?.gallery || []);
  form.dataset.dirty = "false";

  qs("#cat-editor-title").textContent = cat ? `Editar a ${cat.name}` : "Nuevo gato";
  qs("#cat-crumb").textContent = cat ? cat.name : "Nuevo gato";
  qs("#cat-editor-lead").textContent = cat
    ? "Cambia los datos y revisa la ficha B antes de guardar."
    : "Rellena la ficha y revisa cómo se verá en la web B.";
  qs("#cat-save").textContent = cat ? "Guardar cambios" : "Crear ficha";
  qs("#cat-save-note").innerHTML = cat
    ? "<strong>Cambios sin guardar.</strong> El prototipo los mantiene en memoria."
    : "<strong>Ficha nueva.</strong> Se guardará en la muestra local del prototipo.";

  setValue("#cat-name", cat?.name || "");
  setValue("#cat-slug", cat?.slug || "");
  setValue("#cat-sex-field", cat?.sex || "");
  setValue("#cat-age", cat?.age || "");
  setValue("#cat-color", cat?.color || "");
  setValue("#cat-character", cat?.character || "");
  setValue("#cat-note", cat?.note || "");
  setValue("#cat-description", cat?.description || "");
  setValue("#cat-alt", cat?.alt || "");
  setValue("#cat-status", cat?.status || "available");
  setChecked("#cat-published", cat ? cat.published : state.role === "admin");
  setChecked("#cat-featured", cat?.featured || false);
  setValue("#cat-order", cat?.order ?? CATS.length + 1);

  renderImagePreview("#cat-photo-preview", form.dataset.photo, cat?.alt, "paw", "Sin foto");
  renderGallery();
  updateCatPreview();
  qs("#cat-danger-zone").classList.toggle("is-hidden", !cat);
  clearFormError("#cat-form", "#cat-form-error");
}

function preparePostEditor(id, mode) {
  const form = qs("#post-form");
  const post = id && mode !== "new" ? POSTS.find((item) => item.id === id) : null;
  form.dataset.id = post?.id || "";
  form.dataset.photo = post?.cover || "";
  form.dataset.dirty = "false";

  qs("#post-editor-title").textContent = post ? `Editar: ${post.title}` : "Nueva noticia";
  qs("#post-crumb").textContent = post ? post.title : "Nueva noticia";
  qs("#post-save-note").innerHTML = post
    ? "<strong>Cambios sin guardar.</strong> El prototipo los mantiene en memoria."
    : "<strong>Noticia nueva.</strong> Se guardará como borrador hasta que la publiques.";

  setValue("#post-title", post?.title || "");
  setValue("#post-slug", post?.slug || "");
  setValue("#post-tag", post?.tag || "");
  setValue("#post-excerpt", post?.excerpt || "");
  setValue("#post-date", post?.date || new Date().toISOString().slice(0, 10));
  setMarkdownValue(post?.content || "");
  setValue("#post-cover-alt", post?.coverAlt || "");
  setChecked("#post-published", post ? post.published : false);

  renderImagePreview("#post-cover-preview", form.dataset.photo, post?.coverAlt, "news", "Sin portada");
  resetMarkdownHistory(post?.content || "");
  updatePostPreview();
  qs("#post-danger-zone").classList.toggle("is-hidden", !post);
  setMarkdownTab("write");
  clearFormError("#post-form", "#post-form-error");
}

function prepareTeamEditor(id, mode) {
  const form = qs("#team-form");
  const member = id && mode !== "new" ? TEAM.find((item) => item.id === id) : null;
  form.dataset.id = member?.id || "";
  form.dataset.photo = member?.photo || "";
  form.dataset.dirty = "false";

  qs("#team-editor-title").textContent = member ? `Editar: ${member.role}` : "Nuevo miembro";
  qs("#team-crumb").textContent = member ? member.role : "Nuevo miembro";
  qs("#team-save-note").innerHTML = member
    ? "<strong>Cambios sin guardar.</strong> El prototipo los mantiene en memoria."
    : "<strong>Miembro nuevo.</strong> El nombre y la foto pueden quedar pendientes.";

  setValue("#team-name", member?.name || "");
  setValue("#team-role", member?.role || "");
  setValue("#team-bio", member?.bio || "");
  setValue("#team-alt", member?.alt || "");
  setValue("#team-order", member?.order ?? TEAM.length + 1);
  setChecked("#team-published", member ? member.published : state.role === "admin");

  renderImagePreview("#team-photo-preview", form.dataset.photo, member?.alt, "users", "Sin foto");
  updateTeamPreview();
  qs("#team-danger-zone").classList.toggle("is-hidden", !member);
  clearFormError("#team-form", "#team-form-error");
}

function prepareResourceEditor(id, mode) {
  const form = qs("#resource-form");
  const resource = id && mode !== "new" ? RESOURCES.find((item) => item.id === id) : null;
  form.dataset.id = resource?.id || "";
  form.dataset.dirty = "false";

  qs("#resource-editor-title").textContent = resource ? `Editar: ${resource.title}` : "Nuevo recurso";
  qs("#resource-crumb").textContent = resource ? resource.title : "Nuevo recurso";
  qs("#resource-save-note").innerHTML = resource
    ? "<strong>Cambios sin guardar.</strong> El prototipo los mantiene en memoria."
    : "<strong>Recurso nuevo.</strong> Solo se guarda el enlace externo.";

  setValue("#resource-title", resource?.title || "");
  setValue("#resource-description", resource?.description || "");
  setValue("#resource-section", resource?.section || "recursos");
  setValue("#resource-icon", resource?.icon || "book");
  setValue("#resource-url", resource?.url || "");
  setValue("#resource-order", resource?.order ?? 1);
  setChecked("#resource-active", resource ? resource.active : state.role === "admin");

  updateResourcePreview();
  qs("#resource-danger-zone").classList.toggle("is-hidden", !resource);
  clearFormError("#resource-form", "#resource-form-error");
}

/* ── previews de formulario ───────────────────────────────── */

function renderImagePreview(selector, src, alt, fallbackIcon = "image", fallbackLabel = "Sin imagen") {
  const node = qs(selector);
  if (!node) return;
  if (src) {
    node.innerHTML = `<img src="${esc(src)}" alt="${esc(alt || "")}" width="520" height="520" loading="lazy" decoding="async">`;
  } else {
    node.innerHTML = `<div class="uploader-empty">${icon(fallbackIcon)}<span>${esc(fallbackLabel)}</span></div>`;
  }
}

function updateCatPreview() {
  const name = qs("#cat-name").value.trim() || "Nombre del gato";
  const sex = qs("#cat-sex-field").value;
  const age = qs("#cat-age").value.trim();
  const character = qs("#cat-character").value.trim() || "Carácter pendiente";
  const note = qs("#cat-note").value.trim();
  const status = qs("#cat-status").value;
  const photo = qs("#cat-form").dataset.photo || "";
  const alt = qs("#cat-alt").value.trim() || `Retrato de ${name}`;

  qs("#cat-preview-name").textContent = name;
  qs("#cat-preview-meta").textContent = [sexLabel(sex), age || "Edad sin dato"].join(" · ");
  qs("#cat-preview-character").textContent = character;
  qs("#cat-preview-note").textContent = note ? `${note.slice(0, 96)}${note.length > 96 ? "..." : ""}` : "Sin caso especial.";
  qs("#cat-preview-status").className = `status status-${statusMeta(status).cls}`;
  qs("#cat-preview-status").textContent = statusMeta(status).label;
  qs("#cat-preview-photo-wrap").innerHTML = photoPreview(photo, alt, 96, 120, "paw", "Foto");
}

function updatePostPreview() {
  const title = qs("#post-title").value.trim() || "Título de la noticia";
  const excerpt = qs("#post-excerpt").value.trim() || "El extracto aparecerá aquí.";
  const tag = qs("#post-tag").value || "Sin etiqueta";
  const date = qs("#post-date").value;
  const cover = qs("#post-form").dataset.photo || "";
  const alt = qs("#post-cover-alt").value.trim() || "Portada de la noticia";
  const text = getMarkdownValue();
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  qs("#post-preview-title").textContent = title;
  qs("#post-preview-excerpt").textContent = excerpt;
  qs("#post-preview-meta").textContent = `${tag} · ${formatDate(date)}`;
  qs("#post-word-count").textContent = `${words} ${words === 1 ? "palabra" : "palabras"}`;
  qs("#post-preview-cover-wrap").innerHTML = cover
    ? `<img class="preview-cover" src="${esc(cover)}" alt="${esc(alt)}" width="480" height="270" loading="lazy" decoding="async">`
    : `<div class="preview-cover uploader-empty" style="border:1px dashed var(--line-strong);border-radius:14px">${icon("news")}<span>Portada</span></div>`;

  const preview = qs("#post-md-preview");
  if (preview) preview.innerHTML = renderMarkdown(text);
}

function updateTeamPreview() {
  const name = qs("#team-name").value.trim();
  const role = qs("#team-role").value.trim() || "Área de trabajo";
  const photo = qs("#team-form").dataset.photo || "";
  const alt = qs("#team-alt").value.trim() || `Retrato de ${name || "la persona"}`;
  const published = qs("#team-published").checked;

  qs("#team-preview-name").textContent = name || "Sin nombre";
  qs("#team-preview-role").textContent = role;
  const stateKey = !published ? "draft" : (name ? "published" : "pending");
  const stateNode = qs("#team-preview-state");
  stateNode.className = `pending-tag`;
  stateNode.textContent = stateKey === "draft" ? "Borrador" : (stateKey === "pending" ? "Pendiente de CER" : "Publicado");
  qs("#team-preview-photo-wrap").innerHTML = photoPreview(photo, alt, 56, 56, "users", "Foto");
}

function updateResourcePreview() {
  const title = qs("#resource-title").value.trim() || "Título del recurso";
  const description = qs("#resource-description").value.trim() || "Descripción breve del documento.";
  const iconName = qs("#resource-icon").value;
  const url = qs("#resource-url").value.trim();
  const active = qs("#resource-active").checked;
  const stateKey = !active ? "inactive" : (url ? "active" : "pending");
  const label = stateKey === "active" ? "Enlace listo" : (stateKey === "inactive" ? "Inactivo" : "Enlace pendiente");

  qs("#resource-preview-title").textContent = title;
  qs("#resource-preview-description").textContent = description;
  qs("#resource-preview-icon").innerHTML = icon(iconName);
  const link = qs("#resource-preview-link");
  link.textContent = label;
  link.className = `link-state ${stateKey === "active" ? "is-ready" : ""}`;
}

/* ── markdown ─────────────────────────────────────────────── */

function inlineMarkdown(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

function renderMarkdown(markdown) {
  const text = esc(markdown || "").replace(/\r\n/g, "\n");
  if (!text.trim()) return "<p>Sin contenido todavía.</p>";
  const lines = text.split("\n");
  let html = "";
  let list = null;
  let paragraph = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    html += `<p>${inlineMarkdown(paragraph.join(" "))}</p>`;
    paragraph = [];
  };
  const closeList = () => {
    if (!list) return;
    html += `</${list}>`;
    list = null;
  };

  lines.forEach((raw) => {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      closeList();
      return;
    }
    if (line.startsWith("### ")) {
      flushParagraph();
      closeList();
      html += `<h3>${inlineMarkdown(line.slice(4))}</h3>`;
      return;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      closeList();
      html += `<h2>${inlineMarkdown(line.slice(3))}</h2>`;
      return;
    }
    if (line.startsWith("# ")) {
      flushParagraph();
      closeList();
      html += `<h2>${inlineMarkdown(line.slice(2))}</h2>`;
      return;
    }
    if (/^[-*] /.test(line)) {
      flushParagraph();
      if (list !== "ul") {
        closeList();
        html += "<ul>";
        list = "ul";
      }
      html += `<li>${inlineMarkdown(line.slice(2))}</li>`;
      return;
    }
    if (/^\d+\. /.test(line)) {
      flushParagraph();
      if (list !== "ol") {
        closeList();
        html += "<ol>";
        list = "ol";
      }
      html += `<li>${inlineMarkdown(line.replace(/^\d+\.\s+/, ""))}</li>`;
      return;
    }
    flushParagraph();
    closeList();
    paragraph.push(line);
  });
  flushParagraph();
  closeList();
  return html;
}

function setMarkdownTab(tab) {
  const write = qs("#md-write");
  const preview = qs("#md-preview");
  if (!write || !preview) return;
  const isPreview = tab === "preview";
  write.hidden = isPreview;
  preview.hidden = !isPreview;
  qsa("[data-md-tab]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mdTab === tab));
  });
  if (isPreview) updatePostPreview();
  if (!isPreview && easyMDE) {
    window.requestAnimationFrame(() => easyMDE.codemirror.refresh());
  }
}

function getMarkdownValue() {
  if (easyMDE) return easyMDE.value();
  return qs("#post-content")?.value ?? "";
}

function setMarkdownValue(value) {
  if (easyMDE) {
    easyMDE.value(value ?? "");
    return;
  }
  const textarea = qs("#post-content");
  if (textarea) textarea.value = value ?? "";
}

function initMarkdownEditor() {
  const textarea = qs("#post-content");
  if (!textarea || !window.EasyMDE) return;
  easyMDE = new window.EasyMDE({
    element: textarea,
    autoDownloadFontAwesome: false,
    spellChecker: false,
    status: false,
    toolbar: false,
    minHeight: "320px",
    lineWrapping: true,
    indentWithTabs: false,
    placeholder: "Escribe la noticia en markdown. Puedes usar negrita, listas y enlaces.",
  });
  const input = easyMDE.codemirror.getInputField();
  if (input) input.setAttribute("aria-label", "Contenido en markdown");
  easyMDE.codemirror.on("change", () => {
    const form = qs("#post-form");
    if (form) {
      markDirty(form);
      clearErrorState("#post-form", "#post-form-error");
    }
    updatePostPreview();
  });
}

function resetMarkdownHistory(value) {
  mdHistory.stack = [value ?? ""];
  mdHistory.index = 0;
  mdHistory.applying = false;
  updateMarkdownHistoryButtons();
}

function pushMarkdownHistory(value) {
  if (mdHistory.applying) return;
  if (mdHistory.stack[mdHistory.index] === value) return;
  mdHistory.stack = mdHistory.stack.slice(0, mdHistory.index + 1);
  mdHistory.stack.push(value);
  if (mdHistory.stack.length > 120) mdHistory.stack.shift();
  mdHistory.index = mdHistory.stack.length - 1;
  updateMarkdownHistoryButtons();
}

function updateMarkdownHistoryButtons() {
  if (easyMDE) {
    qsa('[data-md-action="undo"], [data-md-action="redo"]').forEach((button) => {
      button.disabled = false;
    });
    return;
  }
  qsa('[data-md-action="undo"]').forEach((button) => {
    button.disabled = mdHistory.index <= 0;
  });
  qsa('[data-md-action="redo"]').forEach((button) => {
    button.disabled = mdHistory.index >= mdHistory.stack.length - 1;
  });
}

function applyMarkdownHistory(index) {
  const textarea = qs("#post-content");
  if (!textarea || index < 0 || index >= mdHistory.stack.length) return;
  mdHistory.index = index;
  mdHistory.applying = true;
  textarea.value = mdHistory.stack[index];
  textarea.focus();
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  mdHistory.applying = false;
  updateMarkdownHistoryButtons();
}

function undoMarkdown() {
  if (easyMDE) {
    easyMDE.undo();
    return;
  }
  if (mdHistory.index > 0) applyMarkdownHistory(mdHistory.index - 1);
}

function redoMarkdown() {
  if (easyMDE) {
    easyMDE.redo();
    return;
  }
  if (mdHistory.index < mdHistory.stack.length - 1) applyMarkdownHistory(mdHistory.index + 1);
}

function insertMarkdown(action) {
  if (action === "undo") {
    undoMarkdown();
    return;
  }
  if (action === "redo") {
    redoMarkdown();
    return;
  }
  if (easyMDE) {
    if (action === "bold") easyMDE.toggleBold();
    if (action === "italic") easyMDE.toggleItalic();
    if (action === "h2") easyMDE.toggleHeading2();
    if (action === "list") easyMDE.toggleUnorderedList();
    if (action === "link") easyMDE.drawLink();
    if (action === "image") easyMDE.drawImage();
    easyMDE.codemirror.focus();
    markDirty(qs("#post-form"));
    updatePostPreview();
    return;
  }
  const textarea = qs("#post-content");
  if (!textarea) return;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = textarea.value.slice(start, end) || "texto";
  let replacement = selected;
  if (action === "bold") replacement = `**${selected}**`;
  if (action === "italic") replacement = `*${selected}*`;
  if (action === "h2") replacement = `## ${selected}`;
  if (action === "list") replacement = `- ${selected}`;
  if (action === "link") replacement = `[${selected}](https://)`;
  if (action === "image") replacement = `![${selected}](https://)`;
  textarea.setRangeText(replacement, start, end, "end");
  textarea.focus();
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

/* ── subida simulada de imágenes ──────────────────────────── */

function validateImage(file) {
  if (!file.type.startsWith("image/")) {
    toast("El archivo tiene que ser una imagen.", "error");
    return false;
  }
  if (file.size > 5 * 1024 * 1024) {
    toast("La imagen supera los 5 MB. En producción se redimensiona antes de subir.", "error");
    return false;
  }
  return true;
}

function bindImageInput(inputSelector, formSelector, datasetKey, previewSelector, options = {}) {
  const input = qs(inputSelector);
  const form = qs(formSelector);
  if (!input || !form) return;
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file || !validateImage(file)) return;
    const url = URL.createObjectURL(file);
    form.dataset[datasetKey] = url;
    if (previewSelector) renderImagePreview(previewSelector, url, file.name, options.icon, options.label);
    const altSelector = options.altSelector;
    if (altSelector) {
      const altInput = qs(altSelector);
      if (altInput && !altInput.value.trim()) {
        const nameSelector = options.nameSelector;
        const name = nameSelector ? qs(nameSelector)?.value.trim() : "";
        altInput.value = name ? `Retrato de ${name}` : "Imagen del contenido";
      }
    }
    markDirty(form);
    options.after?.();
  });
}

function renderGallery() {
  const form = qs("#cat-form");
  const grid = qs("#cat-gallery-grid");
  const add = qs(".gallery-add", grid);
  qsa(".gallery-tile", grid).forEach((tile) => tile.remove());
  let gallery = [];
  try {
    gallery = JSON.parse(form.dataset.gallery || "[]");
  } catch {
    gallery = [];
  }
  gallery.forEach((src, index) => {
    const tile = document.createElement("div");
    tile.className = "gallery-tile";
    tile.innerHTML = `<img src="${esc(src)}" alt="Foto de galería ${index + 1}" width="120" height="120" loading="lazy"><button class="gallery-remove" type="button" data-remove-gallery="${index}" aria-label="Quitar foto ${index + 1}">×</button>`;
    grid.insertBefore(tile, add);
  });
}

function markDirty(form) {
  form.dataset.dirty = "true";
  const notes = {
    "cat-form": "#cat-save-note",
    "post-form": "#post-save-note",
    "team-form": "#team-save-note",
    "resource-form": "#resource-save-note",
  };
  const note = qs(notes[form.id]);
  if (note) note.innerHTML = "<strong>Cambios sin guardar.</strong> El prototipo los mantiene en memoria.";
}

/* ── diálogos ─────────────────────────────────────────────── */

function openConfirm({ title, message, confirmLabel = "Archivar", onConfirm }) {
  qs("#confirm-title").textContent = title;
  qs("#confirm-message").textContent = message;
  const ok = qs("#confirm-ok");
  ok.textContent = confirmLabel;
  ok.className = `btn ${confirmLabel.toLowerCase().includes("archivar") ? "btn-danger" : "btn-primary"}`;
  state.confirmCallback = onConfirm;
  qs("#confirm-dialog").showModal();
  ok.focus();
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

function previewDialog(title, html) {
  qs("#preview-title").textContent = title;
  qs("#preview-content").innerHTML = html;
  qs("#preview-dialog").showModal();
}

function catPreviewHtml(cat) {
  const meta = [sexLabel(cat.sex), cat.age || "Edad sin dato"].join(" · ");
  return `
    <div class="preview-panel">
      <div class="preview-label"><span>Ficha pública</span><span>B · Casa de acogida</span></div>
      <div class="preview-ficha">
        <div>${photoPreview(cat.photo, cat.alt, 150, 188, "paw", "Foto")}</div>
        <div>
          ${statusPill(cat.status)}
          <h3 style="margin-top:8px;font-size:2rem;letter-spacing:-.045em">${esc(cat.name || "Nombre del gato")}</h3>
          <p class="preview-meta">${esc(meta)}</p>
          <p class="preview-char">${esc(cat.character || "Carácter pendiente")}</p>
          ${cat.note ? `<div class="special" style="margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--gold-light);color:var(--deep)"><strong style="font-size:9px;letter-spacing:.1em;text-transform:uppercase">Caso especial</strong><p style="margin-top:4px;font-size:12px">${esc(cat.note)}</p></div>` : ""}
          ${cat.description ? `<p class="preview-note">${esc(cat.description)}</p>` : ""}
        </div>
      </div>
    </div>
  `;
}

function postPreviewHtml(post) {
  const cover = post.cover
    ? `<img class="preview-cover" src="${esc(post.cover)}" alt="${esc(post.coverAlt || "")}" width="480" height="270">`
    : `<div class="preview-cover uploader-empty" style="border:1px dashed var(--line-strong);border-radius:14px">${icon("news")}<span>Portada</span></div>`;
  return `
    <div class="preview-panel preview-news">
      <div class="preview-label"><span>Tarjeta pública</span><span>B · Casa de acogida</span></div>
      ${cover}
      ${tagPill(post.tag)}
      <h3 style="margin-top:8px;font-size:1.55rem">${esc(post.title || "Título de la noticia")}</h3>
      <p class="preview-excerpt" style="font-size:12.5px">${esc(post.excerpt || "El extracto aparecerá aquí.")}</p>
      <p class="preview-meta">${esc(post.tag || "Sin etiqueta")} · ${formatDate(post.date)}</p>
      <div class="prose" style="margin-top:14px">${renderMarkdown(post.content || "")}</div>
    </div>
  `;
}

function teamPreviewHtml(member) {
  const stateKey = teamState(member);
  const photo = member.photo
    ? `<img class="preview-photo" src="${esc(member.photo)}" alt="${esc(member.alt || "")}" width="88" height="88">`
    : `<div class="uploader-empty" style="width:88px;height:88px;border:1px dashed var(--line-strong);border-radius:14px;background:var(--paper)">${icon("users")}<span>Foto</span></div>`;
  const stateLabel = stateKey === "draft" ? "Borrador" : (stateKey === "pending" ? "Pendiente de CER" : "Publicado");
  return `
    <div class="preview-panel">
      <div class="preview-label"><span>Tarjeta pública</span><span>Equipo</span></div>
      <div class="preview-team">
        ${photo}
        <div>
          <h3>${member.name.trim() ? esc(member.name) : "Pendiente de CER"}</h3>
          <p>${esc(member.role || "Área de trabajo")}</p>
          <span class="pending-tag">${stateLabel}</span>
        </div>
      </div>
      ${member.bio ? `<p class="preview-note" style="margin-top:12px">${esc(member.bio)}</p>` : ""}
    </div>
  `;
}

function resourcePreviewHtml(resource) {
  const stateKey = resourceState(resource);
  const label = stateKey === "active" ? "Enlace listo" : (stateKey === "inactive" ? "Inactivo" : "Enlace pendiente");
  return `
    <div class="preview-panel">
      <div class="preview-label"><span>Fila pública</span><span>${resource.section === "recursos" ? "Recursos" : "Voluntariado"}</span></div>
      <div class="preview-resource">
        <div class="resource-icon">${icon(resource.icon || "file")}</div>
        <div>
          <h3>${esc(resource.title || "Título del recurso")}</h3>
          <p>${esc(resource.description || "Descripción breve del documento.")}</p>
          <p class="link-state ${stateKey === "active" ? "is-ready" : ""}">${label}</p>
        </div>
      </div>
    </div>
  `;
}

/* ── toasts ───────────────────────────────────────────────── */

function toast(message, tone = "success") {
  const region = qs("#toast-region");
  const element = document.createElement("div");
  element.className = `toast toast-${tone}`;
  element.innerHTML = `${icon(tone === "error" ? "alert" : "check")}<span>${esc(message)}</span>`;
  region.appendChild(element);
  window.setTimeout(() => element.remove(), 4200);
}

/* ── guardado de formularios ──────────────────────────────── */

function saveCat(event) {
  event.preventDefault();
  const form = qs("#cat-form");
  const name = qs("#cat-name").value.trim();
  const slug = qs("#cat-slug").value.trim() || slugify(name);
  if (!name) {
    showFormError("#cat-form-error", "El nombre es obligatorio.");
    qs("#cat-name").closest(".field").classList.add("has-error");
    return;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    showFormError("#cat-form-error", "El slug solo puede llevar minúsculas, números y guiones.");
    qs("#cat-slug").closest(".field").classList.add("has-error");
    return;
  }
  const currentId = form.dataset.id;
  if (CATS.some((cat) => cat.slug === slug && cat.id !== currentId)) {
    showFormError("#cat-form-error", "Ese slug ya está en uso. Prueba otro.");
    qs("#cat-slug").closest(".field").classList.add("has-error");
    return;
  }
  const existing = CATS.find((cat) => cat.id === currentId);
  const cat = {
    id: existing?.id || slug,
    slug,
    name,
    sex: qs("#cat-sex-field").value,
    age: qs("#cat-age").value.trim(),
    color: qs("#cat-color").value.trim(),
    character: qs("#cat-character").value.trim(),
    note: qs("#cat-note").value.trim(),
    description: qs("#cat-description").value.trim(),
    status: qs("#cat-status").value,
    photo: form.dataset.photo || "",
    alt: qs("#cat-alt").value.trim() || `Retrato de ${name}`,
    gallery: JSON.parse(form.dataset.gallery || "[]"),
    published: state.role === "admin" ? qs("#cat-published").checked : (existing?.published ?? false),
    featured: state.role === "admin" ? qs("#cat-featured").checked : (existing?.featured ?? false),
    order: Number(qs("#cat-order").value) || 0,
  };
  if (existing) Object.assign(existing, cat);
  else CATS.unshift(cat);
  form.dataset.dirty = "false";
  state.catStatus = "all";
  state.catQuery = "";
  state.catSex = "all";
  qs("#cat-search").value = "";
  qs("#cat-sex").value = "all";
  toast(existing ? "Ficha actualizada." : "Ficha creada.", "success");
  navigate("gatos");
}

function savePost(event) {
  event.preventDefault();
  const form = qs("#post-form");
  const title = qs("#post-title").value.trim();
  const slug = qs("#post-slug").value.trim() || slugify(title);
  const tag = qs("#post-tag").value;
  const date = qs("#post-date").value;
  const content = getMarkdownValue().trim();
  const currentId = form.dataset.id;
  const existing = POSTS.find((post) => post.id === currentId);
  const published = state.role === "admin" ? qs("#post-published").checked : (existing?.published ?? false);
  if (!title) {
    showFormError("#post-form-error", "El título es obligatorio.");
    qs("#post-title").closest(".field").classList.add("has-error");
    return;
  }
  if (!slug) {
    showFormError("#post-form-error", "El slug es obligatorio.");
    return;
  }
  if (!tag) {
    showFormError("#post-form-error", "Elige una etiqueta para la noticia.");
    return;
  }
  if (!date) {
    showFormError("#post-form-error", "La fecha es obligatoria.");
    return;
  }
  if (published && !content) {
    showFormError("#post-form-error", "No puedes publicar una noticia sin contenido.");
    return;
  }
  if (published && !form.dataset.photo) {
    showFormError("#post-form-error", "No puedes publicar una noticia sin portada.");
    return;
  }
  if (POSTS.some((post) => post.slug === slug && post.id !== currentId)) {
    showFormError("#post-form-error", "Ese slug ya está en uso. Prueba otro.");
    return;
  }
  const post = {
    id: existing?.id || slug,
    slug,
    title,
    tag,
    date,
    excerpt: qs("#post-excerpt").value.trim() || content.slice(0, 140),
    cover: form.dataset.photo || "",
    coverAlt: qs("#post-cover-alt").value.trim() || `Portada de ${title}`,
    content,
    published,
    demoDraft: existing?.demoDraft || false,
  };
  if (existing) Object.assign(existing, post);
  else POSTS.unshift(post);
  form.dataset.dirty = "false";
  state.postStatus = "all";
  state.postQuery = "";
  qs("#post-search").value = "";
  toast(existing ? "Noticia actualizada." : "Noticia creada.", "success");
  navigate("noticias");
}

function saveTeam(event) {
  event.preventDefault();
  const form = qs("#team-form");
  const role = qs("#team-role").value.trim();
  const name = qs("#team-name").value.trim();
  if (!role) {
    showFormError("#team-form-error", "El área o rol es obligatorio.");
    qs("#team-role").closest(".field").classList.add("has-error");
    return;
  }
  const currentId = form.dataset.id;
  const existing = TEAM.find((member) => member.id === currentId);
  const member = {
    id: existing?.id || `equipo-${Date.now()}`,
    name,
    role,
    bio: qs("#team-bio").value.trim(),
    photo: form.dataset.photo || "",
    photoExample: existing?.photoExample || false,
    alt: qs("#team-alt").value.trim() || (name ? `Retrato de ${name}` : "Foto de una persona del equipo"),
    published: state.role === "admin" ? qs("#team-published").checked : (existing?.published ?? false),
    order: Number(qs("#team-order").value) || 0,
  };
  if (existing) Object.assign(existing, member);
  else TEAM.push(member);
  form.dataset.dirty = "false";
  state.teamFilter = "all";
  state.teamQuery = "";
  qs("#team-search").value = "";
  toast(existing ? "Miembro actualizado." : "Miembro añadido.", "success");
  navigate("equipo");
}

function saveResource(event) {
  event.preventDefault();
  const form = qs("#resource-form");
  const title = qs("#resource-title").value.trim();
  const url = qs("#resource-url").value.trim();
  if (!title) {
    showFormError("#resource-form-error", "El título es obligatorio.");
    qs("#resource-title").closest(".field").classList.add("has-error");
    return;
  }
  if (url) {
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("protocolo");
    } catch {
      showFormError("#resource-form-error", "El enlace tiene que empezar por http:// o https://.");
      qs("#resource-url").closest(".field").classList.add("has-error");
      return;
    }
  }
  const currentId = form.dataset.id;
  const existing = RESOURCES.find((resource) => resource.id === currentId);
  const resource = {
    id: existing?.id || slugify(title),
    title,
    description: qs("#resource-description").value.trim(),
    section: qs("#resource-section").value,
    icon: qs("#resource-icon").value,
    url,
    active: state.role === "admin" ? qs("#resource-active").checked : (existing?.active ?? false),
    order: Number(qs("#resource-order").value) || 0,
  };
  if (existing) Object.assign(existing, resource);
  else RESOURCES.push(resource);
  form.dataset.dirty = "false";
  state.resourceSection = resource.section;
  state.resourceQuery = "";
  qs("#resource-search").value = "";
  toast(existing ? "Recurso actualizado." : "Recurso añadido.", "success");
  navigate("recursos");
}

/* ── archivar ─────────────────────────────────────────────── */

function archiveCat(id) {
  if (state.role !== "admin") return toast("Solo administración puede archivar.", "error");
  const cat = CATS.find((item) => item.id === id);
  if (!cat) return;
  openConfirm({
    title: `Archivar a ${cat.name}`,
    message: "La ficha saldrá de la lista y de la web pública. En el prototipo se elimina de la muestra.",
    onConfirm: () => {
      const index = CATS.findIndex((item) => item.id === id);
      if (index >= 0) CATS.splice(index, 1);
      renderAll();
      toast("Ficha archivada.", "success");
      if (state.screen === "gato") navigate("gatos");
    },
  });
}

function archivePost(id) {
  if (state.role !== "admin") return toast("Solo administración puede archivar.", "error");
  const post = POSTS.find((item) => item.id === id);
  if (!post) return;
  openConfirm({
    title: "Archivar noticia",
    message: `La entrada “${post.title}” saldrá del panel y de la web.`,
    onConfirm: () => {
      const index = POSTS.findIndex((item) => item.id === id);
      if (index >= 0) POSTS.splice(index, 1);
      renderAll();
      toast("Noticia archivada.", "success");
      if (state.screen === "noticia") navigate("noticias");
    },
  });
}

function archiveTeam(id) {
  if (state.role !== "admin") return toast("Solo administración puede archivar.", "error");
  const member = TEAM.find((item) => item.id === id);
  if (!member) return;
  openConfirm({
    title: "Archivar miembro",
    message: `El rol “${member.role}” saldrá de la sección de equipo.`,
    onConfirm: () => {
      const index = TEAM.findIndex((item) => item.id === id);
      if (index >= 0) TEAM.splice(index, 1);
      renderAll();
      toast("Miembro archivado.", "success");
      if (state.screen === "miembro") navigate("equipo");
    },
  });
}

function archiveResource(id) {
  if (state.role !== "admin") return toast("Solo administración puede archivar.", "error");
  const resource = RESOURCES.find((item) => item.id === id);
  if (!resource) return;
  openConfirm({
    title: "Archivar recurso",
    message: `El recurso “${resource.title}” saldrá de la sección pública.`,
    onConfirm: () => {
      const index = RESOURCES.findIndex((item) => item.id === id);
      if (index >= 0) RESOURCES.splice(index, 1);
      renderAll();
      toast("Recurso archivado.", "success");
      if (state.screen === "recurso") navigate("recursos");
    },
  });
}

/* ── drawer móvil ─────────────────────────────────────────── */

function openDrawer() {
  const sidebar = qs("#sidebar");
  const button = qs("#menu-btn");
  draggedFocusReturn = document.activeElement;
  sidebar.classList.add("is-open");
  sidebar.setAttribute("aria-hidden", "false");
  qs("#drawer-backdrop").hidden = false;
  button.setAttribute("aria-expanded", "true");
  const firstLink = qs(".nav-link", sidebar);
  if (firstLink) firstLink.focus();
}

function closeDrawer() {
  const sidebar = qs("#sidebar");
  const button = qs("#menu-btn");
  sidebar.classList.remove("is-open");
  sidebar.setAttribute("aria-hidden", window.matchMedia("(min-width: 1081px)").matches ? "false" : "true");
  qs("#drawer-backdrop").hidden = true;
  button.setAttribute("aria-expanded", "false");
  if (draggedFocusReturn && document.contains(draggedFocusReturn)) {
    draggedFocusReturn.focus({ preventScroll: true });
    draggedFocusReturn = null;
  }
}

/* ── eventos ──────────────────────────────────────────────── */

function bindLogin() {
  const form = qs("#login-form");
  const error = qs("#login-error");
  const email = qs("#login-email");
  const password = qs("#login-password");
  const submit = qs("#login-submit");
  const toggle = qs("#toggle-password");

  [email, password].forEach((input) => {
    input.addEventListener("input", () => {
      error.hidden = true;
      input.closest(".field").classList.remove("has-error");
    });
  });

  toggle.addEventListener("click", () => {
    const visible = password.type === "text";
    password.type = visible ? "password" : "text";
    toggle.textContent = visible ? "Mostrar" : "Ocultar";
    toggle.setAttribute("aria-pressed", String(!visible));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailValue = email.value.trim();
    const passwordValue = password.value.trim();
    if (!emailValue || !passwordValue) {
      error.hidden = false;
      if (!emailValue) email.closest(".field").classList.add("has-error");
      if (!passwordValue) password.closest(".field").classList.add("has-error");
      (emailValue ? password : email).focus();
      return;
    }
    submit.disabled = true;
    submit.textContent = "Entrando...";
    window.setTimeout(() => {
      submit.disabled = false;
      submit.textContent = "Entrar en el prototipo";
      form.reset();
      navigate("dashboard");
      toast("Sesión de ejemplo iniciada.", "success");
    }, 450);
  });
}

function bindFilters() {
  qsa("[data-cat-status]").forEach((button) => {
    button.addEventListener("click", () => {
      state.catStatus = button.dataset.catStatus;
      renderCats();
    });
  });
  qs("#cat-search").addEventListener("input", (event) => {
    state.catQuery = event.target.value;
    renderCats();
  });
  qs("#cat-sex").addEventListener("change", (event) => {
    state.catSex = event.target.value;
    renderCats();
  });
  const resetCats = () => {
    state.catStatus = "all";
    state.catQuery = "";
    state.catSex = "all";
    qs("#cat-search").value = "";
    qs("#cat-sex").value = "all";
    renderCats();
  };
  qs("#cat-reset").addEventListener("click", resetCats);
  qs("#cat-empty-reset").addEventListener("click", resetCats);

  qsa("[data-post-status]").forEach((button) => {
    button.addEventListener("click", () => {
      state.postStatus = button.dataset.postStatus;
      renderPosts();
    });
  });
  qs("#post-search").addEventListener("input", (event) => {
    state.postQuery = event.target.value;
    renderPosts();
  });
  const resetPosts = () => {
    state.postStatus = "all";
    state.postQuery = "";
    qs("#post-search").value = "";
    renderPosts();
  };
  qs("#post-reset").addEventListener("click", resetPosts);
  qs("#post-empty-reset").addEventListener("click", resetPosts);

  qsa("[data-team-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.teamFilter = button.dataset.teamFilter;
      renderTeam();
    });
  });
  qs("#team-search").addEventListener("input", (event) => {
    state.teamQuery = event.target.value;
    renderTeam();
  });
  const resetTeam = () => {
    state.teamFilter = "all";
    state.teamQuery = "";
    qs("#team-search").value = "";
    renderTeam();
  };
  qs("#team-reset").addEventListener("click", resetTeam);
  qs("#team-empty-reset").addEventListener("click", resetTeam);

  qsa("[data-resource-section]").forEach((button) => {
    button.addEventListener("click", () => {
      state.resourceSection = button.dataset.resourceSection;
      renderResources();
    });
  });
  qs("#resource-search").addEventListener("input", (event) => {
    state.resourceQuery = event.target.value;
    renderResources();
  });
  const resetResources = () => {
    state.resourceQuery = "";
    qs("#resource-search").value = "";
    renderResources();
  };
  qs("#resource-reset").addEventListener("click", resetResources);
  qs("#resource-empty-reset").addEventListener("click", resetResources);
}

function bindListActions() {
  qs("#cats-body").addEventListener("click", (event) => {
    const preview = event.target.closest("[data-preview-cat]");
    if (preview) {
      const cat = CATS.find((item) => item.id === preview.dataset.previewCat);
      if (cat) previewDialog(`Vista previa de ${cat.name}`, catPreviewHtml(cat));
      return;
    }
    const archive = event.target.closest("[data-archive-cat]");
    if (archive) archiveCat(archive.dataset.archiveCat);
  });

  qs("#posts-body").addEventListener("click", (event) => {
    const preview = event.target.closest("[data-preview-post]");
    if (preview) {
      const post = POSTS.find((item) => item.id === preview.dataset.previewPost);
      if (post) previewDialog("Vista previa de la noticia", postPreviewHtml(post));
      return;
    }
    const archive = event.target.closest("[data-archive-post]");
    if (archive) archivePost(archive.dataset.archivePost);
  });

  qs("#team-body").addEventListener("click", (event) => {
    const preview = event.target.closest("[data-preview-team]");
    if (preview) {
      const member = TEAM.find((item) => item.id === preview.dataset.previewTeam);
      if (member) previewDialog("Vista previa del equipo", teamPreviewHtml(member));
      return;
    }
    const archive = event.target.closest("[data-archive-team]");
    if (archive) archiveTeam(archive.dataset.archiveTeam);
  });

  qs("#resources-body").addEventListener("click", (event) => {
    const preview = event.target.closest("[data-preview-resource]");
    if (preview) {
      const resource = RESOURCES.find((item) => item.id === preview.dataset.previewResource);
      if (resource) previewDialog("Vista previa del recurso", resourcePreviewHtml(resource));
      return;
    }
    const archive = event.target.closest("[data-archive-resource]");
    if (archive) archiveResource(archive.dataset.archiveResource);
  });
}

function bindForms() {
  const catForm = qs("#cat-form");
  catForm.addEventListener("input", () => {
    markDirty(catForm);
    clearErrorState("#cat-form", "#cat-form-error");
    updateCatPreview();
  });
  catForm.addEventListener("change", () => {
    markDirty(catForm);
    clearErrorState("#cat-form", "#cat-form-error");
    updateCatPreview();
  });
  catForm.addEventListener("submit", saveCat);
  qs("#cat-slug-btn").addEventListener("click", () => {
    qs("#cat-slug").value = slugify(qs("#cat-name").value);
    markDirty(catForm);
    updateCatPreview();
  });
  qs("#cat-preview-btn").addEventListener("click", () => {
    previewDialog("Vista previa de la ficha", catPreviewHtml(formToCat()));
  });
  qs("#cat-archive").addEventListener("click", () => {
    if (catForm.dataset.id) archiveCat(catForm.dataset.id);
  });
  qs("#cat-photo-clear").addEventListener("click", () => {
    catForm.dataset.photo = "";
    qs("#cat-photo-input").value = "";
    renderImagePreview("#cat-photo-preview", "", "", "paw", "Sin foto");
    markDirty(catForm);
    updateCatPreview();
  });
  qs("#cat-gallery-input").addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    let gallery = [];
    try {
      gallery = JSON.parse(catForm.dataset.gallery || "[]");
    } catch {
      gallery = [];
    }
    const valid = files.filter(validateImage);
    const available = Math.max(0, 4 - gallery.length);
    if (valid.length > available) toast("La galería admite como máximo 4 fotos.", "error");
    valid.slice(0, available).forEach((file) => gallery.push(URL.createObjectURL(file)));
    catForm.dataset.gallery = JSON.stringify(gallery);
    renderGallery();
    markDirty(catForm);
    event.target.value = "";
  });
  qs("#cat-gallery-grid").addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove-gallery]");
    if (!remove) return;
    let gallery = [];
    try {
      gallery = JSON.parse(catForm.dataset.gallery || "[]");
    } catch {
      gallery = [];
    }
    gallery.splice(Number(remove.dataset.removeGallery), 1);
    catForm.dataset.gallery = JSON.stringify(gallery);
    renderGallery();
    markDirty(catForm);
  });

  const postForm = qs("#post-form");
  postForm.addEventListener("input", () => {
    markDirty(postForm);
    clearErrorState("#post-form", "#post-form-error");
    if (!easyMDE && !mdHistory.applying) pushMarkdownHistory(qs("#post-content").value);
    updatePostPreview();
    if (!qs("#md-preview").hidden) qs("#post-md-preview").innerHTML = renderMarkdown(getMarkdownValue());
  });
  postForm.addEventListener("change", () => {
    markDirty(postForm);
    clearErrorState("#post-form", "#post-form-error");
    updatePostPreview();
  });
  postForm.addEventListener("submit", savePost);
  if (!easyMDE) qs("#post-content").addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === "z") {
      event.preventDefault();
      if (event.shiftKey) redoMarkdown();
      else undoMarkdown();
    }
    if (key === "y") {
      event.preventDefault();
      redoMarkdown();
    }
  });
  qs("#post-slug-btn").addEventListener("click", () => {
    qs("#post-slug").value = slugify(qs("#post-title").value);
    markDirty(postForm);
  });
  qs("#post-preview-btn").addEventListener("click", () => {
    previewDialog("Vista previa de la noticia", postPreviewHtml(formToPost()));
  });
  qs("#post-archive").addEventListener("click", () => {
    if (postForm.dataset.id) archivePost(postForm.dataset.id);
  });
  qs("#post-cover-clear").addEventListener("click", () => {
    postForm.dataset.photo = "";
    qs("#post-cover-input").value = "";
    renderImagePreview("#post-cover-preview", "", "", "news", "Sin portada");
    markDirty(postForm);
    updatePostPreview();
  });
  qsa("[data-md-tab]").forEach((button) => {
    button.addEventListener("click", () => setMarkdownTab(button.dataset.mdTab));
  });
  qsa("[data-md-action]").forEach((button) => {
    button.addEventListener("click", () => insertMarkdown(button.dataset.mdAction));
  });

  const teamForm = qs("#team-form");
  teamForm.addEventListener("input", () => {
    markDirty(teamForm);
    clearErrorState("#team-form", "#team-form-error");
    updateTeamPreview();
  });
  teamForm.addEventListener("change", () => {
    markDirty(teamForm);
    clearErrorState("#team-form", "#team-form-error");
    updateTeamPreview();
  });
  teamForm.addEventListener("submit", saveTeam);
  qs("#team-preview-btn").addEventListener("click", () => {
    previewDialog("Vista previa del equipo", teamPreviewHtml(formToTeam()));
  });
  qs("#team-archive").addEventListener("click", () => {
    if (teamForm.dataset.id) archiveTeam(teamForm.dataset.id);
  });
  qs("#team-photo-clear").addEventListener("click", () => {
    teamForm.dataset.photo = "";
    qs("#team-photo-input").value = "";
    renderImagePreview("#team-photo-preview", "", "", "users", "Sin foto");
    markDirty(teamForm);
    updateTeamPreview();
  });

  const resourceForm = qs("#resource-form");
  resourceForm.addEventListener("input", () => {
    markDirty(resourceForm);
    clearErrorState("#resource-form", "#resource-form-error");
    updateResourcePreview();
  });
  resourceForm.addEventListener("change", () => {
    markDirty(resourceForm);
    clearErrorState("#resource-form", "#resource-form-error");
    updateResourcePreview();
  });
  resourceForm.addEventListener("submit", saveResource);
  qs("#resource-preview-btn").addEventListener("click", () => {
    previewDialog("Vista previa del recurso", resourcePreviewHtml(formToResource()));
  });
  qs("#resource-archive").addEventListener("click", () => {
    if (resourceForm.dataset.id) archiveResource(resourceForm.dataset.id);
  });

  bindImageInput("#cat-photo-input", "#cat-form", "photo", "#cat-photo-preview", {
    icon: "paw",
    label: "Sin foto",
    altSelector: "#cat-alt",
    nameSelector: "#cat-name",
    after: updateCatPreview,
  });
  bindImageInput("#post-cover-input", "#post-form", "photo", "#post-cover-preview", {
    icon: "news",
    label: "Sin portada",
    altSelector: "#post-cover-alt",
    after: updatePostPreview,
  });
  bindImageInput("#team-photo-input", "#team-form", "photo", "#team-photo-preview", {
    icon: "users",
    label: "Sin foto",
    altSelector: "#team-alt",
    nameSelector: "#team-name",
    after: updateTeamPreview,
  });
}

function formToCat() {
  const form = qs("#cat-form");
  return {
    name: qs("#cat-name").value.trim(),
    slug: qs("#cat-slug").value.trim(),
    sex: qs("#cat-sex-field").value,
    age: qs("#cat-age").value.trim(),
    color: qs("#cat-color").value.trim(),
    character: qs("#cat-character").value.trim(),
    note: qs("#cat-note").value.trim(),
    description: qs("#cat-description").value.trim(),
    status: qs("#cat-status").value,
    photo: form.dataset.photo || "",
    alt: qs("#cat-alt").value.trim(),
  };
}

function formToPost() {
  const form = qs("#post-form");
  return {
    title: qs("#post-title").value.trim(),
    tag: qs("#post-tag").value,
    date: qs("#post-date").value,
    excerpt: qs("#post-excerpt").value.trim(),
    cover: form.dataset.photo || "",
    coverAlt: qs("#post-cover-alt").value.trim(),
    content: getMarkdownValue(),
  };
}

function formToTeam() {
  const form = qs("#team-form");
  return {
    name: qs("#team-name").value.trim(),
    role: qs("#team-role").value.trim(),
    bio: qs("#team-bio").value.trim(),
    photo: form.dataset.photo || "",
    alt: qs("#team-alt").value.trim(),
    published: qs("#team-published").checked,
  };
}

function formToResource() {
  return {
    title: qs("#resource-title").value.trim(),
    description: qs("#resource-description").value.trim(),
    section: qs("#resource-section").value,
    icon: qs("#resource-icon").value,
    url: qs("#resource-url").value.trim(),
    active: qs("#resource-active").checked,
  };
}

function bindDialogs() {
  qsa("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(button.closest("dialog")));
  });
  qsa("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
  qs("#confirm-ok").addEventListener("click", () => {
    const callback = state.confirmCallback;
    state.confirmCallback = null;
    closeDialog(qs("#confirm-dialog"));
    if (callback) callback();
  });
  qs("#session-login").addEventListener("click", () => {
    closeDialog(qs("#session-dialog"));
    navigate("login");
  });
}

function bindShell() {
  qs("#menu-btn").addEventListener("click", () => {
    if (qs("#sidebar").classList.contains("is-open")) closeDrawer();
    else openDrawer();
  });
  qs("#drawer-backdrop").addEventListener("click", closeDrawer);
  qs("#logout-btn").addEventListener("click", () => {
    navigate("login");
    toast("Sesión cerrada.", "success");
  });
  qsa(".nav-link").forEach((link) => {
    link.addEventListener("click", () => closeDrawer());
  });
  qs("#role-select").addEventListener("change", (event) => {
    setRole(event.target.value);
  });
  qs("#shot-link").addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const url = new URL(location.href);
    url.searchParams.set("shot", "1");
    location.href = url.toString();
  });
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1081px)").matches) closeDrawer();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (qs("#sidebar").classList.contains("is-open")) closeDrawer();
      return;
    }
    const target = event.target;
    const typing = target instanceof HTMLElement && target.matches("input, textarea, select, [contenteditable='true']");
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
    const dialogOpen = qsa("dialog").some((dialog) => dialog.open);
    if (dialogOpen) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const current = SCREEN_IDS.indexOf(state.screen);
      const next = event.key === "ArrowRight" ? (current + 1) % SCREEN_IDS.length : (current - 1 + SCREEN_IDS.length) % SCREEN_IDS.length;
      const screen = SCREEN_IDS[next];
      if (screen === "gato" || screen === "noticia" || screen === "miembro" || screen === "recurso") navigate(screen, { mode: "new" });
      else navigate(screen);
    }
  });
}

function bindDemoStates() {
  qsa("[data-demo-toast]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.demoToast === "error") toast("No se pudo subir la imagen. Revisa el archivo y vuelve a intentarlo.", "error");
      else toast("Cambios guardados en la muestra local.", "success");
    });
  });
  qs("[data-demo-confirm]").addEventListener("click", () => {
    openConfirm({
      title: "Archivar una ficha",
      message: "Esta acción es una simulación. En producción pedirá confirmación antes de archivar.",
      onConfirm: () => toast("Acción confirmada. Nada se ha borrado en el prototipo.", "success"),
    });
  });
  qs("[data-demo-loading]").addEventListener("click", () => {
    const demo = qs("#demo-loading");
    demo.hidden = !demo.hidden;
    toast(demo.hidden ? "Carga oculta." : "Cargando la lista de ejemplo.", "success");
  });
  qs("[data-demo-error]").addEventListener("click", () => {
    qs("#demo-error").hidden = false;
  });
  qs("[data-demo-retry]").addEventListener("click", () => {
    qs("#demo-error").hidden = true;
    toast("Reintento simulado. La lista volvería a cargar.", "success");
  });
  qs("[data-demo-permission]").addEventListener("click", () => {
    qs("#demo-permission").hidden = false;
  });
  qs("[data-demo-session]").addEventListener("click", () => {
    qs("#session-dialog").showModal();
  });
  qs("[data-demo-role]").addEventListener("click", () => {
    setRole(state.role === "admin" ? "editor" : "admin");
  });
}

function bindInternalLinks() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.id === "shot-link") return;
    const href = link.getAttribute("href");
    if (!href) return;
    const isQueryLink = href.startsWith("?");
    const isLocalQueryLink = href.startsWith(`${location.pathname}?`);
    if (!isQueryLink && !isLocalQueryLink) return;
    event.preventDefault();
    const target = new URL(link.href, location.href);
    const screen = target.searchParams.get("screen") || "dashboard";
    const params = {};
    target.searchParams.forEach((value, key) => {
      if (key !== "screen" && key !== "role" && key !== "shot") params[key] = value;
    });
    navigate(screen, params);
  });
}

function bindBeforeUnload() {
  window.addEventListener("beforeunload", (event) => {
    const dirty = qsa("form[data-dirty='true']").length > 0;
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });
}

/* ── init ─────────────────────────────────────────────────── */

function bindUsers() {
  const openInvite = () => {
    const form = qs("#invite-form");
    form.reset();
    qs("#invite-error").hidden = true;
    qs("#invite-dialog").showModal();
    qs("#invite-email").focus();
  };
  ["#invite-user-btn", "#users-empty-invite"].forEach((selector) => {
    const button = qs(selector);
    if (button) button.addEventListener("click", openInvite);
  });
  qs("#invite-email").addEventListener("input", () => {
    qs("#invite-error").hidden = true;
    qs("#invite-email").closest(".field").classList.remove("has-error");
  });
  qs("#invite-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = qs("#invite-email");
    const email = emailInput.value.trim().toLowerCase();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      showFormError("#invite-error", "Escribe un correo válido.");
      emailInput.closest(".field").classList.add("has-error");
      emailInput.focus();
      return;
    }
    if (USERS.some((user) => user.email.toLowerCase() === email)) {
      showFormError("#invite-error", "Ese correo ya tiene una cuenta o una invitación.");
      emailInput.closest(".field").classList.add("has-error");
      emailInput.focus();
      return;
    }
    USERS.push({
      uid: `invite-${Date.now()}`,
      email,
      role: qs("#invite-role").value,
      active: false,
      invited: true,
      example: false,
    });
    qs("#invite-dialog").close();
    renderAll();
    toast("Invitación de ejemplo enviada.", "success");
  });
  qs("#users-body").addEventListener("change", (event) => {
    const select = event.target.closest("[data-user-role]");
    if (!select) return;
    const user = USERS.find((item) => item.uid === select.dataset.userRole);
    if (!user) return;
    const isLastAdmin = activeAdminCount() === 1 && user.role === "admin" && user.active && !user.invited;
    if (isLastAdmin && select.value !== "admin") {
      select.value = "admin";
      toast("No puedes dejar el panel sin administración.", "error");
      return;
    }
    user.role = select.value;
    renderAll();
    toast("Rol actualizado.", "success");
  });
  qs("#users-body").addEventListener("click", (event) => {
    const revoke = event.target.closest("[data-user-revoke]");
    if (revoke) {
      toast("Sesiones revocadas en la simulación.", "success");
      return;
    }
    const resend = event.target.closest("[data-user-resend]");
    if (resend) {
      toast("Invitación reenviada en la simulación.", "success");
      return;
    }
    const toggle = event.target.closest("[data-user-toggle]");
    if (toggle) {
      const user = USERS.find((item) => item.uid === toggle.dataset.userToggle);
      if (!user) return;
      if (activeAdminCount() === 1 && user.role === "admin" && user.active && !user.invited) {
        toast("No puedes dejar el panel sin administración.", "error");
        return;
      }
      user.active = !user.active;
      user.invited = false;
      renderAll();
      toast(user.active ? "Cuenta activada." : "Cuenta desactivada.", "success");
      return;
    }
    const remove = event.target.closest("[data-user-remove]");
    if (remove) {
      const user = USERS.find((item) => item.uid === remove.dataset.userRemove);
      if (!user) return;
      openConfirm({
        title: "Cancelar invitación",
        message: `La invitación a ${user.email} se cancelará en el prototipo.`,
        confirmLabel: "Cancelar invitación",
        onConfirm: () => {
          const index = USERS.findIndex((item) => item.uid === user.uid);
          if (index >= 0) USERS.splice(index, 1);
          renderAll();
          toast("Invitación cancelada.", "success");
        },
      });
    }
  });
}

function init() {
  initMarkdownEditor();
  bindLogin();
  bindFilters();
  bindListActions();
  bindForms();
  bindDialogs();
  bindShell();
  bindDemoStates();
  bindUsers();
  bindInternalLinks();
  bindBeforeUnload();
  const sidebar = qs("#sidebar");
  sidebar.setAttribute("aria-hidden", window.matchMedia("(min-width: 1081px)").matches ? "false" : "true");
  handleRoute();
}

init();
