import "./falha.css";
import { escapar } from "../../util/escapar.js";

/* mostra o motivo da falha de forma segura usando o escapar() e oferece o botão "Tentar de novo", que executa novamente a função da tela. */

// Desenha o estado de erro dentro do container e conecta o botão "Tentar de novo".
export function mostrarFalha(destino, erro, tentarDeNovo, topo = "") {
  if (!destino) return;

  const mensagem =
    erro?.message || "Não foi possível carregar os dados. Tente novamente.";

  const botaoHtml =
    typeof tentarDeNovo === "function"
      ? `<button type="button" class="falha__botao botao--destaque">Tentar de novo</button>`
      : "";

  destino.innerHTML = `
    ${topo}
    <section class="falha" role="alert">
      <div class="falha__icone" aria-hidden="true">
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
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      </div>

      <h2 class="falha__titulo">Não deu para carregar</h2>
      <p class="falha__texto">${escapar(mensagem)}</p>
      ${botaoHtml}
    </section>
  `;

  /* Conectar o clique no botão e fechar a função */
  if (typeof tentarDeNovo === "function") {
    const botao = destino.querySelector(".falha__botao");
    botao?.addEventListener("click", async () => {
      await tentarDeNovo();
    });
  }
}
