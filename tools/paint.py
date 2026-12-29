import numpy as np,sys,json,zlib,os
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor
S=960
def noise(rng,sc,oct=1):
    out=np.zeros((S,S));a=1
    for o in range(oct):
        n=max(3,int(S/sc)+3);g=rng.standard_normal((n,n));z=N.zoom(g,S/(n-2.0),order=3)[:S+8,:S+8][:S,:S]
        out+=a*z;a*=.5;sc/=2
    return out/out.std()
Y,X=np.mgrid[0:S,0:S].astype(float)
def warp(im,dx,dy,order=1):
    if im.ndim==2:return N.map_coordinates(im,[Y+dy,X+dx],order=order,mode='nearest')
    return np.stack([warp(im[...,i],dx,dy) for i in range(im.shape[2])],-1)
def grade(c):
    # printed-gouache colour: calmer and a little warm
    l=(c@np.array([.3,.59,.11]))[...,None];c=l+(c-l)*.86
    return np.clip(c*np.array([1,.985,.955])+np.array([0,.004,.006]),0,1)
def paint(k,out='p'):
    rng=np.random.default_rng(zlib.crc32(k.encode()))
    L=lambda v:np.asarray(Image.open(f'l/{k}.{v}.png').convert('RGBA')).astype(float)/255
    c=L('c');w=L('w');b=L('k')
    over=lambda im,bg:im[...,:3]*im[...,3:]+bg*(1-im[...,3:])
    ink=np.clip((over(w,1.)-over(b,1.)).mean(-1),0,1)   # where the pen goes
    al=c[...,3];rgb=c[...,:3]
    # spread colour under transparent edge so warping never shows a fringe
    idx=N.distance_transform_edt(al<.5,return_distances=False,return_indices=True);rgb=rgb[idx[0],idx[1]]
    n1,n2=noise(rng,110),noise(rng,110);j1,j2=noise(rng,26),noise(rng,26)
    dx=n1*3.2+j1*1.1+3.5;dy=n2*3.2+j2*1.1-2.5
    rgb=warp(rgb,dx,dy);al=warp(al,dx,dy)
    al=np.clip((N.gaussian_filter(al,1.6)+.05*noise(rng,9)-.5)*3.2+.5,0,1)
    base=N.gaussian_filter(rgb,(1.5,1.5,0))
    # edges between washes: pigment gathers there
    lum=base.sum(-1);e=np.hypot(N.sobel(lum,0),N.sobel(lum,1))>.55
    d=N.distance_transform_edt(~(e|(al<.5)))
    pool=np.exp(-d/5.)*np.clip(1+.6*noise(rng,60),0,2)
    wash=.93+.10*noise(rng,170)+.055*noise(rng,48,2)+.022*noise(rng,5)
    soft=N.gaussian_filter(al,38);shade=np.clip(N.shift(soft,(-34,-26),mode='constant')-soft,-.5,.5)
    dens=np.clip(wash+.30*pool+shade*-.0+np.clip(-shade,0,1)*.75-np.clip(shade,0,1)*.55,.45,1.75)[...,None]
    g=grade(base);col=1-(1-g)*dens
    dark=np.clip(dens-1,0,1);col=np.clip(col*(1-.16*dark),0,1)
    # coloured-pencil strokes on the shadow side
    u=(X*.80+Y*.60)+3.0*noise(rng,60)+1.2*noise(rng,18);per=15.;h=np.abs(((u/per)%1)-.5)*2
    hat=np.clip((h-.62)*4,0,1)*np.clip(.75+.5*noise(rng,30),0,1)
    zone=np.clip((-shade-.10)*6+.35*noise(rng,90),0,1);col=col*(1-(.20*hat*zone)[...,None]*np.array([.95,1,.9]))
    # a cool shadow on whites so they are not dead paper
    sat=(g.max(-1)-g.min(-1))[...,None];wh=np.clip((g.min(-1)[...,None]-.86)/.1,0,1)*(sat<.1)
    sh=np.clip(-shade,0,1)[...,None];col=col-wh*sh*np.array([.30,.24,.14])
    # pen
    m1,m2=noise(rng,75),noise(rng,75);q1,q2=noise(rng,20),noise(rng,20)
    I=warp(ink,m1*2.6+q1*1.0,m2*2.6+q2*1.0)
    core=N.gaussian_filter(I,5.5);I=N.gaussian_filter(I,2.6)
    # pressure: the line swells and thins; solid black areas stay solid
    t=.50+.19*noise(rng,85)+.05*noise(rng,16);t=np.where(core>.8,.3,np.clip(t,.13,.80));I=np.clip((I-t)*5+.5,0,1)
    I*=np.clip(.97+.03*noise(rng,11),0,1)
    pen=np.array([.16,.125,.13])
    A=np.clip(al+I*(1-al),0,1);rgbo=(col*al[...,None]*(1-I[...,None])+pen*I[...,None])/np.maximum(A,1e-4)[...,None]
    im=Image.fromarray((np.dstack([np.clip(rgbo,0,1),A])*255+.5).astype('uint8'),'RGBA')
    os.makedirs(out,exist_ok=True);im.save(f'{out}/{k}.png');return k
if __name__=='__main__':
    ks=sys.argv[1:] or json.load(open('keys.json'))
    with ProcessPoolExecutor() as ex:
        for k in ex.map(paint,ks):pass
    print(len(ks))
