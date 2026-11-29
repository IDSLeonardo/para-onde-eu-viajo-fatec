import "./favoritos.css";

export function pagina(app) {
  app.innerHTML = `
    <section class="pagina-favoritos" aria-labelledby="favoritos-titulo">
      <header class="favoritos__cabecalho">
        <h1 id="favoritos-titulo">Meus favoritos</h1>
      </header>

      <div class="favoritos__lista" aria-live="polite">
        <p class="favoritos__vazio">
          Você ainda não tem países favoritos.
        </p>

        <a class="favoritos__buscar botao--destaque" href="#/buscar">
          Encontrar países
        </a>
      </div>
    </section>
  `;
}

export const telaFavoritos = {
  url: "#/favoritos",
  label: "Favoritos",
  icon: "favoritos",
  pagina,
};