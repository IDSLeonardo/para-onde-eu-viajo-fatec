import "./busca.css";
import {
  ErroDeConexao,
  ErroDeEntrada,
  buscarPaises,
  criarEmojiBandeira,
} from "../../servicos/api.js";
import {
  formatarHorario,
  obterUltimaBusca,
  salvarUltimaBusca,
} from "../../servicos/cache.js";
import {
  alternarFavorito,
  obterFavoritos,
} from "../../servicos/favoritos.js";

function saiuDaTela(endereco, elementoPagina) {
  return window.location.hash !== endereco || !elementoPagina.isConnected;
}

function obterEmojiBandeira(pais) {
  const bandeira = String(pais.bandeira || "").trim();
  if (bandeira && !/^[A-Z]{2}$/.test(bandeira.toUpperCase())) {
    return bandeira;
  }

  const codigo = String(pais.codigoIso2 || bandeira || "").trim().toUpperCase();
  return criarEmojiBandeira(codigo) || "🏳️";
}

function criarEsqueleto() {
  const lista = document.createElement("div");
  lista.className = "busca__esqueletos";
  lista.setAttribute("aria-hidden", "true");

  for (let indice = 0; indice < 3; indice += 1) {
    const item = document.createElement("div");
    item.className = "busca__esqueleto";

    const bandeira = document.createElement("span");
    bandeira.className = "busca__esqueleto-bandeira";

    const texto = document.createElement("span");
    texto.className = "busca__esqueleto-texto";

    const linha = document.createElement("span");
    linha.className = "busca__esqueleto-linha";

    item.append(bandeira, texto, linha);
    lista.append(item);
  }

  return lista;
}

function definirEstadoFavorito(botao, favoritado) {
  botao.setAttribute("aria-pressed", String(favoritado));
  botao.textContent = favoritado ? "Remover dos favoritos" : "Adicionar aos favoritos";
}

function criarCardPais(pais, mensagem) {
  const card = document.createElement("article");
  card.className = "busca__card";

  const bandeira = document.createElement("span");
  bandeira.className = "busca__bandeira";
  bandeira.setAttribute("aria-hidden", "true");
  bandeira.textContent = obterEmojiBandeira(pais);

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
  if (pais.id) {
    detalhes.href = `#/detalhe/${encodeURIComponent(pais.id)}`;
    detalhes.textContent = "Ver detalhes";
  } else {
    detalhes.textContent = "Detalhes indisponíveis";
    detalhes.setAttribute("aria-disabled", "true");
  }

  const favorito = document.createElement("button");
  favorito.className = "busca__favoritar";
  favorito.type = "button";
  favorito.dataset.paisId = pais.id;
  favorito.setAttribute("aria-pressed", "false");
  favorito.textContent = "Adicionar aos favoritos";
  favorito.disabled = !pais.id;
  favorito.addEventListener("click", async () => {
    favorito.disabled = true;
    try {
      const resultado = await alternarFavorito(pais);
      definirEstadoFavorito(favorito, resultado.favoritado);
    } catch (erro) {
      mensagem.textContent = erro.message;
      mensagem.setAttribute("role", "alert");
    } finally {
      favorito.disabled = false;
    }
  });

  card.append(bandeira, nome, capital, moedas, detalhes, favorito);
  return card;
}

function ordenarPaises(paises) {
  return [...paises].sort((a, b) =>
    a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }),
  );
}

function mostrarPaises(lista, paises, mensagem) {
  const paisesOrdenados = ordenarPaises(paises);
  lista.replaceChildren(...paisesOrdenados.map((pais) => criarCardPais(pais, mensagem)));
  return paisesOrdenados.length;
}

async function atualizarEstadoFavoritos(lista, mensagem) {
  try {
    const favoritos = await obterFavoritos();
    const idsFavoritos = new Set(favoritos.map((pais) => pais.id));

    for (const botao of lista.querySelectorAll(".busca__favoritar")) {
      definirEstadoFavorito(botao, idsFavoritos.has(botao.dataset.paisId));
    }
  } catch (erro) {
    mensagem.textContent = `${mensagem.textContent} ${erro.message}`.trim();
    mensagem.setAttribute("role", "alert");
  }
}

