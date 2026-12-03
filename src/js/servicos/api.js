const API_BASE = import.meta.env?.VITE_API_URL || "https://countries.dev";
const CAMPOS_PAIS =
  "name,translations,alpha2Code,alpha3Code,capital,currencies,languages,flag";
const CAMPOS_DETALHE =
  `${CAMPOS_PAIS},subregion,timezones,callingCodes,area,demonym,maps`;
const CAMPOS_CATALOGO =
  "name,translations,alpha2Code,alpha3Code,languages,currencies";

let catalogoPromise;

const NOMES_IDIOMAS_PT = {
  ar: "Arabe",
  be: "Belarusso",
  bg: "Bulgaro",
  ca: "Catalao",
  cs: "Checo",
  da: "Dinamarques",
  de: "Alemao",
  el: "Grego",
  en: "Ingles",
  es: "Espanhol",
  et: "Estoniano",
  fa: "Persa",
  fi: "Finlandes",
  fr: "Frances",
  he: "Hebraico",
  hi: "Hindi",
  hr: "Croata",
  hu: "Húngaro",
  hy: "Armenio",
  id: "Indonesio",
  is: "Islandes",
  it: "Italiano",
  ja: "Japones",
  ko: "Coreano",
  lt: "Lituano",
  lv: "Letao",
  ms: "Malaio",
  nl: "Holandes",
  no: "Noruegues",
  pl: "Polones",
  pt: "Português",
  ro: "Romeno",
  ru: "Russo",
  sk: "Eslovaco",
  sl: "Esloveno",
  sq: "Albanes",
  sr: "Servio",
  sv: "Sueco",
  th: "Tailandes",
  tr: "Turco",
  uk: "Ucraniano",
  vi: "Vietnamita",
  zh: "Chines",
};

