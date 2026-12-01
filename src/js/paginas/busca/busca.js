import "./busca.css";
import { ErroDeEntrada, buscarPaises } from "../../servicos/api.js";

function criarCardPais(pais) {
  const card = document.createElement("article");
  card.className = "busca__card";

  const bandeira = document.createElement("span");
  bandeira.className = "busca__bandeira";
  bandeira.setAttribute("aria-hidden", "true");
  bandeira.textContent = pais.bandeira || "🏳️";

  const nome = document.createElement("h3");
  nome.className = "busca__pais";
  nome.textContent = pais.nome;

  const capital = document.createElement("p");
  capital.className = "busca__capital";
  capital.textContent = `Capital: ${pais.capital || "Não informada"}`;

  const moedas = document.createElement("p");
  moedas.className = "busca__moeda";
  moedas.textContent = pais.moedas.length
    ? `Moeda: ${pais.moedas.map((item) => `${item.nome} (${item.codigo})`).join(", ")}`
    : "Moeda: Não informada";

  const detalhes = document.createElement("a");
  detalhes.className = "busca__detalhes";
  detalhes.href = `#/detalhe/${encodeURIComponent(pais.id)}`;
  detalhes.textContent = "Ver detalhes";

  card.append(bandeira, nome, capital, moedas, detalhes);
  return card;
}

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
        <div class="busca__lista" aria-live="polite">
          <p class="busca__vazio">Faça uma busca para ver países compatíveis.</p>
        </div>
      </section>
    </section>
  `;

  const formulario = app.querySelector(".busca__formulario");
  const mensagem = app.querySelector(".busca__mensagem");
  const botao = formulario.querySelector('button[type="submit"]');
  const lista = app.querySelector(".busca__lista");
  const elementoPagina = app.querySelector(".pagina-busca");
  let buscaAtual = 0;

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dados = new FormData(formulario);
    const idioma = String(dados.get("idioma") || "").trim();
    const moeda = String(dados.get("moeda") || "").trim();
    const numeroBusca = ++buscaAtual;
    const endereco = window.location.hash;

    if (!idioma && !moeda) {
      mensagem.textContent = "Preencha pelo menos um dos campos.";
      mensagem.setAttribute("role", "alert");
      botao.disabled = false;
      const vazio = document.createElement("p");
      vazio.className = "busca__vazio";
      vazio.textContent = "Faça uma busca para ver países compatíveis.";
      lista.replaceChildren(vazio);
      return;
    }

    mensagem.textContent = "Consultando países...";
    mensagem.setAttribute("role", "status");
    lista.replaceChildren();
    botao.disabled = true;

    try {
      const paises = await buscarPaises({ idioma, moeda });
      if (
        !app.contains(elementoPagina) ||
        window.location.hash !== endereco ||
        numeroBusca !== buscaAtual
      ) {
        return;
      }

      if (paises.length === 0) {
        mensagem.textContent =
          "Não encontramos países que atendam aos filtros informados. Tente alterar o idioma ou a moeda.";
        mensagem.setAttribute("role", "status");
        const vazio = document.createElement("p");
        vazio.className = "busca__vazio";
        vazio.textContent = "Nenhum país encontrado.";
        lista.replaceChildren(vazio);
        return;
      }

      mensagem.textContent =
        paises.length === 1
          ? "1 país encontrado."
          : `${paises.length} países encontrados.`;
      mensagem.setAttribute("role", "status");
      lista.replaceChildren(...paises.map(criarCardPais));
    } catch (erro) {
      if (
        !app.contains(elementoPagina) ||
        window.location.hash !== endereco ||
        numeroBusca !== buscaAtual
      ) {
        return;
      }

      mensagem.textContent =
        erro instanceof ErroDeEntrada
          ? erro.message
          : navigator.onLine === false
            ? "Você está sem internet. Conecte-se e tente novamente."
            : erro.message || "Não foi possível consultar os países. Tente novamente.";
      mensagem.setAttribute("role", "alert");
      const tentarNovamente = document.createElement("button");
      tentarNovamente.className = "busca__tentar botao--destaque";
      tentarNovamente.type = "button";
      tentarNovamente.textContent = "Tentar de novo";
      tentarNovamente.addEventListener("click", () => formulario.requestSubmit());
      lista.replaceChildren(tentarNovamente);
    } finally {
      if (numeroBusca === buscaAtual) {
        botao.disabled = false;
      }
    }
  });
}

export const telaBusca = {
  url: "#/buscar",
  label: "Buscar",
  icon: "buscar",
  pagina,
};