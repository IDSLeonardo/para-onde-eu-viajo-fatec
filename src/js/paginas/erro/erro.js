import "./erro.css";

// Desenha a tela de fallback quando o usuário acessa uma rota inexistente.
export function pagina(app) {
  app.innerHTML = `
    <section class="pagina-erro" aria-labelledby="erro-titulo">
      <div class="erro__ilustracao" aria-hidden="true">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      </div>

      <h1 class="erro__titulo" id="erro-titulo">Página não encontrada</h1>
      <p class="erro__mensagem">
        O endereço acessado não existe no Rota Mundo ou está incompleto.
      </p>

      <a class="erro__botao botao--destaque" href="#/">
        Voltar para o Início
      </a>
    </section>
  `;
}

export const telaErro = {
  url: "#/erro",
  label: "",
  icon: "",
  pagina,
};
