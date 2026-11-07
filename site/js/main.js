/*
 * Toolkit Técnico — JP Tecnologia
 * JavaScript mínimo: configuração de preços e links, ano do rodapé e menu móvel.
 * O HTML já traz os valores escritos (funciona sem JS e para SEO); este arquivo só os sobrescreve.
 */

/* ============================================================
 * CONFIGURAÇÃO — troque preços, quantidades e links SÓ AQUI.
 * Preços: use número com vírgula ou ponto (ex.: "29,90"). Enquanto
 * estiverem como "[00]", aparecem assim no site.
 * ============================================================ */
const CONFIG = {
  /** Quantos computadores cada plano pago permite ao mesmo tempo. */
  computadores: "[N]",
  /** Quantos meses grátis o plano anual equivale (em relação ao mensal). */
  mesesGratis: "[X]",
  planos: {
    teste: { preco: "0" },
    mensal: { preco: "[00]" },
    anual: { preco: "[00]" },
    vitalicia: { preco: "[00]" },
  },
  links: {
    download: "#",
    assinarMensal: "#",
    assinarAnual: "#",
    comprarVitalicia: "#",
  },
};

/** Lê um caminho como "planos.mensal.preco" dentro da configuração. */
function getConfigValue(path) {
  return path.split(".").reduce((obj, key) => (obj && key in obj ? obj[key] : undefined), CONFIG);
}

/** Aplica textos (data-config) e links (data-config-href) a partir da configuração. */
function applyConfig() {
  document.querySelectorAll("[data-config]").forEach((el) => {
    const value = getConfigValue(el.dataset.config);
    if (value !== undefined) el.textContent = String(value);
  });
  document.querySelectorAll("[data-config-href]").forEach((el) => {
    const value = getConfigValue(el.dataset.configHref);
    if (typeof value === "string" && value !== "") el.setAttribute("href", value);
  });
}

/** "29,90" ou "29.90" → 29.9; qualquer outro texto (ex.: "[00]") → null. */
function toPrice(value) {
  const n = Number(String(value).trim().replace(",", "."));
  return String(value).trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
}

/** Ofertas do JSON-LD (SoftwareApplication) a partir da configuração: só entram planos com preço numérico. */
function applyStructuredData() {
  const script = document.getElementById("ld-json");
  if (!script) return;
  let data;
  try {
    data = JSON.parse(script.textContent);
  } catch {
    return;
  }
  const app = (data["@graph"] || []).find((item) => item["@type"] === "SoftwareApplication");
  if (!app) return;
  const names = { teste: "Teste grátis (1 dia)", mensal: "Plano mensal", anual: "Plano anual", vitalicia: "Licença vitalícia" };
  app.offers = Object.entries(CONFIG.planos)
    .map(([id, plan]) => ({ id, price: toPrice(plan.preco) }))
    .filter((p) => p.price !== null)
    .map((p) => ({ "@type": "Offer", name: names[p.id], price: p.price.toFixed(2), priceCurrency: "BRL", url: "https://jptecnologia.com.br/#planos" }));
  script.textContent = JSON.stringify(data);
}

/** Ano atual no rodapé (o HTML traz 2026 como reserva). */
function applyYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = year;
  });
}

/** Menu móvel: botão hambúrguer com aria-expanded; Esc e clique num link fecham. */
function setupMenu() {
  const toggle = document.querySelector(".header__toggle");
  const menu = toggle && document.getElementById(toggle.getAttribute("aria-controls"));
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("is-menu-open", open);
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

/** Ativa a folha da fonte Inter, carregada com media="print" para não bloquear a renderização. */
function enableWebFont() {
  const link = document.getElementById("fonte-inter");
  if (link) link.media = "all";
}

enableWebFont();
applyConfig();
applyStructuredData();
applyYear();
setupMenu();
