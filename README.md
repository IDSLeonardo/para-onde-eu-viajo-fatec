# Rota Mundo — Para onde eu viajo?

Aplicativo web e mobile (SPA + Capacitor Android) desenvolvido na disciplina **Programação para Dispositivos Móveis** (Análise e Desenvolvimento de Sistemas — FATEC Mogi das Cruzes).

**Tema 9:** *"Para onde eu viajo?"* — **"Que país combina com o idioma e a moeda que eu procuro?"**

---

## Visão Geral

O **Rota Mundo** ajuda o usuário a descobrir países compatíveis com o idioma e/ou a moeda desejados, consultar detalhes geográficos e de viagem de cada destino, salvar países favoritos no aparelho e acessar consultas recentes mesmo sem conexão com a internet.

### Principais recursos implementados
- **Filtros por idioma e moeda:** busca por idioma, moeda ou combinação de ambos, além de atalhos rápidos com combinações populares na tela inicial.
- **Reconhecimento flexível e sugestões:** aceita nomes em português, inglês, idioma nativo e códigos (como `pt`, `BRL`, `EUR`), sugerindo opções próximas caso haja erro de digitação.
- **Ficha completa do país:** exibição de bandeira, sub-região, fusos horários, DDI, área territorial (`km²`), gentílico e link para abrir a localização no Google Maps.
- **Favoritos salvos no dispositivo:** permite adicionar ou remover países favoritos diretamente na ficha do país e gerenciar a lista salva na tela de Favoritos, com persistência nativa no aparelho via Capacitor Preferences.
- **Feedback visual em todas as situações:** animação de carregamento, aviso quando não há resultados e mensagens claras de erro com botão **"Tentar de novo"**.
- **Modo sem internet (cache):** guarda a última busca realizada e as últimas fichas de países abertas (até 20 destinos) para exibição offline com indicação do horário da coleta.
- **Navegação por links diretos:** permite abrir e recarregar a ficha de um país diretamente pelo endereço (`#/detalhe/:id`), além de redirecionar rotas inválidas para uma tela de aviso.

---

## Tecnologias Utilizadas

- **HTML, CSS e JavaScript puros:** aplicação construída sem frameworks externos de interface ou de lógica.
- **Layout mobile com Flexbox:** interface pensada para telas de **`360px`** sem rolagem lateral, com paleta centralizada e ícones SVG embutidos.
- **Vite:** servidor de desenvolvimento e geração dos arquivos finais da aplicação.
- **Capacitor (Android):** camada que empacota a aplicação web para rodar no Android.
- **API Countries.dev:** fonte pública de dados sobre países, idiomas e moedas, sem necessidade de chave de acesso.

---

## Mapa de Telas e Rotas

A navegação do aplicativo funciona por rotas de página única (`#/...`), exibindo na barra inferior apenas as telas principais.

| Rota | Tela | No menu | O que faz |
| :--- | :--- | :---: | :--- |
| `#/` | **Início** | Sim | Apresenta a pergunta do app, o formulário de filtros (idioma e moeda) e atalhos com combinações populares que levam à busca. |
| `#/buscar` | **Buscar** | Sim | Consulta os países compatíveis na API `Countries.dev`, ordena os resultados em ordem alfabética e exibe os resultados salvos em cache quando não há internet. |
| `#/detalhe/:id` | **Detalhe** | Não | Exibe a ficha completa do país escolhido (sub-região, fusos horários, DDI, área, gentílico e link para o Google Maps), permite favoritar e funciona com cache offline e ao recarregar a página. |
| `#/favoritos` | **Favoritos** | Sim | Lista os países favoritados pelo usuário e salvos no aparelho via Capacitor Preferences, permitindo abrir detalhes ou remover itens. |
| `#/sobre` | **Sobre** | Sim | Informa a fonte dos dados (`Countries.dev`), o horário da última busca salva em cache, o funcionamento do modo offline e as tecnologias usadas. |
| `#/erro` | **Rota inexistente** | Não | Tela de aviso exibida quando um endereço não existe ou está incompleto, com botão para voltar ao Início (`#/`). |

---

## Estrutura do Projeto

