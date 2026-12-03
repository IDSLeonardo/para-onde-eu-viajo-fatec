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
          <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon>
          <line x1="9" y1="3" x2="9" y2="18"></line>
          <line x1="15" y1="6" x2="15" y2="21"></line>
        </svg>
      </div>

      <span class="erro__tag">Fora da rota</span>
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

// Define as informações da página de erro.
export const telaErro = {
  url: "#/erro",
  label: "",
  icon: "",
  pagina,
};
