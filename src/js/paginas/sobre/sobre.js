import "./sobre.css";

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
  // Define a mensagem exibida sobre a última consulta armazenada em cache.
  const textoCache = obterTextoAtualizacao(null);

  // Monta a estrutura da página com cabeçalho e cards informativos.
  app.innerHTML = `
    <section class="pagina-sobre" aria-labelledby="sobre-titulo">
      <header class="sobre__cabecalho">
        <h1 class="sobre__titulo" id="sobre-titulo">Sobre o Rota Mundo</h1>
        <p class="sobre__texto">
          Aplicativo para descobrir países compatíveis com a língua e a moeda que você procura.
        </p>
      </header>

      <article class="sobre__card">
        <h2 class="sobre__subtitulo">Fonte dos dados</h2>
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
        </a>
      </article>

      <article class="sobre__card">
        <h2 class="sobre__subtitulo">Modo sem internet</h2>
        <p class="sobre__texto">
          A última consulta válida fica salva no aparelho para visualização offline.
        </p>
        <p class="sobre__cache"></p>
      </article>

      <article class="sobre__card">
        <h2 class="sobre__subtitulo">Tecnologias</h2>
        <p class="sobre__texto">
          HTML, CSS Flexbox (360px), JavaScript puro, Vite e Capacitor Android.
        </p>
      </article>
    </section>
  `;

  app.querySelector(".sobre__cache").textContent = textoCache;
}

export const telaSobre = {
  url: "#/sobre",
  label: "Sobre",
  icon: "sobre",
  pagina,
};
