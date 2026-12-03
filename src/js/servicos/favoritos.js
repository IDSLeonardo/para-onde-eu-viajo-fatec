import { Preferences } from "@capacitor/preferences";

const CHAVE_FAVORITOS = "paises-favoritos";

function validarPais(pais) {
  if (
    !pais ||
    typeof pais !== "object" ||
    typeof pais.id !== "string" ||
    !pais.id.trim() ||
    typeof pais.nome !== "string" ||
    !pais.nome.trim()
  ) {
    throw new TypeError("Não foi possível salvar o favorito: os dados do país são inválidos.");
  }

  return {
    id: pais.id.trim(),
    nome: pais.nome.trim(),
    bandeira: String(pais.bandeira || ""),
    capital: String(pais.capital || ""),
    moedas: Array.isArray(pais.moedas) ? pais.moedas : [],
  };
}

async function gravarFavoritos(favoritos) {
  try {
    await Preferences.set({
      key: CHAVE_FAVORITOS,
      value: JSON.stringify(favoritos),
    });
  } catch (erro) {
    throw new Error("Não foi possível salvar os favoritos neste dispositivo.", {
      cause: erro,
    });
  }
}

export async function obterFavoritos() {
  let value;
  try {
    ({ value } = await Preferences.get({ key: CHAVE_FAVORITOS }));
  } catch (erro) {
    throw new Error("Não foi possível acessar os favoritos neste dispositivo.", {
      cause: erro,
    });
  }

  if (!value) return [];

  let favoritos;
  try {
    favoritos = JSON.parse(value);
  } catch (erro) {
    throw new Error("Os favoritos salvos estão corrompidos e não podem ser lidos.", {
      cause: erro,
    });
  }

  if (!Array.isArray(favoritos)) {
    throw new Error("Os favoritos salvos têm formato inválido.");
  }

  return favoritos.map(validarPais);
}

export async function adicionarFavorito(pais) {
  const favorito = validarPais(pais);
  const favoritos = await obterFavoritos();
  if (favoritos.some((item) => item.id === favorito.id)) return favoritos;

  const atualizados = [...favoritos, favorito];
  await gravarFavoritos(atualizados);

  return atualizados;
}

export async function alternarFavorito(pais) {
  const favorito = validarPais(pais);
  const favoritos = await obterFavoritos();
  const jaFavoritado = favoritos.some((item) => item.id === favorito.id);
  const atualizados = jaFavoritado
    ? favoritos.filter((item) => item.id !== favorito.id)
    : [...favoritos, favorito];

  await gravarFavoritos(atualizados);
  return { favoritos: atualizados, favoritado: !jaFavoritado };
}

export async function removerFavorito(id) {
  const codigo = String(id || "").trim();
  if (!codigo) {
    throw new TypeError("Não foi possível remover o favorito: o código do país é inválido.");
  }

  const atualizados = (await obterFavoritos()).filter((pais) => pais.id !== codigo);
  await gravarFavoritos(atualizados);

  return atualizados;
}