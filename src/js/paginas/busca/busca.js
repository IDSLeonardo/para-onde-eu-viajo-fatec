import "./busca.css";

export function pagina(app) {
  app.innerHTML = `
    <section class="pagina-busca" aria-labelledby="busca-titulo">
      <header class="busca__cabecalho">
        <h1 id="busca-titulo">Para onde eu viajo?</h1>
        <p>Encontre países pela língua e moeda que procura.</p>
      </header>

      <form class="busca__formulario">
        <label class="busca__campo">
          Idioma
          <input
            name="idioma"
            type="text"
            autocomplete="off"
            placeholder="Ex.: Português"
          >
        </label>

        <label class="busca__campo">
          Moeda
          <input
            name="moeda"
            type="text"
            autocomplete="off"
            placeholder="Ex.: EUR ou Euro"
          >
        </label>

        <button class="busca__botao botao--destaque" type="submit">
          Buscar países
        </button>
      </form>

      <p class="busca__mensagem" role="status" aria-live="polite">
        Preencha o idioma, a moeda ou ambos para pesquisar.
      </p>

      <section class="busca__resultados" aria-labelledby="resultados-titulo">
        <h2 id="resultados-titulo">Resultados</h2>
        <p class="busca__vazio">Os países encontrados aparecerão aqui.</p>
      </section>
    </section>
  `;

  const formulario = app.querySelector(".busca__formulario");
  const mensagem = app.querySelector(".busca__mensagem");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formulario);
    const idioma = String(dados.get("idioma") || "").trim();
    const moeda = String(dados.get("moeda") || "").trim();

    if (!idioma && !moeda) {
      mensagem.textContent = "Preencha pelo menos um dos campos.";
      return;
    }

    mensagem.textContent =
      "A busca será conectada à API na etapa de dados reais.";
  });
}

export const telaBusca = {
  url: "#/buscar",
  label: "Buscar",
  icon: "buscar",
  pagina,
};