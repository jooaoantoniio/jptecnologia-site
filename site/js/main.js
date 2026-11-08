/*
 * Toolkit Técnico — JP Tecnologia
 * JavaScript mínimo: configuração de preços e links, ano do rodapé e menu móvel.
 * O HTML já traz os valores escritos (funciona sem JS e para SEO); este arquivo só os sobrescreve.
 */

/* ============================================================
 * CONFIGURAÇÃO — troque preços, quantidades e links SÓ AQUI.
 * Preços: use número com vírgula ou ponto (ex.: "29,90"). Ao mudar um preço aqui, mude também o
 * valor escrito no index.html (data-config) e as ofertas do JSON-LD, para os buscadores.
 * ============================================================ */
const CONFIG = {
  /** Quantos meses grátis o plano anual equivale (em relação ao mensal). */
  mesesGratis: "2",
  planos: {
    teste: { preco: "0" },
    mensal: { preco: "19,90" },
    anual: { preco: "199,00" },
    vitalicia: { preco: "397,00" },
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

/** Borda inferior do cabeçalho só depois de rolar a página. */
function setupHeaderBorder() {
  const header = document.querySelector(".header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Brilho radial que segue o cursor nos cards (só com mouse e sem preferência por menos movimento). */
function setupCardGlow() {
  if (reducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.addEventListener(
    "pointermove",
    (event) => {
      const card = event.target.closest && event.target.closest(".card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--y", `${event.clientY - rect.top}px`);
      card.classList.add("is-glowing");
    },
    { passive: true },
  );
  document.addEventListener("pointerout", (event) => {
    const card = event.target.closest && event.target.closest(".card");
    if (card && !card.contains(event.relatedTarget)) card.classList.remove("is-glowing");
  });
}

/** Entrada suave dos blocos ao rolar (fade + subida de 12px). Sem suporte ou com menos movimento, tudo já aparece. */
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length || reducedMotion || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -40px 0px", threshold: 0.05 },
  );
  // Blocos já visíveis na abertura não são escondidos (evita "piscar" o que está na tela).
  items.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
    else observer.observe(el);
  });
  document.documentElement.classList.add("has-reveal");
}

enableWebFont();
applyConfig();
applyStructuredData();
applyYear();
setupMenu();
setupHeaderBorder();
setupCardGlow();
setupReveal();
