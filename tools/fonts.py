# small web copies of the lettering used on cards
from fontTools import subset
import sys
D='/mnt/skills/examples/canvas-design/canvas-fonts/';G='/usr/share/fonts/truetype/google-fonts/ofl/'
F={'8':'font/handb.ttf','9':'font/hand.ttf','a':D+'YoungSerif-Regular.ttf','b':G+'cardo/Cardo-Bold.ttf','c':G+'cardo/Cardo-Regular.ttf','d':D+'InstrumentSerif-Italic.ttf','e':D+'NothingYouCouldDo-Regular.ttf'}
import os
for k,f in F.items():
    o=subset.Options();o.flavor='woff';o.layout_features=['*'] if k in '89' else ['kern','liga','calt','lnum'];o.name_IDs=['*'];s=subset.Subsetter(o);t=subset.load_font(f,o)
    s.populate(unicodes=list(range(32,127))+list(range(0xa0,0x100))+[0x2018,0x2019,0x201c,0x201d,0x2013,0x2014,0x2026,0x2022,0x2713]);s.subset(t);p=f'/home/claude/easy-envelopes/src/font{k}.woff';subset.save_font(t,p,o);cm=t.getBestCmap();print(k,os.path.getsize(p),[hex(u) for u in (0x2018,0x2019,0x201c,0x201d,0xbd,0xa2,0xe9) if u not in cm])
