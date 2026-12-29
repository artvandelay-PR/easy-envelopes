"""Painted paper for the funny cards: colour panels with brushy edges, loose blobs, hills, and small pictures for inside the heartfelt cards."""
import json,os,numpy as np,cv2
from PIL import Image
from scipy import ndimage as N
import scenes as S
from scenes import Paint,hx,edge
os.makedirs('w',exist_ok=True)
PAL={'sunny':('#f8cf5a','#fdf3d0'),'sky':('#a6cfe9','#e8f3f9'),'mint':('#a9d8c0','#eaf6ee'),'rose':('#f0a9b4','#fcecee'),'plum':('#6f4a86','#efe6f3'),'navy':('#2c4470','#e8edf5'),'cream':('#f1e1c0','#fdf7ea'),'coral':('#ef8f73','#fdece4'),'forest':('#3b6b4c','#e8f1e6'),'gold':('#e3b548','#fbf2d8'),'slate':('#647789','#ecf0f3'),'cherry':('#b93a35','#fbebe6'),'lilac':('#c0b0e0','#f3eefa'),'ocean':('#2f7a8c','#e4f1f3'),'kraft':('#cfad80','#f6ecdb'),'night':('#2a3056','#e8e9f5'),'snow':('#cbdfee','#f4f9fc')}
save=lambda im,n:Image.fromarray((np.clip(im,0,1)*255+.5).astype('uint8'),'RGBA').save(f'w/{n}.png')
def panel(name,col,i):
    p=Paint(name,'#ffffff');dark=hx(col).mean()<.55
    v=1+.055*p.tex[0]+.03*p.tex[1]+.012*p.tex[2]+.012*p.gr;st=.02*np.sin(p.ty/23+1.4*p.tex[0]);d=np.minimum(np.minimum(p.tx,999-p.tx),np.minimum(p.ty,1599-p.ty));v=v+st+.10*np.exp(-d/16.)
    c=1-(1-hx(col))*np.clip(v,.6,1.35)[...,None]
    if dark:c=np.clip(hx(col)*(1+(1-v)*1.1)[...,None],0,1)
    save(np.dstack([c,edge(p)]),name);return p
for i,(k,(b,l)) in enumerate(PAL.items()):
    panel(k,b,i);panel(k+'-l',l,i)
    # a loose blob to sit a drawing on
    p=Paint(k+'blob','#ffffff');y,x=np.mgrid[0:1000,0:1000];a=np.arctan2(y-500,x-500);r=np.hypot(x-500,(y-500)*1.04);q=430+22*np.sin(3*a+i)+14*np.sin(5*a+2*i)+9*p.tex[1][:1000,:1000]+4*p.tex[2][:1000,:1000]
    m=np.clip((q-r)/3+.5,0,1);v=1+.10*p.tex[0][:1000,:1000]+.05*p.tex[1][:1000,:1000]+.02*p.gr[:1000,:1000]+.16*np.exp(-np.clip(q-r,0,999)/12);base=hx(b) if hx(b).mean()>.55 else hx(b)*.45+.55
    save(np.dstack([1-(1-base)*np.clip(v,.6,1.5)[...,None],m]),k+'-b')
for n,(c1,c2) in {'green':('#9cc483','#7fae6a'),'snow':('#dbe7f1','#f6fafd'),'fall':('#cf9a55','#ddb06a'),'sand':('#e2c98c','#f0dcae')}.items():
    p=Paint('hill'+n,'#ffffff');X,Y=p.tx[:560],p.ty[:560];al=np.zeros((560,1000));C=np.ones((560,1000,3))
    for c,f in ((c1,lambda x:120+46*np.sin(x/170+1)+7*np.sin(x/41)),(c2,lambda x:255+34*np.sin(x/210+3)+5*np.sin(x/37))):
        l=f(X)+3*p.tex[2][:560];m=np.clip((Y-l)/3,0,1);v=1+.13*p.tex[0][:560]+.07*p.tex[1][:560]+.02*p.gr[:560]+.22*np.exp(-np.clip(Y-l,0,999)/8);C=C*(1-m[...,None])+(1-(1-hx(c))*np.clip(v,.5,1.6)[...,None])*m[...,None];al=np.maximum(al,m)
    e=edge(p)[-560:];save(np.dstack([C,al*e]),'hill-'+n)
crop={'roses':(120,900,900),'wildflowers':(60,960,880),'lavender':(110,640,780),'sunflowers':(20,900,960),'greenery':(60,1130,880),'poppies':(120,930,800),'hydrangea':(30,920,940),'blossom':(20,1060,820),'tulips':(60,880,880),'lake':(60,640,880),'hills':(120,640,860),'birches':(60,820,880),'shore':(100,680,820),'snowwoods':(60,780,880),'maples':(60,860,880),'nightsky':(100,1040,820),'clouds':(80,940,840),'pineberry':(100,1250,800),'fallleaves':(60,1150,880),'candleglow':(170,980,700)}
for k,(x,y,w) in crop.items():
    im=np.asarray(Image.open(f's/{k}.png')).astype(float)/255;h=int(w*.52);h=min(h,1590-y);c=im[y:y+h,x:x+w,:3];q=cv2.resize(c,(760,int(760*h/w)),interpolation=cv2.INTER_AREA);H=q.shape[0];p=Paint(k+'v','#ffffff');yy,xx=np.mgrid[0:H,0:760];d=np.hypot((xx-380)/372,(yy-H/2)/(H/2-4))**1.0;d=(np.abs((xx-380)/370)**2.6+np.abs((yy-H/2)/(H/2-6))**2.6)**(1/2.6);m=np.clip((1-d+.035*p.tex[1][:H,:760]+.02*p.tex[2][:H,:760])/.07,0,1)
    save(np.dstack([q,m]),'v-'+k)
print(len(os.listdir('w')))
# tall slivers of each painting, for the side of an envelope
side={'roses':660,'wildflowers':300,'lavender':330,'sunflowers':360,'greenery':40,'poppies':620,'hydrangea':330,'blossom':640,'tulips':330,'lake':10,'hills':560,'birches':20,'shore':640,'snowwoods':0,'maples':10,'nightsky':640,'clouds':600,'pineberry':40,'fallleaves':640,'candleglow':340}
foot={'roses':620,'sunflowers':700,'hydrangea':650,'tulips':560,'lavender':420}
for k,x in side.items():
    im=np.asarray(Image.open(f's/{k}.png')).astype(float)/255;y=foot.get(k,0);c=im[y:1590,x:x+340,:3];W0=340;H=c.shape[0] if y==0 else c.shape[0]
    # a short painting keeps its flowers at the foot and fades to paper above them
    p=Paint(k+'side','#ffffff');full=np.ones((1590,W0,3))*np.array([1,.992,.973]);full[1590-c.shape[0]:]=c;yy,xx=np.mgrid[0:1590,0:W0]
    d=np.minimum(np.minimum(xx,W0-1-xx),np.minimum(yy,1589-yy))+7*p.tex[1][:1590,:W0]*.8+3.5*p.tex[2][:1590,:W0];m=np.clip((d-13)/2.6,0,1)
    save(np.dstack([full,m]),'side-'+k)
