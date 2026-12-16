import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analisar,
  demo,
  mascarar,
  timecode,
  type Entrada,
} from "../src/podcast.ts";
import { graficoSvg } from "../src/grafico.ts";
import { PAGINA } from "../src/pagina.ts";

test("demo: duração, timecodes e pauta", () => {
  const r = demo();
  assert.equal(r.duracao_minutos, 58);
  assert.equal(r.duracao, "58:00");
  assert.equal(r.pauta[0].inicio, "00:00");
  assert.equal(r.pauta[2].inicio, "14:00");
  assert.equal(r.pauta.at(-1)?.fim, "58:00");
});

test("demo: equilíbrio de falas", () => {
  const r = demo();
  const tereza = r.falas.find((f) => f.participante === "Tereza");
  assert.equal(tereza?.minutos, 26);
  assert.equal(tereza?.percentual, 44.8);
  assert.equal(r.alertas.length, 0);
});

test("demo: checklist só falta a transcrição", () => {
  const r = demo();
  const faltando = r.checklist.filter((i) => !i.ok);
  assert.equal(faltando.length, 1);
  assert.match(faltando[0].item, /Transcrição/);
  assert.equal(r.veredito, "quase lá: revisar pendências");
});

test("descrição gerada tem capítulos com timecode", () => {
  const r = demo();
  assert.match(r.descricao, /Capítulos:/);
  assert.match(r.descricao, /14:00 Entrevista com a feirante mais antiga \(Marcos\)/);
});

test("bloco sem responsável e participante sem bloco alertam", () => {
  const entrada: Entrada = {
    podcast: "Teste",
    episodio: "Ep. 1",
    participantes: ["Lia", "João"],
    blocos: [{ titulo: "Conversa solta", minutos: 30, responsavel: "", tipo: "conversa" }],
  };
  const r = analisar(entrada);
  assert.ok(r.alertas.some((a) => a.includes("sem responsável")));
  assert.ok(r.alertas.some((a) => a.includes("não conduz nenhum bloco")));
  assert.ok(r.alertas.some((a) => a.includes("sem bloco de abertura")));
});

test("participante dominando o episódio alerta", () => {
  const r = analisar({
    podcast: "Teste",
    episodio: "Ep. 2",
    participantes: ["Lia", "João"],
    blocos: [
      { titulo: "Abertura", minutos: 5, responsavel: "Lia", tipo: "abertura" },
      { titulo: "Monólogo", minutos: 50, responsavel: "Lia", tipo: "conversa" },
      { titulo: "Fecho", minutos: 5, responsavel: "João", tipo: "encerramento" },
    ],
  });
  assert.ok(r.alertas.some((a) => a.includes("redistribua")));
});

test("pauta vazia e bloco sem duração lançam erro", () => {
  assert.throws(() =>
    analisar({ podcast: "x", episodio: "y", participantes: [], blocos: [] }),
  );
  assert.throws(() =>
    analisar({
      podcast: "x",
      episodio: "y",
      participantes: ["Lia"],
      blocos: [{ titulo: "Zero", minutos: 0, responsavel: "Lia", tipo: "conversa" }],
    }),
  );
});

test("timecode formata minutos e segundos", () => {
  assert.equal(timecode(0), "00:00");
  assert.equal(timecode(1.5), "01:30");
  assert.equal(timecode(75), "75:00");
});

test("mascarar esconde e-mail, telefone e token", () => {
  const s = mascarar("lia@exemplo.org (11) 98765-4321 token=abc123secreto");
  assert.ok(!s.includes("lia@exemplo.org"));
  assert.ok(!s.includes("98765"));
  assert.ok(!s.includes("abc123secreto"));
});

test("gráfico e demo determinísticos", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /Podcasts em Grupo/);
  assert.equal(JSON.stringify(demo()), JSON.stringify(demo()));
});

test("página tem forma de onda e pauta", () => {
  assert.match(PAGINA, /2400/);
  assert.match(PAGINA, /Pauta por blocos/);
  assert.match(PAGINA, /onda/);
});
