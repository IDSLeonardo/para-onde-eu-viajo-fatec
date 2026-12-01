import { telaInicio } from "../paginas/inicio/inicio.js";
import { telaBusca } from "../paginas/busca/busca.js";
import { telaFavoritos } from "../paginas/favoritos/favoritos.js";
import { telaSobre } from "../paginas/sobre/sobre.js";
import { telaDetalhe } from "../paginas/detalhe/detalhe.js";
import { telaErro } from "../paginas/erro/erro.js";

/* lista única das 6 telas, a ordem define como aparecem no menu inferior */
export const rotas = [
  telaInicio,
  telaBusca,
  telaFavoritos,
  telaSobre,
  telaDetalhe,
  telaErro,
];
