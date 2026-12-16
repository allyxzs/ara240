// Núcleo do ARA 240 — Podcasts em Grupo: pauta, gravação e publicação
// colaborativa, 100% local. Monta a pauta por blocos com tempos e
// timecodes, mede o equilíbrio de falas entre participantes, gera a
// descrição do episódio com capítulos e confere o checklist de
// publicação. Nada é publicado nem enviado: subir o episódio é ação do
// grupo, na plataforma que ele escolher.

export const VERSAO = "1.0.0";
export const AGENTE = "ara240";
export const PORTA = 2400;

export interface Bloco {
  titulo: string;
  minutos: number;
  responsavel: string;
  tipo: string; // abertura | conversa | entrevista | quadro | encerramento
}

export interface Entrada {
  podcast: string;
  episodio: string;
  participantes: string[];
  blocos: Bloco[];
  gravacao?: { data?: string; local?: string; backup?: boolean };
  publicacao?: {
    capa?: boolean;
    descricao_revisada?: boolean;
    transcricao?: boolean;
    direitos_musica?: boolean;
    link_plataforma?: string;
  };
}

export interface BlocoPauta extends Bloco {
  inicio: string; // timecode MM:SS
  fim: string;
}

export interface Resultado {
  agente: string;
  podcast: string;
  episodio: string;
  pauta: BlocoPauta[];
  duracao_minutos: number;
  duracao: string;
  falas: { participante: string; minutos: number; percentual: number }[];
  alertas: string[];
  checklist: { item: string; ok: boolean; detalhe: string }[];
  descricao: string;
  veredito: string;
  ressalva: string;
}

const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;
const RE_TELEFONE = /(?:\(?\d{2}\)?\s?)?9?\d{4}[-.\s]?\d{4}/g;
const RE_SEGREDO = /\b(token|senha|api[_-]?key)\s*[:=]\s*\S+/gi;

/** Mascara e-mail, telefone e segredo; nunca ecoa por inteiro. */
export function mascarar(texto: string): string {
  return texto
    .replace(RE_SEGREDO, "$1=•••")
    .replace(RE_EMAIL, (e) => `${e[0]}•••@${e.split("@")[1]}`)
    .replace(RE_TELEFONE, (t) =>
      t.replace(/\D/g, "").length >= 10 ? `•••${t.slice(-2)}` : t,
    );
}

