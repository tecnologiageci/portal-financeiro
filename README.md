# Portal Financeiro - Validacao de Dados

Sistema de validacao de dados (CPF e e-mail) com backend proprio para gerar auto-login na ClientBase.

## Funcionalidades

- Formulario de validacao com CPF e e-mail
- Backend Node.js substituindo a automacao do n8n
- Integracao com a API de auto-login da ClientBase
- Redirecionamento automatico apos validacao
- Pagina de erro caso a validacao falhe
- Design responsivo

## Como usar

1. Preencha o formulário com CPF e E-mail
2. Clique em "Validar Dados"
3. Aguarde a validacao
4. O backend chama a ClientBase e devolve o link de auto-login
5. O usuario e redirecionado automaticamente

## Rodar localmente

```bash
cp .env.example .env.local
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Variaveis de ambiente

Configure em `.env.local` para testes e no Coolify para producao:

```env
CLIENTBASE_API_BASE_URL=https://api.clientbase.com.br
CLIENTBASE_AUTO_LOGIN_PATH=/v2/portal/auto_login
CLIENTBASE_BEARER_TOKEN=
```

O token da ClientBase existe no Hub CI como `CLIENTBASE_BEARER_TOKEN`. Nao versionar `.env.local`.

## Estrutura do projeto

```
├── index.html          # Página principal (formulário)
├── validacao.html      # Página de validação
├── sucesso.html        # Página de erro/validação
├── server.js           # Backend Node.js
├── package.json        # Dependencias e scripts
├── assets/
│   ├── css/
│   │   └── styles.css  # Estilos principais
│   ├── js/
│   │   ├── main.js     # Lógica do formulário
│   │   ├── validacao.js # Lógica de validação
│   │   └── sucesso.js   # Lógica da página de sucesso
│   └── images/
│       └── logo.png    # Logo da empresa
├── README.md
└── DEPLOY.md
```

## Deploy

Veja o arquivo `DEPLOY.md` para configurar no Coolify.

## API

### `POST /api/portal-financeiro`

Entrada:

```json
{
  "document": "00000000000",
  "email": "aluno@dominio.com"
}
```

Saida:

```json
{
  "redirectUrl": "https://..."
}
```

## Licenca

Este projeto é privado e de uso interno.
