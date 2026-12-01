import { rotas } from "../rotas/rotas.js";

// Define os ícones SVG disponíveis para cada item do menu.
const ICONES = {
  inicio: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5"></path>
      <path d="M5 9.5V20h14V9.5"></path>
    </svg>
  `,
  buscar: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="20" y1="20" x2="16.65" y2="16.65"></line>
    </svg>
  `,
  favoritos: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 20.5 4.5 13a4.8 4.8 0 0 1 6.8-6.8L12 7l.7-.8a4.8 4.8 0 0 1 6.8 6.8Z"></path>
    </svg>
  `,
  sobre: `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"></circle>
      <line x1="12" y1="10" x2="12" y2="16"></line>
      <line x1="12" y1="7" x2="12.01" y2="7"></line>
    </svg>
  `,
};

function obterIcone(nome) {
  return ICONES[nome] || "";
}

/* Função que desenha a barra de navegação */
export function renderizarMenu() {
  const nav = document.getElementById("menu");
  if (!nav) return;

  const itensMenu = rotas
    .filter((rota) => rota.label !== "")
    .map(
      (rota) => `
        <a href="${rota.url}" class="navbar__link">
          <span class="navbar__icone">${obterIcone(rota.icon)}</span>
          <span class="navbar__texto">${rota.label}</span>
        </a>
      `,
    )
    .join("");

  nav.innerHTML = `<div class="navbar">${itensMenu}</div>`;
}

/* Função que atualiza o item ativo do menu com base na URL atual */
export function atualizarMenuAtivo(urlAtiva) {
  const links = document.querySelectorAll("#menu .navbar__link");

  for (const link of links) {
    const ehAtual = link.getAttribute("href") === urlAtiva;
    link.classList.toggle("navbar__link--ativo", ehAtual);

    if (ehAtual) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}
