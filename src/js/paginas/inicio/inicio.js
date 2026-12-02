import "./inicio.css";

export function pagina(app) {
  app.innerHTML = `
    <section class="pagina-inicio" aria-labelledby="inicio-titulo">
      <header class="inicio__cabecalho">
        <span class="inicio__marca">Rota Mundo</span>
        <h1 class="inicio__titulo" id="inicio-titulo">Para onde eu viajo?</h1>
        <p class="inicio__subtitulo">Que país combina com a língua e a moeda que eu procuro?</p>
      </header>

      <form class="inicio__formulario" novalidate>
        <label class="inicio__campo">
          Língua
          <input name="idioma" type="text" autocomplete="off" placeholder="Ex.: Português ou Inglês">
        </label>
        <label class="inicio__campo">
          Moeda
          <input name="moeda" type="text" autocomplete="off" placeholder="Ex.: Euro, Real ou EUR">
        </label>
        <p class="inicio__erro" role="alert" hidden></p>
        <button class="inicio__botao botao--destaque" type="submit">Explorar destinos</button>
      </form>
    </section>
  `;

  const formulario = app.querySelector(".inicio__formulario");
  const erro = app.querySelector(".inicio__erro");

  formulario.addEventListener("input", () => {
    erro.hidden = true;
    erro.textContent = "";
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formulario);
    const idioma = String(dados.get("idioma") || "").trim();
    const moeda = dados.get("moeda").trim();

    if (!idioma && !moeda) {
      erro.textContent = "Informe pelo menos a língua ou a moeda para buscar.";
      erro.hidden = false;
      return;
    }

    const params = new URLSearchParams();

    if (idioma) params.set("idioma", idioma);
    if (moeda) params.set("moeda", moeda);

    window.location.hash = `#/buscar?${params.toString()}`;
  });
}

export const telaInicio = {
  url: "#/",
  label: "Início",
  icon: "inicio",
  pagina,
};
