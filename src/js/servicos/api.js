const API_BASE = import.meta.env?.VITE_API_URL || "https://countries.dev";
const CAMPOS_PAIS =
  "name,translations,alpha2Code,alpha3Code,capital,currencies,languages,region,population,flag";
const CAMPOS_CATALOGO =
  "name,translations,alpha2Code,alpha3Code,languages,currencies";

let catalogoPromise;

export class ErroDeEntrada extends Error {
  constructor(campo, mensagem) {
    super(mensagem);
    this.name = "ErroDeEntrada";
    this.campo = campo;
  }
}

export class ErroDeConexao extends Error {
  constructor(causa) {
    super(
      "Não foi possível conectar à countries.dev. Verifique sua conexão e tente novamente.",
      { cause: causa },
    );
    this.name = "ErroDeConexao";
  }
}

export class PaisNaoEncontradoError extends Error {
  constructor(codigo) {
    super(`Não encontramos um país com o código "${codigo}". Confira o código e tente novamente.`);
    this.name = "PaisNaoEncontradoError";
  }
}

function criarUrl(caminho, parametros = {}) {
  const base = `${API_BASE.replace(/\/+$/, "")}/`;
  const url = new URL(caminho.replace(/^\/+/, ""), base);

  for (const [nome, valor] of Object.entries(parametros)) {
    url.searchParams.set(nome, valor);
  }

  return url;
}

async function requisitarJson(caminho, parametros = {}, permitirNaoEncontrado = false) {
  const url = criarUrl(caminho, parametros);
  let resposta;

  try {
    resposta = await fetch(url);
  } catch (erro) {
    throw new ErroDeConexao(erro);
  }

  if (resposta.status === 404 && permitirNaoEncontrado) {
    return null;
  }

  if (!resposta.ok) {
    throw new Error(
      `A countries.dev respondeu com erro HTTP ${resposta.status}. Tente novamente mais tarde.`,
    );
  }

  try {
    return await resposta.json();
  } catch (erro) {
    throw new Error("A resposta da countries.dev não contém um JSON válido.", {
      cause: erro,
    });
  }
}

