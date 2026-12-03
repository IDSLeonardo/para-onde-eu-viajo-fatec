import "./erro.css";

// Desenha a tela de fallback quando o usuário acessa uma rota inexistente.
export function pagina(app) {
  app.innerHTML = `
    <section class="pagina-erro" aria-labelledby="erro-titulo">
      <div class="erro__card">
        <div class="erro__ilustracao" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
            <line x1="3" y1="3" x2="21" y2="21"></line>
          </svg>
        </div>

        <span class="erro__tag">404 · Fora da rota</span>
        <h1 class="erro__titulo" id="erro-titulo">Página não encontrada</h1>
        <p class="erro__mensagem">
          O endereço acessado não existe no Rota Mundo ou está incompleto.
        </p>

        <a class="erro__botao botao--destaque" href="#/">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5 12 3l9 7.5"></path>
            <path d="M5 9.5V20h14V9.5"></path>
          </svg>
          Voltar para o Início
        </a>
      </div>
    </section>
  `;
}

// Define as informações da página de erro.
export const telaErro = {
  url: "#/erro",
  label: "",
  icon: "",
  pagina,
};