const NOMES_MOEDAS_PT = {
  AED: "Dirham dos Emirados",
  AFN: "Afegani",
  ALL: "Lek",
  AMD: "Dram",
  ANG: "Florim das Antilhas",
  AOA: "Kwanza",
  ARS: "Peso argentino",
  AUD: "Dólar australiano",
  AWG: "Florim de Aruba",
  AZN: "Manat azeri",
  BAM: "Marco convertível",
  BBD: "Dólar barbadense",
  BDT: "Taka",
  BGN: "Lev",
  BHD: "Dinar bareinita",
  BIF: "Franco burundiano",
  BMD: "Dólar bermudense",
  BND: "Dólar bruneano",
  BOB: "Boliviano",
  BRL: "Real",
  BSD: "Dólar bahamense",
  BTN: "Ngultrum",
  BWP: "Pula",
  BYN: "Rublo belarusso",
  BZD: "Dólar belizenho",
  CAD: "Dólar canadense",
  CHF: "Franco suíço",
  CLP: "Peso chileno",
  CNY: "Yuan",
  COP: "Peso colombiano",
  CRC: "Colón costarriquenho",
  CUP: "Peso cubano",
  CVE: "Escudo cabo-verdiano",
  CZK: "Coroa checa",
  DJF: "Franco djiboutiano",
  DKK: "Coroa dinamarquesa",
  DOP: "Peso dominicano",
  DZD: "Dinar argelino",
  EGP: "Libra egípcia",
  ERN: "Nakfa",
  ETB: "Birr",
  EUR: "Euro",
  FJD: "Dólar fijiano",
  GBP: "Libra esterlina",
  GEL: "Lari",
  GHS: "Cedi",
  GMD: "Dalasi",
  GNF: "Franco guineense",
  GTQ: "Quetzal",
  GYD: "Dólar guianense",
  HKD: "Dólar de Hong Kong",
  HNL: "Lempira",
  HRK: "Kuna",
  HTG: "Gourde",
  HUF: "Florim húngaro",
  IDR: "Rúpia indonésia",
  ILS: "Novo shekel",
  INR: "Rúpia indiana",
  IQD: "Dinar iraquiano",
  IRR: "Rial iraniano",
  ISK: "Coroa islandesa",
  JMD: "Dólar jamaicano",
  JOD: "Dinar jordaniano",
  JPY: "Iene",
  KES: "Xelim queniano",
  KGS: "Som",
  KHR: "Riel",
  KMF: "Franco comorense",
  KPW: "Won norte-coreano",
  KRW: "Won sul-coreano",
  KWD: "Dinar kuwaitiano",
  KYD: "Dólar das Ilhas Cayman",
  KZT: "Tenge",
  LAK: "Kip",
  LBP: "Libra libanesa",
  LKR: "Rúpia cingalesa",
  LRD: "Dólar liberiano",
  LSL: "Loti",
  LYD: "Dinar líbio",
  MAD: "Dirham marroquino",
  MDL: "Leu moldavo",
  MGA: "Ariary",
  MKD: "Dinar macedónio",
  MMK: "Quiate",
  MNT: "Tugrik",
  MOP: "Pataca",
  MRU: "Ouguiya",
  MUR: "Rúpia mauriciana",
  MVR: "Rufiyaa",
  MWK: "Kwacha malauiano",
  MXN: "Peso mexicano",
  MYR: "Ringgit",
  MZN: "Metical",
  NAD: "Dólar namibiano",
  NGN: "Naira",
  NIO: "Córdoba",
  NOK: "Coroa norueguesa",
  NPR: "Rúpia nepalesa",
  NZD: "Dólar neozelandês",
  OMR: "Rial omanense",
  PAB: "Balboa",
  PEN: "Sol",
  PGK: "Kina",
  PHP: "Peso filipino",
  PKR: "Rúpia paquistanesa",
  PLN: "Złoty",
  PYG: "Guarani",
  QAR: "Rial catariano",
  RON: "Leu romeno",
  RSD: "Dinar sérvio",
  RUB: "Rublo",
  RWF: "Franco ruandês",
  SAR: "Rial saudita",
  SBD: "Dólar das Ilhas Salomão",
  SCR: "Rúpia seichelense",
  SDG: "Libra sudanesa",
  SEK: "Coroa sueca",
  SGD: "Dólar de Singapura",
  SLL: "Leone",
  SOS: "Xelim somali",
  SRD: "Dólar surinamês",
  SSP: "Libra sul-sudanesa",
  STN: "Dobra",
  SYP: "Libra síria",
  SZL: "Lilangeni",
  THB: "Baht",
  TJS: "Somoni",
  TMT: "Manat turcomeno",
  TND: "Dinar tunisino",
  TOP: "Pa'anga",
  TRY: "Lira turca",
  TTD: "Dólar de Trinidad e Tobago",
  TWD: "Novo dólar taiwanês",
  TZS: "Xelim tanzaniano",
  UAH: "Hryvnia",
  UGX: "Xelim ugandense",
  USD: "Dólar americano",
  UYU: "Peso uruguaio",
  UZS: "Som uzbeque",
  VES: "Bolívar",
  VND: "Dong",
  VUV: "Vatu",
  WST: "Tala",
  XAF: "Franco CFA",
  XCD: "Dólar do Caribe Oriental",
  XOF: "Franco CFA",
  XPF: "Franco CFP",
  YER: "Rial iemenita",
  ZAR: "Rand",
  ZMW: "Kwacha zambiano",
  ZWL: "Dólar zimbabwiano",
};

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

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ErroDeConexao();
  }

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
      : "Digite o nome ou o código da moeda, como Real ou BRL.";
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
      const nomeEmPortugues = NOMES_IDIOMAS_PT[chave];
      const alternativas = [
        nome,
        idioma.name,
        idioma.nativeName,
        idioma.iso639_1,
        idioma.iso639_2,
        nomeEmPortugues,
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
      const nomeEmPortugues = NOMES_MOEDAS_PT[chave];
      const alternativa = {
        codigo: chave,
        nome: nomeEmPortugues || moeda.name || chave,
        simbolo: moeda.symbol || "",
        alternativas: [moeda.code, moeda.name, nomeEmPortugues].filter(Boolean),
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

export function criarEmojiBandeira(codigoIso2) {
  const codigo = String(codigoIso2 || "").trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(codigo)) {
    return "";
  }

  return String.fromCodePoint(
    ...[...codigo].map((letra) => 127397 + letra.codePointAt(0)),
  );
}

const SUBREGIOES_PT = {
  "Australia and New Zealand": "Austrália e Nova Zelândia",
  Caribbean: "Caribe",
  "Central America": "América Central",
  "Central Asia": "Ásia Central",
  "Eastern Africa": "África Oriental",
  "Eastern Asia": "Ásia Oriental",
  "Eastern Europe": "Europa Oriental",
  "Latin America and the Caribbean": "América Latina e Caribe",
  Melanesia: "Melanésia",
  Micronesia: "Micronésia",
  "Middle Africa": "África Central",
  "Northern Africa": "África Setentrional",
  "Northern America": "América do Norte",
  "Northern Europe": "Europa Setentrional",
  Polynesia: "Polinésia",
  "South America": "América do Sul",
  "South-Eastern Asia": "Sudeste Asiático",
  "Southern Africa": "África Austral",
  "Southern Asia": "Ásia Meridional",
  "Southern Europe": "Europa Meridional",
  "Western Africa": "África Ocidental",
  "Western Asia": "Ásia Ocidental",
  "Western Europe": "Europa Ocidental",
};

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
      nome: NOMES_MOEDAS_PT[moeda.code] || moeda.name || "",
      simbolo: moeda.symbol || "",
    })),
    subregiao: SUBREGIOES_PT[pais.subregion] || pais.subregion || "",
    fusosHorarios: Array.isArray(pais.timezones) ? pais.timezones : [],
    codigosTelefonicos: Array.isArray(pais.callingCodes) ? pais.callingCodes : [],
    area: Number.isFinite(pais.area) ? pais.area : null,
    gentilico: pais.demonym || "",
    mapaGoogle: pais.maps?.googleMaps || "",
    bandeira: criarEmojiBandeira(pais.alpha2Code),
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
    { fields: CAMPOS_DETALHE },
    true,
  );

  if (!resposta) {
    throw new PaisNaoEncontradoError(codigoNormalizado);
  }

  return traduzirPais(resposta);
}