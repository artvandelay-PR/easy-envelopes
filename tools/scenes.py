"""Painted backgrounds for the heartfelt cards: loose watercolour flowers and landscapes, built up in transparent washes."""
import numpy as np,cv2,sys,os,zlib
from scipy import ndimage as N
from PIL import Image
W,H=1000,1600   # the 5 x 8 inch painted area
def hx(s):return np.array([int(s[i:i+2],16) for i in (1,3,5)])/255.
class Paint:
    def __init__(s,name,paper='#fffdf8'):
        s.r=np.random.default_rng(zlib.crc32(name.encode()));s.c=np.ones((H,W,3))*hx(paper);s.tex=[s.noise(sc,2) for sc in (260,90,34)];s.gr=s.noise(4)
        s.ty,s.tx=np.mgrid[0:H,0:W].astype(np.float32)
    def noise(s,sc,oct=1):
        out=np.zeros((H,W));a=1
        for o in range(oct):
            n,m=int(H/sc)+4,int(W/sc)+4;z=cv2.resize(s.r.standard_normal((n,m)).astype(np.float32),(int(m*sc)+1,int(n*sc)+1),interpolation=cv2.INTER_CUBIC);y,x=s.r.integers(0,max(1,z.shape[0]-H)),s.r.integers(0,max(1,z.shape[1]-W));out+=a*z[y:y+H,x:x+W];a*=.5;sc=max(3,sc/2)
        return out/out.std()
    def lay(s,m,col,den=.7,edge=.35,var=.3,soft=1.2,box=None,col2=None,mix=None):
        """one transparent wash through mask m (0..1)"""
        if box is None:box=(0,H,0,W)
        y0,y1,x0,x1=box;m=m if m.shape==(y1-y0,x1-x0) else m[y0:y1,x0:x1]
        if m.max()<=0:return
        m=N.gaussian_filter(m.astype(np.float64),soft)
        hard=(m>.5);d=N.distance_transform_edt(hard) if edge else 0
        e=np.exp(-d/4.)*hard if edge else 0
        k=s.r.integers(0,3);t=np.roll(s.tex[k],int(s.r.integers(0,H)),0)[y0:y1,x0:x1];t2=np.roll(s.tex[2],int(s.r.integers(0,H)),0)[y0:y1,x0:x1]
        dd=np.clip(den*(1+var*t+var*.35*t2+.05*s.gr[y0:y1,x0:x1])+den*edge*e,0,1.6)*np.clip(m,0,1)
        c=hx(col) if isinstance(col,str) else col
        if col2 is not None:
            q=np.clip((mix if mix is not None else .5+.45*t),0,1)[...,None];c=c*(1-q)+(hx(col2) if isinstance(col2,str) else col2)*q
        s.c[y0:y1,x0:x1]*=1-(1-c)*dd[...,None]
    def poly(s,pts,col,den=.7,edge=.35,var=.3,soft=1.1,wob=2.,**k):
        p=np.asarray(pts,float);n=len(p);j=N.gaussian_filter1d(s.r.normal(0,1,(n,2)),max(1,n/16),axis=0,mode='wrap');j/=j.std()+1e-6;p=p+j*wob
        x0,y0=np.floor(p.min(0)).astype(int)-14;x1,y1=np.ceil(p.max(0)).astype(int)+14;x0,y0,x1,y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1)
        if x1-x0<3 or y1-y0<3:return
        m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.round((p-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4)
        if 'mix' in k and callable(k['mix']):k['mix']=k['mix'](s.tx[y0:y1,x0:x1],s.ty[y0:y1,x0:x1])
        s.lay(m/255.,col,den,edge,var,soft,(y0,y1,x0,x1),**k)
    def petal(s,x,y,L,w,a,col,den=.6,tip=.62,col2=None,notch=0,**k):
        t=np.linspace(0,1,26);prof=np.sin(np.pi*t**(np.log(.5)/np.log(tip)))**.8*w/2
        if notch:prof=prof
        u=t*L;l=np.stack([u,prof],1);q=np.concatenate([l,np.stack([u,-prof],1)[::-1]])
        if notch:
            i=np.argsort(-q[:,0])[:7];q[i,0]-=notch*L*np.exp(-(q[i,1]/(w*.13))**2)
        bend=s.r.normal(0,.10);q[:,1]+=bend*q[:,0]**2/L
        c,si=np.cos(a),np.sin(a);p=np.stack([x+q[:,0]*c-q[:,1]*si,y+q[:,0]*si+q[:,1]*c],1)
        mk={}
        if col2 is not None:mk=dict(col2=col2,mix=lambda X,Y:np.clip(1.15-1.5*((X-x)*c+(Y-y)*si)/L,0,1))
        s.poly(p,col,den,wob=max(.6,w*.03),**mk,**k)
    def stroke(s,pts,w0,w1,col,den=.75,**k):
        p=np.asarray(pts,float)
        if len(p)==3:
            t=np.linspace(0,1,40)[:,None];p=(1-t)**2*p[0]+2*t*(1-t)*p[1]+t*t*p[2]
        d=np.gradient(p,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-6;n=np.stack([-d[:,1],d[:,0]],1);w=np.linspace(w0,w1,len(p))[:,None]/2*(1+.18*s.r.standard_normal((len(p),1)).cumsum(0)/6)
        s.poly(np.concatenate([p+n*w,(p-n*w)[::-1]]),col,den,edge=.25,wob=.5,soft=.8,**k);return p
    def leaf(s,x,y,L,w,a,col,den=.62,vein=True,col2=None):
        s.petal(x,y,L,w,a,col,den,tip=.45,col2=col2)
        if vein and L>40:s.stroke([(x,y),(x+L*.45*np.cos(a+.05),y+L*.45*np.sin(a+.05)),(x+L*.88*np.cos(a),y+L*.88*np.sin(a))],2.2,.8,col,.5)
    def splat(s,n,cols,box,sz=(2,9),den=.4):
        for _ in range(n):
            x=s.r.uniform(box[0],box[2]);y=s.r.uniform(box[1],box[3]);r=s.r.uniform(*sz)*s.r.uniform(.4,1);t=np.linspace(0,2*np.pi,18)[:-1];s.poly(np.stack([x+r*np.cos(t),y+r*np.sin(t)],1),cols[s.r.integers(len(cols))],den,wob=r*.12)
    def bloom(s,x,y,r,col,den=.25):
        q=np.clip(1-np.hypot(s.tx-x,s.ty-y)/r*(1+.16*s.tex[1]),0,1)**1.2;s.lay(q,col,den,edge=0,var=.35,soft=6)
    # ---- flowers
    def rose(s,x,y,R,cs):
        lo,mid,hi=cs
        for i in range(9):a=i*2*np.pi/9+s.r.uniform(-.2,.2);s.petal(x+R*.10*np.cos(a),y+R*.10*np.sin(a),R*s.r.uniform(.86,1.02),R*.92,a,lo,.34,tip=.66)
        for i in range(6):a=i*2*np.pi/6+s.r.uniform(-.3,.3);s.petal(x,y,R*.70,R*.70,a,mid,.38,tip=.64)
        for k in range(15):
            q=k*2.4;rr=R*(.60-.036*k);t=np.linspace(q,q+1.75,20);wd=R*.10*np.sin(np.linspace(0,np.pi,20))**.7*(1-.03*k)
            o=np.stack([x+rr*np.cos(t),y+rr*np.sin(t)*.93],1);i2=np.stack([x+(rr-wd)*np.cos(t),y+(rr-wd)*np.sin(t)*.93],1);s.poly(np.concatenate([o,i2[::-1]]),hi if k>5 else mid,.62 if k>5 else .5,edge=.2,wob=1.2,soft=2.0)
        s.bloom(x,y,R*.36,hi,.45)
    def daisy(s,x,y,R,col,cen='#e8a21d',n=11,den=.5,w=.34,sq=1,col2=None,notch=0):
        o=s.r.uniform(0,6)
        for i in range(n):
            a=o+i*2*np.pi/n+s.r.uniform(-.09,.09);L=R*s.r.uniform(.86,1.05);s.petal(x+R*.12*np.cos(a),y+R*.12*np.sin(a)*sq,L*(1 if sq==1 else np.hypot(np.cos(a),sq*np.sin(a))),R*w,np.arctan2(np.sin(a)*sq,np.cos(a)),col,den,tip=.66,col2=col2,notch=notch)
        t=np.linspace(0,2*np.pi,24)[:-1];s.poly(np.stack([x+R*.2*np.cos(t),y+R*.17*np.sin(t)],1),cen,.85)
        for _ in range(16):
            a,q=s.r.uniform(0,6.3),R*.19*s.r.uniform(.4,1);s.splat(1,['#8a4a12'],(x+q*np.cos(a),y+q*np.sin(a),x+q*np.cos(a)+1,y+q*np.sin(a)+1),(2,4),.7)
    def sun(s,x,y,R):
        for lay in range(2):
            for i in range(17):a=i*2*np.pi/17+lay*.18+s.r.uniform(-.07,.07);s.petal(x+R*.28*np.cos(a),y+R*.28*np.sin(a),R*s.r.uniform(.66,.8),R*.27,a,['#f6bd2c','#efa31b'][lay],.72,tip=.5,col2='#d97a12')
        t=np.linspace(0,2*np.pi,40)[:-1]
        for q,c,d in ((.40,'#7a4419',.8),(.27,'#4a2610',.7)):s.poly(np.stack([x+R*q*np.cos(t),y+R*q*np.sin(t)],1),c,d,wob=3)
        for i in range(150):q=R*.38*np.sqrt(i/150);a=i*2.39996;s.splat(1,['#2f170a'],(x+q*np.cos(a),y+q*np.sin(a),x+q*np.cos(a)+1,y+q*np.sin(a)+1),(3,5),.55)
    def poppy(s,x,y,R,sq=.78):
        for a,l in ((-.4,1.),(2.6,1.),(1.1,.85),(4.2,.95),(5.4,.8)):s.petal(x,y,R*l*(1 if abs(np.cos(a))>.6 else sq),R*1.15,a,'#e2452f',.55,tip=.70,col2='#b3221d')
        s.bloom(x,y,R*.36,'#3a1420',.8);t=np.linspace(0,6.283,20)[:-1];s.poly(np.stack([x+R*.12*np.cos(t),y+R*.11*np.sin(t)],1),'#5e7a35',.9)
        for i in range(20):a=s.r.uniform(0,6.3);q=R*s.r.uniform(.17,.27);s.stroke([(x+R*.1*np.cos(a),y+R*.1*np.sin(a)),(x+q*.6*np.cos(a),y+q*.6*np.sin(a)),(x+q*np.cos(a),y+q*np.sin(a))],1.6,1.4,'#2a1018',.8);s.splat(1,['#2a1018'],(x+q*np.cos(a)-1,y+q*np.sin(a)-1,x+q*np.cos(a)+1,y+q*np.sin(a)+1),(3,5),.85)
    def tulip(s,x,y,R,c1,c2,lean=0):
        up=-np.pi/2+lean
        for a,l,w,d in ((-.42,.95,.62,.5),(.42,.95,.62,.5),(-.16,1.05,.62,.5),(.2,1.0,.66,.55)):s.petal(x,y,R*1.5*l,R*w*1.2,up+a*.55,c1,d,tip=.46,col2=c2)
    def hyd(s,x,y,R,cols):
        q=[]
        for i in range(int(46)):
            a=i*2.39996;d=R*.92*np.sqrt((i+.5)/46);q.append((x+d*np.cos(a)+s.r.normal(0,4),y+d*np.sin(a)*.86+s.r.normal(0,4)))
        s.bloom(x,y,R*1.1,cols[0],.5)
        for (a,b) in q:
            o=s.r.uniform(0,1.6);c=cols[s.r.integers(len(cols))];z=R*s.r.uniform(.17,.22)
            for i in range(4):s.petal(a,b,z,z*.98,o+i*np.pi/2,c,.42,tip=.62)
            s.splat(1,['#f4e3a0','#5a5fa0'],(a-1,b-1,a+1,b+1),(4,6),.7)
    def sprig(s,x,y,a,L,col,n=7,lw=(46,20),curve=.4,pair=True,den=.55,col2=None,round_=False):
        e=(x+L*np.cos(a+curve),y+L*np.sin(a+curve));m=(x+L*.55*np.cos(a),y+L*.55*np.sin(a));p=s.stroke([(x,y),m,e],5,1.6,col,.6)
        for i in range(n):
            k=int(len(p)*(.18+.8*i/n));k=min(k,len(p)-2);d=np.arctan2(*(p[k+1]-p[k])[::-1]);sc=1.05-.5*i/n
            for sd in ((1,-1) if pair else ((1 if i%2 else -1),)):s.leaf(p[k][0],p[k][1],lw[0]*sc*s.r.uniform(.85,1.1),lw[1]*sc,d+sd*s.r.uniform(.6,.95),col,den*s.r.uniform(.75,1.2),vein=not round_,col2=col2)
        d=np.arctan2(*(p[-1]-p[-3])[::-1]);s.leaf(p[-1][0],p[-1][1],lw[0]*.6,lw[1]*.55,d,col,den,vein=False)
        return p
    def grass(s,y,n,cols,h=(120,300),x=(0,W),den=.45,w=7):
        for _ in range(n):
            a=s.r.uniform(*x);l=s.r.uniform(*h);b=s.r.normal(0,.22);s.stroke([(a,y+s.r.uniform(-10,30)),(a+b*l*.3,y-l*.6),(a+b*l*1.3,y-l)],w*s.r.uniform(.6,1.2),1.2,cols[s.r.integers(len(cols))],den*s.r.uniform(.6,1.2))
    # ---- land
    def sky(s,stops,y0=0,y1=H,den=1,var=.10):
        t=np.clip((s.ty-y0)/(y1-y0)+.035*s.tex[0],0,1);ps=[p for p,_ in stops];cs=np.stack([hx(c) for _,c in stops]);c=np.stack([np.interp(t,ps,cs[:,i]) for i in range(3)],-1);s.c*=1-(1-c)*np.clip(den*(1+var*s.tex[1]+.03*s.gr),0,1.4)[...,None]
    def ridge(s,y,amp,sc,col,den=.6,fade=300,edge=.25,seed=None,col2=None):
        x=np.arange(W);n=sum(np.interp(x,np.linspace(0,W,int(W/sc*2**o)+3),s.r.normal(0,1,int(W/sc*2**o)+3))/2**o for o in range(3));n=N.gaussian_filter1d(n,sc/22);l=y+amp*n;m=(s.ty>l[None])*1.
        if fade:m=m*np.clip(1.15-(s.ty-l[None])/fade,.0,1)
        s.lay(m,col,den,edge=0,var=.22,soft=1.3,col2=col2);
        if edge:s.lay(((s.ty>l[None])&(s.ty<l[None]+7))*1.,col,den*edge,edge=0,soft=2)
        return l
    def pine(s,x,y,h,col,den=.7):
        s.stroke([(x,y),(x,y-h*.5),(x,y-h)],h*.035,1,col,den);n=int(9+h/40)
        for i in range(n):
            t=i/(n-1);yy=y-h*(.10+.86*t);w=h*.25*(1-t)**.85+3
            for sd in (1,-1):s.poly([(x,yy-h*.07),(x+sd*w*.45,yy-h*.012),(x+sd*w*s.r.uniform(.85,1.1),yy+h*.035),(x+sd*w*.6,yy+h*.026),(x+sd*w*.35,yy+h*.05),(x,yy+h*.03)],col,den*s.r.uniform(.7,1.05),edge=.15,wob=h*.006,soft=1.2)
    def round_tree(s,x,y,h,cols,den=.5,trunk='#6b4a35'):
        s.stroke([(x,y),(x+h*.02,y-h*.3),(x,y-h*.62)],h*.055,h*.02,trunk,.8)
        for i in range(3):a=s.r.uniform(-.7,.7);s.stroke([(x,y-h*.35),(x+a*h*.12,y-h*.5),(x+a*h*.3,y-h*.66)],h*.02,2,trunk,.7)
        for i in range(70):
            a=s.r.uniform(0,6.3);q=np.sqrt(s.r.uniform(0,1));cx=x+h*.31*q*np.cos(a);cy=y-h*.70+h*.27*q*np.sin(a);r=h*s.r.uniform(.03,.075);t=np.linspace(0,6.283,14)[:-1];s.poly(np.stack([cx+r*np.cos(t),cy+r*.8*np.sin(t)],1),cols[s.r.integers(len(cols))],den*s.r.uniform(.5,1.1),wob=r*.22,edge=.2)
    def white(s,m,k=1):s.c=s.c+(hx('#fffdf8')-s.c)*np.clip(N.gaussian_filter(m.astype(float),1.2)*k,0,1)[...,None]
G1,G2,G3='#6f9460','#4c7a52','#93ad72'
def corner_leaves(p,x,y,a0,a1,n,L=(220,380),cols=(G1,G2,G3,'#7fa596'),lw=(62,26)):
    for i in range(n):a=np.interp(i,[0,max(1,n-1)],[a0,a1])+p.r.uniform(-.1,.1);p.sprig(x+p.r.uniform(-30,30),y+p.r.uniform(-30,30),a,p.r.uniform(*L),cols[i%len(cols)],curve=p.r.uniform(-.35,.35),lw=lw)
R_=np.radians
def roses(p):
    p.bloom(760,1330,560,'#f6d5cf',.35);p.bloom(180,150,420,'#f6d5cf',.3);corner_leaves(p,690,1330,R_(165),R_(300),9,(300,520));corner_leaves(p,170,120,R_(0),R_(100),6,(200,360))
    cs=('#f3b9b4','#e88f92','#c4566a');c2=('#fbdcc8','#f3b79c','#d98468')
    for x,y,r,c in ((760,1290,205,cs),(500,1430,165,c2),(930,1090,130,c2),(330,1530,110,cs),(900,1500,150,cs),(150,130,160,cs),(360,70,105,c2),(70,330,95,c2)):p.rose(x,y,r,c)
    p.splat(40,['#e88f92','#93ad72'],(60,900,940,1580));p.splat(16,['#e88f92'],(40,60,520,480))
def wildflowers(p):
    p.sky([(0,'#fffdf6'),(.55,'#fdf3df'),(1,'#e9efcf')],den=.9);p.grass(1610,150,[G1,G2,G3,'#a9b96a'],(200,620))
    for i in range(34):
        x=p.r.uniform(30,970);y=p.r.uniform(930,1480);r=p.r.uniform(30,66);p.stroke([(x,y),(x+p.r.normal(0,14),(y+1600)/2),(x+p.r.normal(0,30),1610)],4,5,G2,.55);k=i%5
        if k==0:p.daisy(x,y,r,'#cfd8ea',den=.35,w=.3,sq=.7)
        elif k==1:p.poppy(x,y,r*.95)
        elif k==2:p.daisy(x,y,r*.9,'#6d86cf','#3c4a8c',9,.6,.42,.75)
        elif k==3:p.daisy(x,y,r*.9,'#e58fb0','#e8a21d',8,.5,.45,.8,'#b94a78')
        else:
            for j in range(14):p.petal(x+p.r.normal(0,5),y+j*11,20,13,p.r.uniform(-2.7,-.4),'#a884cf',.6)
    p.grass(1610,70,[G2,G1],(100,330),den=.55);p.splat(40,['#e58fb0','#f6bd2c','#6d86cf'],(40,860,960,1560),(2,7))
def lavender(p):
    p.bloom(500,1250,760,'#e6dcf1',.45)
    for i in range(24):
        x=500+(i-11.5)*37+p.r.normal(0,12);t=x+(x-500)*.32;y=p.r.uniform(640,960)+abs(x-500)*.32;q=p.stroke([(500+(x-500)*.42,1610),(x,1300),(t,y+230)],5,3,'#7c9670',.6);d=np.arctan2(y-(y+230)-0,(t-x)*.4)
        for j in range(19):
            s_=j/19;cx=t+(t-x)*.35*(1-s_)*1.0;cy=y+230-250*(1-s_)
            for z in (-1,1):p.petal(cx,cy,34*(.55+.6*s_),20*(.6+.5*s_),-np.pi/2+z*p.r.uniform(.35,1.1),['#8a72c4','#a78fd8','#6b55a6'][p.r.integers(3)],.55)
    for i in range(16):x=p.r.uniform(270,730);p.leaf(x,1560,p.r.uniform(170,330),18,-np.pi/2+(x-500)/420+p.r.normal(0,.1),'#86a07a',.5)
    p.splat(40,['#a78fd8','#8a72c4'],(80,500,920,1500),(2,7))
def sunflowers(p):
    p.bloom(500,1330,720,'#fbe6b0',.5);corner_leaves(p,500,1430,R_(185),R_(355),10,(300,520),(G1,G2,'#7d9a4e'),(110,58))
    for x,y in ((250,1300),(760,1270),(500,1100)):p.stroke([(x,y),(x*.6+200,1450),(500,1620)],16,20,G2,.7)
    for x,y,r in ((500,1080,170),(215,1290,200),(790,1270,205),(500,1440,215)):p.white(np.hypot(p.tx-x,p.ty-y)<r*.8,.85);p.sun(x,y,r)
    p.splat(40,['#efa31b','#7d9a4e'],(60,840,940,1560))
def greenery(p):
    E_=['#8fae9b','#6f9484','#a9c0a4','#7d9a72']
    for sx in (0,1):
        for i in range(9):
            a=R_(p.r.uniform(55,120)) if i<5 else R_(p.r.uniform(-5,40));x=(70+i*45);y=-10;L=p.r.uniform(260,520)-(i*16);aa=a if sx==0 else np.pi-a;p.sprig(x if sx==0 else W-x,y,aa,L,E_[i%4],8,(66,44) if i%2 else (84,24),p.r.uniform(-.3,.3),round_=i%2==1)
    for i in range(12):a=R_(np.interp(i,[0,11],[190,350]));p.sprig(500+(i-5.5)*42,1610,a,p.r.uniform(230,430),E_[i%4],8,(62,42) if i%2 else (84,24),p.r.uniform(-.3,.3),round_=i%2==1)
    for x,y,r in ((180,150,54),(830,130,60),(420,1500,64),(610,1470,54),(300,1545,46)):(p.white(np.hypot(p.tx-x,p.ty-y)<r*.95,.97),p.daisy(x,y,r,'#cfd6e2',den=.5,n=8,w=.56,col2='#b7c59a'))
    p.splat(26,E_,(60,60,940,420),(2,7));p.splat(26,E_,(60,1200,940,1560),(2,7))
def poppies(p):
    p.sky([(0,'#eef5f8'),(.6,'#fdf6e4'),(1,'#e4e8bf')],den=.9);p.ridge(1080,24,320,'#c3cf9a',.45,560);p.grass(1610,140,[G1,G3,'#a9b96a'],(180,520))
    for x,y,r in ((200,1180,110),(470,1050,120),(780,1140,130),(340,1370,125),(640,1330,115),(890,1400,120),(120,1470,110),(560,1520,125)):p.stroke([(x,y),(x+p.r.normal(0,22),(y+1600)/2),(x+p.r.normal(0,40),1610)],7,8,G2,.65);p.poppy(x,y,r)
    for x,y in ((330,960),(660,900),(90,1010)):p.stroke([(x,y),(x+20,1250),(x+p.r.normal(0,30),1610)],5,6,G2,.6);p.petal(x,y+36,74,42,-np.pi/2+.25,'#7d9a4e',.75)
    p.grass(1610,60,[G2,G1],(100,300),den=.55);p.splat(34,['#e2452f'],(60,860,940,1560),(2,8))
def hydrangea(p):
    p.bloom(500,1340,700,'#dfe7f5',.5);[p.leaf(500+(a-270)*3.1,1330+abs(a-270)*1.2,p.r.uniform(230,300),120,R_(a),[G1,G2,'#6c9a7c'][i%3],.6) for i,a in enumerate((178,205,232,252,272,290,312,338,362))]
    B=['#7f9fdb','#98b3e6','#a99be0','#6d8fd0'];Q=['#c3a3dd','#dba9cf','#a99be0']
    for x,y,r,c in ((280,1270,215,B),(730,1250,225,Q),(500,1450,230,B),(500,1080,160,['#b9cdf0','#98b3e6'])):p.white(np.hypot(p.tx-x,(p.ty-y)*1.12)<r*.98,.96);p.hyd(x,y,r,c)
    p.splat(36,B+Q,(60,860,940,1560))
def blossom(p):
    p.sky([(0,'#e6f1f7'),(.6,'#fbf8f3'),(1,'#fdf0ee')],den=.8)
    def br(x,y,a,L,w,d):
        e=(x+L*np.cos(a),y+L*np.sin(a));q=p.stroke([(x,y),(x+L*.5*np.cos(a-.14),y+L*.5*np.sin(a-.14)),e],w,w*.5,'#6b4c42',.85);o=[q[int(i)] for i in np.linspace(8,39,4)]
        if d:
            for sd in (-1,1):o+=br(*q[p.r.integers(18,34)],a+sd*p.r.uniform(.4,.8),L*.55,w*.5,d-1)
            o+=br(*e,a+p.r.uniform(-.25,.25),L*.6,w*.5,d-1)
        return o
    o=br(1010,120,R_(158),430,24,2)+br(1010,300,R_(150),190,15,1)+br(-10,1500,R_(-20),420,20,2);p.r.shuffle(o)
    for i,(x,y) in enumerate(o):
        x+=p.r.normal(0,16);y+=p.r.normal(0,16)
        if i%4==3:p.petal(x,y,34,26,p.r.uniform(0,6),'#dd7f98',.7)
        else:p.daisy(x,y,p.r.uniform(40,58),['#f8c9d3','#f3aebf','#fbdde2'][i%3],'#d98a3a',5,.55,.82,1,'#dd7f98',.10)
    for _ in range(26):p.petal(p.r.uniform(60,940),p.r.uniform(420,1500),18,13,p.r.uniform(0,6),'#f3aebf',.5)
def tulips(p):
    p.bloom(500,1350,720,'#fbeedd',.6);C=[('#ee8f7c','#c9483f'),('#f6c34a','#dd8a1c'),('#d98cc0','#9a4a92'),('#f3b3c4','#d65f86'),('#f7e6c8','#e8b46a')]
    o=[(150,1130),(330,1010),(500,1110),(670,990),(850,1120),(240,1290),(420,1290),(590,1270),(770,1300),(930,1290),(70,1310)]
    for x,y in o:p.stroke([(x,y),(x+p.r.normal(0,14),1380),(500+(x-500)*.75,1610)],11,13,G2,.65)
    for i in range(20):x=p.r.uniform(60,940);p.leaf(x,1610,p.r.uniform(260,470),62,-np.pi/2+p.r.normal(0,.22),[G1,G3,'#7ea57f'][i%3],.55)
    for i,(x,y) in enumerate(o):p.white((np.hypot((p.tx-x)*1.2,p.ty-y+62)<74),.8);p.tulip(x,y,92,*C[i%5],lean=p.r.normal(0,.1))
    p.splat(30,['#ee8f7c','#d98cc0',G3],(60,820,940,1560),(2,7))
def lake(p):
    p.sky([(0,'#dfe9f1'),(.35,'#f6e6dd'),(.56,'#fbf0df'),(.6,'#e7eef0'),(1,'#a9c4d0')]);p.bloom(640,640,220,'#f9d49a',.35)
    p.ridge(800,60,360,'#b7c6d6',.5,190);p.ridge(860,34,240,'#8fa9b8',.5,120)
    for i in range(26):x=p.r.uniform(-20,430)*(1 if i%3 else 1.0);p.pine(x,945+p.r.uniform(-8,10),p.r.uniform(70,170)*(1.1-x/700),'#5a7d80',.55)
    for i in range(14):x=p.r.uniform(740,1010);p.pine(x,945+p.r.uniform(-8,8),p.r.uniform(60,130)*(x-560)/420,'#6d8f92',.5)
    for _ in range(90):
        y=p.r.uniform(955,1590);x=p.r.uniform(-50,1000);w=p.r.uniform(60,330)*(y-800)/500;t=np.linspace(0,1,14);h=2.5+(y-950)*.008;p.poly(np.concatenate([np.stack([x+w*t,y-h*np.sin(np.pi*t)],1),np.stack([x+w*t,y+h*np.sin(np.pi*t)],1)[::-1]]),['#7fa3b4','#8fb0bd','#6a93a8'][p.r.integers(3)],.22,edge=.1,wob=.6)
    p.grass(1615,46,['#5f7f62','#7d9470'],(120,340),(0,330),.6,6);p.grass(1615,26,['#5f7f62','#7d9470'],(90,240),(760,1000),.6,6)
def hills(p):
    p.sky([(0,'#cfdcea'),(.28,'#f3dccb'),(.46,'#fbd9a4'),(.55,'#fbe9c8'),(1,'#fdf3dc')]);p.white(np.hypot(p.tx-660,p.ty-700)<78,.75);p.bloom(660,700,360,'#f7b85e',.4)
    for y,a,s_,c,d in ((800,46,380,'#b9a9c4',.5),(900,50,330,'#a3a0b4',.5),(1010,46,330,'#9db08c',.6),(1150,44,360,'#86a26a',.65),(1310,36,420,'#6d8f58',.7)):p.ridge(y,a,s_,c,d,520)
    for x,y,h in ((180,1130,120),(235,1145,90),(820,1010,80),(870,1020,100),(700,1290,190)):p.round_tree(x,y,h,['#5f8350','#7a9a55','#4c7046'],.55)
    p.grass(1615,60,['#5f8350','#8aa25a'],(60,190),den=.5)
def birches(p):
    p.sky([(0,'#eef3ee'),(.5,'#fbf6e2'),(.75,'#f3e9bf'),(1,'#d9d79c')]);
    for i in range(120):r=p.r.uniform(30,90);x,y=p.r.uniform(0,1000),p.r.uniform(-20,900)**.94;t=np.linspace(0,6.283,14)[:-1];p.poly(np.stack([x+r*np.cos(t),y+r*.7*np.sin(t)],1),['#e9d27a','#cdd08a','#f1dfa0','#b9c584'][p.r.integers(4)],.18,wob=r*.2)
    p.ridge(1240,16,300,'#b9bf74',.5,420)
    for x,w,y in ((70,48,1390),(185,28,1300),(845,30,1310),(935,54,1430)):
        m=np.abs(p.tx-(x+14*np.sin(p.ty/260+x)))<w/2*(.72+.28*p.ty/1600);m&=p.ty<y;p.white(m,.92);d=((p.tx-(x+14*np.sin(p.ty/260+x)))/w+.5);p.lay(m*np.clip(d-.35,0,1),'#8d95a3',.6,edge=0,soft=2.5)
        for _ in range(int(w*.8)):yy=p.r.uniform(0,y);xx=x+14*np.sin(yy/260+x)+p.r.choice([-1,1])*w*.3;l=w*p.r.uniform(.12,.34);p.poly([(xx-l,yy),(xx,yy-4),(xx+l,yy+1),(xx,yy+5)],'#3b3734',.85,wob=1)
    for i in range(260):x,y=p.r.uniform(0,1000),p.r.uniform(0,560);p.petal(x,y,p.r.uniform(18,34),p.r.uniform(12,22),p.r.uniform(0,6),['#e3b93c','#c9b648','#a8b257'][p.r.integers(3)],.6*np.clip(1.1-y/700,.2,1))
    p.white((np.abs((p.tx-500)/330)**2.5+np.abs((p.ty-600)/430)**2.5<1)*1.,.0);p.grass(1615,150,['#8a9a4e','#a9ad5c','#6f8a4a'],(80,270),den=.5)
def shore(p):
    p.sky([(0,'#c9d9ea'),(.3,'#f0dbe0'),(.5,'#fbdcb8'),(.58,'#fbe6c6'),(.75,'#f3e2c0'),(1,'#ecd2a2')],var=.06);p.white(np.hypot(p.tx-420,(p.ty-830))<66,.7);p.bloom(420,830,330,'#f8b978',.4);x=np.arange(W);sea=(p.ty>905)&(p.ty<1215+16*np.sin(x/120)+10*np.sin(x/47+1));p.white(sea,.75);p.lay(sea*1.,'#8fbcc8',.8,edge=.1,col2='#bcd8d6',mix=np.clip((p.ty-905)/300,0,1))
    for _ in range(70):y=p.r.uniform(920,1190);x=p.r.uniform(-60,1000);w=p.r.uniform(80,360);t=np.linspace(0,1,14);h=2+(y-900)*.015;p.poly(np.concatenate([np.stack([x+w*t,y-h*np.sin(np.pi*t)],1),np.stack([x+w*t,y+h*np.sin(np.pi*t)],1)[::-1]]),['#6fa5b3','#83b4bd','#5b93a6'][p.r.integers(3)],.25,edge=.1,wob=.7)
    x=np.arange(W);l=1215+16*np.sin(x/120)+10*np.sin(x/47+1);p.white((p.ty>l-16)&(p.ty<l+10),.85);p.lay(((p.ty>l+10)&(p.ty<l+46))*1.,'#c9b184',.4,edge=0,soft=5)
    p.grass(1615,110,['#8f9f62','#b3a767','#6f8a5a'],(160,460),(540,1010),.55,6);p.grass(1615,30,['#8f9f62','#b3a767'],(100,260),(0,200),.5,6)
    for x_,y_ in ((250,170),(330,130),(190,225),(740,200)):
        for sd in (-1,1):p.stroke([(x_,y_),(x_+sd*22,y_-20),(x_+sd*46,y_-6)],5,1.5,'#5d6472',.75)
def snowwoods(p):
    p.sky([(0,'#b9cde2'),(.4,'#dbe6f1'),(.6,'#f3ebec'),(1,'#f7f9fc')]);p.ridge(900,40,300,'#b3c6d9',.4,240)
    for i in range(34):x=p.r.uniform(-20,1020);p.pine(x,1010+p.r.uniform(-10,30),p.r.uniform(150,300),'#8ba7b8',.35)
    p.white(p.ty>1010+20*np.sin(p.tx/170),.93)
    for x,y,h in ((110,1230,620),(290,1180,430),(900,1240,650),(740,1170,400),(20,1310,520)):
        p.pine(x,y,h,'#3f6a63',.6)
        for i in range(26):t=p.r.uniform(.05,.95);w=h*.24*(1-t)**.85;xx=x+p.r.uniform(-1,1)*w;yy=y-h*(.10+.86*t);a=np.linspace(0,6.283,12)[:-1];m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(int(xx),int(yy)),(int(h*.045),int(h*.013)),float(np.degrees(.4*np.sign(xx-x))),0,360,255,-1);p.white(m/255.,.9)
    p.white(p.ty>1200+26*np.sin(p.tx/210+1),.9);p.lay((np.abs(p.ty-(1330+30*np.sin(p.tx/190)))<60)*np.clip(p.tex[0],0,1),'#b9cfe4',.4,edge=0,soft=24)
    for _ in range(150):x,y=p.r.uniform(0,1000),p.r.uniform(0,1250);m=np.zeros((H,W),np.uint8);cv2.circle(m,(int(x),int(y)),int(p.r.integers(2,7)),255,-1,cv2.LINE_AA);p.white(m/255.,.95)
def maples(p):
    p.sky([(0,'#d6e3ea'),(.5,'#fbf0da'),(1,'#f3d9a4')]);p.ridge(1000,40,320,'#c9b48a',.45,320);p.ridge(1120,26,300,'#c99a55',.5,560)
    C=['#d9622b','#e89a2f','#c43f28','#f0bd45']
    for x,y,h in ((330,1110,170),(620,1100,150),(480,1120,190)):p.round_tree(x,y,h,C,.4)
    for x,y,h in ((110,1330,640),(900,1310,620)):p.round_tree(x,y,h,C,.55)
    for i in range(170):x,y=p.r.uniform(0,1000),1160+440*p.r.uniform(0,1)**.8;p.petal(x,y,p.r.uniform(14,34),p.r.uniform(10,20),p.r.uniform(0,6),C[i%4],.65)
def nightsky(p):
    p.sky([(0,'#1f2a55'),(.45,'#3b4a7d'),(.75,'#8d85ab'),(.9,'#e3bfae'),(1,'#f3d9b8')],den=1.05,var=.05);m=np.clip(1-np.abs((p.ty-420)-(p.tx-500)*-.55)/260,0,1)*np.clip(.5+.4*p.tex[1],0,1);p.white(N.gaussian_filter(m,16),.22)
    M=np.zeros((H,W),np.uint8)
    for _ in range(260):cv2.circle(M,(int(p.r.uniform(0,1000)),int(1150*p.r.uniform(0,1)**1.3)),int(p.r.choice([1,1,2,2,3,4])),255,-1,cv2.LINE_AA)
    p.white(M/255.,.95);p.white((np.hypot(p.tx-790,p.ty-190)<62)&(np.hypot(p.tx-762,p.ty-174)>54),.95);p.ridge(1330,30,300,'#4a4a72',.7,700)
    for i in range(24):x=p.r.uniform(-10,1010);p.pine(x,1470+p.r.uniform(-20,30),p.r.uniform(120,330)*(.45+abs(x-500)/700),'#1f2a48',.9)
    p.ridge(1470,18,300,'#1f2a48',.95,0)
def clouds(p):
    p.sky([(0,'#8fb9dc'),(.5,'#c3dcec'),(.8,'#f4e6da'),(1,'#fbe9cf')],var=.12)
    for cx,cy,s_ in ((230,1130,1.25),(790,1250,1.4),(500,1440,1.7),(840,170,.8),(120,210,.62)):
        m=np.zeros((H,W))
        for _ in range(20):x=cx+p.r.normal(0,120)*s_;y=cy-abs(p.r.normal(0,46))*s_;r=p.r.uniform(40,92)*s_*np.exp(-((x-cx)/(230*s_))**2);m=np.maximum(m,np.clip((r-np.hypot(p.tx-x,(p.ty-y)*1.12)+14*p.tex[2])/26,0,1))
        m*=np.clip((cy+52*s_-p.ty)/(60*s_),0,1);p.white(m,.93);p.lay(m*np.clip((p.ty-cy+40*s_)/(110*s_),0,1),'#9fb2cc',.34,edge=0,soft=12)
def pineberry(p):
    def needles(x,y,a,L):
        q=p.stroke([(x,y),(x+L*.5*np.cos(a-.12),y+L*.5*np.sin(a-.12)),(x+L*np.cos(a),y+L*np.sin(a))],6,2.5,'#6b4c3a',.8)
        for k in range(3,40):
            for sd in (-1,1):d=a+sd*p.r.uniform(.45,.75);l=p.r.uniform(48,74)*(1.12-k/60);p.stroke([q[k],q[k]+[l*.5*np.cos(d),l*.5*np.sin(d)],q[k]+[l*np.cos(d-sd*.12),l*np.sin(d-sd*.12)]],3.6,1,['#2f6b4d','#4c8560','#6b9a74'][p.r.integers(3)],.72)
    for x,y,a,L in ((-10,60,28,430),(180,-10,62,300),(1010,60,152,430),(820,-10,118,300),(500,-20,20,260),(500,-20,160,260),(60,1610,-42,440),(300,1620,-70,300),(500,1625,-90,250),(700,1620,-110,300),(940,1610,-138,440)):needles(x,y,R_(a),L)
    def berry(x,y,r):t=np.linspace(0,6.283,20)[:-1];p.white(np.hypot(p.tx-x,p.ty-y)<r,.95);p.poly(np.stack([x+r*np.cos(t),y+r*np.sin(t)],1),'#c92f2c',.9,edge=.3,wob=1.2);p.white(np.hypot(p.tx-x+r*.3,p.ty-y+r*.35)<r*.2,.8)
    for cx,cy in ((130,120),(870,120),(500,60),(250,1480),(750,1480),(500,1530)):
        for i in range(6):berry(cx+p.r.normal(0,42),cy+p.r.normal(0,34),p.r.uniform(17,25))
    p.splat(34,['#c92f2c','#6b9a74'],(60,60,940,400),(2,6));p.splat(34,['#c92f2c','#6b9a74'],(60,1200,940,1560),(2,6))
def fallleaves(p):
    p.bloom(500,1380,680,'#f9e3bd',.5);p.bloom(500,120,560,'#f9e3bd',.4);C=[('#d9622b','#a8361f'),('#e8a22f','#c4691d'),('#b5342b','#7a1f22'),('#9aa04a','#6d7a35'),('#e07b39','#b5482a')]
    def maple(x,y,R,a,c):
        for k,l in ((0,1.),(.75,.86),(-.75,.86),(1.55,.6),(-1.55,.6)):
            p.petal(x,y,R*l,R*.52,a+k,c[0],.55,tip=.5,col2=c[1]);p.stroke([(x,y),(x+R*l*.4*np.cos(a+k),y+R*l*.4*np.sin(a+k)),(x+R*l*.8*np.cos(a+k),y+R*l*.8*np.sin(a+k))],3,1,c[1],.6)
        p.stroke([(x,y),(x-R*.4*np.cos(a),y-R*.4*np.sin(a)),(x-R*.75*np.cos(a+.2),y-R*.75*np.sin(a+.2))],5,3,c[1],.7)
    for x,y in ((120,60),(430,20),(880,60),(230,1590),(640,1600),(930,1580)):p.sprig(x,y,R_(60 if y<800 else -60)+p.r.normal(0,.5),p.r.uniform(210,330),'#8f8a45',8,(56,22))
    for i,(x,y,r) in enumerate(((150,1390,150),(420,1490,165),(700,1420,170),(910,1330,130),(880,1540,140),(60,1560,120),(290,1260,95),(560,1290,90),(110,110,130),(330,60,100),(900,120,140),(690,50,95),(60,300,75),(950,330,80))):maple(x,y,r,p.r.uniform(0,6.3),C[i%5])
    p.splat(50,['#d9622b','#e8a22f','#9aa04a'],(50,1100,950,1580),(2,8))
def candleglow(p):
    p.sky([(0,'#4a4365'),(.35,'#8a6a7c'),(.62,'#e0ac84'),(.8,'#f6d9a8'),(1,'#d9a878')],var=.07);q=np.clip(1-np.hypot((p.tx-500)/520,(p.ty-1040)/560),0,1);p.white(q**1.4,.75);p.lay((p.ty>1430)*1.,'#8a5a48',.6,edge=0,soft=8)
    for x,y,w in ((500,1130,104),(330,1240,84),(675,1210,90)):
        m=(np.abs(p.tx-x)<w/2)&(p.ty>y+9*np.cos((p.tx-x)/w*3.1))&(p.ty<1480);p.white(m,.96);p.lay(m*1.,'#f3d9a6',.6,edge=.3);p.lay(m*np.clip((p.tx-x)/w+.25,0,1),'#b9825a',.95,edge=0,soft=5);p.stroke([(x,y+4),(x+2,y-10),(x,y-26)],5,4,'#3a2a26',.9);fl=(((p.tx-x)/17)**2+((p.ty-y+58)/40)**2<1);p.white(fl,1);p.petal(x,y-20,88,40,-np.pi/2,'#f7b02e',.8,tip=.34,col2='#e8701c')
        p.white(((p.tx-x)/7)**2+((p.ty-y+44)/18)**2<1,.8)
    for i in range(12):p.sprig(500+(i-5.5)*70,1530,R_(np.interp(i,[0,11],[200,340])),p.r.uniform(150,260),['#5f7a5c','#7d9470'][i%2],7,(48,20))
S={k:v for k,v in globals().items() if k in 'roses wildflowers lavender sunflowers greenery poppies hydrangea blossom tulips lake hills birches shore snowwoods maples nightsky clouds pineberry fallleaves candleglow'.split()}
def edge(p):
    """hand-painted edge: the paper shows where the brush stopped"""
    d=np.minimum(np.minimum(p.tx,W-1-p.tx),np.minimum(p.ty,H-1-p.ty))+7*p.tex[1]*.8+3.5*p.tex[2]+1.2*p.gr;return np.clip((d-13)/2.4,0,1)
def go(k):
    p=Paint(k);S[k](p);a=edge(p);im=np.dstack([np.clip(p.c,0,1),a]);os.makedirs('s',exist_ok=True);Image.fromarray((im*255+.5).astype('uint8'),'RGBA').save(f's/{k}.png');return k
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    ks=sys.argv[1:] or list(S)
    with ProcessPoolExecutor(2) as ex:
        for f in [ex.submit(go,k) for k in ks]:
            try:print(f.result(),flush=True)
            except Exception as e:import traceback;traceback.print_exc()
