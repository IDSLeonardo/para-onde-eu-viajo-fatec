import "./esqueleto.css";

// Gera uma lista de cartões de sombra para exibir enquanto a API responde.
export function esqueleto(quantidade = 3) {
  const cartao = `
    <li class="esqueleto__cartao" aria-hidden="true">
      <span class="esqueleto__bandeira"></span>
      <span class="esqueleto__linhas">
        <span class="esqueleto__linha"></span>
        <span class="esqueleto__linha esqueleto__linha--curta"></span>
      </span>
    </li>
  `;

  return `
    <ul class="esqueleto-lista" aria-busy="true">
      <li class="esqueleto__oculto" role="status">Carregando...</li>
      ${cartao.repeat(quantidade)}
    </ul>
  `;
}
