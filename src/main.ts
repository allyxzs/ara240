// CLI do ARA 240: demo, analisar, grafico, serve, --version.

import { readFileSync, writeFileSync } from "node:fs";
import { VERSAO, analisar, demo, resumo, type Entrada } from "./podcast.ts";
import { graficoSvg } from "./grafico.ts";
import { servir } from "./servidor.ts";

const AJUDA = `ARA 240 · Podcasts em Grupo — pauta, gravação e publicação colaborativa, local e privada.

Uso:
  ara240 demo                     episódio fictício analisado (offline)
  ara240 analisar <arquivo.json>  analisa pauta, falas e checklist
  ara240 grafico [saida.svg]      gráfico SVG determinístico da demo
  ara240 serve                    página em http://127.0.0.1:2400
  ara240 --version
`;

const [comando, argumento] = process.argv.slice(2);

switch (comando) {
  case undefined:
  case "-h":
  case "--help":
  case "ajuda":
    process.stdout.write(AJUDA);
    break;
  case "--version":
    console.log(`ara240 ${VERSAO}`);
    break;
  case "demo":
    console.log(resumo(demo()));
    break;
  case "analisar": {
    if (!argumento) {
      console.error("uso: ara240 analisar <arquivo.json>");
      process.exit(2);
    }
    try {
      const entrada = JSON.parse(readFileSync(argumento, "utf-8")) as Entrada;
      console.log(resumo(analisar(entrada)));
    } catch (erro) {
      console.error(`erro: ${(erro as Error).message}`);
      process.exit(1);
    }
    break;
  }
  case "grafico": {
    const svg = graficoSvg();
    if (argumento) {
      writeFileSync(argumento, svg);
      console.log(`gráfico escrito em ${argumento}`);
    } else {
      process.stdout.write(svg);
    }
    break;
  }
  case "serve":
    servir();
    break;
  default:
    console.error(`comando desconhecido: ${comando}\n${AJUDA}`);
    process.exit(2);
}
