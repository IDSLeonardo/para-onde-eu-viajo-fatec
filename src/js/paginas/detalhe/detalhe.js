import "./detalhe.css";
import {
  ErroDeConexao,
  buscarPaisPorCodigo,
  criarEmojiBandeira,
} from "../../servicos/api.js";
import {
  formatarHorario,
  obterDetalhe,
  salvarDetalhe,
} from "../../servicos/cache.js";
import {
  alternarFavorito,
  obterFavoritos,
} from "../../servicos/favoritos.js";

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

function renderizarPais(pais, titulo, bandeira, dados) {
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
}

function definirEstadoFavorito(botao, favoritado) {
  botao.setAttribute("aria-pressed", String(favoritado));
  botao.textContent = favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos";
}

async function carregarEstadoFavorito(pais, botao, mensagem) {
  try {
    const favoritos = await obterFavoritos();
    definirEstadoFavorito(
      botao,
      favoritos.some((favorito) => favorito.id === pais.id),
    );
    botao.disabled = false;
  } catch (erro) {
    botao.disabled = true;
    mensagem.textContent = [mensagem.textContent, erro.message].filter(Boolean).join(" ");
    mensagem.setAttribute("role", "alert");
  }
}

export async function pagina(app, parametros = {}) {
  const codigo = String(parametros.id || "").trim();

  app.innerHTML = `
    <section class="pagina-detalhe" aria-labelledby="detalhe-titulo">
      <a class="detalhe__voltar" href="#/buscar">Voltar à busca</a>

      <header class="detalhe__cabecalho">
        <p class="detalhe__bandeira" aria-hidden="true">🏳️</p>
        <h1 class="detalhe__titulo" id="detalhe-titulo">Detalhes do país</h1>
        <button
          class="detalhe__favorito"
          type="button"
          aria-pressed="false"
          disabled
        >
          Carregando favoritos...
        </button>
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
  const botaoFavorito = app.querySelector(".detalhe__favorito");
  const mensagem = app.querySelector(".detalhe__mensagem");
  const elementoPagina = app.querySelector(".pagina-detalhe");
  let paisAtual;

  botaoFavorito.addEventListener("click", async () => {
    if (!paisAtual) return;

    botaoFavorito.disabled = true;
    try {
      const resultado = await alternarFavorito(paisAtual);
      definirEstadoFavorito(botaoFavorito, resultado.favoritado);
      mensagem.textContent = [
        mensagem.textContent,
        resultado.favoritado
          ? `${paisAtual.nome} adicionado aos favoritos.`
          : `${paisAtual.nome} removido dos favoritos.`,
      ].filter(Boolean).join(" ");
      mensagem.setAttribute("role", "status");
    } catch (erro) {
      mensagem.textContent = erro.message;
      mensagem.setAttribute("role", "alert");
    } finally {
      if (elementoPagina.isConnected) botaoFavorito.disabled = false;
    }
  });

  if (!codigo) {
    mensagem.textContent = "O código do país não foi informado na rota.";
    mensagem.setAttribute("role", "alert");
    return;
  }

  try {
    const pais = await buscarPaisPorCodigo(codigo);
    if (!app.contains(elementoPagina) || window.location.hash !== endereco) return;

    paisAtual = pais;
    renderizarPais(pais, titulo, bandeira, dados);
    await carregarEstadoFavorito(pais, botaoFavorito, mensagem);
    if (!elementoPagina.isConnected || window.location.hash !== endereco) return;
    try {
      salvarDetalhe(codigo, pais);
      if (mensagem.getAttribute("role") !== "alert") mensagem.textContent = "";
    } catch (erroCache) {
      mensagem.textContent = [mensagem.textContent, erroCache.message]
        .filter(Boolean)
        .join(" ");
      mensagem.setAttribute("role", "status");
    }
  } catch (erro) {
    if (!app.contains(elementoPagina) || window.location.hash !== endereco) return;

    const semInternet = erro instanceof ErroDeConexao || navigator.onLine === false;
    if (semInternet) {
      let detalheSalvo;
      let erroCache;
      try {
        detalheSalvo = obterDetalhe(codigo);
      } catch (erroLeituraCache) {
        erroCache = erroLeituraCache;
      }

      if (detalheSalvo) {
        paisAtual = detalheSalvo.pais;
        renderizarPais(detalheSalvo.pais, titulo, bandeira, dados);
        mensagem.textContent =
          `Sem internet. Exibindo dados de ${formatarHorario(detalheSalvo.salvoEm)}.`;
        mensagem.setAttribute("role", "status");
        await carregarEstadoFavorito(detalheSalvo.pais, botaoFavorito, mensagem);
      } else {
        mensagem.textContent = erroCache
          ? `Sem internet. ${erroCache.message}`
          : "Sem internet e sem detalhes salvos para este país. Conecte-se e tente novamente.";
        mensagem.setAttribute("role", "alert");
      }
    } else {
      mensagem.textContent =
        erro.message || "Não foi possível carregar os dados do país. Tente novamente.";
      mensagem.setAttribute("role", "alert");
    }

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