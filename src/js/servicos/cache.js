const CHAVE_ULTIMA_BUSCA = "para-onde-eu-viajo:ultima-busca";
const CHAVE_DETALHE = "para-onde-eu-viajo:detalhe:";
const MAX_DETALHES_SALVOS = 20;

function normalizarFiltro(valor) {
  return String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

function ehObjeto(registro) {
  return (
    registro &&
    typeof registro === "object" &&
    !Array.isArray(registro)
  );
}

function validarRegistro(registro) {
  return (
    ehObjeto(registro) &&
    typeof registro.salvoEm === "string" &&
    !Number.isNaN(Date.parse(registro.salvoEm))
  );
}

function validarMoedas(moedas) {
  return (
    Array.isArray(moedas) &&
    moedas.every(
      (moeda) =>
        ehObjeto(moeda) &&
        typeof moeda.nome === "string" &&
        typeof moeda.codigo === "string",
    )
  );
}

function validarPaisBusca(pais) {
  return (
    ehObjeto(pais) &&
    typeof pais.id === "string" &&
    Boolean(pais.id.trim()) &&
    typeof pais.nome === "string" &&
    Boolean(pais.nome.trim()) &&
    typeof pais.bandeira === "string" &&
    typeof pais.capital === "string" &&
    validarMoedas(pais.moedas)
  );
}

function validarPaisDetalhe(pais) {
  return (
    validarPaisBusca(pais) &&
    typeof pais.codigoIso2 === "string" &&
    typeof pais.subregiao === "string" &&
    Array.isArray(pais.fusosHorarios) &&
    pais.fusosHorarios.every((fuso) => typeof fuso === "string") &&
    Array.isArray(pais.codigosTelefonicos) &&
    pais.codigosTelefonicos.every((codigo) => typeof codigo === "string") &&
    (pais.area === null || Number.isFinite(pais.area)) &&
    typeof pais.gentilico === "string" &&
    typeof pais.mapaGoogle === "string"
  );
}

function formatarHorario(salvoEm) {
  const partes = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(salvoEm));
  const hora = partes.find((parte) => parte.type === "hour")?.value;
  const minuto = partes.find((parte) => parte.type === "minute")?.value;

  return `${hora}h${minuto}`;
}

export { formatarHorario };

export function salvarUltimaBusca(filtros, paises) {
  if (
    !ehObjeto(filtros) ||
    !Array.isArray(paises) ||
    !paises.every(validarPaisBusca)
  ) {
    throw new TypeError("Não foi possível guardar a busca: os resultados são inválidos.");
  }

  const registro = {
    filtros: {
      idioma: normalizarFiltro(filtros.idioma),
      moeda: normalizarFiltro(filtros.moeda),
    },
    paises,
    salvoEm: new Date().toISOString(),
  };

  try {
    localStorage.setItem(CHAVE_ULTIMA_BUSCA, JSON.stringify(registro));
  } catch (erro) {
    throw new Error("Não foi possível guardar a busca para uso sem internet.", {
      cause: erro,
    });
  }
}

export function obterHorarioUltimaBusca() {
  let conteudo;

  try {
    conteudo = localStorage.getItem(CHAVE_ULTIMA_BUSCA);
  } catch (erro) {
    throw new Error("Não foi possível acessar a busca salva neste dispositivo.", {
      cause: erro,
    });
  }

  if (!conteudo) return null;

  let registro;
  try {
    registro = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error("A busca salva está corrompida e não pode ser exibida.", {
      cause: erro,
    });
  }

  if (!validarRegistro(registro)) {
    throw new Error("A busca salva está incompleta e não pode ser exibida.");
  }

  return registro.salvoEm;
}

