const MAPA_ESCAPE = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// Converte caracteres especiais de HTML para exibir valores externos com segurança no innerHTML.
export function escapar(valor) {
  if (valor === null || valor === undefined) return "";

  return String(valor).replace(
    /[&<>"']/g,
    (caractere) => MAPA_ESCAPE[caractere],
  );
}