export function pagina(app, parametros = {}) {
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
            placeholder="Ex.: Português ou Inglês"
          >
        </label>

        <label class="busca__campo">
          Moeda
          <input
            name="moeda"
            type="text"
            autocomplete="off"
            placeholder="Ex.: Euro, Real ou EUR"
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
        <p class="busca__ordenacao">Ordenados pelo nome do país (A-Z).</p>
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

  const idiomaInicial = String(parametros.query?.get("idioma") || "").trim();
  const moedaInicial = String(parametros.query?.get("moeda") || "").trim();
  const campoIdioma = formulario.elements.namedItem("idioma");
  const campoMoeda = formulario.elements.namedItem("moeda");

  if (campoIdioma) campoIdioma.value = idiomaInicial;
  if (campoMoeda) campoMoeda.value = moedaInicial;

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
    lista.replaceChildren(criarEsqueleto());
    botao.disabled = true;

    try {
      const paises = await buscarPaises({ idioma, moeda });
      if (saiuDaTela(endereco, elementoPagina) || numeroBusca !== buscaAtual) return;

      const quantidade = mostrarPaises(lista, paises, mensagem);
      mensagem.setAttribute("role", "status");

      if (paises.length === 0) {
        mensagem.textContent =
          "Não encontramos países que atendam aos filtros informados. Tente alterar o idioma ou a moeda.";
        const vazio = document.createElement("p");
        vazio.className = "busca__vazio";
        vazio.textContent = "Nenhum país encontrado.";
        lista.replaceChildren(vazio);
      } else {
        mensagem.textContent = quantidade === 1
          ? "1 país encontrado."
          : `${quantidade} países encontrados.`;
      }
      await atualizarEstadoFavoritos(lista, mensagem);
      if (saiuDaTela(endereco, elementoPagina) || numeroBusca !== buscaAtual) return;

      try {
        salvarUltimaBusca({ idioma, moeda }, paises);
      } catch (erroCache) {
        mensagem.textContent += ` ${erroCache.message}`;
      }
    } catch (erro) {
      if (saiuDaTela(endereco, elementoPagina) || numeroBusca !== buscaAtual) return;

      if (erro instanceof ErroDeEntrada) {
        mensagem.textContent = erro.message;
        mensagem.setAttribute("role", "alert");
        lista.replaceChildren();
      } else if (erro instanceof ErroDeConexao || navigator.onLine === false) {
        let ultimaBusca;
        let erroDeCache;
        try {
          ultimaBusca = obterUltimaBusca({ idioma, moeda });
        } catch (erroCache) {
          erroDeCache = erroCache;
        }

        if (ultimaBusca) {
          const quantidade = mostrarPaises(lista, ultimaBusca.paises, mensagem);
          mensagem.textContent =
            `Sem internet. Exibindo dados de ${formatarHorario(ultimaBusca.salvoEm)}. ` +
            (quantidade === 1
              ? "1 país encontrado na última busca."
              : `${quantidade} países encontrados na última busca.`);
          mensagem.setAttribute("role", "status");
          await atualizarEstadoFavoritos(lista, mensagem);
          if (saiuDaTela(endereco, elementoPagina) || numeroBusca !== buscaAtual) return;
          if (quantidade === 0) {
            const vazio = document.createElement("p");
            vazio.className = "busca__vazio";
            vazio.textContent = "A última busca não encontrou países.";
            lista.replaceChildren(vazio);
          }
          return;
        }

        if (erroDeCache) {
          mensagem.textContent = erroDeCache.message;
        } else {
          mensagem.textContent =
            "Sem conexão e sem resultados salvos para esses filtros. Conecte-se e tente novamente.";
        }
        mensagem.setAttribute("role", "alert");
      } else {
        mensagem.textContent =
          erro.message || "Não foi possível consultar os países. Tente novamente.";
        mensagem.setAttribute("role", "alert");
      }

      if (!(erro instanceof ErroDeEntrada)) {
        const tentarNovamente = document.createElement("button");
        tentarNovamente.className = "busca__tentar botao--destaque";
        tentarNovamente.type = "button";
        tentarNovamente.textContent = "Tentar de novo";
        tentarNovamente.addEventListener("click", () => formulario.requestSubmit());
        lista.replaceChildren(tentarNovamente);
      }
    } finally {
      if (!saiuDaTela(endereco, elementoPagina) && numeroBusca === buscaAtual) {
        botao.disabled = false;
      }
    }
  });

  if (idiomaInicial || moedaInicial) {
    formulario.requestSubmit();
  }
}

export const telaBusca = {
  url: "#/buscar",
  label: "Buscar",
  icon: "buscar",
  pagina,
};