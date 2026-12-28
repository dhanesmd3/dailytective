// @ts-nocheck
// Alat gambar: garis tinta dengan tebal bervariasi + dua gaya pewarnaan.
const KULIT=new Set(['#f0c096','#e3a878','#e3a877','#f0bf95','#e8b88e','#dda67a','#cb905f','#c58a5c','#b57d50','#edbe96','#e6b994']);
export const INK='#1b1512';
/** polos = tanpa latar & kertas, untuk potret yang ditempel di foto keluarga. */
export const mode={polos:false};
const f=n=>n.toFixed(1);
export function cr(P,closed=false,n=14){
  const g=i=>closed?P[(i+P.length)%P.length]:P[Math.max(0,Math.min(P.length-1,i))];
  const out=[],m=closed?P.length:P.length-1;
  for(let i=0;i<m;i++){
    const b=g(i),c=g(i+1);let a=g(i-1),d=g(i+2);
    if(b[2]==='c')a=b; if(c[2]==='c')d=c;
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
      out.push([0,1].map(j=>.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(-a[j]+3*b[j]-3*c[j]+d[j])*t3)));}
  }
  if(!closed)out.push(P[P.length-1].slice(0,2));
  return out;
}
export const d=(q,z)=>'M'+q.map(p=>f(p[0])+' '+f(p[1])).join('L')+(z?'Z':'');
export const ell=(cx,cy,rx,ry,rot=0,n=12)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI,x=rx*Math.cos(a),y=ry*Math.sin(a),r=rot*Math.PI/180;return[cx+x*Math.cos(r)-y*Math.sin(r),cy+x*Math.sin(r)+y*Math.cos(r)]});
export const cap=(x1,y1,x2,y2,w)=>{const a=Math.atan2(y2-y1,x2-x1),o=[];for(let i=0;i<=5;i++){const b=a+Math.PI/2+i/5*Math.PI;o.push([x1+Math.cos(b)*w/2,y1+Math.sin(b)*w/2])}for(let i=0;i<=5;i++){const b=a-Math.PI/2+i/5*Math.PI;o.push([x2+Math.cos(b)*w/2,y2+Math.sin(b)*w/2])}return o};
export const rot=(P,cx,cy,deg)=>{const r=deg*Math.PI/180;return P.map(([x,y,c])=>[cx+(x-cx)*Math.cos(r)-(y-cy)*Math.sin(r),cy+(x-cx)*Math.sin(r)+(y-cy)*Math.cos(r),c])};
export class Kanvas{
  constructor(gaya){this.g=gaya;this.o=[];this.defs=[];this.id=0;}
  flt(n){return ` filter="url(#${n})"`}
  raw(s){this.o.push(s)}
  open(a){this.raw(`<g ${a}>`)} close(){this.raw('</g>')}
  garis(P,w=6,{closed=false,color=INK,min=.12}={}){
    if(this.g==='catair'){w*=.72; if(color===INK)color='#33241d';}
    const q=cr(P,closed),N=q.length,L=[],R=[];
    for(let i=0;i<N;i++){
      const a=q[closed?(i-1+N)%N:Math.max(0,i-1)],b=q[closed?(i+1)%N:Math.min(N-1,i+1)];
      let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
      const t=i/(N-1);
      let k=closed?1+.38*Math.abs(nx*.5+ny*.86)-.15:min+(1-min)*Math.pow(Math.sin(Math.PI*Math.min(1,.06+t*.94)),.6);
      k*=1+.1*Math.sin(i*.21+P.length);
      const h=w*k/2;L.push([q[i][0]+nx*h,q[i][1]+ny*h]);R.push([q[i][0]-nx*h,q[i][1]-ny*h]);
    }
    const p=closed?d(L,1)+d(R.reverse(),1):d([...L,...R.reverse()],1);
    this.raw(`<path d="${p}" fill="${color}" fill-rule="evenodd" stroke="${color}" stroke-width=".8" stroke-linejoin="round"${this.g==='catair'?this.flt('goyang',p):''}/>`);
  }
  isi(P,color,{lurus=false,op=1,soft=false,warna=true}={}){
    const p=d(lurus?P:cr(P,true),1);
    const fl=this.g==='catair'&&warna?this.flt(soft?'basah':KULIT.has(color)?'kulit':'cat',p):'';
    this.raw(`<path d="${p}" fill="${color}" opacity="${op}"${fl}/>`);
  }
  // bentuk = warna + bayangan (dipotong mengikuti bentuk) + garis tepi
  bentuk(P,color,{w=7,isi=()=>{},lurus=false,garis=true}={}){
    const id='k'+this.id++;
    this.defs.push(`<clipPath id="${id}"><path d="${d(lurus?P:cr(P,true),1)}"/></clipPath>`);
    this.isi(P,color,{lurus});
    this.open(`clip-path="url(#${id})"`);isi();this.close();
    if(garis)this.garis(lurus?P.map(p=>[p[0],p[1],'c']):P,w,{closed:true});
  }
  bayang(P,color,op=1){this.isi(P,color,{soft:true,op:this.g==='catair'?op*.8:op})}
  svg(latar){
    const wc=this.g==='catair';
    if(mode.polos)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 768" width="768" height="768"><defs>${this.defs.join('')}${FILTER}</defs>${this.o.join('\n')}</svg>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 768" width="768" height="768"><defs>${this.defs.join('')}${wc?FILTER:''}</defs>
<rect width="768" height="768" fill="${wc?'#fbf5e6':'#fffdf3'}"/>${wc?latar:''}${this.o.join('\n')}${wc?'<rect width="768" height="768" filter="url(#kertas)" style="mix-blend-mode:multiply" opacity=".5"/>':''}</svg>`;
  }
}
const R='x="0" y="0" width="768" height="768" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"';
export const FILTER=`
<filter id="goyang" ${R}><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="cat" ${R}>
 <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="4" seed="9" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="s"/>
 <feTurbulence type="fractalNoise" baseFrequency=".009 .012" numOctaves="4" seed="23" result="m"/>
 <feColorMatrix in="m" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -1" result="terang"/><feColorMatrix in="s" values=".72 0 0 0 .26  0 .72 0 0 .25  0 0 .72 0 .23  0 0 0 1 0" result="encer"/><feComposite in="encer" in2="terang" operator="in" result="terang2"/>
 <feColorMatrix in="s" values=".62 0 0 0 0  0 .55 0 0 0  0 0 .62 0 .04  0 0 0 1 0" result="tua"/>
 <feColorMatrix in="m" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 2 0 0 -.95" result="mb"/><feComposite in="tua" in2="mb" operator="in" result="genang"/>
 <feGaussianBlur in="s" stdDeviation="6" result="b"/><feComposite in="tua" in2="b" operator="out" result="tepi"/>
 <feMerge><feMergeNode in="s"/><feMergeNode in="genang"/><feMergeNode in="terang2"/><feMergeNode in="tepi"/></feMerge></filter>
<filter id="kulit" ${R}>
 <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="4" seed="9" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="s"/>
 <feTurbulence type="fractalNoise" baseFrequency=".009 .012" numOctaves="4" seed="23" result="m"/>
 <feColorMatrix in="m" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.3 0 0 0 -.6" result="terang"/><feColorMatrix in="s" values=".72 0 0 0 .26  0 .72 0 0 .25  0 0 .72 0 .23  0 0 0 1 0" result="encer"/><feComposite in="encer" in2="terang" operator="in" result="terang2"/>
 <feColorMatrix in="s" values=".62 0 0 0 0  0 .55 0 0 0  0 0 .62 0 .04  0 0 0 1 0" result="tua"/>
 <feColorMatrix in="m" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 .9 0 0 -.5" result="mb"/><feComposite in="tua" in2="mb" operator="in" result="genang"/>
 <feGaussianBlur in="s" stdDeviation="6" result="b"/><feComposite in="tua" in2="b" operator="out" result="tepi"/>
 <feMerge><feMergeNode in="s"/><feMergeNode in="genang"/><feMergeNode in="terang2"/><feMergeNode in="tepi"/></feMerge></filter>
<filter id="basah" ${R}><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="31"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="5"/></filter>
<filter id="wash" ${R}><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="5" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="110" xChannelSelector="R" yChannelSelector="G" result="s"/>
 <feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 .98  0 0 0 0 .92  0 0 3 0 -1.05" result="t"/><feComposite in="t" in2="s" operator="in" result="t2"/>
 <feColorMatrix in="s" values=".75 0 0 0 0  0 .7 0 0 0  0 0 .75 0 0  0 0 0 1 0" result="tua"/><feGaussianBlur in="s" stdDeviation="5" result="b"/><feComposite in="tua" in2="b" operator="out" result="e"/>
 <feMerge><feMergeNode in="s"/><feMergeNode in="t2"/><feMergeNode in="e"/></feMerge></filter>
<filter id="kertas" ${R}><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="2"/><feDiffuseLighting surfaceScale=".9" lighting-color="#fffaf0"><feDistantLight azimuth="50" elevation="72"/></feDiffuseLighting></filter>`;
