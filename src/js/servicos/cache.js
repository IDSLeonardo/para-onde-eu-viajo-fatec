const CHAVE_ULTIMA_BUSCA = "para-onde-eu-viajo:ultima-busca";

function normalizarFiltro(valor) {
  return String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();
}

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

  if (
    !Array.isArray(registro.paises) ||
    typeof registro.salvoEm !== "string" ||
    Number.isNaN(Date.parse(registro.salvoEm))
  ) {
    throw new Error("A busca salva está incompleta e não pode ser exibida.");
  }

  return {
    paises: registro.paises,
    salvoEm: registro.salvoEm,
  };
}