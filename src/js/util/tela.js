// Verifica se o usuário mudou de rota enquanto uma chamada async ainda estava rodando.
export function saiuDaTela(endereco) {
  return window.location.hash !== endereco;
}
