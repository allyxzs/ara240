# ARA 240 · Podcasts em Grupo

![Demo do ARA 240](assets/demo.gif)

<img src="assets/logo.svg" width="96" align="right" alt="Logo do ARA 240">

**Pauta, gravação e publicação colaborativa: o episódio do grupo
organizado antes de apertar o REC — tudo na sua máquina.**

O ARA 240 monta a pauta do episódio por blocos com tempos e timecodes,
mede o **equilíbrio de falas** entre os participantes (quem conduz
quanto), alerta para bloco sem responsável, episódio longo demais ou
pauta sem abertura/encerramento, gera a **descrição do episódio com
capítulos** e confere o checklist de gravação e publicação (backup,
capa, transcrição, direitos da música). Ele **não publica nem envia
nada**: subir o episódio é ação do grupo, na plataforma que ele
escolher.

> **Ressalva honesta:** confira direitos de música e imagem, combine
> com o grupo quem edita e quem publica, e nunca compartilhe
> senhas/tokens das plataformas — cada um entra com a própria conta.
> Segredos e contatos na entrada são mascarados na saída.

## Exemplo (demo fictícia, saída real)

```console
$ ./bin/ara240 demo
Papo de Varanda (fictício) · Ep. 12 — A feira livre do bairro
Duração total: 58:00 (58 min)
Pauta por blocos:
  00:00–02:00 Vinheta e abertura (Lia, 2 min)
  02:00–14:00 História da feira: como tudo começou (Tereza, 12 min)
  14:00–32:00 Entrevista com a feirante mais antiga (Marcos, 18 min)
  32:00–40:00 Quadro: preços da semana (Lia, 8 min)
  40:00–54:00 Histórias de quem acorda às 4h (Tereza, 14 min)
  54:00–58:00 Recados e encerramento (Marcos, 4 min)
Equilíbrio de falas: Tereza 26 min (44.8%) · Marcos 22 min (37.9%) · Lia 10 min (17.2%)
Alertas: nenhum
Checklist de gravação e publicação:
  ✓ Gravação com backup
  ✓ Capa do episódio pronta
  ✓ Descrição revisada
  ✗ Transcrição ou resumo acessível — Transcrição ajuda quem não pode ouvir e melhora a busca.
  ✓ Direitos da música/vinheta conferidos
  ✓ Todos os blocos têm responsável
Veredito: quase lá: revisar pendências
```

![Print da interface](assets/print.png)

![Gráfico da pauta por blocos](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo, zero dependências).

```console
./bin/ara240 demo                              # episódio fictício analisado
./bin/ara240 analisar exemplo/pauta-exemplo.json
./bin/ara240 grafico assets/grafico.svg        # gráfico SVG determinístico
./bin/ara240 serve                             # http://127.0.0.1:2400
make check                                     # testes + gráfico byte a byte
```

O JSON de entrada tem `podcast`, `episodio`, `participantes`,
`blocos` (lista de `{titulo, minutos, responsavel, tipo}`),
`gravacao` e `publicacao` — veja `exemplo/pauta-exemplo.json`.

## Interface

Roxo vidro com forma de onda animada gerada dos blocos da pauta,
duração gigante, pauta com timecodes e chip colorido por participante,
barras de equilíbrio de falas e checklist ao lado. Dá para colar o
JSON de outra pauta e analisar na hora, sem sair da máquina.

## API local

| Rota | O que faz |
| --- | --- |
| `GET /api/health` | `{"ok": true, "agente": "ara240", "porta": 2400}` |
| `GET /api/demo` | análise completa do episódio fictício |
| `POST /api/analisar` | analisa o JSON enviado e devolve o resultado |

## Testes

```console
node --test tests/*.test.ts
```

Cobrem duração/timecodes, equilíbrio de falas, alertas de pauta,
descrição com capítulos, mascaramento, gráfico determinístico e o
servidor (health/demo/POST/página).

## Privacidade

Local e privado: servidor só em `127.0.0.1:2400`, sem rede externa,
sem CDN, sem telemetria. Podcast, episódio e participantes da demo
são fictícios.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