```text
para-onde-eu-viajo-fatec/
├── android/                        # Projeto nativo Android gerado pelo Capacitor
├── src/
│   ├── css/
│   │   ├── tokens.css              # Cores, fontes, espaçamentos e sombras padrão
│   │   ├── base.css                # Layout base mobile (360px), menu, campos e botões
│   │   └── style.css               # Ponto de entrada dos estilos globais
│   └── js/
│       ├── main.js                 # Roteador principal e carregamento das telas
│       ├── navbar/
│       │   └── navbar.js           # Barra de navegação inferior
│       ├── rotas/
│       │   └── rotas.js            # Lista centralizada das 6 telas do app
│       ├── servicos/
│       │   ├── api.js              # Comunicação e tradução dos dados da API
│       │   ├── cache.js            # Armazenamento da última busca e detalhes (modo offline)
│       │   └── favoritos.js        # Persistência dos países favoritos no dispositivo
│       ├── componentes/
│       │   ├── esqueleto/          # Indicador visual de carregamento
│       │   └── falha/              # Mensagem de erro e botão "Tentar de novo"
│       ├── util/
│       │   ├── escapar.js          # Proteção de textos exibidos na tela
│       │   └── tela.js             # Controle de navegação durante buscas
│       └── paginas/
│           ├── inicio/             # Tela 1 (#/)
│           ├── busca/              # Tela 2 (#/buscar)
│           ├── detalhe/            # Tela 3 (#/detalhe/:id)
│           ├── favoritos/          # Tela 4 (#/favoritos)
│           ├── sobre/              # Tela 5 (#/sobre)
│           └── erro/               # Tela 6 (#/erro)
├── .env.example                    # Exemplo de configuração da URL da API
├── capacitor.config.json           # Configurações do aplicativo Android
├── index.html                      # Página HTML principal do app
├── package.json                    # Scripts e dependências do projeto
└── vite.config.js                  # Configuração do Vite
```

---

## Dados da API, Modo Offline e Favoritos

- **Fonte de dados (`Countries.dev`):** toda a comunicação com a API fica centralizada em `src/js/servicos/api.js`, sem uso de chave de acesso. Quando o usuário preenche idioma e moeda ao mesmo tempo, o app consulta ambos e exibe apenas os países que atendem aos dois critérios. Antes de aparecer na interface, os dados recebidos são convertidos para o padrão em português usado pelas telas.
- **Modo sem internet:** `src/js/servicos/cache.js` salva localmente a última busca realizada com sucesso e as últimas fichas de países consultadas (até 20 registros). Se o aparelho ficar sem conexão, o app exibe os dados guardados junto com o horário em que foram salvos (por exemplo, `Sem internet. Exibindo dados de 14h32.`).
- **Favoritos no dispositivo:** `src/js/servicos/favoritos.js` utiliza o plugin nativo **Capacitor Preferences** para guardar e remover os países favoritados pelo usuário diretamente no armazenamento do aparelho.

---

## Como Instalar e Executar

### Pré-requisitos
- **Node.js** e **npm** instalados.
- **Android Studio** / SDK Android (apenas para compilar e executar o app no emulador ou celular via Capacitor).

### 1. Clonar e instalar dependências
```bash
git clone https://github.com/IDSLeonardo/para-onde-eu-viajo-fatec.git
cd para-onde-eu-viajo-fatec
npm install
```

### 2. Configurar variáveis de ambiente (opcional)
O aplicativo possui fallback padrão para `https://countries.dev`, mas você pode criar um arquivo `.env` na raiz a partir do exemplo:

```bash
cp .env.example .env
```

Conteúdo esperado em `.env`:
```env
VITE_API_URL=https://countries.dev
```

### 3. Executar em desenvolvimento
```bash
npm run dev
```
Acesse o endereço exibido no terminal e ative a visualização mobile (`360px` de largura) nas ferramentas de desenvolvedor do navegador.

### 4. Gerar build de produção
```bash
npm run build
```
Os arquivos finais serão gerados na pasta `dist/`. Para testar essa versão localmente:
```bash
npm run preview
```

### 5. Sincronizar e abrir no Android (Capacitor)
Sempre após gerar uma nova versão com `npm run build`:
```bash
npx cap sync android
npx cap open android
```

---

## Scripts Disponíveis

| Script | Comando | Descrição |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Inicia o servidor local de desenvolvimento. |
| `npm run build` | `vite build` | Gera os arquivos finais de produção na pasta `dist/`. |
| `npm run preview` | `vite preview` | Abre localmente a versão gerada em `dist/`. |