export function obterUltimaBusca(filtros) {
  let conteudo;

  try {
    conteudo = localStorage.getItem(CHAVE_ULTIMA_BUSCA);
  } catch (erro) {
    throw new Error("Não foi possível acessar a busca salva neste dispositivo.", {
      cause: erro,
    });
  }

  if (!conteudo) return null;

  let registro;
  try {
    registro = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error("A busca salva está corrompida e não pode ser exibida.", {
      cause: erro,
    });
  }

  if (
    !ehObjeto(registro) ||
    !validarRegistro(registro) ||
    !ehObjeto(registro.filtros) ||
    typeof registro.filtros.idioma !== "string" ||
    typeof registro.filtros.moeda !== "string" ||
    !Array.isArray(registro.paises) ||
    !registro.paises.every(validarPaisBusca)
  ) {
    throw new Error("A busca salva está incompleta e não pode ser exibida.");
  }

  const filtrosNormalizados = {
    idioma: normalizarFiltro(filtros.idioma),
    moeda: normalizarFiltro(filtros.moeda),
  };
  const filtrosCorrespondem =
    registro.filtros?.idioma === filtrosNormalizados.idioma &&
    registro.filtros?.moeda === filtrosNormalizados.moeda;

  if (!filtrosCorrespondem) return null;

  return {
    paises: registro.paises,
    salvoEm: registro.salvoEm,
  };
}

function limitarDetalhesSalvos(chaveAtual) {
  const registros = [];

  for (let indice = 0; indice < localStorage.length; indice += 1) {
    const chave = localStorage.key(indice);
    if (!chave || !chave.startsWith(CHAVE_DETALHE)) continue;

    const conteudo = localStorage.getItem(chave);
    let registro;
    try {
      registro = JSON.parse(conteudo);
    } catch {
      registro = null;
    }

    registros.push({
      chave,
      salvoEm: validarRegistro(registro) ? Date.parse(registro.salvoEm) : 0,
    });
  }

  if (registros.length <= MAX_DETALHES_SALVOS) return;

  registros.sort(
    (a, b) =>
      a.salvoEm - b.salvoEm ||
      Number(a.chave === chaveAtual) - Number(b.chave === chaveAtual),
  );

  const quantidadeRemover = registros.length - MAX_DETALHES_SALVOS;
  for (const registro of registros.slice(0, quantidadeRemover)) {
    localStorage.removeItem(registro.chave);
  }
}

export function salvarDetalhe(codigo, pais) {
  const codigoNormalizado = String(codigo || "").trim().toUpperCase();
  if (!codigoNormalizado || !validarPaisDetalhe(pais)) {
    throw new TypeError("Não foi possível guardar o detalhe: os dados do país são inválidos.");
  }

  const registro = {
    codigo: codigoNormalizado,
    pais,
    salvoEm: new Date().toISOString(),
  };

  try {
    localStorage.setItem(
      `${CHAVE_DETALHE}${encodeURIComponent(codigoNormalizado)}`,
      JSON.stringify(registro),
    );
    limitarDetalhesSalvos(`${CHAVE_DETALHE}${encodeURIComponent(codigoNormalizado)}`);
  } catch (erro) {
    throw new Error("Não foi possível guardar os detalhes para uso sem internet.", {
      cause: erro,
    });
  }
}

export function obterDetalhe(codigo) {
  const codigoNormalizado = String(codigo || "").trim().toUpperCase();
  if (!codigoNormalizado) return null;

  let conteudo;
  try {
    conteudo = localStorage.getItem(
      `${CHAVE_DETALHE}${encodeURIComponent(codigoNormalizado)}`,
    );
  } catch (erro) {
    throw new Error("Não foi possível acessar os detalhes salvos neste dispositivo.", {
      cause: erro,
    });
  }

  if (!conteudo) return null;

  let registro;
  try {
    registro = JSON.parse(conteudo);
  } catch (erro) {
    throw new Error("Os detalhes salvos estão corrompidos e não podem ser exibidos.", {
      cause: erro,
    });
  }

  if (
    !validarRegistro(registro) ||
    registro.codigo !== codigoNormalizado ||
    !validarPaisDetalhe(registro.pais)
  ) {
    throw new Error("Os detalhes salvos estão incompletos e não podem ser exibidos.");
  }

  return {
    pais: registro.pais,
    salvoEm: registro.salvoEm,
  };
}