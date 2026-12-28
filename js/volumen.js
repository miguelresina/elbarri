// Secciones elípticas en coordenadas Three. Envuelve únicamente las superficies visibles.
import { Malla } from './geom.js';
import { figura, pierna, coche, pulir } from './siluetas.js';
const opciones=new URLSearchParams(typeof location==='undefined'?'':location.search);
// Los modelos de cerca se activan expresamente en el perfil alto de la prueba.
export const primerPlano=opciones.get('curvas')==='1' && opciones.get('perfil')==='alto';
// Solo el visor aislado solicita la versión de exposición.
let detalle=false;
export function exposicion(valor){detalle=!!valor;}
// Detalles que solo necesitan la cara visible, como faros y rasgos de la cara.
export function frontal(m,x,z,y,w,h,c){
  const r=w*.5*Math.sign(x),a=y-h*.5,b=y+h*.5;
  m.quad([x,a,z+r],[x,a,z-r],[x,b,z-r],[x,b,z+r],c);
}
function perfil(m, filas, color, n=6, tapa=true, potencia=1){
  const curva=t=>Math.sign(t)*Math.pow(Math.abs(t),potencia);
  let prev;
  for(const [h,a,b,x=0,z=0,c=color] of filas){
    const ring=Array.from({length:n},(_,i)=>{
      const t=(i+.5)*Math.PI*2/n;
      return [x+a*curva(Math.cos(t)),h,z-b*curva(Math.sin(t))];
    });
    if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      m.quad(prev[i],prev[j],ring[j],ring[i],c);
    }
    prev=ring;
  }
  if(tapa)for(let i=1;i<n-1;i++)m.tri(prev[0],prev[i],prev[i+1],color);
}
// Mezcla las normales de vértices contiguos del mismo color para conservar pliegues y costuras.
function suavizar(m){
  const sum=new Map(),refs=[];
  for(let i=0;i<m.p.length;i+=3){
    const key=m.p.slice(i,i+3).concat(m.c.slice(i,i+3)).join(',');
    if(!sum.has(key))sum.set(key,[0,0,0]);
    const v=sum.get(key); refs.push(v);
    for(let j=0;j<3;j++)v[j]+=m.n[i+j];
  }
  refs.forEach((v,i)=>{
    const l=Math.hypot(...v)||1;
    const u=v.map((a,j)=>a/l*.92+.08*m.n[3*i+j]), k=Math.hypot(...u)||1;
    for(let j=0;j<3;j++)m.n[i*3+j]=u[j]/k;
  });
  return m.geometria();
}
export function modeloTorso(ropa,gorra,parte,mochila=false){
  if(detalle || (primerPlano && mochila))return figura(ropa,gorra,parte,mochila);
  const m=new Malla(), piel='#d89a72', oscuro='#382333';
  // Los perfiles de juego conservan las articulaciones y reducen los anillos intermedios.
  const simplificar=(filas,i)=>detalle?filas:filas.filter((_,k)=>k!==i);
  if(parte!=='cabeza'){
    perfil(m,simplificar([[.824,.198,.283],[.9,.186,.244],[1.076,.18,.235],[1.303,.188,.256,.008],[1.403,.158,.202],[1.459,.099,.115]],1),ropa,6);
    for(const d of [-1,1]){
      perfil(m,[[.933,.064,.059,.067,d*.303],[1.127,.102,.107,-.025,d*.281],[1.314,.115,.118,-.012,d*.218],[1.38,.059,.063,0,d*.181]],ropa,4,false);
      m.quad([.186,1.22,d*.063+.012],[.186,1.22,d*.063],[.166,1.396,d*.047],[.166,1.396,d*.047+.012],'#ffefd2');
    }
    perfil(m,[[1.235,.055,.086,-.14],[1.406,.113,.199,-.118],[1.483,.075,.157,-.091]],ropa,detalle?5:4);
    if(mochila){
      perfil(m,[[1,.081,.144,-.217],[1.09,.137,.188,-.211],[1.33,.115,.173,-.204],[1.417,.07,.139,-.18]],'#3c6057',8,true,.63);
      perfil(m,[[1.037,.04,.113,-.328],[1.19,.045,.128,-.328]],'#2a4540');
      for(const d of [-1,1])m.quad([.158,1.114,d*.12-.023],[.158,1.114,d*.12+.023],[.131,1.432,d*.135+.023],[.131,1.432,d*.135-.023],'#314b40');
    }
  }
  if(parte!=='ropa'){
    for(const d of [-1,1])perfil(m,[[.817,.038,.03,.098,d*.287],[.89,.06,.053,.085,d*.30],[.96,.048,.045,.061,d*.303]],piel,detalle?4:3,false);
    perfil(m,[[1.434,.083,.086],[1.56,.079,.077]],piel,4,false);
    perfil(m,[[1.50,.066,.073,.043],[1.565,.131,.121,.022],[1.664,.152,.142,.008],[1.734,.118,.115]],piel,8,false);
    perfil(m,simplificar([[1.56,.078,.115,-.074],[1.72,.118,.15,-.062],[1.752,.135,.141,-.021]],2),'#463030',detalle?7:5,false);
    for(const d of [-1,1]){
      perfil(m,[[1.599,.02,.018,-.003,d*.128],[1.655,.028,.022,0,d*.13]],piel,detalle?4:3);
      frontal(m,.148,-d*.048,1.634,.021,.029,oscuro);
      frontal(m,.148,-d*.049,1.664,.043,.007,oscuro);
    }
    frontal(m,.147,0,1.569,.044,.006,'#8e473a');
    m.tri([.155,1.601,.015],[.155,1.601,-.015],[.171,1.628,0],'#b97453');
    perfil(m,simplificar([[1.699,.183,.167],[1.762,.164,.153],[1.801,.123,.119],[1.838,.05,.05]],1),gorra,detalle?7:6);
    perfil(m,[[1.698,.103,.119,-.161],[1.72,.109,.123,-.161]],gorra,detalle?6:4);
  }
  return suavizar(m);
}
export function modeloPierna(pantalon,cerca=false){
  if(detalle || (primerPlano && cerca))return pierna(pantalon);
  const m=new Malla();
  perfil(m,[[-.78,.082,.075],[-.568,.098,.081,-.019],[-.403,.105,.093,.021],[.025,.104,.096]],pantalon,5,false);
  perfil(m,[[-.86,.174,.095,.049],[-.826,.178,.099,.049,0,'#e4d9c2'],...(detalle?[[-.78,.164,.096,.036]]:[]),[-.745,.095,.086,-.004]],'#373d4d',6,true,.65);
  return suavizar(m);
}

