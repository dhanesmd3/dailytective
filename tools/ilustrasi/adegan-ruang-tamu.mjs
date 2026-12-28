// @ts-nocheck
// Adegan ruang tamu per kasus: panggung sama, waktu & bendanya beda. Kunci = nama file di static/adegan/.
import * as P from './ruangan.mjs';import {ell,rot,INK} from './alat.mjs';
const {kt,bay,pol}=P;
const tamu=({j,m,waktu,kumis,kucing,terbuka,depan=()=>{},potBesar,kilau=''})=>{P.baru();const k=P.k;
  P.dinding();P.pintu();P.jam(j,m);P.rak();P.jendela(waktu);P.lukisan();P.lampu();P.fotoKeluarga(kumis);P.sofa();if(kucing==='sofa')P.kucing(648,484,.86);
  P.lemari();
  if(terbuka){k.bentuk(kt(894,422,982,520,1),'#2b170e',{w:5,isi:()=>{k.garis([[896,472],[980,472]],5,{color:'#7a4a2a',min:.9});k.isi(kt(910,480,950,516,0),'#6b4426',pol({op:.6}))}});
    k.bentuk([[894,422,'c'],[848,440,'c'],[848,540,'c'],[894,520,'c']],'#b3743c',{w:6});k.bentuk(ell(858,490,5,6),'#f0b93c',{w:3});k.bentuk([[982,422,'c'],[1022,438,'c'],[1022,536,'c'],[982,520,'c']],'#b3743c',{w:6});k.bentuk(ell(1012,486,5,6),'#f0b93c',{w:3})}
  P.karpetMeja();P.kursi();if(kucing==='kursi')P.kucing(1150,590);P.lengan();if(!potBesar)P.pot();depan(k);
  return P.selesai(waktu==='siang'?P.siangHari:P.malamHari(917,112,960,kilau));};
export const A={
 '2026-11-02':()=>tamu({j:21,m:0,waktu:'hujan',kucing:'sofa',depan:k=>{ // bekas lingkaran toples + remah nastar
   k.garis(ell(636,577,58,12,0,16),8,{closed:true,color:'#5a2f16'});k.garis(ell(640,578,50,9,0,16),2.5,{closed:true,color:'#e6b070'});
   for(const[x,y,r]of[[728,580,6],[744,588,4],[716,590,4],[756,576,5],[560,586,4.5],[546,576,3.5],[770,590,3.5]])k.bentuk(ell(x,y,r*1.3,r,20,7),'#f2bf4e',{w:2.4})}}),
 '2026-11-03':()=>tamu({j:7,m:0,waktu:'siang',kumis:true,kucing:'kursi'}),
 '2026-11-04':()=>tamu({j:21,m:30,waktu:'malam',terbuka:true,depan:k=>{ // amplop arisan kosong, sobek
   k.open('transform="translate(232 -116) rotate(-9 925 640)"');bay(kt(858,622,1000,694,0),.7);
   k.bentuk([[860,606,'c'],[925,570,'c'],[992,606,'c']],'#e6d6b0',{w:6});k.isi([[866,604,'c'],[986,604,'c'],[980,626,'c'],[872,626,'c']],'#6b5233',pol());
   k.bentuk([[856,606,'c'],[876,618,'c'],[892,608,'c'],[912,624,'c'],[930,610,'c'],[950,624,'c'],[970,610,'c'],[996,606,'c'],[998,686,'c'],[856,686,'c']],'#fbf3e2',{w:6});k.garis([[858,684],[908,646]],3.5);k.garis([[996,684],[944,646]],3.5);
   k.isi(ell(926,656,13,12),'#c23a2b',pol());k.close();}}),
 '2026-11-05':()=>tamu({j:8,m:0,waktu:'siang',kucing:'kursi',potBesar:true,depan:k=>{ // serpihan guci di balik pot
   k.open('transform="translate(948 612) scale(.84) translate(-948 -730)"');bay(ell(948,716,150,18),.8);
   const guci=(L)=>{k.bentuk(L.map(p=>[...p,'c']),'#3f6fb5',{w:6,isi:()=>{const cx=L.reduce((a,p)=>a+p[0],0)/L.length,cy=L.reduce((a,p)=>a+p[1],0)/L.length;k.isi(ell(cx,cy,17,13),'#f4f7fb',pol());for(let i=0;i<5;i++)k.isi(ell(cx+Math.cos(i*1.256)*8,cy+Math.sin(i*1.256)*7,4.5,3.5),'#2c4f8c',pol())}})};
   guci([[846,718],[812,668],[838,652],[832,616],[884,640],[904,714]]);guci([[994,716],[1004,644],[1030,656],[1062,612],[1072,672],[1096,690],[1056,722]]);guci([[884,640],[872,590],[906,604],[926,664]]);
   P.pot(-374,14,1.32);
   guci([[782,730],[826,698],[850,738]]);guci([[1076,744],[1090,712],[1132,738]]);guci([[1010,742],[1024,718],[1050,744]]);k.close();}}),
 '2026-11-06':()=>tamu({kilau:'<g style="mix-blend-mode:screen" filter="url(#halus)"><circle cx="790" cy="404" r="62" fill="none" stroke="#ffe9b8" stroke-width="46" opacity=".6"/></g><circle cx="790" cy="404" r="62" fill="none" stroke="#fffbe8" stroke-width="15"/>',j:20,m:0,waktu:'malam',depan:k=>{ // tripod kosong + ring light
   bay(ell(790,728,110,14),.8);
   for(const[x,y]of[[712,728],[868,728],[796,744]]){k.garis([[790,600],[(790+x)/2,(600+y)/2],[x,y]],17,{min:.9});k.garis([[790,600],[(790+x)/2,(600+y)/2],[x,y]],8,{min:.9,color:'#8a93a3'})}
   k.garis([[790,612],[790,540],[790,470]],19,{min:.95});k.garis([[790,612],[790,540],[790,470]],9,{min:.95,color:'#8a93a3'});k.bentuk(kt(774,588,806,618,2),'#c23a2b',{w:5});
   k.raw(`<circle cx="790" cy="404" r="62" fill="none" stroke="${INK}" stroke-width="29"/><circle cx="790" cy="404" r="62" fill="none" stroke="#fffbe8" stroke-width="18"/>`);
   k.garis([[790,466],[790,440]],9,{min:.95});k.bentuk(kt(772,372,808,382,1),'#3a3f4a',{w:4});k.bentuk(kt(772,430,808,440,1),'#3a3f4a',{w:4});k.garis([[808,378],[816,406],[808,434]],6,{min:.9});}}),
};
