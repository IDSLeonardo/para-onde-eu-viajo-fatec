import "./inicio.css";

// Envia os filtros escolhidos para a página de resultados.
function irParaBusca(idioma, moeda) {
  const params = new URLSearchParams();

  if (idioma) params.set("idioma", idioma);
  if (moeda) params.set("moeda", moeda);

  window.location.hash = `#/buscar?${params.toString()}`;
}

// Monta a tela inicial e prepara as interações.
export function pagina(app) {
  app.innerHTML = `
    <section class="pagina-inicio" aria-labelledby="inicio-titulo">
      <header class="inicio__cabecalho">
        <div class="inicio__topo">
          <span class="inicio__marca">Rota Mundo</span>
          <span class="inicio__bussola" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
            </svg>
          </span>
        </div>
        <h1 class="inicio__titulo" id="inicio-titulo">
          Para onde <span class="inicio__titulo-destaque">eu viajo?</span>
        </h1>
        <p class="inicio__subtitulo">Que país combina com o idioma e a moeda que eu procuro?</p>
      </header>

      <form class="inicio__formulario" novalidate>
        <div class="inicio__filtros-topo">
          <span class="inicio__filtros-titulo">Filtros de destino</span>
          <span class="inicio__filtros-dica">Preencha um ou ambos</span>
        </div>

        <label class="inicio__campo">
          Idioma
          <span class="campo-icone">
            <span class="campo-icone__svg" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
            </span>
            <input name="idioma" type="text" autocomplete="off" placeholder="Ex.: Português ou Inglês">
          </span>
        </label>

        <label class="inicio__campo">
          Moeda
          <span class="campo-icone">
            <span class="campo-icone__svg" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path>
                <path d="M12 18V6"></path>
              </svg>
            </span>
            <input name="moeda" type="text" autocomplete="off" placeholder="Ex.: Euro, Real ou EUR">
          </span>
        </label>

        <p class="inicio__erro" role="alert" hidden></p>
        <button class="inicio__botao botao--destaque" type="submit">
          Explorar destinos
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </form>

      <div class="inicio__atalhos" aria-labelledby="atalhos-titulo">
        <p class="inicio__atalhos-titulo" id="atalhos-titulo">Combinações populares</p>
        <div class="inicio__chips">
          <button class="inicio__chip" type="button" data-idioma="Português" data-moeda="EUR">
            Português · Euro
          </button>
          <button class="inicio__chip" type="button" data-idioma="Espanhol" data-moeda="">
            Espanhol
          </button>
          <button class="inicio__chip" type="button" data-idioma="Inglês" data-moeda="USD">
            Inglês · Dólar
          </button>
          <button class="inicio__chip" type="button" data-idioma="Japonês" data-moeda="">
            Japonês
          </button>
        </div>
      </div>
    </section>
  `;

  const formulario = app.querySelector(".inicio__formulario");
  const erro = app.querySelector(".inicio__erro");

  // Limpa o aviso assim que o usuário altera os campos.
  formulario.addEventListener("input", () => {
    erro.hidden = true;
    erro.textContent = "";
  });

  // Valida os campos antes de iniciar a busca.
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formulario);
    const idioma = String(dados.get("idioma") || "").trim();
    const moeda = String(dados.get("moeda") || "").trim();

    if (!idioma && !moeda) {
      erro.textContent = "Informe pelo menos o idioma ou a moeda para buscar.";
      erro.hidden = false;
      return;
    }

    irParaBusca(idioma, moeda);
  });

  // Permite iniciar uma busca pelas combinações populares.
  const chips = app.querySelector(".inicio__chips");
  chips.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".inicio__chip");
    if (!botao) return;

    const idioma = botao.dataset.idioma || "";
    const moeda = botao.dataset.moeda || "";
    irParaBusca(idioma, moeda);
  });
}

export const telaInicio = {
  url: "#/",
  label: "Início",
  icon: "inicio",
  pagina,
};
