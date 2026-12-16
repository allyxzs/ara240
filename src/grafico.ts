// Gráfico SVG determinístico: pauta por blocos com timecodes.

import { demo, type Resultado } from "./podcast.ts";

function escaparXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function graficoSvg(resultado: Resultado = demo()): string {
  const cores = ["#67e8f9", "#a855f7", "#f472b6", "#facc15", "#4ade80", "#a855f7"];
  const linhas = resultado.pauta
    .map((bloco, i) => {
      const y = 150 + i * 44;
      const largura = Math.max(24, bloco.minutos * 16);
      return (
        `<text x="60" y="${y + 17}" fill="#c4a8e8" font-size="14" font-family="monospace">${bloco.inicio}</text>` +
        `<rect x="140" y="${y}" width="${largura}" height="24" rx="8" fill="${cores[i % cores.length]}"/>` +
        `<text x="${152 + largura}" y="${y + 17}" fill="#f6efff" font-size="15" font-family="sans-serif">${escaparXml(bloco.titulo)} · ${escaparXml(bloco.responsavel)}</text>`
      );
    })
    .join("\n");
  const altura = 190 + resultado.pauta.length * 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${altura}" viewBox="0 0 800 ${altura}">
<rect width="800" height="${altura}" fill="#150826"/>
<text x="60" y="56" fill="#f6efff" font-size="26" font-family="sans-serif" font-weight="bold">ARA 240 · Podcasts em Grupo</text>
<text x="60" y="86" fill="#c4a8e8" font-size="15" font-family="sans-serif">${escaparXml(resultado.episodio)} · duração ${resultado.duracao} · ${escaparXml(resultado.veredito)}</text>
<text x="60" y="122" fill="#c4a8e8" font-size="14" font-family="sans-serif">falas: ${resultado.falas.map((f) => `${escaparXml(f.participante)} ${f.percentual}%`).join(" · ")}</text>
${linhas}
<text x="60" y="${altura - 22}" fill="#8b6fb8" font-size="13" font-family="sans-serif">demo fictícia local · pauta, gravação e publicação colaborativa</text>
</svg>
`;
}
