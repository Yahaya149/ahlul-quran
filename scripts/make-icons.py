import os
from PIL import Image

src = "assets/icon.jpg" if os.path.exists("assets/icon.jpg") else "assets/icon.png"
if not os.path.exists(src):
    print("Nenhuma imagem encontrada em assets/icon.jpg")
    raise SystemExit(0)

# Ícone principal 1024x1024
size = 1024
img = Image.open(src).convert("RGBA")
bg = Image.new("RGBA", (size, size), (0, 0, 0, 255))
img.thumbnail((size, size), Image.LANCZOS)
bg.paste(img, ((size - img.width) // 2, (size - img.height) // 2), img)
bg.save("assets/icon-only.png")

# Logo leve para o cabeçalho interno do app
logo_small = bg.copy()
logo_small.thumbnail((192, 192), Image.LANCZOS)
logo_small.save("www/logo.png")

# Foreground do ícone adaptativo (com margem de segurança para não cortar nas bordas redondas)
fg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
img_fg = Image.open(src).convert("RGBA")
img_fg.thumbnail((720, 720), Image.LANCZOS)
fg.paste(img_fg, ((size - img_fg.width) // 2, (size - img_fg.height) // 2), img_fg)
fg.save("assets/icon-foreground.png")

# Fundo preto puro para o ícone adaptativo
Image.new("RGBA", (size, size), (0, 0, 0, 255)).save("assets/icon-background.png")

# Tela de abertura (Splash Screen) 2732x2732
sp = Image.new("RGBA", (2732, 2732), (0, 0, 0, 255))
img_sp = Image.open(src).convert("RGBA")
img_sp.thumbnail((1200, 1200), Image.LANCZOS)
sp.paste(img_sp, ((2732 - img_sp.width) // 2, (2732 - img_sp.height) // 2), img_sp)
sp.save("assets/splash.png")
sp.save("assets/splash-dark.png")
print("Icones e splash gerados com sucesso!")
