"""Draws an original hand-lettered alphabet from pen strokes. Three versions of every letter, so repeats never match."""
import numpy as np,re,cv2,sys
from scipy import ndimage as N
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
# strokes on a grid: baseline 0, x-height 47, capitals 70, tails -20. "|" starts a new stroke
G={
'A':(56,'M4 0Q16 34 27 71Q38 36 53 -1|M12 25Q28 28 45 25'),'B':(50,'M8 70Q9 35 7 0|M6 69Q42 73 38 53Q34 39 11 38Q48 38 45 17Q42 -3 6 1'),'C':(52,'M47 58Q38 73 24 69Q4 62 5 32Q7 -2 28 -1Q42 0 49 13'),'D':(57,'M9 70Q10 34 8 1|M6 69Q53 73 52 36Q50 -2 7 1'),'E':(46,'M42 69Q24 71 9 69Q9 34 8 1Q26 -1 44 2|M9 37Q24 39 37 37'),'F':(44,'M43 70Q24 71 9 69Q9 34 8 -1|M9 36Q24 38 36 36'),'G':(58,'M49 60Q41 72 27 70Q5 65 5 33Q6 -1 30 -1Q50 1 50 31Q42 32 31 30'),'H':(58,'M9 70Q9 34 8 -1|M50 71Q49 34 51 0|M9 36Q28 38 50 36'),'I':(22,'M11 70Q12 34 11 0'),'J':(44,'M37 70Q39 34 36 16Q31 -3 17 -1Q6 1 4 14'),'K':(53,'M9 70Q9 34 8 -1|M47 69Q31 51 11 34Q32 20 50 -1'),'L':(44,'M9 70Q9 34 8 1Q26 -1 43 2'),'M':(68,'M6 0Q10 36 12 70Q24 42 34 20Q45 44 57 71Q59 34 62 0'),'N':(58,'M8 0Q9 36 9 70Q30 36 49 1Q51 36 50 71'),'O':(60,'M31 70Q5 68 5 34Q6 -1 30 -1Q56 1 55 36Q54 70 28 70'),'P':(49,'M9 70Q10 34 8 -1|M7 69Q46 74 44 51Q41 31 10 33'),'Q':(60,'M31 70Q5 68 5 34Q6 -1 30 -1Q56 1 55 36Q54 70 28 70|M35 18Q46 6 57 -8'),'R':(52,'M9 70Q10 34 8 -1|M7 69Q45 74 42 53Q39 37 11 36Q32 20 49 -1'),'S':(47,'M41 60Q34 72 22 70Q7 67 9 53Q12 41 26 37Q43 31 42 16Q40 -1 22 -1Q9 0 5 12'),'T':(50,'M3 69Q25 71 48 69|M26 69Q27 34 25 -1'),'U':(56,'M8 70Q7 34 8 22Q12 -1 28 -1Q46 0 48 24Q49 46 48 71'),'V':(54,'M4 70Q16 36 27 1Q38 36 51 71'),'W':(74,'M4 70Q11 36 19 1Q29 28 37 52Q46 28 55 1Q63 36 71 71'),'X':(53,'M6 70Q28 36 49 0|M48 71Q26 36 4 -1'),'Y':(51,'M4 70Q14 50 26 36Q38 52 48 71|M26 36Q27 18 25 -1'),'Z':(50,'M6 69Q26 70 45 69Q26 36 5 2Q26 0 47 2'),
'a':(45,'M37 40Q30 48 20 46Q5 43 5 22Q6 0 19 0Q32 2 37 22|M38 46Q36 22 39 7Q40 1 45 1'),'b':(46,'M8 71Q9 34 8 1|M9 27Q16 47 28 45Q42 42 41 22Q39 0 23 -1Q12 0 8 10'),'c':(40,'M36 38Q30 47 20 45Q5 41 5 22Q6 0 21 -1Q31 0 37 9'),'d':(46,'M37 36Q31 46 20 45Q5 42 5 21Q6 0 19 0Q32 1 37 20|M38 72Q37 34 38 0'),'e':(43,'M6 23Q22 25 38 27Q36 46 22 46Q5 44 5 22Q6 -1 23 -1Q33 0 39 8'),'f':(31,'M31 65Q23 74 17 65Q14 56 15 -1|M3 43Q15 45 28 44'),'g':(45,'M37 40Q30 47 20 45Q5 42 5 22Q6 3 19 3Q32 4 37 24|M38 46Q39 10 36 -8Q31 -23 17 -21Q9 -20 5 -12'),'h':(45,'M8 71Q9 34 8 0|M9 25Q18 47 28 45Q37 43 37 28Q37 14 38 0'),'i':(18,'M9 46Q10 22 9 0|M9 62Q10 62 10 63'),'j':(22,'M13 46Q15 10 13 -8Q9 -22 0 -20|M13 62Q14 62 14 63'),'k':(43,'M8 71Q9 34 8 0|M36 45Q24 33 10 23Q25 13 39 -1'),'l':(19,'M9 72Q10 34 9 12Q10 0 17 1'),'m':(67,'M8 46Q9 22 8 0|M9 25Q16 47 25 45Q34 43 34 26Q34 12 34 1|M34 25Q42 47 51 45Q60 43 60 27Q60 14 61 0'),'n':(45,'M8 46Q9 22 8 0|M9 25Q18 47 28 45Q37 43 37 28Q37 14 38 0'),'o':(46,'M24 46Q5 45 5 22Q6 -1 23 -1Q41 0 41 24Q41 46 21 46'),'p':(46,'M8 46Q9 10 8 -21|M9 28Q16 47 28 45Q42 42 41 22Q39 0 23 -1Q12 0 8 10'),'q':(46,'M37 38Q31 46 20 45Q5 42 5 21Q6 0 19 0Q32 1 37 20|M38 46Q39 10 38 -21'),'r':(33,'M8 46Q9 22 8 0|M9 24Q16 46 32 43'),'s':(38,'M33 38Q27 47 18 45Q7 43 8 34Q10 27 20 24Q34 20 33 11Q31 -1 17 -1Q9 0 4 8'),'t':(32,'M15 63Q14 30 15 12Q17 -2 29 2|M3 45Q16 46 29 45'),'u':(45,'M8 46Q7 22 8 14Q11 -1 21 0Q34 2 37 24|M37 46Q36 20 38 0'),'v':(42,'M4 46Q14 24 21 1Q29 24 39 47'),'w':(60,'M4 46Q10 24 16 1Q24 18 30 35Q37 18 44 1Q50 24 57 47'),'x':(41,'M5 46Q21 24 37 0|M36 47Q20 23 4 -1'),'y':(43,'M5 46Q12 24 22 4|M39 47Q28 14 18 -9Q12 -22 2 -19'),'z':(40,'M6 45Q20 46 34 45Q20 24 5 1Q20 0 36 1'),
'0':(50,'M26 70Q6 68 6 35Q7 -1 25 -1Q45 0 44 36Q43 70 23 70'),'1':(28,'M5 57Q13 63 18 71Q19 34 18 0'),'2':(48,'M6 56Q10 71 24 70Q41 68 39 51Q36 31 6 1Q24 0 44 2'),'3':(46,'M7 62Q14 72 25 70Q39 66 37 52Q33 39 18 38Q42 38 41 18Q38 -2 20 -1Q9 0 4 10'),'4':(50,'M35 0Q36 34 35 70Q20 44 4 22Q26 20 48 22'),'5':(47,'M40 69Q24 70 12 69Q11 54 9 41Q20 47 30 43Q43 37 41 19Q37 -2 19 -1Q9 0 4 9'),'6':(47,'M36 70Q9 56 6 23Q6 -1 24 -1Q42 0 41 20Q40 38 25 38Q12 37 7 24'),'7':(46,'M5 69Q24 70 42 69Q24 36 18 -1'),'8':(47,'M37 60Q32 71 23 70Q8 68 10 54Q13 43 25 38Q43 31 41 16Q38 -1 23 -1Q5 0 6 16Q8 30 24 37Q38 44 37 58'),'9':(47,'M40 52Q36 32 22 33Q6 35 7 52Q9 70 25 70Q41 68 41 48Q40 20 30 -1'),
'.':(18,'M8 1Q9 1 10 2'),',':(18,'M10 4Q11 -6 5 -13'),"'":(16,'M9 71Q10 62 8 54'),'’':(17,'M10 71Q12 62 6 54'),'‘':(17,'M10 72Q5 64 9 55'),'“':(29,'M10 72Q5 64 9 55|M22 72Q17 64 21 55'),'”':(29,'M10 71Q12 62 6 54|M22 71Q24 62 18 54'),'"':(28,'M9 71Q10 62 8 54|M20 71Q21 62 19 54'),'!':(20,'M10 71Q11 44 9 21|M9 1Q10 1 10 2'),'?':(41,'M5 57Q9 71 21 70Q37 68 35 53Q32 40 20 34Q18 28 18 21|M18 1Q19 1 19 2'),':':(18,'M9 34Q10 34 10 35|M8 4Q9 4 9 5'),';':(18,'M10 34Q11 34 11 35|M10 4Q11 -6 5 -13'),'-':(32,'M5 25Q16 27 27 25'),'–':(48,'M5 25Q24 27 43 25'),'—':(62,'M5 25Q30 27 57 25'),'(':(26,'M22 77Q7 56 7 32Q8 6 22 -11'),')':(26,'M4 77Q19 56 19 32Q18 6 4 -11'),'/':(36,'M32 74Q18 36 4 -6'),'&':(60,'M54 24Q42 -1 23 -1Q5 1 6 16Q9 31 24 39Q38 49 34 61Q28 73 19 65Q13 54 25 37Q38 17 55 0'),'%':(66,'M17 69Q5 67 6 54Q8 41 17 41Q29 43 28 56Q26 69 15 69|M52 71Q34 36 14 -1|M49 29Q37 27 38 14Q40 0 49 0Q61 2 60 16Q58 29 47 29'),'$':(48,'M41 58Q34 69 22 67Q8 64 10 52Q13 41 26 37Q42 31 41 17Q38 2 22 2Q10 3 5 13|M25 78Q25 34 23 -9'),'#':(56,'M20 68Q17 34 12 2|M42 68Q39 34 34 2|M5 47Q28 49 52 47|M3 23Q26 25 50 23'),'*':(36,'M18 70Q19 55 18 40|M5 63Q18 55 31 47|M31 64Q18 55 5 46'),'+':(44,'M22 48Q23 28 22 8|M4 28Q22 30 40 28'),'=':(44,'M5 37Q22 39 39 37|M5 19Q22 21 39 19'),'@':(70,'M48 42Q42 50 33 48Q20 44 21 29Q23 17 33 18Q45 21 48 42Q46 20 53 18Q64 22 63 38Q60 66 34 66Q6 62 6 28Q8 -6 40 -5Q51 -4 58 2'),'¢':(40,'M36 38Q30 47 20 45Q5 41 5 22Q6 0 21 -1Q31 0 37 9|M22 57Q21 22 20 -12'),'…':(48,'M8 1Q9 1 10 2|M23 1Q24 1 25 2|M38 1Q39 1 40 2'),'é':(43,'M6 23Q22 25 38 27Q36 46 22 46Q5 44 5 22Q6 -1 23 -1Q33 0 39 8|M19 56Q25 62 31 70'),'½':(66,'M5 60Q11 64 15 70Q16 54 15 38|M54 71Q34 36 14 -1|M38 27Q42 35 51 33Q59 29 54 19Q48 9 37 1Q48 0 60 2'),'°':(28,'M14 70Q4 68 5 58Q7 49 14 49Q24 51 23 60Q22 70 12 70'),'•':(24,'M11 27Q13 27 13 28'),'✓':(48,'M5 28Q13 14 18 2Q28 38 44 62')}
def path(d,rng,j):
    out=[]
    for st in d.split('|'):
        t=[(c,[float(x) for x in a.split()]) for c,a in re.findall(r'([MLQ])([^MLQ]*)',st)];pts=[];cur=None
        jt=lambda x,y:np.array([x,y])+rng.normal(0,j,2)
        for c,a in t:
            if c=='M':cur=jt(*a);pts.append(cur[None])
            else:
                b,e=jt(*a[:2]),jt(*a[2:]);u=np.linspace(0,1,60)[:,None];pts.append((1-u)**2*cur+2*u*(1-u)*b+u*u*e);cur=e
        out.append(np.concatenate(pts))
    return out
