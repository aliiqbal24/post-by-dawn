from pathlib import Path
import re,base64,json,shutil
def enc(path):
 return base64.b64encode(path.read_bytes()).decode('ascii')
a=Path('.');o=Path('release');o.mkdir(exist_ok=True)
doc=(a/'index.html').read_text()
css=(a/'style.css').read_text()
for f in sorted((a/'fonts').glob('*.ttf')):
 css=css.replace('url(fonts/'+f.name+')','url(data:font/ttf;base64,'+enc(f)+')')
doc=doc.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for s in ('flight','letter','art','game'):
 doc=doc.replace(f'<script src="{s}.js"></script>',f'<script id="src-{s}">\n'+(a/(s+'.js')).read_text()+'</script>')
doc=doc.replace('<script id="src-letter">','<script>window.TRACK='+json.dumps([enc(a/f) for f in ['dawn.mp3','brush.wav','pearl0.wav','pearl1.wav','pearl2.wav','pearl3.wav']])+'</script>\n<script id="src-letter">',1)
doc=doc.replace('</head>','<script type="text/plain" id="licenses">'+'\n\n'.join(f.read_text() for f in sorted((a/'fonts').glob('*.txt')))+'</script>\n</head>')
(o/'index.html').write_text(doc)
print('Offline game built',len(doc),'bytes')
