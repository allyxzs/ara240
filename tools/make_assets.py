"""Gera print.png e demo.gif do ARA 240 com PIL (roxo vidro, onda)."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
os.makedirs(ASSETS, exist_ok=True)
W, H = 1200, 750
FUNDO, CARTAO, TEXTO, SUAVE = (21, 8, 38), (48, 24, 84), (246, 239, 255), (196, 168, 232)
CORES = [(103, 232, 249), (168, 85, 247), (244, 114, 182), (250, 204, 21), (74, 222, 128)]
BLOCOS = [
    ("00:00–02:00", "Vinheta e abertura", "Lia", 0),
    ("02:00–14:00", "História da feira", "Tereza", 1),
    ("14:00–32:00", "Entrevista com a feirante", "Marcos", 2),
    ("32:00–40:00", "Quadro: preços da semana", "Lia", 0),
    ("40:00–54:00", "Quem acorda às 4h", "Tereza", 1),
    ("54:00–58:00", "Recados e encerramento", "Marcos", 2),
]


def fonte(tamanho, negrito=False):
    nome = "DejaVuSans-Bold.ttf" if negrito else "DejaVuSans.ttf"
    for base in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
        caminho = base + nome
        if os.path.exists(caminho):
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def quadro(fase):
    img = Image.new("RGB", (W, H), FUNDO)
    d = ImageDraw.Draw(img)
    d.ellipse([760, -280, 1360, 300], fill=(76, 29, 149))
    d.ellipse([-260, 480, 300, 980], fill=(82, 20, 60))
    for i, rotulo in enumerate(["Episódio", "Pauta", "Gravação", "Publicação", "local · 2400"]):
        x = 48 + i * 178
        d.rounded_rectangle([x, 36, x + 162, 78], 21,
                            fill=(168, 85, 247) if i == 0 else CARTAO)
        d.text((x + 81, 57), rotulo, font=fonte(16, i == 0),
               fill=(255, 255, 255) if i == 0 else SUAVE, anchor="mm")
    d.text((48, 104), "Ep. 12 — A feira livre do bairro", font=fonte(34, True), fill=TEXTO)
    d.text((48, 150), "Papo de Varanda · pauta, gravação e publicação colaborativa",
           font=fonte(19), fill=SUAVE)
    d.rounded_rectangle([48, 192, 1152, 372], 26, fill=CARTAO)
    d.text((84, 216), "58:00", font=fonte(64, True), fill=TEXTO)
    d.text((300, 248), "quase lá: revisar pendências", font=fonte(20), fill=SUAVE)
    for i in range(72):
        x = 84 + i * 14.4
        altura = 14 + abs(math.sin(i * 0.85 + fase * 0.7)) * 62
        cor = CORES[i % len(CORES)]
        d.rounded_rectangle([x, 330 - altura / 2, x + 8, 330 + altura / 2], 4, fill=cor)
    d.rounded_rectangle([48, 396, 720, 690], 26, fill=CARTAO)
    d.text((84, 420), "PAUTA POR BLOCOS", font=fonte(16, True), fill=SUAVE)
    for i, (tempo, titulo, responsavel, cor) in enumerate(BLOCOS):
        y = 456 + i * 38
        d.text((84, y), tempo, font=fonte(16, True), fill=CORES[0])
        d.text((238, y), titulo, font=fonte(18), fill=TEXTO)
        d.rounded_rectangle([596, y - 2, 684, y + 26], 14, fill=CORES[cor])
        d.text((640, y + 12), responsavel, font=fonte(15, True),
               fill=(20, 8, 38), anchor="mm")
    d.rounded_rectangle([744, 396, 1152, 690], 26, fill=CARTAO)
    d.text((780, 420), "EQUILÍBRIO DE FALAS", font=fonte(16, True), fill=SUAVE)
    for i, (nome, pct) in enumerate([("Tereza", 44.8), ("Marcos", 37.9), ("Lia", 17.2)]):
        y = 462 + i * 64
        d.text((780, y), nome, font=fonte(18), fill=TEXTO)
        d.text((1116, y), f"{pct}%", font=fonte(18), fill=SUAVE, anchor="ra")
        d.rounded_rectangle([780, y + 28, 1116, y + 42], 7, fill=(70, 44, 110))
        d.rounded_rectangle([780, y + 28, 780 + int(336 * pct / 100), y + 42], 7,
                            fill=CORES[[1, 2, 0][i]])
    d.text((780, 660), "✓ backup · ✓ capa · ✗ transcrição", font=fonte(17), fill=TEXTO)
    return img


def main():
    quadro(0).save(os.path.join(ASSETS, "print.png"))
    quadros = [quadro(i) for i in range(10)]
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=380, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
