from pathlib import Path
from base64 import b64encode
src=Path(__file__).resolve().parent/'src'
def data(f):return b64encode((src/f).read_bytes()).decode()
fonts=''.join("@font-face{font-family:%s;font-weight:%s;src:url(data:font/ttf;base64,%s)}"%(a,b,data('font%d.ttf'%i)) for a,b,i in [('Lora',600,2),('Manrope',400,3),('Manrope',600,5),('Manrope',800,7)])
s=(src/'base.html').read_text()
for k in ['home.html','habitats.html','flora.html','health.html','style.css','mobile.css','app.js','diary.js','lora.txt','manrope.txt']:
 s=s.replace('@@'+k,(src/k).read_text())
s=s.replace('@@fonts',fonts)
for k in ['tank','gecko','trio-lg','duo-lg']:s=s.replace('@@'+k,'data:image/jpeg;base64,'+data(k+'.jpg'))
assert '@@' not in s
(src.parent/'docs/index.html').write_text(s)
