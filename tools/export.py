import os,glob,sys
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
O='/home/claude/easy-envelopes/static/art/';import shutil;shutil.rmtree(O,1);os.makedirs(O+'t',exist_ok=True)
def one(a):
    f,w,q,tw=a;n={'p':'','s':'s-','w':'w-'}[f[0]]+os.path.basename(f)[:-4];im=Image.open(f)
    for d,W,Q in ((O,w,q),(O+'t/',tw,66)):
        r=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS);r.save(f'{d}{n}.webp',quality=Q,alpha_quality=80,method=6)
js=[(f,800,80,230) for f in glob.glob('p/*.png')]+[(f,1000,80,260) for f in glob.glob('s/*.png')]+[(f,760 if '/v-' in f else 340 if '/side-' in f else 620,72,100 if 'side-' in f else 230) for f in glob.glob('w/*.png')]
with ProcessPoolExecutor(2) as e:list(e.map(one,js,chunksize=8))
sz=lambda g:sum(map(os.path.getsize,glob.glob(g)))/1e6
print(len(js),sz(O+'*.webp'),sz(O+'t/*.webp'))
