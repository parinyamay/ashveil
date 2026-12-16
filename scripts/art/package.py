"""Package the production atlases with a browser viewer and a machine-readable manifest."""
import base64
import json
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[2]
dist = root / 'ashveil' / 'dist'
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent
sheets = json.loads(subprocess.check_output(
    ['node', '-p', "JSON.stringify(require('./sprites.js').sheets)"], cwd=dist))
gallery = Path(__file__).with_name('gallery.html').read_text(encoding='utf-8')
gallery = gallery.replace('@SHEETS@', json.dumps(sheets))
# Replay full light and heavy chains through the simulation so preview timings match each weapon.
combos = subprocess.check_output(['node', '-e', """
const C=require('./core.js'),Sprites=require('./sprites.js'),clips={};
for(const weapon of Object.keys(C.weapons))for(const [kind,length] of Object.entries(C.chains)){
 const key=kind==='attack'?weapon:weapon+'-heavy';
 const s=C.newRun(1,weapon),p=s.player,frames=clips[key]=[];
 let sawFinisher=false;
 s.enemies=[];
 do{
  C.step(s,1/60,{[kind]:!frames.length || (p.elapsed===1/60 && p.combo<length)});
  if(p.combo===length&&p.struck)sawFinisher=true;
  const {row,index}=Sprites.frame(p,s.time);
  frames.push([row,index]);
 }while(p.action===kind);
 if(!sawFinisher)throw Error('Incomplete combo '+key);
}
console.log(JSON.stringify(clips));
"""], cwd=dist, text=True)
gallery = gallery.replace('@COMBOS@', combos.strip())
gallery = gallery.replace('@ROWS@', str(sum(len(s['rows']) for s in sheets.values())))
gallery = gallery.replace('@FRAMES@', f"{sum(len(s['rows']) * s['count'] for s in sheets.values()):,}")
data = {}
with ZipFile(out / 'ASHVEIL-sprites.zip', 'w', ZIP_DEFLATED) as archive:
    for kind, sheet in sheets.items():
        png = dist / sheet['file']
        archive.write(png, png.name)
        data[kind] = 'data:image/png;base64,' + base64.b64encode(png.read_bytes()).decode()
    archive.writestr('index.html', gallery.replace('@SOURCES@', '{}'))
    archive.writestr('manifest.json', json.dumps(sheets, indent=2))
    archive.write(dist / 'sprites.js', 'sprites.js')
    archive.writestr('README.txt', """ASHVEIL • Character in Motion
แตก ZIP แล้วเปิด index.html เลือกตัวละครและท่า หยุดภาพหรือเลื่อนดูทีละเฟรมได้
สไปรต์หันขวา พื้นหลังโปร่งใส จุดยึดอยู่ที่เท้า ใช้พิกัด x และ y ใน manifest.json
PNG sheets use RGBA. Each row is one clip. Frames advance from left to right.
Source rectangle = [frame * width, row * height, width, height].
Place each tile at [-x, -y] relative to the actor's foot pivot. Mirror to face left.
II- identifies the second boss phase. Windup and attack are separate tracks.
Kael attack, attack2, attack3 and attack4 form a light combo. For the first
three, frame 20 (zero-based) joins the next row. Frames 21-25 return to idle.
The same rule applies to heavy and heavy2. Heavy3 includes its own wind-up.
The game samples the armour and cloth rig directly during attacks.
Idle, run and greet loop. Combat clips follow normalized gameplay time.
Use sprites.js for the runtime row lookup and timing. The viewer loops all rows
for inspection. Single attacks in the viewer use a slower preview speed.
""")
(out / 'sprites.html').write_text(gallery.replace('@SOURCES@', json.dumps(data)), encoding='utf-8')
