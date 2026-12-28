// @ts-nocheck
// Panggung ruangan: satu fungsi per benda (pintu, sofa, jendela, kucing, ...) + cahaya siang/malam. Kanvas 1344 x 784 (12:7).
import {Kanvas,FILTER,INK,ell,rot,mode} from './alat.mjs';
import * as T from './tokoh.mjs';
import {potret} from './peramban.mjs';
const W=1344,H=784;
/** Wajah di foto keluarga diambil dari potret tokoh, jadi ikut berubah kalau potretnya diubah. */
const FOTO={};
export async function siapkanFoto(){
  const ids=['benny','hendra','lia','dimas','nenek','sekar'];
  mode.polos=true;const svg=ids.map(n=>T[n]());mode.polos=false;
  await Promise.all(ids.map(async(n,i)=>{FOTO[n]='data:image/png;base64,'+(await potret(svg[i],768,768,{transparan:true})).toString('base64')}));
}
export const BERSIH=new Set(['#ecd9a8','#c98e58','#fbf3e2','#d5dfbd','#edd3bd','#e3dcae','#eef0e2','#b9d9e8','#d08f6e','#25345c','#46587a']);
class Ruang extends Kanvas{
  garis(P,w=6,o){return super.garis(P,w*.86,o)}
  isi(P,c,o){this.bersih=BERSIH.has(c);super.isi(P,c,o);this.bersih=false} // filter dihitung per bentuk supaya cepat
  flt(n,p){if(this.bersih&&n==='cat')n='kulit';const q=[...p.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)],X=q.map(a=>+a[1]),Y=q.map(a=>+a[2]),m=n==='basah'?34:18;
    const x=Math.max(-20,Math.min(...X)-m),y=Math.max(-20,Math.min(...Y)-m),x2=Math.min(W+20,Math.max(...X)+m),y2=Math.min(H+20,Math.max(...Y)+m),id=n+this.id++;
    const f=FILTER.match(new RegExp(`<filter id="${n}"[\\s\\S]*?</filter>`))[0].replace(`id="${n}"`,`id="${id}"`).replace('x="0" y="0" width="768" height="768"',`x="${x|0}" y="${y|0}" width="${Math.ceil(x2-x)}" height="${Math.ceil(y2-y)}"`);
    this.defs.push(f);return ` filter="url(#${id})"`}
}
export let k=new Ruang('catair');export const baru=()=>{k=new Ruang('catair')};
export const pol=o=>({warna:false,...o});
export const kt=(x1,y1,x2,y2,b=4,m=0)=>[[x1+m,y1,'c'],[(x1+x2)/2+m,y1-b],[x2+m,y1,'c'],[x2+b+m/2,(y1+y2)/2],[x2,y2,'c'],[(x1+x2)/2,y2+b*.5],[x1,y2,'c'],[x1-b+m/2,(y1+y2)/2]];
export const bay=(P,o=.5)=>k.bayang(P,'#6b4030',o*.72);
export const KY='#8a552e',KG='#5e3820',KR='#b3743c';
export function dinding(A='#ecd9a8',B='#dfc78e',C='#c98a6a',L='#9a5f35'){
k.isi(kt(-30,-30,W+30,420,0),A);
for(let i=0;i<12;i++)k.isi(kt(i*118-10,-30,i*118+46,410,0),B,{op:.5});
for(let r=0;r<6;r++)for(let c=0;c<20;c++){const x=c*70+(r%2)*35+18,y=30+r*68;for(let a=0;a<5;a++)k.isi(ell(x+Math.cos(a*1.256)*5,y+Math.sin(a*1.256)*5,3.2,2.4,a*72,6),C,pol({op:.6}));k.isi(ell(x,y,2,2,0,6),'#8b9a5a',pol({op:.8}))}
k.isi(kt(-30,404,W+30,512,0),L);for(let i=0;i<12;i++)k.garis([[i*118+12,422,'c'],[i*118+104,420,'c'],[i*118+106,488,'c'],[i*118+10,490,'c'],[i*118+12,422,'c']],3.5,{color:'#643a1f',min:.8});
k.garis([[-10,404],[400,401],[900,406],[W+10,403]],9,{min:.9});
k.isi(kt(-30,506,W+30,H+30,0),'#c98e58');
for(let i=-9;i<=9;i++)k.garis([[672+i*82,508],[672+i*170,H+10]],4,{color:'#7d4c29',min:.55});
for(const[x,y,l]of[[120,560,70],[330,610,90],[900,580,80],[1010,690,120],[210,700,100],[1200,650,90],[560,745,110]])k.garis([[x,y],[x+l/2,y+2],[x+l,y]],3.5,{color:'#7d4c29'});
k.garis([[-10,507],[500,505],[900,509],[W+10,506]],8,{min:.9});
k.bayang([[-40,510],[1400,510],[1400,548],[-40,548]],'#6b3f28',.45);

}
export function pintu(){
bay([[190,150],[222,160],[222,515],[180,520]]);
k.bentuk(kt(22,118,204,510,5,-6),KG,{w:8});k.bentuk(kt(40,136,188,510,4,-6),KR,{w:6,isi:()=>k.bayang([[150,130],[200,130],[200,520],[160,520]],'#7a4520',.7)});
k.bentuk(kt(60,158,166,300,3,-4),KY,{w:5});k.bentuk(kt(62,328,168,484,3,-2),KY,{w:5});
for(const[x,y]of[[112,229],[114,406]])k.garis([[x,y-46],[x+30,y],[x,y+46],[x-30,y],[x,y-46]],4,{color:KG,min:.8});
k.bentuk(ell(178,318,12,12),'#f0b93c',{w:5});
bay(ell(120,540,110,16),.5);k.bentuk([[22,528,'c'],[120,520],[214,528,'c'],[232,556,'c'],[120,566],[4,556,'c']],'#b8392a',{w:6});k.garis([[32,543],[120,537],[212,543]],5,{color:'#f0b93c',min:.8});

}
export function jam(j,m){
bay(ell(254,96,46,46),.45);k.bentuk(ell(244,86,46,45),KY,{w:7});k.bentuk(ell(244,86,35,34),'#fdf6e2',{w:5});
for(let i=0;i<12;i++){const a=i*Math.PI/6;k.garis([[244+Math.sin(a)*25,86-Math.cos(a)*25],[244+Math.sin(a)*31,86-Math.cos(a)*31]],4,{min:.9})}
const am=m/60*2*Math.PI,ah=(j%12+m/60)/12*2*Math.PI;k.garis([[244,86],[244+Math.sin(am)*25,86-Math.cos(am)*25]],5,{min:.8});k.garis([[244,86],[244+Math.sin(ah)*17,86-Math.cos(ah)*17]],7.5,{min:.8});

}
export function rak(){
bay([[420,190],[452,210],[450,530],[410,530]],.55);bay(ell(330,532,130,16),.6);
k.bentuk(kt(236,176,416,528,9,8),KG,{w:9});
const WB=['#b8392a','#e9ab2c','#2e6b5e','#3e5c8a','#f4e7c9','#8c2f5b','#c8743a','#6e7f4e'];
for(let r=0;r<4;r++){const y1=192+r*84,y2=y1+72,x0=252+7-r*2,x1=410-r*2;k.bentuk(kt(x0,y1,x1,y2,2),'#3a2114',{w:4});
  let x=x0+4,i=r*3;while(x<x1-18){const w=15+(i*7)%13,h=46+(i*11)%20;if(r===3&&x>x0+82)break;const t=(i%5===3)?9:0;
    k.bentuk(rot(kt(x,y2-h,Math.min(x+w,x1-3),y2-2,1.5),x+w/2,y2,t),WB[(i*3+r)%8],{w:3.6});k.garis([[x+4,y2-h+12],[x+w-4,y2-h+12]],3,{color:'#fff0c4',min:.9});x+=w+(t?7:1);i++}
  if(r===3)k.bentuk(kt(x0+88,y2-34,x1-6,y2-2,3),'#d99b4a',{w:5})}
k.bentuk([[312,130,'c'],[352,130,'c'],[364,150],[350,176,'c'],[312,176,'c'],[300,150]],'#d98a35',{w:6});
for(const[a,b,c]of[[290,96,276],[322,70,318],[352,72,372],[376,100,398]])k.bentuk([[332,132,'c'],[a,b+14],[c,b-20,'c'],[a+16,b+18]],'#4d8a4a',{w:4.5});

}
export function jendela(waktu){
bay([[1010,90],[1310,90],[1320,372],[1000,372]],.35);
k.bentuk(kt(1032,82,1282,344,3),KG,{w:8});if(waktu==='siang'){k.bentuk(kt(1050,100,1264,326,1),'#a9d8ea',{w:5,isi:()=>{
  k.isi([[1040,100],[1270,90],[1270,190],[1040,210]],'#d9eef0',{op:.7});k.bayang(ell(1200,150,34,34),'#ffe08a',1);k.isi(ell(1200,150,22,22),'#fff3b0');
  k.isi([[1066,190],[1084,168],[1110,172],[1130,160],[1150,186],[1128,198]],'#ffffff',{op:.95});
  k.isi([[1040,270],[1090,236],[1150,262],[1210,228],[1280,262],[1280,340],[1040,340]],'#8db36a');k.isi([[1040,300],[1120,276],[1280,306],[1280,340],[1040,340]],'#5f9152');
  k.garis([[1100,326],[1106,270],[1098,226]],7,{color:'#7a5230',min:.7});for(const a of[-160,-120,-70,-25,10])k.bentuk(rot([[1098,228,'c'],[1124,218],[1146,232,'c'],[1122,230]],1098,228,a),'#4d8a4a',{w:2.5})}});
}else k.bentuk(kt(1050,100,1264,326,1),waktu==='hujan'?'#46587a':'#25345c',{w:5,isi:()=>{
  if(waktu==='malam'){k.bayang(ell(1206,152,40,40),'#f7e3a0',.55);k.isi(ell(1206,152,23,23),'#fff1c4',pol());k.isi(ell(1198,146,5,4),'#e2cf98',pol());k.isi(ell(1214,160,4,4),'#e2cf98',pol());for(const[x,y]of[[1078,128],[1106,176],[1134,130],[1078,206],[1184,218],[1244,204],[1140,196]])k.isi(ell(x,y,2.6,2.6,0,6),'#fff1c4',pol())}
  k.isi([[1040,276],[1090,242],[1150,266],[1210,234],[1280,266],[1280,340],[1040,340]],waktu==='hujan'?'#34506a':'#2c4a50');k.isi([[1040,304],[1120,280],[1280,308],[1280,340],[1040,340]],'#1f3a3c');
  if(waktu==='hujan')for(let i=0;i<34;i++){const x=1052+(i*61)%212,y=104+(i*37)%196;k.garis([[x,y],[x-5,y+14],[x-9,y+26]],3,{color:'#c9dcea',min:.5})}}});
k.garis([[1157,98],[1157,328]],12,{color:KG,min:.95});k.garis([[1048,212],[1266,212]],11,{color:KG,min:.95});k.bentuk(kt(1018,338,1296,360,2),KR,{w:6});
k.raw(`<path d="M984 62Q1157 70 1326 60" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M984 62Q1157 70 1326 60" fill="none" stroke="#e2a72e" stroke-width="6" stroke-linecap="round"/>`);
const tirai=s=>{const X=x=>s>0?x:2314-x,P=[[1000,64,'c'],[1094,68,'c'],[1090,140],[1040,232],[1066,300],[1072,392,'c'],[1044,402],[1020,392],[994,400,'c'],[1006,300],[1002,230],[990,140]].map(([x,y,c])=>[X(x),y,c]);
  k.bentuk(P,'#4a6ea6',{w:8,isi:()=>{k.bayang([[1060,60],[1100,60],[1090,150],[1040,235],[1070,320],[1070,400],[1040,400],[1030,240]].map(([x,y])=>[X(x),y]),'#2b4470',.8);k.bayang([[1004,70],[1024,70],[1016,200],[1010,220]].map(([x,y])=>[X(x),y]),'#8fb0dc',.9)}});
  for(const d of[22,44,66])k.garis([[1000+d,70],[1000+d*.95,150],[1004+d*.45,228]].map(([x,y])=>[X(x),y]),4);for(const d of[18,40,58])k.garis([[1006+d*.6,240],[1002+d,320],[998+d,392]].map(([x,y])=>[X(x),y]),4);
  k.bentuk([[996,222,'c'],[1022,232],[1046,224,'c'],[1048,240,'c'],[1022,248],[996,238,'c']].map(([x,y,c])=>[X(x),y,c]),'#f0b93c',{w:5});};
tirai(1);tirai(-1);

}
export function lukisan(){
bay(kt(868,166,984,262,0),.45);k.open('transform="rotate(3 918 206)"');k.bentuk(kt(858,154,976,250,3),'#e9ab2c',{w:7});k.bentuk(kt(872,168,962,236,0),'#bfe0ea',{w:4,isi:()=>{k.isi([[872,222,'c'],[898,184,'c'],[916,206,'c'],[934,180,'c'],[964,222,'c']],'#3e5c8a');k.isi(kt(866,216,970,244,0),'#4d8a4a');k.isi(ell(950,182,7,7),'#ffe08a',pol())}});k.close();

}
export function lampu(){
k.garis([[916,-6],[917,52]],5,{min:.9});k.bentuk([[898,48,'c'],[936,48,'c'],[968,98,'c'],[917,106],[866,98,'c']],'#e9ab2c',{w:7,isi:()=>k.bayang([[930,40],[980,100],[940,110]],'#a8691a',.8)});k.bentuk(ell(917,106,14,9),'#fff3c4',{w:4});

}
export function fotoKeluarga(kumisan){
bay([[452,50],[866,40],[880,318],[470,330]],.6);
k.garis([[560,40],[650,6],[744,34]],4,{min:.9});k.bentuk(ell(651,8,6,6),'#e2a72e',{w:3});
k.open(`transform="rotate(${kumisan?-3.5:.8} 650 180)"`);
k.bentuk(kt(444,40,856,316,5),KR,{w:9,isi:()=>{k.bayang([[830,30],[870,30],[870,330],[440,330],[440,300],[830,296]],'#7a4520',.8)}});
k.bentuk(kt(462,58,838,298,1),'#e9b84a',{w:4});k.bentuk(kt(472,68,828,288,0),'#e3cfa0',{w:5});
const uri=n=>FOTO[n];
k.defs.push('<clipPath id="foto"><path d="M474 70H826V286H474Z"/></clipPath>');
k.open('clip-path="url(#foto)"');k.isi(kt(460,60,840,300,0),'#cdb98a');k.isi(kt(460,60,640,300,0),'#dccb9f',{op:.7});
// kumis coretan cat air, berbeda tiap wajah: [x,y,lebar,putar,luntur]
const kumis=(cx,cy,l,p,lun)=>{const s=l/200,M=[[0,-14],[34,-34],[78,-16],[108,-34,'c'],[104,6],[62,28],[22,20],[0,6],[-22,20],[-62,28],[-104,6],[-108,-34,'c'],[-78,-16],[-34,-34]].map(([x,y,c])=>[cx+x*s,cy+y*s,c]);
  k.raw(`<g transform="rotate(${p} ${cx} ${cy})">`);k.isi(M,'#1c1a2b',pol());k.garis([[cx-96*s,cy-22*s],[cx-60*s,cy+6*s],[cx-20*s,cy]],9,{color:'#4a4f74'});k.garis([[cx+90*s,cy-20*s],[cx+56*s,cy+4*s],[cx+18*s,cy-2*s]],9,{color:'#4a4f74'});k.close();
  if(lun)k.raw(`<path d="M${cx+58*s} ${cy+14*s}q4 ${40*s} -2 ${84*s}" stroke="#1c1a2b" stroke-width="${13*s}" stroke-linecap="round" fill="none" opacity=".75"/>`)};
// di dalam grup berskala, filter bentuk tetap memakai koordinat lokal → garis kumis tanpa filter
const flt=k.flt.bind(k);
const O=(n,x,y,s,K)=>{k.raw(`<g transform="translate(${x-384*s} ${y}) scale(${s})"><image href="${uri(n)}" width="768" height="768" style="filter:sepia(.28) saturate(.9)"/>`);if(kumisan){k.flt=()=>'';kumis(...K);k.flt=flt}k.close()};
O('hendra',624,48,.205,[384,504,260,3,0]);O('lia',712,52,.2,[384,466,250,-4,1]);O('dimas',782,112,.235,[368,476,260,-8,0]);O('benny',527,108,.24,[384,462,410,-2,0]);
O('sekar',706,164,.185,[386,436,230,6,1]);O('nenek',624,166,.195,[380,452,270,0,0]);
k.raw('<path d="M474 70L600 70L520 286L474 286Z" fill="#fff" opacity=".13"/>');k.close();
k.garis([[472,68,'c'],[828,68,'c'],[828,288,'c'],[472,288,'c'],[472,68,'c']],5,{min:.9});k.close();

}
export function sofa(){
bay(ell(642,556,230,20),.7);
for(const x of[476,808])k.bentuk([[x-12,540,'c'],[x+12,540,'c'],[x+7,572,'c'],[x-7,572,'c']],KY,{w:5});
k.bentuk([[470,470],[462,392],[494,346],[570,334],[642,342],[716,332],[796,346],[824,394],[814,470],[642,490]],'#2f7a69',{w:9,isi:()=>{k.bayang([[460,440],[640,420],[830,440],[830,500],[460,500]],'#184a40',.9);k.bayang([[500,356],[640,350],[790,356],[780,372],[640,366],[510,374]],'#7cc0a8',.8);for(const[x,y]of[[560,392],[642,396],[726,390]])k.isi(ell(x,y,5,5),'#143d35',pol())}});
k.garis([[642,342],[638,400],[643,452]],5);
k.bentuk([[490,452],[640,440],[794,452],[806,488],[640,502],[480,488]],'#3c9280',{w:7,isi:()=>k.bayang([[480,480],[640,484],[810,478],[810,510],[480,510]],'#1d5a4c',.9)});k.garis([[642,444],[640,498]],5);
k.bentuk([[470,494],[640,502],[814,494],[812,544],[640,552],[474,544]],'#2a6d5e',{w:8,isi:()=>k.bayang([[470,520],[640,530],[820,520],[820,560],[470,560]],'#143d35',.8)});
for(const s of[-1,1])k.bentuk([[0,-74],[34,-66],[46,-28],[38,60],[0,72],[-38,60],[-46,-28],[-34,-66]].map(([x,y])=>[s<0?456+x:828+x,478+y]),'#2f7a69',{w:9,isi:()=>{const c=s<0?456:828;k.bayang([[c+10,400],[c+60,400],[c+60,560],[c+14,560]],'#184a40',.8);k.bayang(ell(c-16,424,12,18),'#7cc0a8',.8);k.garis([[c-26,436],[c-6,424],[c+22,432]],4)}});
k.bentuk(rot([[518,392,'c'],[560,400],[604,390,'c'],[596,432],[606,474,'c'],[562,466],[516,476,'c'],[526,434]],560,434,-8),'#e9ab2c',{w:7,isi:()=>k.bayang([[580,390],[620,390],[620,480],[560,480]],'#a8691a',.7)});k.garis([[552,428],[562,434],[572,428]],5);
k.bentuk(rot([[686,390,'c'],[728,400],[774,392,'c'],[764,432],[774,476,'c'],[730,466],[684,474,'c'],[694,432]],730,434,9),'#c23a2b',{w:7,isi:()=>k.bayang([[750,390],[790,390],[790,480],[730,480]],'#7f2219',.7)});k.garis([[704,428,'c'],[716,440,'c'],[728,426,'c'],[740,440,'c'],[752,428,'c']],5,{color:'#f8e6bd',min:.9});

}
export function lemari(){
bay(ell(938,540,76,14),.65);
for(const x of[896,978])k.bentuk(kt(x-6,526,x+6,548,0),KG,{w:4});
k.bentuk(kt(884,410,990,530,5),KR,{w:8,isi:()=>k.bayang([[960,400],[1000,400],[1000,540],[950,540]],'#7a4520',.7)});k.bentuk(kt(894,424,934,518,2),KY,{w:4.5});k.bentuk(kt(941,424,981,518,2),KY,{w:4.5});k.bentuk(ell(927,470,5,5),'#f0b93c',{w:3});k.bentuk(ell(948,470,5,5),'#f0b93c',{w:3});
k.bentuk(kt(874,398,1000,414,2),KG,{w:6});
k.garis([[976,384],[1004,404],[992,440],[1006,476],[996,500]],5,{min:.8});
k.bentuk([[894,398,'c'],[908,356],[937,348],[966,356],[980,398,'c'],[937,402]],'#c23a2b',{w:7,isi:()=>k.bayang([[956,350],[990,360],[990,404],[950,404]],'#7f2219',.8)});
k.bentuk(ell(937,376,18,17),'#fdf3dc',{w:5});for(let i=0;i<8;i++)k.isi(ell(937+Math.cos(i*.785)*11,376+Math.sin(i*.785)*11,2.6,2.6,0,6),INK,pol());k.isi(ell(937,376,4,4),'#c23a2b',pol());
k.bentuk([[886,346],[892,322],[937,314],[982,322],[988,346],[966,350],[956,336],[937,334],[918,336],[908,350]],'#c23a2b',{w:7,isi:()=>k.bayang(ell(915,325,16,5),'#f29a85',.9)});

}
export function karpetMeja(){
k.bentuk([[640,588],[840,600],[946,650],[850,712],[640,726],[430,712],[334,650],[440,600]],'#b8392a',{w:8,isi:()=>k.bayang([[340,660],[640,730],[940,660],[900,740],[380,740]],'#7f2219',.7)});
for(const[f,c]of[[.86,'#f0b93c'],[.72,'#f4e7c9']])k.garis(ell(640,656,306*f,69*f,0,20),5,{closed:true,color:c});
bay(ell(646,676,190,20),.75);
for(const x of[508,772])k.bentuk([[x-15,606,'c'],[x+15,606,'c'],[x+6,650],[x+13,686,'c'],[x-13,686,'c'],[x-6,650]],KG,{w:6});
k.bentuk([[486,590,'c'],[640,598],[794,590,'c'],[784,622,'c'],[640,630],[496,622,'c']],KY,{w:7});
k.bentuk([[500,556,'c'],[640,550],[780,556,'c'],[822,594,'c'],[640,606],[458,594,'c']],KR,{w:8,isi:()=>{k.bayang([[520,560],[640,556],[700,566],[560,576]],'#e6b070',.9);k.garis([[510,582],[600,590],[700,584]],3,{color:KG});k.garis([[580,566],[660,570],[760,566]],3,{color:KG})}});

}
export function kursi(){
bay(ell(1158,644,130,20),.7);
for(const x of[1066,1250])k.bentuk([[x-11,618,'c'],[x+11,618,'c'],[x+(x<1158?-4:12),660,'c'],[x+(x<1158?-14:2),660,'c']],KG,{w:5});
k.bentuk([[1068,560],[1056,450],[1082,392],[1158,376],[1234,392],[1260,450],[1248,560],[1158,580]],'#e9ab2c',{w:9,isi:()=>{k.bayang([[1210,380],[1280,400],[1270,580],[1200,570]],'#a8691a',.75);k.bayang([[1090,408],[1158,392],[1190,398],[1110,424]],'#ffe39a',.9);for(const[x,y]of[[1118,432],[1158,424],[1198,432]])k.isi(ell(x,y,5,5),'#7d4c14',pol())}});
k.bentuk([[1070,556],[1158,544],[1246,556],[1256,596],[1158,610],[1060,596]],'#f3bd45',{w:7});k.bentuk([[1062,598],[1158,610],[1254,598],[1250,630],[1158,638],[1066,630]],'#d9992a',{w:7});

}
export function kucing(x,y,s=1){
k.open(`transform="translate(${x-1150*s} ${y-590*s}) scale(${s})"`);
const OR='#ea8a3c',BL='#b4541a',PT='#fbf3e2';
k.bentuk([[1092,566],[1092,520],[1124,482],[1176,470],[1226,490],[1242,536],[1232,568],[1160,576]],OR,{w:7,isi:()=>{k.bayang([[1090,556],[1160,560],[1250,540],[1250,590],[1090,590]],'#a94f1c',.6)}});
for(const[x,y]of[[1160,474],[1182,474],[1204,482],[1222,496]])k.garis([[x,y],[x+7,y+16],[x+3,y+32]],8,{color:BL,min:.3});
k.garis([[1234,556],[1216,584],[1180,588],[1150,582]],25,{min:.9});k.garis([[1234,556],[1216,584],[1180,588],[1150,582]],17,{color:OR,min:.9});k.garis([[1166,586],[1156,584],[1149,581]],17,{color:PT,min:.9});for(const x of[1190,1208])k.garis([[x,578],[x+4,592]],6,{color:BL,min:.7});
k.bentuk([[1076,496,'c'],[1072,462,'c'],[1098,480,'c']],OR,{w:6});k.bentuk([[1130,478,'c'],[1154,458,'c'],[1154,494,'c']],OR,{w:6});k.isi([[1080,488,'c'],[1078,472,'c'],[1090,482,'c']],'#ef9ca8',pol());k.isi([[1138,480,'c'],[1149,468,'c'],[1149,486,'c']],'#ef9ca8',pol());
k.bentuk([[1062,528],[1070,492],[1114,478],[1158,492],[1168,528],[1150,558],[1114,566],[1078,558]],OR,{w:7});
k.isi([[1086,546],[1096,526],[1115,522],[1134,526],[1144,546],[1115,562]],PT);
for(const x of[1102,1114,1126])k.garis([[x,484],[x,500]],6,{color:BL,min:.5});for(const s of[-1,1])for(const y of[526,538])k.garis([[1115+s*50,y],[1115+s*36,y+1]],5,{color:BL});
for(const s of[-1,1]){k.garis([[1115+s*14,518],[1115+s*24,525],[1115+s*35,517]],6,{min:.4});for(const y of[-3,5])k.garis([[1115+s*20,542+y*.3],[1115+s*58,540+y*2]],2.2,{min:.5})}
k.isi([[1108,530],[1122,530],[1115,538]],'#e07a88',pol());k.garis([[1100,546],[1108,550],[1115,542],[1122,550],[1130,546]],4,{min:.4});
for(const x of[1096,1126])k.bentuk(ell(x,570,17,10),PT,{w:5});
k.close();
}
export function lengan(){
for(const s of[-1,1])k.bentuk([[0,-54],[24,-48],[32,-18],[26,48],[0,56],[-26,48],[-32,-18],[-24,-48]].map(([x,y])=>[(s<0?1048:1268)+x,566+y]),'#e9ab2c',{w:8,isi:()=>{const c=s<0?1048:1268;k.bayang([[c+6,510],[c+40,510],[c+40,630],[c+8,630]],'#a8691a',.7);k.garis([[c-16,532],[c-2,524],[c+15,530]],4)}});

}
export function pot(x=10,y=20,s=1){
k.open(`transform="translate(${x} ${y}) translate(1316 700) scale(${s}) translate(-1316 -700)"`);bay(ell(1316,700,60,14),.7);
for(const[a,l]of[[-26,100],[-8,136],[12,124],[-46,70],[30,84]])k.bentuk(rot([[1316,632,'c'],[1294,632-l*.5],[1316,632-l,'c'],[1336,632-l*.5]],1316,632,a),a%4?'#3f8157':'#5b9a5a',{w:6});
k.bentuk([[1276,622,'c'],[1316,630],[1358,622,'c'],[1346,694,'c'],[1316,702],[1288,694,'c']],'#c4562f',{w:7});
k.close();

}
export const siangHari='<g style="mix-blend-mode:soft-light" filter="url(#halus)"><path d="M1050 100L1264 100L760 784L330 784Z" fill="#fff4c0" opacity=".75"/></g><g filter="url(#halus)" opacity=".28"><path d="M930 560L1090 560L860 784L620 784Z" fill="#fff2b8"/></g>';
export const malamHari=(x,y,r=760,extra='')=>'<defs><radialGradient id="gelap" cx="'+x+'" cy="'+y+'" r="'+r+'" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff0c8"/><stop offset=".35" stop-color="#f3d9b4"/><stop offset=".75" stop-color="#b9aabf"/><stop offset="1" stop-color="#8f8ab0"/></radialGradient><radialGradient id="hangat" cx="'+x+'" cy="'+y+'" r="'+r*.42+'" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd97a" stop-opacity=".75"/><stop offset=".25" stop-color="#ffce6a" stop-opacity=".28"/><stop offset="1" stop-color="#ffc85a" stop-opacity="0"/></radialGradient></defs><rect width="1344" height="784" fill="url(#gelap)" style="mix-blend-mode:multiply"/><rect width="1344" height="784" fill="url(#hangat)" style="mix-blend-mode:screen"/>'+extra;
const kertas=FILTER.match(/<filter id="kertas"[\s\S]*?<\/filter>/)[0].replace('width="768" height="768"','width="1344" height="784"');
export const selesai=c=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1344 784" width="1344" height="784"><defs>${k.defs.join('')}${kertas}<filter id="halus" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="1344" height="784" fill="#fbf5e6"/>${k.o.join('\n')}${c}<rect width="1344" height="784" filter="url(#kertas)" style="mix-blend-mode:multiply" opacity=".5"/></svg>`;
