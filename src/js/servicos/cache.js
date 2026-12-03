const CHAVE_ULTIMA_BUSCA = "para-onde-eu-viajo:ultima-busca";
const CHAVE_DETALHE = "para-onde-eu-viajo:detalhe:";

function normalizarFiltro(valor) {
  return String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

function validarRegistro(registro) {
  return (
    registro &&
    typeof registro === "object" &&
    typeof registro.salvoEm === "string" &&
    !Number.isNaN(Date.parse(registro.salvoEm))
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
  if (!Array.isArray(paises)) {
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

  const filtrosNormalizados = {
    idioma: normalizarFiltro(filtros.idioma),
    moeda: normalizarFiltro(filtros.moeda),
  };
  const filtrosCorrespondem =
    registro.filtros?.idioma === filtrosNormalizados.idioma &&
    registro.filtros?.moeda === filtrosNormalizados.moeda;

  if (!filtrosCorrespondem) return null;

  if (!validarRegistro(registro) || !Array.isArray(registro.paises)) {
    throw new Error("A busca salva está incompleta e não pode ser exibida.");
  }

  return {
    paises: registro.paises,
    salvoEm: registro.salvoEm,
  };
}

export function salvarDetalhe(codigo, pais) {
  const codigoNormalizado = String(codigo || "").trim().toUpperCase();
  if (!codigoNormalizado || !pais || typeof pais !== "object" || Array.isArray(pais)) {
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
    !registro.pais ||
    typeof registro.pais !== "object" ||
    Array.isArray(registro.pais)
  ) {
    throw new Error("Os detalhes salvos estão incompletos e não podem ser exibidos.");
  }

  return {
    pais: registro.pais,
    salvoEm: registro.salvoEm,
  };
}