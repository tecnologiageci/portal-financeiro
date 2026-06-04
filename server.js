const path = require("path");
const express = require("express");
require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ASSETS_DIR = path.join(__dirname, "assets");

const CLIENTBASE_API_BASE_URL = (
  process.env.CLIENTBASE_API_BASE_URL || "https://api.clientbase.com.br"
).replace(/\/$/, "");
const CLIENTBASE_BEARER_TOKEN =
  process.env.CLIENTBASE_BEARER_TOKEN || process.env.CLIENTBASE_HEADER_TOKEN || "";
const CLIENTBASE_AUTO_LOGIN_PATH =
  process.env.CLIENTBASE_AUTO_LOGIN_PATH || "/v2/portal/auto_login";

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

const normalizeDocument = (value) => String(value || "").replace(/\D/g, "");

const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());

const buildError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const clientbaseAutoLogin = async ({ document, email }) => {
  if (!CLIENTBASE_BEARER_TOKEN) {
    throw buildError("ClientBase token nao configurado.", 500);
  }

  const response = await fetch(
    `${CLIENTBASE_API_BASE_URL}${CLIENTBASE_AUTO_LOGIN_PATH}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CLIENTBASE_BEARER_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ document, email }),
    }
  );

  const text = await response.text();
  let payload = null;

  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw buildError(
      `ClientBase retornou status ${response.status}.`,
      response.status >= 500 ? 502 : 400
    );
  }

  const autoLoginUrl = payload?.auto_login_url || payload?.redirectUrl || "";

  if (!autoLoginUrl) {
    throw buildError("ClientBase nao retornou auto_login_url.", 502);
  }

  return { autoLoginUrl, payload };
};

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    service: "portal-financeiro",
  });
});

app.post("/api/portal-financeiro", async (request, response) => {
  try {
    const document = normalizeDocument(request.body?.document);
    const email = String(request.body?.email || "").trim().toLowerCase();

    if (document.length !== 11) {
      throw buildError("CPF invalido.");
    }

    if (!isValidEmail(email)) {
      throw buildError("E-mail invalido.");
    }

    const { autoLoginUrl } = await clientbaseAutoLogin({ document, email });

    response.json({ redirectUrl: autoLoginUrl });
  } catch (error) {
    const status = Number(error?.status || 500);

    console.error("[portal-financeiro] Falha na validacao:", error?.message || error);

    response.status(status).json({
      error: status >= 500 ? "Erro interno ao validar dados." : error.message,
    });
  }
});

app.use("/assets", express.static(ASSETS_DIR));

app.get(["/", "/index.html"], (_request, response) => {
  response.sendFile(path.join(__dirname, "index.html"));
});

app.get("/validacao.html", (_request, response) => {
  response.sendFile(path.join(__dirname, "validacao.html"));
});

app.get("/sucesso.html", (_request, response) => {
  response.sendFile(path.join(__dirname, "sucesso.html"));
});

app.get("*", (_request, response) => {
  response.status(404).sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Portal Financeiro rodando em http://localhost:${PORT}`);
});
