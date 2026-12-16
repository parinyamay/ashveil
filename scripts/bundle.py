"""Build a self-contained game. Requires only Python 3."""
import base64
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root / 'ashveil' / 'dist'
target = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / 'ASHVEIL-v4.2.1.html'
html = (src / 'index.html').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="style.css">',
                    '<style>' + (src / 'style.css').read_text(encoding='utf-8') + '</style>')
def inline(match):
    js = (src / match[1]).read_text(encoding='utf-8')
    assert '</script' not in js.lower()
    return '<script>\n' + js + '\n</script>'

html = re.sub(r'<script src="([\w.-]+\.js)"></script>', inline, html)
for path in src.glob('*.png'):
    html = html.replace(path.name, 'data:image/png;base64,' + base64.b64encode(path.read_bytes()).decode())
assert '<script src=' not in html and 'rel="stylesheet"' not in html
target.write_text(html, encoding='utf-8')
print(target, target.stat().st_size)