function normalizarTexto(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

function distanciaEdicao(primeiro, segundo) {
  const linha = Array.from({ length: segundo.length + 1 }, (_, indice) => indice);

  for (let indicePrimeiro = 1; indicePrimeiro <= primeiro.length; indicePrimeiro += 1) {
    let diagonalAnterior = linha[0];
    linha[0] = indicePrimeiro;

    for (let indiceSegundo = 1; indiceSegundo <= segundo.length; indiceSegundo += 1) {
      const valorAnterior = linha[indiceSegundo];
      const custo = primeiro[indicePrimeiro - 1] === segundo[indiceSegundo - 1] ? 0 : 1;

      linha[indiceSegundo] = Math.min(
        linha[indiceSegundo] + 1,
        linha[indiceSegundo - 1] + 1,
        diagonalAnterior + custo,
      );
      diagonalAnterior = valorAnterior;
    }
  }

  return linha[segundo.length];
}

function pontuarOpcao(consulta, opcao) {
  const alternativas = opcao.alternativas.map(normalizarTexto);

  if (alternativas.includes(consulta)) {
    return 0;
  }

  if (alternativas.some((valor) => valor.startsWith(consulta) || consulta.startsWith(valor))) {
    return 1;
  }

  if (alternativas.some((valor) => valor.includes(consulta) || consulta.includes(valor))) {
    return 2;
  }

  return Math.min(...alternativas.map((valor) => distanciaEdicao(consulta, valor))) + 3;
}

function sugerirOpcoes(entrada, opcoes) {
  const consulta = normalizarTexto(entrada);
  const distanciaMaxima = Math.max(2, Math.floor(consulta.length * 0.3));

  return opcoes
    .map((opcao) => ({ opcao, pontuacao: pontuarOpcao(consulta, opcao) }))
    .filter(({ pontuacao }) => pontuacao <= distanciaMaxima + 3)
    .sort((a, b) => a.pontuacao - b.pontuacao || a.opcao.nome.localeCompare(b.opcao.nome))
    .slice(0, 3)
    .map(({ opcao }) => `${opcao.nome} (${opcao.codigo})`);
}

function criarErroDeEntrada(campo, entrada, opcoes) {
  const sugestoes = sugerirOpcoes(entrada, opcoes);
  const nomeCampo = campo === "idioma" ? "idioma" : "moeda";
  const instrucao =
    campo === "idioma"
      ? "Digite o nome do idioma, como Português."
      : "Digite o nome ou o código da moeda, como Euro ou EUR.";
  const dicaSugestoes = sugestoes.length
    ? ` Talvez você quis dizer: ${sugestoes.join(", ")}?`
    : "";

  return new ErroDeEntrada(
    campo,
    `Não reconheci "${entrada}" como ${nomeCampo}. ${instrucao}${dicaSugestoes}`,
  );
}

function criarCatalogo(paises) {
  if (!Array.isArray(paises)) {
    throw new Error("A lista de países da countries.dev veio em formato inválido.");
  }

  const idiomas = new Map();
  const moedas = new Map();

  for (const pais of paises) {
    for (const idioma of pais.languages || []) {
      const codigo = idioma.iso639_1 || idioma.iso639_2;
      if (!codigo) continue;

      const chave = codigo.toLocaleLowerCase();
      const existente = idiomas.get(chave);
      const nome = idioma.nativeName || idioma.name;
      const alternativas = [
        nome,
        idioma.name,
        idioma.nativeName,
        idioma.iso639_1,
        idioma.iso639_2,
      ].filter(Boolean);

      if (!existente) {
        idiomas.set(chave, {
          codigo: chave,
          nome,
          temNomeNativo: Boolean(idioma.nativeName),
          alternativas,
        });
      } else {
        existente.alternativas = [
          ...new Set([...existente.alternativas, ...alternativas]),
        ];
        if (!existente.temNomeNativo && idioma.nativeName) {
          existente.nome = idioma.nativeName;
          existente.temNomeNativo = true;
        }
      }
    }

    for (const moeda of pais.currencies || []) {
      if (!moeda.code) continue;

      const chave = moeda.code.toLocaleUpperCase();
      const existente = moedas.get(chave);
      const alternativa = {
        codigo: chave,
        nome: moeda.name || chave,
        simbolo: moeda.symbol || "",
        alternativas: [moeda.code, moeda.name].filter(Boolean),
      };

      if (!existente) {
        moedas.set(chave, alternativa);
      } else {
        existente.alternativas = [
          ...new Set([...existente.alternativas, ...alternativa.alternativas]),
        ];
      }
    }
  }

  return {
    idiomas: [...idiomas.values()],
    moedas: [...moedas.values()],
  };
}

async function obterCatalogo() {
  if (!catalogoPromise) {
    catalogoPromise = requisitarJson("countries", { fields: CAMPOS_CATALOGO })
      .then(criarCatalogo)
      .catch((erro) => {
        catalogoPromise = undefined;
        throw erro;
      });
  }

  return catalogoPromise;
}

function resolverOpcao(entrada, opcoes, campo) {
  const consulta = normalizarTexto(entrada);
  const correspondencias = opcoes.filter((item) =>
    item.alternativas.some((alternativa) => normalizarTexto(alternativa) === consulta),
  );

  if (correspondencias.length === 0) {
    throw criarErroDeEntrada(campo, entrada, opcoes);
  }

  if (correspondencias.length > 1) {
    const codigos = correspondencias.map((item) => `${item.nome} (${item.codigo})`);
    throw new ErroDeEntrada(
      campo,
      `O valor "${entrada}" corresponde a mais de uma ${campo}. Escolha pelo código: ${codigos.join(", ")}.`,
    );
  }

  return correspondencias[0];
}

function traduzirPais(pais) {
  return {
    id: pais.alpha3Code || "",
    codigoIso2: pais.alpha2Code || "",
    nome: pais.translations?.pt || pais.name || "",
    capital: pais.capital || "",
    idiomas: (pais.languages || []).map((idioma) => ({
      codigo: idioma.iso639_1 || idioma.iso639_2 || "",
      nome: idioma.nativeName || idioma.name || "",
    })),
    moedas: (pais.currencies || []).map((moeda) => ({
      codigo: moeda.code || "",
      nome: moeda.name || "",
      simbolo: moeda.symbol || "",
    })),
    regiao: pais.region || "",
    populacao: Number.isFinite(pais.population) ? pais.population : null,
    bandeira: pais.flag || "",
  };
}

function traduzirLista(paises) {
  if (!Array.isArray(paises)) {
    throw new Error("A resposta de países da countries.dev veio em formato inválido.");
  }

  return paises.map(traduzirPais);
}

async function buscarPorCriterio(tipo, codigo) {
  const caminho =
    tipo === "idioma"
      ? `lang/${encodeURIComponent(codigo)}`
      : `currency/${encodeURIComponent(codigo)}`;
  const resposta = await requisitarJson(caminho, { fields: CAMPOS_PAIS }, true);

  return resposta ? traduzirLista(resposta) : [];
}

export async function obterOpcoesBusca() {
  return obterCatalogo();
}

export async function buscarPaises({ idioma = "", moeda = "" } = {}) {
  const idiomaInformado = String(idioma).trim();
  const moedaInformada = String(moeda).trim();

  if (!idiomaInformado && !moedaInformada) {
    throw new ErroDeEntrada(
      "filtros",
      "Preencha o idioma, a moeda ou ambos para pesquisar.",
    );
  }

  const catalogo = await obterCatalogo();
  const idiomaEscolhido = idiomaInformado
    ? resolverOpcao(idiomaInformado, catalogo.idiomas, "idioma")
    : null;
  const moedaEscolhida = moedaInformada
    ? resolverOpcao(moedaInformada, catalogo.moedas, "moeda")
    : null;

  if (idiomaEscolhido && moedaEscolhida) {
    const [paisesPorIdioma, paisesPorMoeda] = await Promise.all([
      buscarPorCriterio("idioma", idiomaEscolhido.codigo),
      buscarPorCriterio("moeda", moedaEscolhida.codigo),
    ]);
    const codigosPorMoeda = new Set(paisesPorMoeda.map((pais) => pais.id));

    return paisesPorIdioma.filter((pais) => codigosPorMoeda.has(pais.id));
  }

  if (idiomaEscolhido) {
    return buscarPorCriterio("idioma", idiomaEscolhido.codigo);
  }

  return buscarPorCriterio("moeda", moedaEscolhida.codigo);
}

export async function buscarPaisPorCodigo(codigo) {
  const codigoNormalizado = String(codigo || "").trim().toUpperCase();

  if (!codigoNormalizado) {
    throw new PaisNaoEncontradoError(codigoNormalizado);
  }

  const resposta = await requisitarJson(
    `alpha/${encodeURIComponent(codigoNormalizado)}`,
    { fields: CAMPOS_PAIS },
    true,
  );

  if (!resposta) {
    throw new PaisNaoEncontradoError(codigoNormalizado);
  }

  return traduzirPais(resposta);
}