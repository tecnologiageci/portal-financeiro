# Deploy no Coolify

Este projeto agora roda como um app Node.js com backend proprio. O backend substitui o webhook do n8n:

1. recebe CPF e e-mail em `POST /api/portal-financeiro`;
2. chama a API da ClientBase em `/v2/portal/auto_login`;
3. devolve `{ "redirectUrl": "..." }` para o navegador.

## Configuracao no Coolify

Use deploy por repositório Git com buildpack/Nixpacks para Node.js.

- **Install command:** `npm install`
- **Start command:** `npm start`
- **Porta interna:** `3000`

## Variaveis de ambiente

Configure no Coolify:

```env
PORT=3000
CLIENTBASE_API_BASE_URL=https://api.clientbase.com.br
CLIENTBASE_AUTO_LOGIN_PATH=/v2/portal/auto_login
CLIENTBASE_BEARER_TOKEN=cole_o_token_da_clientbase
```

O token `CLIENTBASE_BEARER_TOKEN` ja existe no Hub CI como variavel de ambiente. Nao coloque esse valor no codigo.

## Teste rapido

Depois do deploy, teste:

```bash
curl https://seu-dominio/api/health
```

Resposta esperada:

```json
{
  "ok": true,
  "service": "portal-financeiro"
}
```

Depois teste o formulario pelo navegador.
