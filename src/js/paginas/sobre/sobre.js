import "./sobre.css";
import { obterHorarioUltimaBusca } from "../../servicos/cache.js";

// Converte o horário da última atualização em cache para uma mensagem.
function obterTextoAtualizacao(salvoEm) {
  if (!salvoEm) {
    return "Nenhuma consulta salva em cache ainda.";
  }

  // Formata o horário no padrão hora e minuto.
  const horario = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(salvoEm));

  return `Última atualização em cache: ${horario.replace(":", "h")}`;
}

// Renderiza o conteúdo da tela Sobre dentro do elemento principal da aplicação.
export function pagina(app) {
  // Monta a estrutura da página com cabeçalho e lista agrupada.
  app.innerHTML = `
    <section class="pagina-sobre" aria-labelledby="sobre-titulo">
      <header class="sobre__cabecalho">
        <h1 class="sobre__titulo" id="sobre-titulo">Sobre o Rota Mundo</h1>
        <p class="sobre__texto">
          Aplicativo para descobrir países compatíveis com o idioma e a moeda que você procura.
        </p>
      </header>

      <div class="sobre__lista">
        <article class="sobre__card">
          <div class="sobre__secao-topo">
            <span class="sobre__icone" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                <path d="M3 5v14a9 3 0 0 0 18 0V5"></path>
                <path d="M3 12a9 3 0 0 0 18 0"></path>
              </svg>
            </span>
            <h2 class="sobre__subtitulo">Fonte dos dados</h2>
          </div>
          <p class="sobre__texto">
            As informações de idiomas, moedas, capitais e bandeiras são consultadas na API pública Countries.dev.
          </p>
          <a
            class="sobre__link"
            href="https://countries.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            Acessar Countries.dev
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </article>

        <article class="sobre__card">
          <div class="sobre__secao-topo">
            <span class="sobre__icone" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </span>
            <h2 class="sobre__subtitulo">Modo sem internet</h2>
          </div>
          <p class="sobre__texto">
            A última consulta válida fica salva no aparelho para visualização offline.
          </p>
          <p class="sobre__cache"></p>
        </article>

        <article class="sobre__card">
          <div class="sobre__secao-topo">
            <span class="sobre__icone" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
            </span>
            <h2 class="sobre__subtitulo">Tecnologias</h2>
          </div>
          <p class="sobre__texto">
            HTML, CSS Flexbox (360px), JavaScript puro, Vite e Capacitor Android.
          </p>
        </article>
      </div>
    </section>
  `;

  const cache = app.querySelector(".sobre__cache");
  try {
    cache.textContent = obterTextoAtualizacao(obterHorarioUltimaBusca());
  } catch (erro) {
    cache.textContent = erro.message;
    cache.setAttribute("role", "alert");
  }
}

export const telaSobre = {
  url: "#/sobre",
  label: "Sobre",
  icon: "sobre",
  pagina,
};
