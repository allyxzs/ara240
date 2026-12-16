// Servidor local do ARA 240 — só 127.0.0.1:2400, node:http puro.

import { createServer, type Server } from "node:http";
import { AGENTE, PORTA, analisar, demo, type Entrada } from "./podcast.ts";
import { PAGINA } from "./pagina.ts";

function enviarJson(res: import("node:http").ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(corpo);
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const rota = req.url ?? "/";
    if (req.method === "GET" && rota === "/api/health") {
      enviarJson(res, 200, { ok: true, agente: AGENTE, porta: PORTA });
    } else if (req.method === "GET" && rota === "/api/demo") {
      enviarJson(res, 200, demo());
    } else if (req.method === "POST" && rota === "/api/analisar") {
      const pedacos: Buffer[] = [];
      req.on("data", (p: Buffer) => pedacos.push(p));
      req.on("end", () => {
        try {
          const entrada = JSON.parse(Buffer.concat(pedacos).toString("utf-8")) as Entrada;
          enviarJson(res, 200, analisar(entrada));
        } catch (erro) {
          enviarJson(res, 400, { erro: `JSON inválido: ${(erro as Error).message}` });
        }
      });
    } else if (req.method === "GET" && (rota === "/" || rota === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PAGINA);
    } else {
      enviarJson(res, 404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(porta: number = PORTA): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 240 Podcasts em Grupo em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
