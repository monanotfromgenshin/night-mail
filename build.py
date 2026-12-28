"""Bundle the game into a portable HTML. Requires only Python 3."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent

def read(name):
    return (root / name).read_text(encoding="utf-8-sig")

def stylesheet():
    css = read("night.css")
    licenses = []
    for name in ("GolosText", "Lora"):
        path = f"fonts/{name}.ttf"
        assert path in css
        data = base64.b64encode((root / path).read_bytes()).decode("ascii")
        css = css.replace(path, "data:font/ttf;base64," + data)
        licenses.append(name + "\n" + read(f"fonts/{name}-OFL.txt"))
    return ("<style>\n" + css + "</style>\n" +
            '<script type="text/plain" id="font-licenses">\n' +
            "\n\n".join(licenses) + "\n</script>")

def inline_script(match):
    name = match[1]
    src = read(name)
    if name == "sound.js":
        tracks = {p.stem: "data:audio/mpeg;base64," +
                  base64.b64encode(p.read_bytes()).decode("ascii")
                  for p in (root / "audio").glob("*.mp3")}
        assert set(tracks) == {"jazz", "lofi", "ambient", "waves"}
        assert "new Audio('audio/'+name+'.mp3')" in src
        src = src.replace("new Audio('audio/'+name+'.mp3')", "new Audio(tracksEmbedded[name])")
        src += "\nconst tracksEmbedded=" + json.dumps(tracks) + ";\n"
    return "<script>\n" + src + "\n</script>"

html = read("index.html")
html = html.replace('<link rel="stylesheet" href="night.css">', stylesheet())
html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
assert "<script src=" not in html and "audio/" + "'+" not in html
assert 'url("fonts/' not in html and html.count("data:font/ttf;base64,") == 2
out = root / "Ночная почта.html"
out.write_text(html, encoding="utf-8")
print(out.name, out.stat().st_size, "bytes")
