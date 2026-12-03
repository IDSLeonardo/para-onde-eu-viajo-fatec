import "./favoritos.css";
import {
  obterFavoritos,
  removerFavorito,
} from "../../servicos/favoritos.js";

function criarCardFavorito(pais) {
  const card = document.createElement("article");
  card.className = "favoritos__card";

  const bandeira = document.createElement("span");
  bandeira.className = "favoritos__bandeira";
  bandeira.setAttribute("aria-hidden", "true");
  bandeira.textContent = pais.bandeira || "🏳️";

  const nome = document.createElement("h2");
  nome.className = "favoritos__nome";
  nome.textContent = pais.nome;

  const capital = document.createElement("p");
  capital.className = "favoritos__texto";
  capital.textContent = `Capital: ${pais.capital || "Não informada"}`;

  const moedas = document.createElement("p");
  moedas.className = "favoritos__texto";
  moedas.textContent = pais.moedas.length
    ? `Moeda: ${pais.moedas.map((moeda) => `${moeda.nome} (${moeda.codigo})`).join(", ")}`
    : "Moeda: Não informada";

  const acoes = document.createElement("div");
  acoes.className = "favoritos__acoes";

  const detalhes = document.createElement("a");
  detalhes.className = "favoritos__detalhes";
  detalhes.href = `#/detalhe/${encodeURIComponent(pais.id)}`;
  detalhes.textContent = "Ver detalhes";

  const remover = document.createElement("button");
  remover.className = "favoritos__remover";
  remover.type = "button";
  remover.dataset.favoritoRemover = pais.id;
  remover.textContent = "Remover dos favoritos";

  acoes.append(detalhes, remover);
  card.append(bandeira, nome, capital, moedas, acoes);
  return card;
}

function renderizarFavoritos(lista, favoritos) {
  if (favoritos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "favoritos__vazio";
    vazio.textContent = "Você ainda não tem países favoritos.";

    const buscar = document.createElement("a");
    buscar.className = "favoritos__buscar botao--destaque";
    buscar.href = "#/buscar";
    buscar.textContent = "Encontrar países";
    lista.replaceChildren(vazio, buscar);
    return;
  }

  lista.replaceChildren(...favoritos.map(criarCardFavorito));
}

export async function pagina(app) {
  app.innerHTML = `
    <section class="pagina-favoritos" aria-labelledby="favoritos-titulo">
      <header class="favoritos__cabecalho">
        <h1 id="favoritos-titulo">Meus favoritos</h1>
        <p class="favoritos__aviso">
          Seus favoritos ficam salvos neste dispositivo. Para consultar detalhes sem internet,
          abra o país enquanto estiver conectado.
        </p>
      </header>

      <p class="favoritos__mensagem" role="status" aria-live="polite">
        Carregando favoritos...
      </p>
      <div class="favoritos__lista" aria-live="polite"></div>
    </section>
  `;

  const elementoPagina = app.querySelector(".pagina-favoritos");
  const mensagem = app.querySelector(".favoritos__mensagem");
  const lista = app.querySelector(".favoritos__lista");

  lista.addEventListener("click", async (evento) => {
    if (!(evento.target instanceof Element)) return;
    const botao = evento.target.closest("[data-favorito-remover]");
    if (!botao || !lista.contains(botao)) return;

    botao.disabled = true;
    try {
      const favoritos = await removerFavorito(botao.dataset.favoritoRemover);
      if (!elementoPagina.isConnected) return;

      renderizarFavoritos(lista, favoritos);
      mensagem.textContent = "País removido dos favoritos.";
      mensagem.setAttribute("role", "status");
    } catch (erro) {
      if (!elementoPagina.isConnected) return;
      mensagem.textContent = erro.message;
      mensagem.setAttribute("role", "alert");
      botao.disabled = false;
    }
  });

  try {
    const favoritos = await obterFavoritos();
    if (!elementoPagina.isConnected) return;

    renderizarFavoritos(lista, favoritos);
    mensagem.textContent = "";
    mensagem.setAttribute("role", "status");
  } catch (erro) {
    if (!elementoPagina.isConnected) return;
    mensagem.textContent = erro.message;
    mensagem.setAttribute("role", "alert");
  }
}

export const telaFavoritos = {
  url: "#/favoritos",
  label: "Favoritos",
  icon: "favoritos",
  pagina,
};