export function timecode(minutos: number): string {
  const totalSegundos = Math.round(minutos * 60);
  const m = Math.floor(totalSegundos / 60);
  const s = totalSegundos % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function analisar(entrada: Entrada): Resultado {
  if (!entrada.blocos?.length) {
    throw new Error("a pauta precisa de pelo menos um bloco");
  }
  const alertas: string[] = [];
  let acumulado = 0;
  const pauta: BlocoPauta[] = entrada.blocos.map((bloco) => {
    if (!(bloco.minutos > 0)) {
      throw new Error(`bloco "${bloco.titulo}" sem duração positiva`);
    }
    const item: BlocoPauta = {
      titulo: mascarar(bloco.titulo),
      minutos: bloco.minutos,
      responsavel: mascarar(bloco.responsavel ?? ""),
      tipo: bloco.tipo ?? "conversa",
      inicio: timecode(acumulado),
      fim: timecode(acumulado + bloco.minutos),
    };
    acumulado += bloco.minutos;
    if (!item.responsavel.trim()) {
      alertas.push(`bloco "${item.titulo}" sem responsável definido`);
    }
    if (bloco.minutos > 20) {
      alertas.push(
        `bloco "${item.titulo}" com ${bloco.minutos} min — considere dividir em dois`,
      );
    }
    return item;
  });

  const participantes = entrada.participantes?.length
    ? entrada.participantes
    : [...new Set(pauta.map((b) => b.responsavel).filter(Boolean))];
  const falas = participantes
    .map((participante) => {
      const minutos = pauta
        .filter((b) => b.responsavel === mascarar(participante))
        .reduce((soma, b) => soma + b.minutos, 0);
      return {
        participante: mascarar(participante),
        minutos,
        percentual: Math.round((1000 * minutos) / acumulado) / 10,
      };
    })
    .sort((a, b) => b.minutos - a.minutos);
  for (const fala of falas) {
    if (fala.minutos === 0) {
      alertas.push(`${fala.participante} está no grupo mas não conduz nenhum bloco`);
    } else if (fala.percentual > 60 && participantes.length > 1) {
      alertas.push(
        `${fala.participante} conduz ${fala.percentual}% do episódio — redistribua os blocos`,
      );
    }
  }
  if (!pauta.some((b) => b.tipo === "abertura")) {
    alertas.push("pauta sem bloco de abertura (vinheta + apresentação)");
  }
  if (!pauta.some((b) => b.tipo === "encerramento")) {
    alertas.push("pauta sem bloco de encerramento (recados + despedida)");
  }
  if (acumulado > 90) {
    alertas.push(`episódio com ${acumulado} min — acima de 90 min a retenção cai`);
  }

  const pub = entrada.publicacao ?? {};
  const checklist = [
    {
      item: "Gravação com backup",
      ok: entrada.gravacao?.backup === true,
      detalhe: "Salve uma cópia da gravação bruta antes de editar.",
    },
    {
      item: "Capa do episódio pronta",
      ok: pub.capa === true,
      detalhe: "Prepare a capa quadrada do episódio.",
    },
    {
      item: "Descrição revisada",
      ok: pub.descricao_revisada === true,
      detalhe: "Revise a descrição gerada (capítulos inclusos).",
    },
    {
      item: "Transcrição ou resumo acessível",
      ok: pub.transcricao === true,
      detalhe: "Transcrição ajuda quem não pode ouvir e melhora a busca.",
    },
    {
      item: "Direitos da música/vinheta conferidos",
      ok: pub.direitos_musica === true,
      detalhe: "Use música livre ou licenciada; confira antes de subir.",
    },
    {
      item: "Todos os blocos têm responsável",
      ok: pauta.every((b) => b.responsavel.trim() !== ""),
      detalhe: "Defina quem conduz cada bloco.",
    },
  ];

  const capitulos = pauta
    .map((b) => `${b.inicio} ${b.titulo} (${b.responsavel || "a definir"})`)
    .join("\n");
  const descricao =
    `${mascarar(entrada.episodio)} — ${mascarar(entrada.podcast)}\n` +
    `Com ${falas.map((f) => f.participante).join(", ")}. Duração: ${timecode(acumulado)}.\n\n` +
    `Capítulos:\n${capitulos}`;

  const prontos = checklist.filter((i) => i.ok).length;
  const veredito =
    prontos === checklist.length && alertas.length === 0
      ? "pronto para gravar e publicar"
      : prontos >= checklist.length - 2
        ? "quase lá: revisar pendências"
        : "pauta em construção";

  return {
    agente: AGENTE,
    podcast: mascarar(entrada.podcast),
    episodio: mascarar(entrada.episodio),
    pauta,
    duracao_minutos: acumulado,
    duracao: timecode(acumulado),
    falas,
    alertas,
    checklist,
    descricao,
    veredito,
    ressalva:
      "Produção colaborativa local: confira direitos de música e imagem, " +
      "combine com o grupo quem edita e quem publica, e nunca compartilhe " +
      "senhas/tokens das plataformas — cada um entra com a própria conta.",
  };
}

export function demo(): Resultado {
  return analisar({
    podcast: "Papo de Varanda (fictício)",
    episodio: "Ep. 12 — A feira livre do bairro",
    participantes: ["Lia", "Marcos", "Tereza"],
    blocos: [
      { titulo: "Vinheta e abertura", minutos: 2, responsavel: "Lia", tipo: "abertura" },
      { titulo: "História da feira: como tudo começou", minutos: 12, responsavel: "Tereza", tipo: "conversa" },
      { titulo: "Entrevista com a feirante mais antiga", minutos: 18, responsavel: "Marcos", tipo: "entrevista" },
      { titulo: "Quadro: preços da semana", minutos: 8, responsavel: "Lia", tipo: "quadro" },
      { titulo: "Histórias de quem acorda às 4h", minutos: 14, responsavel: "Tereza", tipo: "conversa" },
      { titulo: "Recados e encerramento", minutos: 4, responsavel: "Marcos", tipo: "encerramento" },
    ],
    gravacao: { data: "2026-12-20", local: "casa da Lia (fictício)", backup: true },
    publicacao: {
      capa: true,
      descricao_revisada: true,
      transcricao: false,
      direitos_musica: true,
    },
  });
}

export function resumo(r: Resultado): string {
  const linhas = [
    `${r.podcast} · ${r.episodio}`,
    `Duração total: ${r.duracao} (${r.duracao_minutos} min)`,
    "Pauta por blocos:",
    ...r.pauta.map(
      (b) =>
        `  ${b.inicio}–${b.fim} ${b.titulo} (${b.responsavel || "a definir"}, ${b.minutos} min)`,
    ),
    "Equilíbrio de falas: " +
      r.falas
        .map((f) => `${f.participante} ${f.minutos} min (${f.percentual}%)`)
        .join(" · "),
  ];
  if (r.alertas.length === 0) {
    linhas.push("Alertas: nenhum");
  } else {
    linhas.push("Alertas:");
    linhas.push(...r.alertas.map((a) => `  ⚠ ${a}`));
  }
  linhas.push("Checklist de gravação e publicação:");
  linhas.push(
    ...r.checklist.map(
      (i) => `  ${i.ok ? "✓" : "✗"} ${i.item}${i.ok ? "" : ` — ${i.detalhe}`}`,
    ),
  );
  linhas.push(`Veredito: ${r.veredito}`);
  linhas.push("Descrição gerada:");
  linhas.push(r.descricao.split("\n").map((l) => `  ${l}`).join("\n"));
  linhas.push(`Ressalva: ${r.ressalva}`);
  return linhas.join("\n");
}
