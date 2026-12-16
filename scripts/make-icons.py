import os
from PIL import Image

src = "assets/icon.jpg" if os.path.exists("assets/icon.jpg") else "assets/icon.png"
res_dir = "android/app/src/main/res"

def make_square(im, size, pad_ratio=1.0):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 255))
    copy = im.copy()
    target = int(size * pad_ratio)
    copy.thumbnail((target, target), Image.LANCZOS)
    canvas.paste(copy, ((size - copy.width) // 2, (size - copy.height) // 2), copy)
    return canvas

if os.path.exists(src):
    base = Image.open(src).convert("RGBA")
    os.makedirs("www", exist_ok=True)
    make_square(base, 256, 0.96).save("www/logo.png")

    if os.path.isdir(res_dir):
        densities = {
            "mipmap-mdpi": (48, 108),
            "mipmap-hdpi": (72, 162),
            "mipmap-xhdpi": (96, 216),
            "mipmap-xxhdpi": (144, 324),
            "mipmap-xxxhdpi": (192, 432),
        }
        for folder, (icon_px, fg_px) in densities.items():
            path = os.path.join(res_dir, folder)
            os.makedirs(path, exist_ok=True)
            make_square(base, icon_px, 0.96).save(os.path.join(path, "ic_launcher.png"))
            make_square(base, icon_px, 0.96).save(os.path.join(path, "ic_launcher_round.png"))
            make_square(base, fg_px, 0.68).save(os.path.join(path, "ic_launcher_foreground.png"))

        bg_xml = os.path.join(res_dir, "values", "ic_launcher_background.xml")
        os.makedirs(os.path.dirname(bg_xml), exist_ok=True)
        with open(bg_xml, "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#000000</color>\n</resources>\n')

        for root, _, files in os.walk(res_dir):
            for fn in files:
                if fn == "splash.png":
                    sp_path = os.path.join(root, fn)
                    with Image.open(sp_path) as old:
                        w, h = old.size
                    sp = Image.new("RGBA", (w, h), (0, 0, 0, 255))
                    logo_sp = base.copy()
                    side = int(min(w, h) * 0.55)
                    logo_sp.thumbnail((side, side), Image.LANCZOS)
                    sp.paste(logo_sp, ((w - logo_sp.width) // 2, (h - logo_sp.height) // 2), logo_sp)
                    sp.save(sp_path)

if os.path.isdir(res_dir):
    xml_dir = os.path.join(res_dir, "xml")
    os.makedirs(xml_dir, exist_ok=True)
    with open(os.path.join(xml_dir, "network_security_config.xml"), "w", encoding="utf-8") as f:
        f.write(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<network-security-config>\n'
            '    <base-config cleartextTrafficPermitted="true">\n'
            '        <trust-anchors><certificates src="system" /></trust-anchors>\n'
            '    </base-config>\n'
            '</network-security-config>\n'
        )

manifest = "android/app/src/main/AndroidManifest.xml"
if os.path.exists(manifest):
    with open(manifest, "r", encoding="utf-8") as f:
        xml = f.read()
    if "usesCleartextTraffic" not in xml:
        xml = xml.replace("<application", '<application android:usesCleartextTraffic="true"', 1)
    if "networkSecurityConfig" not in xml:
        xml = xml.replace("<application", '<application android:networkSecurityConfig="@xml/network_security_config"', 1)
    for perm in [
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
        "android.permission.RECORD_AUDIO",
        "android.permission.MODIFY_AUDIO_SETTINGS",
    ]:
        if perm not in xml:
            xml = xml.replace("</manifest>", f'    <uses-permission android:name="{perm}" />\n</manifest>')
    if "android.speech.RecognitionService" not in xml:
        queries = (
            '    <queries>\n'
            '        <intent>\n'
            '            <action android:name="android.speech.RecognitionService" />\n'
            '        </intent>\n'
            '    </queries>\n'
        )
        xml = xml.replace("</manifest>", queries + "</manifest>")
    with open(manifest, "w", encoding="utf-8") as f:
        f.write(xml)
    print("Manifest, Reconhecimento de Voz e Icones configurados!")
