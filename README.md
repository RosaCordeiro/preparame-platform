# Prepara-me Platform (prepara-me-platform)

Prepara-me Platform

## Install the dependencies
```bash
yarn
# or
npm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)
```bash
quasar dev
```


### Área do ex-colaborador

O menu do usuário logado lista os passos de recolocação. O que cada item faz está em [Painel do ex-colaborador](docs/04-plataforma-logada/painel-do-ex-colaborador.md). A especificação desta entrega é [SPEC-002](docs/especificacoes/SPEC-002-passos-usuario.md).

### Canal de Denúncias

O USER com empresa registra problemas em `/#/canal-denuncia`. O ADMIN gere categorias e registros. O RH vê só totais por categoria em `/#/rh/canal-denuncias`. Detalhe de uso: [Canal de Denúncias](docs/04-plataforma-logada/canal-de-denuncias.md). Operação, rotas e testes: [OPERACAO-canal-denuncias](docs/entregas/pre-7-pre-8-denuncias/OPERACAO-canal-denuncias.md). Especificação: [SPEC-004](docs/especificacoes/SPEC-004-canal-denuncias.md).

Em desenvolvimento a API esperada é `http://localhost:3334` (`quasar.conf.js`, campo `API`). Em produção o front lê `API_PROD_URL`.

### Lint the files
```bash
yarn lint
# or
npm run lint
```

### Build the app for production
```bash
quasar build
```

### Customize the configuration
See [Configuring quasar.conf.js](https://v1.quasar.dev/quasar-cli/quasar-conf-js).
