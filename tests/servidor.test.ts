import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

const servidor = criarServidor();
let base = "";

before(async () => {
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(() => servidor.close());

test("health responde agente e porta", async () => {
  const dados = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(dados, { ok: true, agente: "ara240", porta: 2400 });
});

test("demo e página respondem", async () => {
  const dados = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(dados.duracao, "58:00");
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /Podcasts em Grupo/);
});

test("POST /api/analisar analisa a pauta enviada", async () => {
  const resposta = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      podcast: "Clube do Livro em Áudio",
      episodio: "Ep. 3 — Contos do bairro",
      participantes: ["Lia", "João"],
      blocos: [
        { titulo: "Abertura", minutos: 3, responsavel: "Lia", tipo: "abertura" },
        { titulo: "Leitura comentada", minutos: 25, responsavel: "João", tipo: "conversa" },
        { titulo: "Encerramento", minutos: 2, responsavel: "Lia", tipo: "encerramento" },
      ],
    }),
  });
  const dados = await resposta.json();
  assert.equal(dados.duracao_minutos, 30);
  assert.equal(dados.pauta[1].inicio, "03:00");
});
