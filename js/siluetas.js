// Coordenadas de Three, frente +X, arriba +Y. Cada superficie comparte normales
// entre sus propias secciones; los labios y costuras se mantienen independientes.
import {Malla} from './geom.js';
const {sin,cos,PI,pow,abs,sign}=Math, tau=2*PI;
const powS=(t,k)=>sign(t)*pow(abs(t),k);
export function pulir(m,desde=0,f=.94){
  const indices=new Map(),refs=[];
  for(let i=desde;i<m.p.length;i+=3){
    const key=[0,1,2].map(j=>Math.round(m.p[i+j]*1e5)).join('/');
    if(!indices.has(key))indices.set(key,[]);
    const ls=indices.get(key);ls.push(i);refs.push(ls);
  }
  const orig=m.n.slice(desde);
  refs.forEach((ls,n)=>{
    const i=3*n;let x=0,y=0,z=0;
    for(const k of ls){
      const j=k-desde;
      if(orig[j]*orig[i]+orig[j+1]*orig[i+1]+orig[j+2]*orig[i+2]<-.18)continue;
      x+=orig[j];y+=orig[j+1];z+=orig[j+2];
    }
    const l=Math.hypot(x,y,z)||1;
    const v=[x,y,z].map((a,j)=>a*f/l+orig[i+j]*(1-f)),d=Math.hypot(...v)||1;
    for(let j=0;j<3;j++)m.n[desde+i+j]=v[j]/d;
  });
}
function bandas(m,n,rows,fn,color,inv=false){
  const start=m.p.length;
  let a;
  for(let k=0;k<rows;k++){
    const b=Array.from({length:n},(_,i)=>fn(i*tau/n,k,i));
    if(a)for(let i=0;i<n;i++){
      const j=(i+1)%n,c=typeof color==='function'?color(k,i):color;
      if(inv)m.quad(a[j],a[i],b[i],b[j],c);else m.quad(a[i],a[j],b[j],b[i],c);
    }
    a=b;
  }
  pulir(m,start);
}
function forma(m,c,rows,n=12,p=1){
  bandas(m,n,rows.length,(t,k)=>{
    const [y,a,b,x=0,z=0]=rows[k];return [x+a*powS(cos(t),p),y,z-b*powS(sin(t),p)];
  },c);
}
function oval(m,c,x,y,z,a,b,d,n=10,r=6,p=1,tilt=0){
  n=Math.max(6,Math.round(n*.72)); r=Math.max(4,Math.round(r*.68));
  const rows=Array.from({length:r+1},(_,i)=>{
    const t=PI*(i/r-.5),k=powS(cos(t),p),u=powS(sin(t),p);
    return [y+b*u,a*k,d*k,x+tilt*u,z];
  });
  forma(m,c,rows,n,p);
}
function cordon(m,c,pts,r=.006,n=5){
  const t=pts.map((q,i)=>{
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=Math.hypot(x,y,z)||1;
    const u=abs(y/d)>.96?[1,0,0]:[0,1,0],v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]],l=Math.hypot(...v)||1;
    const w=[y*v[2]-z*v[1],z*v[0]-x*v[2],x*v[1]-y*v[0]];
    return (a,j)=>q[j]+r*(cos(a)*v[j]+sin(a)*w[j]/d)/l;
  });
  bandas(m,n,t.length,(a,i)=>[0,1,2].map(j=>t[i](a,j)),c);
}
export function figura(ropa,gorra,parte,bolsa=false){
  const m=new Malla(), piel='#d69367',pelo='#35212a',tela='#eadab4';
  if(parte!=='cabeza'){
    forma(m,ropa,[[.818,0,0],[.825,.165,.241],[.837,.173,.25],[.878,.174,.246],[.90,.19,.249],[.964,.182,.233],[1.055,.166,.216],[1.185,.161,.218],[1.302,.18,.246,.01],[1.356,.166,.25,.006],[1.398,.147,.222],[1.435,.12,.17],[1.46,.089,.11],[1.46,0,0]],16,.91);
    forma(m,ropa,[[1.212,.03,.044,-.135],[1.29,.106,.14,-.132],[1.397,.119,.19,-.107],[1.475,.098,.173,-.084],[1.494,.052,.125,-.07],[1.47,0,0,-.071]],12);
    for(const d of [-1,1]){
      const arm=[[.937,.055,.055,.083,.281],[.972,.064,.06,.076,.288],[1.012,.075,.069,.056,.298],[1.1,.084,.076,-.004,.306],[1.146,.085,.077,-.029,.302],[1.218,.083,.077,-.027,.287],[1.317,.092,.084,-.008,.245],[1.37,.091,.083,0,.219],[1.407,.062,.047,0,.198],[1.42,0,0,0,.18]];
      forma(m,ropa,arm.map(([y,a,b,x,z])=>[y,a,b,x,d*z]),10);
      forma(m,ropa,[[.92,.05,.049,.097,d*.276],[.925,.058,.052,.097,d*.276],[.965,.062,.057,.076,d*.288]],10);
      cordon(m,tela,[[.109,1.426,d*.059],[.175,1.335,d*.062],[.183,1.29,d*.061],[.173,1.18+d*.022,d*.076]]);
    }
    forma(m,ropa,[[.824,.167,.242],[.832,.176,.25],[.871,.177,.249],[.88,.17,.243]],16,.91);
    for(const d of [-1,1]){
      cordon(m,ropa,[[.166,1.049,d*.058],[.158,1.007,d*.105],[.155,.957,d*.131]],.008);
      oval(m,tela,.174,1.18+d*.022,d*.076,.007,.013,.007,6,4);
    }
    if(bolsa){
      oval(m,'#355a56',-.215,1.191,0,.137,.222,.179,14,9,.63);
      oval(m,'#24413e',-.341,1.112,0,.042,.087,.13,12,6,.58);
      cordon(m,'#bf8751',[[-.365,1.16,-.111],[-.387,1.17,0],[-.365,1.16,.111]],.009);
      for(const d of [-1,1])cordon(m,'#274540',[[-.216,1.34,d*.122],[-.092,1.451,d*.135],[.036,1.436,d*.155],[.136,1.351,d*.158],[.139,1.225,d*.144],[.104,1.037,d*.174]],.023,8);
    }
  }
  if(parte!=='ropa'){
    for(const d of [-1,1]){
      oval(m,piel,.103,.89,d*.275,.047,.074,.04,9,6,.83,-.016);
      oval(m,piel,.139,.895,d*.246,.022,.042,.02,6,4,1,-.01);
    }
    forma(m,piel,[[1.415,.093,.092],[1.478,.073,.071],[1.565,.079,.08,.008]],10);
    forma(m,piel,[[1.499,0,0,.057],[1.504,.061,.065,.057],[1.525,.101,.099,.037],[1.576,.133,.125,.02],[1.625,.147,.136,.013],[1.682,.15,.138,.006],[1.724,.144,.139],[1.778,.102,.107],[1.8,0,0]],18,.92);
    oval(m,pelo,-.061,1.673,0,.106,.141,.15,16,9,.91);
    for(const d of [-1,1]){
      oval(m,piel,.002,1.603,d*.135,.031,.044,.024,8,6);
      oval(m,'#b4674a',.017,1.605,d*.15,.013,.024,.01,7,5);
      oval(m,pelo,.021,1.691,d*.129,.038,.058,.012,8,5);
      oval(m,'#32222a',.152,1.632,d*.051,.011,.019,.012,9,6);
      oval(m,'#fffae7',.162,1.64,d*.051+.003,.003,.004,.003,6,4);
      cordon(m,pelo,[[.153,1.666,d*.026],[.15,1.673,d*.047],[.141,1.674,d*.067],[.131,1.668,d*.079]],.006);
    }
    oval(m,'#cf8358',.158,1.602,0,.022,.021,.022,10,6,.9,-.009);
    cordon(m,'#7c3d34',[[.151,1.575,-.034],[.155,1.567,-.017],[.155,1.566,.005],[.152,1.572,.03]],.0036);
    forma(m,gorra,[[1.704,.159,.15,-.005],[1.721,.173,.155,-.009],[1.754,.165,.152,-.012],[1.79,.138,.132,-.013],[1.82,.094,.093,-.012],[1.833,.04,.04,-.01],[1.834,0,0,-.01]],18);
    oval(m,gorra,-.177,1.715,0,.108,.012,.123,14,4,.83);
    oval(m,gorra,-.012,1.833,0,.019,.005,.019,8,4);
    oval(m,'#c89452',.159,1.744,0,.007,.017,.024,8,5,.75);
  }
  return m.geometria();
}
export function pierna(c){
  const m=new Malla();
  forma(m,c,[[-.787,.074,.068],[-.734,.084,.077,-.006],[-.602,.091,.086,-.02],[-.515,.092,.084,-.014],[-.433,.097,.088,.011],[-.386,.104,.094,.017],[-.325,.109,.099,.006],[-.194,.126,.112],[-.077,.129,.117],[.023,.113,.104],[.044,0,0]],12);
  forma(m,'#f2dfbc',[[-.86,0,0,.046],[-.859,.156,.085,.049],[-.846,.17,.092,.052],[-.821,.171,.093,.052],[-.81,.16,.087,.054]],14,.76);
  forma(m,'#374252',[[-.821,.169,.092,.052],[-.796,.166,.091,.049],[-.781,.146,.089,.035],[-.746,.104,.084,.001],[-.727,.084,.077,-.005],[-.73,0,0]],14,.84);
  for(const d of [-1,1])cordon(m,'#c2af8d',[[.102,-.752,d*.085],[.06,-.781,d*.091],[-.025,-.787,d*.084]],.008);
  for(let i=0;i<3;i++){
    const x=.074+i*.024,y=-.736-.012*i;
    cordon(m,'#d7cdb1',[[x-.01,y-.015,-.047],[x,y,0],[x-.01,y-.015,.047]],.004,4);
  }
  return m.geometria();
}
function neumatico(m,x,z,r,d){
  const n=16;
  const aro=(c,rows)=>bandas(m,n,rows.length,(t,k)=>{
    const [a,b]=rows[k];return [x+r*a*cos(t),r+r*a*sin(t),z+b*d];
  },c,d<0);
  aro('#252530',[[0,-.177],[.92,-.177],[1,-.123],[1,-.032],[.92,.002],[.641,0]]);
  aro('#c1c5c6',[[.67,0],[.606,.011],[.552,.004]]);
  aro('#394251',[[.56,.002],[0,.002]]);
  for(let i=0;i<5;i++){
    const t=i*tau/5;
    const P=(a,b)=>[x+r*a*cos(t+b),r+r*a*sin(t+b),z+d*.013];
    const p=[P(.14,-.38),P(.598,-.09),P(.594,.14),P(.14,.37)];
    m.quad(...(d<0?p.reverse():p),'#a6afb4');
  }
  aro('#b5bdbe',[[.214,.013],[.176,.022],[0,.022]]);
  aro('#273a43',[[.102,.023],[0,.023]]);
}
export function coche(m,k,color,techo,largo){
  const corto=largo<4,L=largo/2,B=corto?.826:.875,r=corto?.33:.34,H=corto?1.55:1.425;
  const gris='#24303a',faro='#fff0c1',plata='#bec5c4';
  // Cintura y hombros. El centro de cada sección se desplaza para definir el capó.
  const body=[
    [.247,L-.127,B-.091,0],[.294,L-.045,B-.054,0],[.365,L-.009,B-.024,0],
    [.456,L,B-.01,0],[.637,L-.016,B,0],[.747,L-.044,B-.007,-.009],
    [.813,L-.086,B-.026,-.036],[.86,L-.176,B-.059,-.076],
    [.896,L-.37,B-.091,-.17],[.91,L-.61,B-.15,-.219],[.91,0,0,-.219]];
  forma(m,i=>i<=2?gris:color,body,32,.407);
  const x0=corto?-.285:-.258,x1=corto?-.458:-.316,half=corto?1.334:1.602,roof=corto?.725:.836;
  // Ajuste de la línea de techo, curvas de los pilares A y C y ensanche de la luna.
  function angle(i){
    const j=i%24;
    return (i+(j===11?.993:j===13?-.993:0))*tau/48;
  }
  const shell=(t,u)=>{
    const q=.72*u+.28*u*u, a=half+(roof-half)*q,b=B-.062-.162*q;
    const X=x0+(x1-x0)*q+a*powS(cos(t),.45);
    return [X,.869+(H-.106-.869)*u+.028*powS(cos(t),.45)*(u-1),-b*powS(sin(t),.45)];
  };
  const n=48,ventanas=m.p.length,vidrios=k.p.length;
  for(let i=0;i<n;i++){
    const p=i%n,j=i%24;
    const pillar=(j===5||j===18||j===11||j===12);
    for(const [a,b] of [[0,.09],[.09,.54],[.54,1]]){
      const glass=a>=.09&&!pillar;
      const mesh=glass?k:m;
      const c=glass?(a>.5?'#45657b':'#30495e'):(pillar&&(j===11||j===12))?gris:color;
      const A=angle(p),C=angle(p+1);
      mesh.quad(shell(A,a),shell(C,a),shell(C,b),shell(A,b),c);
    }
  }
  pulir(m,ventanas);
  if(k!==m)pulir(k,vidrios);
  const rings=[[H-.106,roof,B-.224,x1],[H-.067,roof-.054,B-.243,x1],[H-.034,roof-.149,B-.29,x1],[H-.009,roof-.346,B-.413,x1],[H,0,0,x1]];
  bandas(m,48,rings.length,(_,k,i)=>{
    const [y,a,b,x]=rings[k],t=angle(i);
    return [x+a*powS(cos(t),.45),y,-b*powS(sin(t),.45)];
  },techo);
  for(const d of [-1,1]){
    for(const e of [-1,1]){
      const x=e*largo*.31;
      // Guardabarros sobre la rueda, con un reborde pintado.
      const borde=Array.from({length:15},(_,i)=>{
        const t=i*PI/14;
        return [x+(r+.045)*cos(t),r+(r+.045)*sin(t),d*(B-.002)];
      });
      oval(m,'#20232c',x,r+.036,d*(B-.014),r+.052,r+.018,.025,20,10);
      cordon(m,color,borde,.023,6);
      neumatico(m,x,d*(B+.034),r,d);
      const del=e>0;
      const spot=(c,dist,alto,ancho,grosor)=>{
        const start=m.p.length,center=B-.32;
        oval(m,c,e*(L-dist),alto,d*center,.039,grosor,ancho,16,8,.75);
        for(let i=start;i<m.p.length;i+=3){
          const z=abs(m.p[i+2]),y=m.p[i+1];
          const length=(L-.022-.3*Math.max(0,y-.64))*(1-pow(z/(B-.005),4.91))**.2036;
          m.p[i]=e*(length-(dist-.071)+(m.p[i]*e-(L-dist)));
        }
        pulir(m,start);
      };
      spot(del?'#203442':'#7d252b',.084,del?.671:.683,.213,.093);
      spot(del?faro:'#e74939',.069,del?.682:.695,.185,.063);

    }
    const seam=x0;
    cordon(m,'#293943',[[seam,.362,d*(B-.02)],[seam,.458,d*(B-.007)],[seam,.638,d*(B+.002)],[seam,.748,d*(B-.004)],[seam,.814,d*(B-.023)],[seam,.868,d*(B-.06)]],.004,4);
    const mx=corto?.614:.849;
    cordon(m,gris,[[mx,.934,d*(B-.121)],[mx-.022,.972,d*(B+.038)]],.026,7);
    oval(m,color,mx-.032,1.008,d*(B+.062),.09,.055,.121,12,7,.84);
    oval(m,'#91a7ab',mx-.104,1.008,d*(B+.069),.024,.039,.096,10,5);
    for(const x of [-.978,-.072])oval(m,plata,x,.768,d*(B-.013),.083,.014,.017,10,4,.83);
    cordon(m,gris,[[-.738,.319,d*(B-.032)],[0,.312,d*(B-.027)],[.737,.319,d*(B-.032)]],.019,6);
  }
  oval(m,gris,L-.016,.481,0,.033,.091,.413,14,7,.64);
  oval(m,plata,L+.014,.516,0,.008,.009,.336,10,4,.72);
  for(const d of [-1,1])oval(m,'#f4efd6',d*(L+.012),.454,0,.009,.043,.161,10,5,.44);
  oval(m,plata,L-.012,.692,0,.019,.037,.044,10,6);
  oval(m,plata,-L+.023,.676,0,.012,.042,.044,10,6);
  oval(m,gris,-L+.019,.575,0,.018,.018,.109,10,6);
  if(k!==m)for(const d of [-1,1])oval(m,'#27313c',-.29,1.038,d*.33,.117,.204,.218,8,6,.76);
}
