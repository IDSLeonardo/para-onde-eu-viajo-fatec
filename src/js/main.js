import "../css/style.css";
import { rotas } from "./rotas/rotas.js";
import { renderizarMenu, atualizarMenuAtivo } from "./navbar/navbar.js";

/* Ler e quebrar a URL (interpretarHash) */
function interpretarHash() {
  const hashBruta = window.location.hash;
  const hashNormalizada = !hashBruta || hashBruta === "#" ? "#/" : hashBruta;

  const [caminho, textoQuery = ""] = hashNormalizada.split("?");
  const query = new URLSearchParams(textoQuery);

  if (caminho.startsWith("#/detalhe/")) {
    const trechoId = caminho.slice("#/detalhe/".length);
    let id = "";

    if (trechoId && !trechoId.includes("/")) {
      try {
        id = decodeURIComponent(trechoId).trim();
      } catch {
        id = "";
      }
    }

    if (!id) {
      return { url: "#/erro", parametros: { query } };
    }

    return { url: "#/detalhe/:id", parametros: { id, query } };
  }

  return { url: caminho, parametros: { query } };
}

/* Função do roteador */
/* Encontra a tela correspondente à hash atual e renderiza dentro de #app. */
async function carregarPagina() {
  const app = document.getElementById("app");
  if (!app) return;

  const { url, parametros } = interpretarHash();

  const rotaEncontrada =
    rotas.find((rota) => rota.url === url) ||
    rotas.find((rota) => rota.url === "#/erro");

  if (!rotaEncontrada) return;

  atualizarMenuAtivo(rotaEncontrada.url);
  app.scrollTop = 0;

  await rotaEncontrada.pagina(app, parametros);
}

/* Escutar os eventos do navegador (hashchange e load) */
window.addEventListener("hashchange", carregarPagina);

window.addEventListener("load", () => {
  renderizarMenu();
  carregarPagina();
});