// Anillo biselado, con las esquinas recortadas en planta.
function anillo(x,h,l,b,d){
  return [[-l+d,b],[l-d,b],[l,b-d],[l,-b+d],[l-d,-b],[-l+d,-b],[-l,-b+d],[-l,b-d]].map(([u,z])=>[x+u,h,z]);
}
export function chapa(m,color,filas){
  if(!detalle && filas[0][3]<.23){
    // Carenado de dos ruedas, seis caras alrededor del eje longitudinal.
    const [x,h,l,b]=filas[0], [X,H,L,B]=filas.at(-1);
    perfil(m,[[h,l,b,x],[H,L,B,X]],color,6,true,.53);
    return;
  }
  let a;
  for(const [x,h,l,b,d,tinte] of filas){
    const b2=anillo(x,h,l,b,d);
    if(a)for(let i=0;i<8;i++)m.quad(a[i],a[(i+1)%8],b2[(i+1)%8],b2[i],tinte||color);
    a=b2;
  }
  for(let i=1;i<7;i++)m.tri(a[0],a[i],a[i+1],color);
}
export function rueda(m,x,y,r,w){
  if(!detalle){
    const n=r<.2?6:y?8:7, z0=-y-w/2,z1=-y+w/2;
    const ring=z=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),r+r*Math.sin(i*2*Math.PI/n),z]);
    const a=ring(z0),b=ring(z1);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      m.quad(b[i],a[i],a[j],b[j],'#25262d');
      for(const d of y?[Math.sign(-y)]:[-1,1]){
        const v=d>0?b:a;
        m.tri([x,r,d>0?z1:z0],v[d>0?i:j],v[d>0?j:i],'#22252c');
        // El centro de la rueda capta más luz que la goma exterior.
        m.c.splice(m.c.length-9,3,...(i%2?[.29,.31,.36]:[.19,.21,.23]));
      }
    }
    return;
  }
  const n=r<.2?6:10, s=y>0?-1:1, z=-y+s*w*.5;
  const p=(i,a,b)=>[x+r*a*Math.cos(i*2*Math.PI/n),r+r*a*Math.sin(i*2*Math.PI/n),b];
  for(let i=0;i<n;i++){
    const j=i+1;
    m.quad(p(i,1,-y+w*.5),p(i,1,-y-w*.5),p(j,1,-y-w*.5),p(j,1,-y+w*.5),'#22242b');
    for(const side of y===0?[-1,1]:[s]){
      const zz=y===0?side*w*.5:z;
      const a=side===1?i:j,b=side===1?j:i;
      // Neumático de perfil bajo con aro interior de cinco lados.
      const u=p(a,1,zz),v=p(b,1,zz),v2=p(b-b%2,.6,zz+.006*side),u2=p(a-a%2,.6,zz+.006*side);
      m.tri(u,v,u2,'#282832');
      if(i%2)m.tri(v,v2,u2,'#282832');
      if(i%2)m.tri([x,r,zz+.025*side],u2,v2,'#a1a5a9');
    }

  }
}
export function turismo(m,k,color,techo,largo,policia=false,cerca=false){
  if(!policia && (detalle || (primerPlano && cerca)))return coche(m,k,color,techo,largo);
  const compacto=largo<4,L=largo*.5,B=compacto?.826:.875,H=compacto?1.52:1.42, negro='#29303b';
  for(const d of [-1,1]) for(const e of [-1,1])rueda(m,d*largo*.31,e*(B-.074),compacto?.33:.34,.235);
  // Tres anillos con radios variables. Se mantiene la cara delantera para los faros.
  const inicio=m.p.length;
  const contorno=(l,w,h,r)=>[
    [-l+r,w],[l-r,w],[l-r*.22,w-r*.24],[l,w-r*.78],[l,-w+r*.78],[l-r*.22,-w+r*.24],
    [l-r,-w],[-l+r,-w],[-l+r*.22,-w+r*.24],[-l,-w+r*.78],[-l,w-r*.78],[-l+r*.22,w-r*.24]
  ].map(([x,z])=>[x,h,z]);
  const filas=[contorno(L-.094,B-.066,.266,.23),contorno(L,B,.445,.213),contorno(L-.003,B,.732,.206),contorno(L-.18,B-.066,.906,.315)];
  for(let i=1;i<filas.length;i++)for(let j=0;j<12;j++){
    const u=(j+1)%12;
    m.quad(filas[i-1][j],filas[i-1][u],filas[i][u],filas[i][j],i===1?negro:color);
  }
  for(let j=1;j<11;j++)m.tri(filas[3][0],filas[3][j],filas[3][j+1],color);
  pulir(m,inicio,.86);
  const a=anillo(-.29,.906,compacto?1.29:1.565,B-.075,.145);
  const b=anillo(compacto?-.485:-.344,H-.117,compacto?.746:.871,B-.177,.139);
  const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    if(i%2){ m.quad(a[i],a[j],b[j],b[i],color);continue; }
    const lateral=i%4===0;
    for(const [u,v,c] of lateral?[[0,.46,null],[.46,.51,negro],[.51,1,null]]:[[0,1,null]]){
      (c?m:k).quad(mix(a[i],a[j],u),mix(a[i],a[j],v),mix(b[i],b[j],v),mix(b[i],b[j],u),c||(lateral?'#344859':'#547082'));
    }
  }
  const techoInicio=m.p.length;
  const X=compacto?-.485:-.344, A=compacto?.746:.871;
  const dome=anillo(X,H-.036,A-.115,B-.242,.197);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    m.quad(b[i],b[j],dome[j],dome[i],techo);
    m.tri(dome[i],dome[j],[X,H+.01,0],techo);
  }
  pulir(m,techoInicio,.94);
  for(const d of [-1,1]){
    for(const e of [-1,1]){
      const x=e*(L+.002),z=d*(B-.312);
      const lamp=[[.143,0],[.103,.058],[-.103,.058],[-.143,0],[-.103,-.058],[.103,-.058]].map(([u,v])=>[x,.664+v,z-e*u]);
      for(let j=1;j<5;j++)m.tri(lamp[0],lamp[j],lamp[j+1],e>0?'#ffeac3':'#b52931');
    }
    if(m!==k){
      const x=.61,z=d*B;
      const a=[x,.963,z+d*.115],b=[x,.966,z-d*.132];
      const ring=[[x-.081,.931,z],[x+.072,.931,z],[x+.062,1.017,z],[x-.071,1.019,z]];
      for(let j=0;j<4;j++){const v=ring[j],w=ring[(j+1)%4];m.tri(v,w,d>0?a:b,negro);m.tri(w,v,d>0?b:a,negro)}
    }
    
    const z=d*(B+.004);m.quad([-.19-d*.08,.716,z],[-.19+d*.08,.716,z],[-.19+d*.08,.746,z],[-.19-d*.08,.746,z],'#a4a9a7');
    if(policia)m.caja(0,.886*d,1.9,.034,.55,.777,'#1f4fa0');
  }
  frontal(m,L+.002,0,.57,.694,.19,negro);
  frontal(m,L+.006,0,.642,.68,.018,'#afb7be');
  for(const s of [-1,1])frontal(m,s*(L+.009),0,.537,.335,.072,'#ebead8');
  if(k!==m)for(const d of [-1,1]){
    const z=d*.351;
    const a=[-.31,.907,z-.21],b=[-.31,.907,z+.21],c=[-.40,H-.282,z+.18],q=[-.40,H-.282,z-.18];
    m.quad(a,b,c,q,'#292632');m.quad(b,a,q,c,'#292632');
  }
  if(policia)for(const d of [-1,1])m.caja(-.35,.32*d,.25,.55,H,H+.14,d>0?'#e02f2f':'#1f6fe0');
}