def glyph(ch,v,wt,upm=1000,sc=6.):
    rng=np.random.default_rng(ord(ch)*7+v);w,d=G[ch];j=.75 if v else .4;ps=path(d,rng,j)
    th=np.radians(rng.normal(0,1.2));ox,oy=16,28;H=int((78+20+28)*sc);W=int((w+2*ox)*sc);im=np.zeros((H,W),np.float32)
    dot=lambda p:len(p)<70 and np.ptp(p,0).max()<4
    for p in ps:
        c=np.array([w/2,30]);R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]]);p=(p-c)@R.T+c
        n=len(p);s=np.linspace(0,1,n);pr=1+.10*np.sin(s*np.pi*rng.uniform(.8,1.6)+rng.uniform(0,2))-.18*np.clip((s-.86)/.14,0,1)
        for q,z in zip(p,pr):
            r=wt*z*(1.28 if dot(p) else 1);x=(q[0]+ox)*sc;y=H-(q[1]+oy)*sc
            cv2.ellipse(im,((float(x),float(y)),(float(2*r*sc*1.08),float(2*r*sc*.86)),-32.),1.,-1,cv2.LINE_AA)
    g=rng.standard_normal((H//22+4,W//22+4));z=N.zoom(g,22,order=3)[:H,:W]
    im=N.gaussian_filter(im,3.2);im=(im>.5+.10*z).astype(np.uint8);im=cv2.resize(im*255,None,fx=1,fy=1)
    im=cv2.GaussianBlur(im,(0,0),1.6);cs,hi=cv2.findContours((im>127).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    pen=TTGlyphPen(None)
    for c,h in zip(cs,hi[0]):
        c=c[:,0].astype(float)
        if len(c)<20:continue
        c=np.stack([N.gaussian_filter1d(c[:,i],2.2,mode='wrap') for i in (0,1)],1);m=max(8,int(len(c)/17));c=c[np.linspace(0,len(c),m,endpoint=False).astype(int)]
        q=[(int(round((x/sc-ox)*10)),int(round(((H-y)/sc-oy)*10))) for x,y in c]
        pen.qCurveTo(*q,None);pen.closePath()  # every point off the curve gives a smooth outline
    return pen.glyph(),int(w*10+wt*4)
def build(wt,name,file):
    names=['.notdef','space'];cmap={32:'space',160:'space'};gl={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph()};mt={'.notdef':(400,0),'space':(250,0)}
    base=[]
    for ch in G:
        b='u%04X'%ord(ch);base.append(b);cmap[ord(ch)]=b
        for v,s in enumerate(['','.b','.c']):
            g,a=glyph(ch,v,wt);gl[b+s]=g;names.append(b+s);mt[b+s]=(a,0)
    fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(names);fb.setupCharacterMap(cmap);fb.setupGlyf(gl)
    t=fb.font['glyf'];mt={k:(a,(t[k].xMin if hasattr(t[k],'xMin') else 0)) for k,(a,_) in mt.items()};fb.setupHorizontalMetrics(mt)
    fb.setupHorizontalHeader(ascent=820,descent=-240);fb.setupNameTable({'familyName':name,'styleName':'Regular'});fb.setupOS2(sTypoAscender=820,sTypoDescender=-240,usWinAscent=860,usWinDescent=260);fb.setupPost()
    A,B,C=(' '.join(b+s for b in base) for s in ('','.b','.c'))
    k=lambda a,b,v:f"pos {'u%04X'%ord(a)} {'u%04X'%ord(b)} {v};"
    kern=''.join(k(a,b,v) for a,bs,v in [('T','aeoucsrwy',-90),('V','aeou',-55),('W','aeo',-40),('Y','aeou',-85),('L','TVY',-90),('A','TVY',-60),('P','a.,',-60),('r','a.,',-30),('f','aeo',-25),('F','a.,',-60),('y','.,',-45),('w','.,',-35),('v','.,',-35)] for b in bs)
    fb.addOpenTypeFeatures(f"@A=[{A}];@B=[{B}];@C=[{C}];@P=[@A space];feature calt{{lookup r{{sub @A @A' by @B;}} r;lookup s{{sub @B @A' by @C;}} s;}}calt;lookup dummy{{sub @A by @B;}}dummy;feature kern{{{kern}}}kern;".replace("lookup r{sub @A @A' by @B;} r;lookup s{sub @B @A' by @C;} s;","sub [@B] @A' by @C;sub [@A space] @A' by @B;"))
    fb.save(file)
build(5.0,'Easy Hand Bold','handb.ttf');build(3.5,'Easy Hand','hand.ttf')
