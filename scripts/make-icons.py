import os
from PIL import Image, ImageDraw

src = "assets/icon.jpg" if os.path.exists("assets/icon.jpg") else "assets/icon.png"
res_dir = "android/app/src/main/res"

def make_square(im, size, pad_ratio=1.0):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 255))
    copy = im.copy()
    target = int(size * pad_ratio)
    copy.thumbnail((target, target), Image.LANCZOS)
    canvas.paste(copy, ((size - copy.width) // 2, (size - copy.height) // 2), copy)
    return canvas

def make_fallback_islamic_icon():
    im = Image.new("RGBA", (512, 512), (0, 0, 0, 255))
    d = ImageDraw.Draw(im)
    d.ellipse((76, 76, 436, 436), fill=(245, 180, 35, 255))
    d.ellipse((146, 56, 476, 386), fill=(0, 0, 0, 255))
    return im

base = Image.open(src).convert("RGBA") if os.path.exists(src) else make_fallback_islamic_icon()
os.makedirs("www", exist_ok=True)
make_square(base, 256, 0.96).save("www/logo.png")

if os.path.isdir(res_dir):
    for old_vec in [
        os.path.join(res_dir, "drawable", "ic_launcher_foreground.xml"),
        os.path.join(res_dir, "drawable-v24", "ic_launcher_foreground.xml"),
        os.path.join(res_dir, "drawable", "ic_launcher_background.xml"),
    ]:
        if os.path.exists(old_vec):
            os.remove(old_vec)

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
        make_square(base, fg_px, 0.72).save(os.path.join(path, "ic_launcher_foreground.png"))

    bg_xml = os.path.join(res_dir, "values", "ic_launcher_background.xml")
    os.makedirs(os.path.dirname(bg_xml), exist_ok=True)
    with open(bg_xml, "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#000000</color>\n</resources>\n')

    anydpi = os.path.join(res_dir, "mipmap-anydpi-v26")
    os.makedirs(anydpi, exist_ok=True)
    adaptive_xml = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '    <background android:drawable="@color/ic_launcher_background"/>\n'
        '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
        '</adaptive-icon>\n'
    )
    for fn in ["ic_launcher.xml", "ic_launcher_round.xml"]:
        with open(os.path.join(anydpi, fn), "w", encoding="utf-8") as f:
            f.write(adaptive_xml)

    for root, _, files in os.walk(res_dir):
        for fn in files:
            if fn == "splash.png":
                sp_path = os.path.join(root, fn)
                with Image.open(sp_path) as old:
                    w, h = old.size
                sp = Image.new("RGBA", (w, h), (0, 0, 0, 255))
                logo_sp = base.copy()
                side = int(min(w, h) * 0.56)
                logo_sp.thumbnail((side, side), Image.LANCZOS)
                sp.paste(logo_sp, ((w - logo_sp.width) // 2, (h - logo_sp.height) // 2), logo_sp)
                sp.save(sp_path)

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
    perms = [
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE",
        "android.permission.RECORD_AUDIO",
        "android.permission.MODIFY_AUDIO_SETTINGS",
        "android.permission.CAMERA",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.READ_MEDIA_IMAGES",
        "android.permission.READ_MEDIA_VIDEO"
    ]
    for perm in perms:
        if perm not in xml:
            xml = xml.replace("</manifest>", f'    <uses-permission android:name="{perm}" />\n</manifest>')
    if "android.speech.RecognitionService" not in xml:
        xml = xml.replace(
            "</manifest>",
            '    <queries><intent><action android:name="android.speech.RecognitionService" /></intent></queries>\n</manifest>'
        )
    with open(manifest, "w", encoding="utf-8") as f:
        f.write(xml)

java_root = "android/app/src/main/java"
if os.path.isdir(java_root):
    for root, _, files in os.walk(java_root):
        for fn in files:
            if fn == "MainActivity.java":
                mpath = os.path.join(root, fn)
                with open(mpath, "r", encoding="utf-8") as f:
                    orig = f.read()
                pkg_line = next((ln for ln in orig.splitlines() if ln.startswith("package ")), "package com.yayzy.ahlulquran;")
                main_java = f"""{pkg_line}

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;

public class MainActivity extends BridgeActivity {{

    public class NativeSecurityBridge {{
        @JavascriptInterface
        public void setSecure(final boolean enable) {{
            runOnUiThread(() -> {{
                if (enable) {{
                    getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                }} else {{
                    getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
                }}
            }});
        }}
    }}

    @Override
    public void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);
        String[] reqPerms = new String[]{{
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.ACCESS_FINE_LOCATION
        }};
        boolean needReq = false;
        for (String p : reqPerms) {{
            if (ContextCompat.checkSelfPermission(this, p) != PackageManager.PERMISSION_GRANTED) {{
                needReq = true;
            }}
        }}
        if (needReq) {{
            ActivityCompat.requestPermissions(this, reqPerms, 1009);
        }}
        if (getBridge() != null && getBridge().getWebView() != null) {{
            getBridge().getWebView().addJavascriptInterface(new NativeSecurityBridge(), "AhlulNative");
            getBridge().getWebView().setWebChromeClient(new BridgeWebChromeClient(getBridge()) {{
                @Override
                public void onPermissionRequest(final PermissionRequest request) {{
                    runOnUiThread(() -> request.grant(request.getResources()));
                }}
                @Override
                public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {{
                    callback.invoke(origin, true, false);
                }}
            }});
        }}
    }}
}}
"""
                with open(mpath, "w", encoding="utf-8") as f:
                    f.write(main_java)
                print("MainActivity.java atualizado com FLAG_SECURE e WebRTC!")
