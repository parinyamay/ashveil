"""Render a self-contained A/B player with both shipped Web Audio engines."""
from pathlib import Path
import sys
here = Path(__file__).resolve().parents[1]
html = Path(__file__).with_name('audition.html').read_text()
for tag, src in [('A', Path(sys.argv[1])), ('B', here/'ashveil/dist/music.js')]:
    html = html.replace('/* engine '+tag+' */', src.read_text())
Path(sys.argv[2]).write_text(html)
