from PIL import Image,ImageColor
import numpy as np
from pathlib import Path
def rgb(s):return np.array(ImageColor.getrgb('#'+s))
ink=rgb('2B1F1A')
cream=rgb('F4E8CF')
def save(n,im):
 p=Path('img',n+'.png')
 colors,idx=np.unique(np.array(im).reshape(-1,4),axis=0,return_inverse=True)
 assert len(colors)<=256
 pal=Image.fromarray(idx.reshape(im.height,im.width).astype('uint8'))
 pal.putpalette(colors[:,:3].tobytes())
 pal.save(p,optimize=True,transparency=colors[:,3].tobytes())
 a=Image.open(p).convert('RGBA')
 assert a.getbbox()==(0,0,*im.size) and p.stat().st_size<40000
 return a
def read(n):
 a=Image.open('origen/'+n+'.png').convert('RGBA')
 return a.crop(a.getchannel('A').point(lambda v:255*(v>128)).getbbox())
cuts={
'boton-barra':(192,96,39,41,39),
'boton-barra-activo':(192,96,39,41,39),
'panel':(240,240,30,30,30),
'pestana':(160,88,23,23,8),
'marcador':(240,112,39,39,39),
'barra-marco':(240,40,19,24,19),
'aviso':(240,96,20,20,20),
'rotulo':(200,72,16,16,16)}
out={}
for n,(w,h,t,x,b) in cuts.items():
 im=read(n)
 if n=='pestana':im=im.crop((0,129,300,im.height))
 s=4
 H=h*s; W=w*s
 k=H/im.height
 if n=='pestana':k=.72
 a=np.asarray(im)
 xx=np.arange(W)
 xx=np.minimum(np.minimum(xx,W-1-xx),x*s-6)
 yy=np.arange(H)
 if n=='pestana':
  yy=np.where(yy<H//2,yy/k,im.height-(H-yy)/k).astype(int)
 else:yy=(yy/k).astype(int)
 v=a[yy[:,None],(xx/k).astype(int)]
 r,g,l,alpha=v.transpose(2,0,1)
 c=np.full((H,W,3),ink,dtype='uint8')
 if n in ('aviso','marcador'):
  c[r>=42]=rgb('2E2420'); c[r>140]=cream
 elif n=='barra-marco':
  c[r>65]=rgb('512E20');c[r>94]=rgb('663C29');c[r>170]=cream;c[l>227]=rgb('FFFCF1')
 elif n=='rotulo':
  c[r>115]=rgb('B5522F');c[g>155]=cream;c[l>240]=255
 elif n.endswith('activo'):
  c[r>120]=rgb('E9A820');c[g>196]=rgb('FFE18B')
 else:
  c[r>120]=cream;c[(r>120)&(g<195)]=rgb('CE9557');c[l>224]=rgb('FFFBEF')
 z=np.dstack((c,255*(alpha>128))).astype('uint8')
 if n=='boton-barra':mask=z[:,:,3].copy()
 if n.endswith('activo'):z[:,:,3]=mask
 if n=='pestana':z[110:-40,22:-22,:]=[*cream,255]
 z[t*s:(h-b)*s]=z[H//2]
 out[n]=save(n,Image.fromarray(z).resize((w,h),Image.Resampling.BOX))
for pressed in (False,True):
 suffix='-pulsado' if pressed else ''
 n='boton-redondo'+suffix
 v=np.array(read(n).resize((768,768)))
 r,g,l,a=v.transpose(2,0,1)
 if not pressed:mask=a>128
 c=np.full((768,768,3),ink,dtype='uint8')
 c[r>120]=rgb('DFC9A6') if pressed else cream
 if not pressed:c[(r>120)&(g<190)]=rgb('CB8C49')
 c[l>(216 if pressed else 226)]=rgb('FFFBEF')
 im=save(n,Image.fromarray(np.dstack((c,mask*255)).astype('uint8')).resize((192,192),Image.Resampling.BOX))
 out[n]=im
 for color,code in zip('verde azul rosa rojo mostaza petroleo'.split(),'3E8E5A 3B6FB5 D8648F C4392F E9A820 2F6F73'.split()):
  arr=np.array(im)
  p=arr[:,:,:3]
  face=rgb(code)*(.84 if pressed else 1)
  levels=[43,223,255] if pressed else [43,203,244,255]
  targets=[ink,face,face*.43+255*.57] if pressed else [ink,face*.64,face,face*.43+255*.57]
  red=p[:,:,0].copy()
  for i in range(3):p[:,:,i]=np.interp(red,levels,np.array(targets)[:,i]).round()
  name='boton-redondo-'+color+suffix
  out[name]=save(name,Image.fromarray(arr))
  assert np.array_equal(np.array(out[name])[:,:,3],np.array(im)[:,:,3])
preview=Image.new('RGB',(800,1000),'#96a9b5')
y=6
for n,(w,h,t,x,b) in cuts.items():
 a=out[n];v=np.array(a)
 assert (v[:,x:w-x]==v[:,x:x+1]).all() and (v[t:h-b]==v[t:t+1]).all(),n
 preview.paste(a,(5,y),a)
 z=Image.fromarray(v[np.clip(np.arange(h+10)-np.clip(np.arange(h+10)-t,0,10),0,h-1)[:,None],np.arange(520)-np.clip(np.arange(520)-x,0,520-w)])
 preview.paste(z,(262,y),z)
 y+=h+18
preview.save('prueba.png')
preview=Image.new('RGB',(980,280),'#96a9b5')
for i,a in enumerate(list(out.values())[8:]):
 a=a.resize((132,132));preview.paste(a,(140*(i%7),140*(i//7)),a)
preview.save('colores.png')
