# AGENTS.md — Para onde eu viajo?

SPA em HTML, CSS e JavaScript puro com Vite e Capacitor (APK Android).
Tema 9: "Para onde eu viajo?" — "Que país combina com a língua e a moeda que eu procuro?"

## Regras que não mudam
- Proibido React, Vue, jQuery, frameworks de CSS/JS ou dependências novas sem aprovação.
- Todo `fetch` mora exclusivamente em `src/js/servicos/api.js` (nenhuma tela chama `fetch`).
- API REST Countries v3.1 sem chave no código; URL base vem do `.env` (`VITE_API_URL`), com fallback público e montagem via `new URL()` + `searchParams`.
- `api.js` usa `async/await`, `try/catch` e traduz os campos da API para o formato interno do app (as telas nunca veem nomes brutos da API).
- `src/js/servicos/cache.js` guarda a última resposta com horário para exibição no modo sem internet ("dados de HHhMM").
- Recurso nativo: Capacitor `Preferences` para persistir Favoritos (nunca usar `androidScheme: "http"`).
- Sem pasta `dadosMockados/`. Cada tela fica em `src/js/paginas/<nome>/` com seu CSS próprio em BEM importado pelo módulo.
- Toda tela recebe `(app, parametros)` e exporta `{ url, label, icon, pagina }`; telas fora do menu usam `label: ""`.
- `src/js/rotas/rotas.js` é a lista única das 6 telas; `navbar.js` gera o menu dinamicamente com `.filter()` e `.map().join("")`.
- Roteamento em `src/js/main.js` via `hashchange` e `.find()`, aguardando telas `async`, com suporte a `#/detalhe/:id` (sobrevivendo ao F5) e fallback para a Tela 6 (Rota inexistente). Navegar é trocar `window.location.hash`.
- Toda tela que consulta dados implementa os 4 estados (`carregando`, `erro`, `vazio`, `sem internet`) no molde: desenha `componentes/esqueleto` -> `await` no `try/catch` (`Promise.all` para chamadas independentes) -> `if (saiuDaTela(endereco)) return` após todo `await` -> renderiza ou chama `componentes/falha` com "Tentar de novo".
- Layout (L1–L4): 100% Flexbox; proibido `display: grid`; proibido `width`/`height` fixo em filho flex (usar `flex: 0 0 <medida>`).
- Cores apenas via variáveis de `src/css/tokens.css`, uma única ação em destaque (`botao--destaque`) por tela e funcionamento completo a `360px` sem rolagem horizontal.
- Todo texto vindo de fora entra no HTML passando por `escapar()`.
- `vite.config.js` usa `base: './'` (e `envDir: '..'` apenas se `root` for `src`). O projeto deve rodar em pasta limpa com `npm install` e `npm run dev`.

## Verificação
- Sempre rodar `npm run build` após alterações.