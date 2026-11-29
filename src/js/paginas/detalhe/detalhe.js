import "./detalhe.css";

export function pagina(app, parametros = {}) {
  const codigo = parametros.id || "";

  app.innerHTML = `
    <section class="pagina-detalhe" aria-labelledby="detalhe-titulo">
      <a class="detalhe__voltar" href="#/buscar">Voltar à busca</a>

      <header class="detalhe__cabecalho">
        <p class="detalhe__bandeira" aria-hidden="true">🏳️</p>
        <h1 class="detalhe__titulo" id="detalhe-titulo">
          Detalhes do país
        </h1>
      </header>

      <dl class="detalhe__dados">
        <div class="detalhe__item">
          <dt>Código ISO-3</dt>
          <dd class="detalhe__codigo"></dd>
        </div>
        <div class="detalhe__item">
          <dt>Código ISO-2</dt>
          <dd>—</dd>
        </div>
        <div class="detalhe__item">
          <dt>Capital</dt>
          <dd>—</dd>
        </div>
        <div class="detalhe__item">
          <dt>Idiomas</dt>
          <dd>—</dd>
        </div>
        <div class="detalhe__item">
          <dt>Moedas</dt>
          <dd>—</dd>
        </div>
        <div class="detalhe__item">
          <dt>Região</dt>
          <dd>—</dd>
        </div>
        <div class="detalhe__item">
          <dt>População</dt>
          <dd>—</dd>
        </div>
      </dl>

      <p class="detalhe__mensagem" role="status" aria-live="polite">
        Os dados do país serão carregados na etapa de integração com a API.
      </p>
    </section>
  `;

  app.querySelector(".detalhe__codigo").textContent = codigo || "—";
}

export const telaDetalhe = {
  url: "#/detalhe/:id",
  label: "",
  icon: "detalhe",
  pagina,
};