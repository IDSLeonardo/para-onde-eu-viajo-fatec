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

function obterUrlGoogleMaps(valor) {
  if (!valor) return "";

  let url;
  try {
    url = new URL(valor);
  } catch (erro) {
    if (erro instanceof TypeError) return "";
    throw erro;
  }

  const dominioGoogle =
    url.hostname === "google.com" ||
    url.hostname.endsWith(".google.com") ||
    url.hostname === "goo.gl";

  return url.protocol === "https:" && dominioGoogle ? url.href : "";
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
      ["Sub-região", pais.subregiao],
      ["Fusos horários", pais.fusosHorarios.join(", ")],
      ["Código telefônico internacional (DDI)", pais.codigosTelefonicos
        .map((codigo) => `+${codigo}`)
        .join(", ")],
      [
        "Área territorial",
        pais.area === null
          ? ""
          : `${new Intl.NumberFormat("pt-BR").format(pais.area)} km²`,
      ],
      ["Gentílico", pais.gentilico],
    ];

    const elementos = campos.map(([rotulo, valor]) => {
      const campo = criarCampo(rotulo);
      campo.valor.textContent = valor || "Não informado";
      return campo.item;
    });

    const campoMapa = criarCampo("Mapa");
    const urlMapa = obterUrlGoogleMaps(pais.mapaGoogle);
    if (urlMapa) {
      const linkMapa = document.createElement("a");
      linkMapa.href = urlMapa;
      linkMapa.target = "_blank";
      linkMapa.rel = "noopener noreferrer";
      linkMapa.textContent = "Abrir no Google Maps";
      campoMapa.valor.replaceChildren(linkMapa);
    } else {
      campoMapa.valor.textContent = pais.mapaGoogle
        ? "Link indisponível"
        : "Não informado";
    }

    elementos.push(campoMapa.item);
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