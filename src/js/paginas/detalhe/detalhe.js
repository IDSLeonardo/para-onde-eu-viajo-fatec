import "./detalhe.css";
import {
  buscarPaisPorCodigo,
  criarEmojiBandeira,
} from "../../servicos/api.js";

function criarCampo(rotulo) {
  const item = document.createElement("div");
  item.className = "detalhe__item";

  const titulo = document.createElement("dt");
  titulo.textContent = rotulo;

  const valor = document.createElement("dd");
  valor.textContent = "—";

  item.append(titulo, valor);
  return { item, valor };
}

export async function pagina(app, parametros = {}) {
  const codigo = String(parametros.id || "").trim();

  app.innerHTML = `
    <section class="pagina-detalhe" aria-labelledby="detalhe-titulo">
      <a class="detalhe__voltar" href="#/buscar">Voltar à busca</a>

      <header class="detalhe__cabecalho">
        <p class="detalhe__bandeira" aria-hidden="true">🏳️</p>
        <h1 class="detalhe__titulo" id="detalhe-titulo">Detalhes do país</h1>
      </header>

      <dl class="detalhe__dados"></dl>

      <p class="detalhe__mensagem" role="status" aria-live="polite">
        Carregando dados do país...
      </p>
    </section>
  `;

  const endereco = window.location.hash;
  const titulo = app.querySelector(".detalhe__titulo");
  const bandeira = app.querySelector(".detalhe__bandeira");
  const dados = app.querySelector(".detalhe__dados");
  const mensagem = app.querySelector(".detalhe__mensagem");
  const elementoPagina = app.querySelector(".pagina-detalhe");

  if (!codigo) {
    mensagem.textContent = "O código do país não foi informado na rota.";
    mensagem.setAttribute("role", "alert");
    return;
  }

  try {
    const pais = await buscarPaisPorCodigo(codigo);
    if (!app.contains(elementoPagina) || window.location.hash !== endereco) return;

    titulo.textContent = pais.nome || "Detalhes do país";
    bandeira.textContent = criarEmojiBandeira(pais.codigoIso2) || pais.bandeira || "🏳️";

    const campos = [
      ["Código ISO-3", pais.id],
      ["Código ISO-2", pais.codigoIso2],
      ["Capital", pais.capital],
      ["Idiomas", pais.idiomas.map((idioma) => `${idioma.nome} (${idioma.codigo})`).join(", ")],
      [
        "Moedas",
        pais.moedas
          .map((moeda) => `${moeda.nome} (${moeda.codigo})${moeda.simbolo ? ` — ${moeda.simbolo}` : ""}`)
          .join(", "),
      ],
      ["Região", pais.regiao],
      [
        "População",
        pais.populacao === null ? "" : new Intl.NumberFormat("pt-BR").format(pais.populacao),
      ],
    ];

    const elementos = campos.map(([rotulo, valor]) => {
      const campo = criarCampo(rotulo);
      campo.valor.textContent = valor || "Não informado";
      return campo.item;
    });

    dados.replaceChildren(...elementos);
    mensagem.textContent = "";
  } catch (erro) {
    if (!app.contains(elementoPagina) || window.location.hash !== endereco) return;

    mensagem.textContent =
      navigator.onLine === false
        ? "Você está sem internet. Conecte-se e tente novamente."
        : erro.message || "Não foi possível carregar os dados do país. Tente novamente.";
    mensagem.setAttribute("role", "alert");
    const tentarNovamente = document.createElement("button");
    tentarNovamente.className = "detalhe__tentar botao--destaque";
    tentarNovamente.type = "button";
    tentarNovamente.textContent = "Tentar de novo";
    tentarNovamente.addEventListener("click", () => pagina(app, parametros));
    mensagem.after(tentarNovamente);
  }
}

export const telaDetalhe = {
  url: "#/detalhe/:id",
  label: "",
  icon: "detalhe",
  pagina,
};