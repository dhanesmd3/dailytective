// @ts-nocheck
// Ikon aplikasi, favicon, dan gambar pratinjau tautan (og.png), dirakit dari potret, ikon, dan tekstur yang sudah jadi.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { keWebp, potret } from './peramban.mjs';

const FONT = 'https://fonts.googleapis.com/css2?family=Chelsea+Market&family=Shantell+Sans:wght@400..800&display=block';
const kotak = (g, isi, gaya) =>
	`<div style="box-sizing:border-box;border:5px solid #33241d;border-image:url(${g('antarmuka/bingkai.svg')}) 30/32px/3px stretch;border-radius:22px;${gaya}">${isi}</div>`;

/** Logo di atas batik biru. `lega` menyisakan ruang tepi untuk ikon maskable. */
const lambang = (g, sisi, lega) =>
	`<div style="width:${sisi}px;height:${sisi}px;display:grid;place-items:center;background:url(${g('antarmuka/batik.webp')}) 50% 50%/${sisi / 3.2}px,url(${g('antarmuka/sapuan.webp')}) 0 0/${sisi}px,#3f6ba6;background-blend-mode:soft-light,multiply"><img src="${g('ikon/ui_logo.webp')}" width="${sisi * lega}"></div>`;

const pratinjau = (g) => {
	const garis = [[3, 0], [-3, 0], [0, 3], [0, -3], [2.4, 2.4], [-2.4, 2.4], [2.4, -2.4], [-2.4, -2.4], [0, 9]].map(([x, y]) => `${x}px ${y}px #33241d`).join(',');
	const orang = ['benny', 'lia', 'hendra', 'sekar', 'tono', 'raka'];
	const bulat = (id, u) => `<img src="${g(`potret/${id}.webp`)}" width="${u}" height="${u}" style="border-radius:50%;border:4px solid #33241d;box-sizing:border-box">`;
	const benda = (id) => kotak(g, `<img src="${g(`ikon/${id}.webp`)}" width="82">`, 'width:104px;height:104px;display:grid;place-items:center;background:#fffaf0');
	return `<link rel="stylesheet" href="${FONT}"><div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#d8452f url(${g('antarmuka/taplak.webp')}) 0 0/84px;font-family:'Shantell Sans';color:#f8edd3">
<div style="position:absolute;inset:30px">${kotak(g, '', `height:100%;background:radial-gradient(80% 90% at 40% 0,rgba(255,205,120,.3),transparent),url(${g('antarmuka/meja.webp')}) 0 -20px`)}</div>
<div style="position:absolute;left:74px;top:96px;display:flex;align-items:center;gap:16px;font:78px/1 'Chelsea Market';letter-spacing:4px;color:#fffaf0;text-shadow:${garis}"><img src="${g('ikon/ui_logo.webp')}" width="128"><span>Daily<span style="color:#ecae30">tective</span></span></div>
<div style="position:absolute;left:84px;top:262px;font:46px/1.2 'Chelsea Market';text-shadow:0 3px 4px #1a0c04">Satu kasus detektif<br>setiap hari.</div>
<div style="position:absolute;left:84px;top:388px;font-size:27px;font-weight:600;color:#ecae30;text-shadow:0 2px 3px #1a0c04">A daily detective puzzle game</div>
<div style="position:absolute;left:80px;top:452px;display:flex;gap:12px">${orang.map((o) => bulat(o, 96)).join('')}</div>
<div style="position:absolute;left:782px;top:92px;transform:rotate(3deg)">${kotak(g, `<div style="font:36px/1.3 'Chelsea Market'">Siapa?<br>Pakai apa?<br>Di mana?</div><div style="display:flex;gap:10px;margin-top:18px;align-items:center">${bulat('wati', 100)}${benda('obeng')}${benda('dapur')}</div>`, `width:372px;padding:24px 20px 26px;background:#f8edd3 url(${g('antarmuka/kertas.webp')});color:#33241d;box-shadow:0 10px 0 rgba(26,12,4,.5)`)}</div>
<img src="${g('antarmuka/belang.webp')}" width="250" style="position:absolute;left:868px;top:402px"></div>`;
};

/** nama file → isi, semuanya untuk folder static/. */
export async function situs(akar) {
	const g = (file) => `data:image/${file.endsWith('svg') ? 'svg+xml' : 'webp'};base64,${readFileSync(join(akar, 'src/lib/assets', file)).toString('base64')}`;
	const [i512, i192, i180, i32, og, besar] = await Promise.all([
		potret(lambang(g, 512, 0.72), 512, 512),
		potret(lambang(g, 192, 0.76), 192, 192),
		potret(lambang(g, 180, 0.8), 180, 180),
		potret(`<img src="${g('ikon/ui_logo.webp')}" width="32" height="32" style="display:block">`, 32, 32, { transparan: true }),
		potret(pratinjau(g), 1200, 630, { tunggu: 8000 }),
		potret(`<img src="${g('ikon/ui_logo.webp')}" width="192" height="192" style="display:block">`, 192, 192, { transparan: true })
	]);
	const svg = (webp, sisi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sisi} ${sisi}"><image href="data:image/webp;base64,${webp.toString('base64')}" width="${sisi}" height="${sisi}"/></svg>\n`;
	return {
		'ikon-512.png': i512, 'ikon-192.png': i192, 'ikon-180.png': i180, 'ikon-32.png': i32, 'og.png': og,
		'favicon.svg': svg(await keWebp(besar, 96, 96, 0.9), 96),
		'ikon.svg': svg(await keWebp(i512, 512, 512, 0.86), 512)
	};
}
