// @ts-nocheck
// Bahan antarmuka: tekstur yang bisa diulang (kayu, kertas, sapuan warna, batik, taplak), bingkai tinta, dan Si Belang.
import { cr, d, ell, Kanvas } from './alat.mjs';
import * as ruangan from './ruangan.mjs';

const TINTA = '#33241d';
/** Acak yang selalu sama, supaya hasil render ulang tidak berubah. */
const acak = (benih) => () => ((benih = (benih * 16807) % 2147483647) - 1) / 2147483646;

/** Noise yang tepinya menyambung: dibuat seukuran ubin (stitch), lalu diulang ke seluruh daerah filter. */
const noise = (w, h, frek, oktaf, benih, nama) =>
	`<feTurbulence type="fractalNoise" baseFrequency="${frek}" numOctaves="${oktaf}" seed="${benih}" stitchTiles="stitch" x="0" y="0" width="${w}" height="${h}"/><feTile result="${nama}"/>`;

/** Ubin mulus: isi digambar 9 kali di sekelilingnya supaya goresan yang keluar tepi masuk lagi dari sisi lain. */
function ubin(w, h, filter, isi) {
	const daerah = `x="-60" y="-60" width="${w + 120}" height="${h + 120}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"`;
	const defs = Object.entries(filter)
		.map(([id, f]) => `<filter id="${id}" ${daerah}>${f}</filter>`)
		.join('');
	const ulang = (s) => [-w, 0, w].flatMap((x) => [-h, 0, h].map((y) => `<g transform="translate(${x} ${y})">${s}</g>`)).join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block"><defs>${defs}</defs>${isi(ulang)}</svg>`;
}

const goyang = (w, h, skala = 7) => `${noise(w, h, '.02', 3, 5, 'n')}<feDisplacementMap in="SourceGraphic" in2="n" scale="${skala}" xChannelSelector="R" yChannelSelector="G"/>`;
/** Bercak cat: warna tetap, kepekatannya naik turun mengikuti noise. */
const bercak = (w, h, frek, benih, warna, kuat, geser) =>
	`${noise(w, h, frek, 4, benih, 'n')}<feColorMatrix in="n" values="0 0 0 0 ${warna[0]}  0 0 0 0 ${warna[1]}  0 0 0 0 ${warna[2]}  ${kuat} 0 0 0 ${geser}"/>`;

const garis = (P, w, color = TINTA, op = 1, min = 0.25) => {
	const k = new Kanvas('tinta');
	k.garis(P, w, { color, min });
	return `<g opacity="${op}">${k.o.join('')}</g>`;
};

function meja() {
	const w = 1120, h = 768, r = acak(77), PAPAN = 6, t = h / PAPAN;
	const WARNA = ['#59371f', '#633e24', '#54331d', '#5f3b22', '#573520', '#643f26'];
	let papan = '', serat = '', tinta = '';
	for (let i = 0; i < PAPAN; i++) {
		const y = i * t, sambung = [250, 800, 480, 1010, 130, 660][i];
		papan += `<rect x="0" y="${y}" width="${w}" height="${t}" fill="${WARNA[i]}"/><rect x="${sambung}" y="${y}" width="${w - sambung}" height="${t}" fill="${WARNA[(i + 2) % 6]}"/>`;
		for (let j = 0; j < 13; j++) {
			const x = r() * w, p = 140 + r() * 340, yy = y + 12 + r() * (t - 24), b = (r() - 0.5) * 10;
			serat += garis([[x, yy], [x + p * 0.35, yy + b], [x + p * 0.7, yy - b * 0.6], [x + p, yy + b * 0.4]], 2 + r() * 3, r() > 0.3 ? '#3a2112' : '#8a5a36', 0.5);
		}
		if (i % 2 === 0) {
			const x = 120 + r() * (w - 240), yy = y + t * (0.35 + r() * 0.3);
			for (const s of [1, 0.62, 0.28]) { const k = new Kanvas('tinta'); k.garis(ell(x, yy, 34 * s, 15 * s, 4, 10), 3, { closed: true, color: '#3a2112' }); serat += `<g opacity=".6">${k.o.join('')}</g>`; }
		}
		// Garis antarpapan menyambung di tepi: titik awal dan akhir sama tinggi.
		tinta += `<path d="${d(cr([[-20, y], [w * 0.2, y + 2.5], [w * 0.5, y - 2], [w * 0.8, y + 2], [w + 20, y]]))}" fill="none" stroke="#24130a" stroke-width="5.5"/>`;
		tinta += garis([[sambung, y], [sambung + 2, y + t / 2], [sambung - 1, y + t]], 5.5, '#24130a', 1, 0.8);
		for (const x of [sambung - 16, sambung + 17]) for (const yy of [y + 24, y + t - 24]) tinta += `<circle cx="${x}" cy="${yy}" r="3.6" fill="#24130a"/>`;
	}
	return ubin(w, h, {
		g: goyang(w, h, 9),
		tua: bercak(w, h, '.006 .02', 8, [0.1, 0.04, 0.01], 2.2, -0.95),
		terang: bercak(w, h, '.005 .014', 21, [0.86, 0.55, 0.3], 1.5, -0.72)
	}, (u) => `<g filter="url(#g)">${u(papan)}</g><rect width="${w}" height="${h}" filter="url(#tua)" opacity=".75"/><rect width="${w}" height="${h}" filter="url(#terang)" opacity=".42"/><g filter="url(#g)">${u(serat)}${u(tinta)}</g>`);
}

const kertas = () => {
	const w = 512, h = 512;
	return ubin(w, h, {
		hangat: bercak(w, h, '.0078', 14, [0.86, 0.66, 0.36], 1.5, -0.72),
		terang: bercak(w, h, '.0098', 40, [1, 0.99, 0.94], 2, -0.85),
		serat: `${noise(w, h, '.5', 3, 2, 'n')}<feDiffuseLighting in="n" surfaceScale=".8" lighting-color="#fffaf0"><feDistantLight azimuth="50" elevation="72"/></feDiffuseLighting>`
	}, () => `<rect width="${w}" height="${h}" fill="#f8edd3"/><rect width="${w}" height="${h}" filter="url(#hangat)" opacity=".5"/><rect width="${w}" height="${h}" filter="url(#terang)" opacity=".6"/><rect width="${w}" height="${h}" filter="url(#serat)" style="mix-blend-mode:multiply" opacity=".5"/>`);
};

/** Putih sampai abu-abu hangat; dikalikan (multiply) dengan warna tombol, kartu, dan stiker. */
const sapuan = () => {
	const w = 384, h = 384;
	return ubin(w, h, {
		luas: bercak(w, h, '.0104', 31, [0.55, 0.42, 0.4], 2.2, -0.98),
		tepi: `${noise(w, h, '.0104 .013', 4, 9, 'n')}<feColorMatrix in="n" values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .3  5 0 0 0 -2.3" result="a"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 0 0 -2.65" result="b"/><feComposite in="a" in2="b" operator="out"/>`,
		serat: `${noise(w, h, '.5', 3, 2, 'n')}<feDiffuseLighting in="n" surfaceScale=".8" lighting-color="#ffffff"><feDistantLight azimuth="50" elevation="72"/></feDiffuseLighting>`
	}, () => `<rect width="${w}" height="${h}" fill="#fff"/><rect width="${w}" height="${h}" filter="url(#luas)" opacity=".6"/><rect width="${w}" height="${h}" filter="url(#tepi)" opacity=".2"/><rect width="${w}" height="${h}" filter="url(#serat)" style="mix-blend-mode:multiply" opacity=".55"/>`);
};

/** Batik kawung: empat kelopak per ubin, untuk punggung kartu clue. Transparan. */
const batik = () => {
	const s = 144;
	const kelopak = [45, 135, 225, 315].map((a) => {
		const k = new Kanvas('tinta');
		k.garis([[72, 66, 'c'], [84, 50], [82, 26], [72, 12, 'c'], [62, 26], [60, 50]], 3.6, { closed: true, color: '#fff3d6' });
		k.garis([[72, 52], [72.6, 40], [72, 28]], 3.4, { color: '#fff3d6', min: 0.4 });
		return `<g transform="rotate(${a} 72 72)">${k.o.join('')}</g>`;
	}).join('');
	const titik = [[72, 72], [0, 0], [72, 0], [0, 72]].map(([x, y], i) => `<path d="${d(ell(x, y, i < 2 ? 5 : 3.4, i < 2 ? 5 : 3.4, 0, 9), 1)}" fill="#fff3d6"/>`).join('');
	return ubin(s, s, { g: goyang(s, s, 5) }, (u) => `<g filter="url(#g)">${u(kelopak + titik)}</g>`);
};

/** Taplak kotak-kotak Nenek, untuk tepi papan dan kaki halaman. */
const taplak = () => {
	const s = 128, h = s / 2;
	const kotak = `<rect width="${s}" height="${s}" fill="#fbf0d6"/><rect width="${h}" height="${s}" fill="#d8452f" opacity=".55"/><rect width="${s}" height="${h}" fill="#d8452f" opacity=".55"/><rect width="${h}" height="${h}" fill="#b8301f" opacity=".8"/>`;
	let jahit = '';
	for (const v of [0, h]) for (const [a, b] of [[[v, -4], [v, s + 4]], [[-4, v], [s + 4, v]]]) jahit += `<path d="${d([a, b])}" stroke="#7a1f14" stroke-width="1.8" opacity=".55" fill="none"/>`;
	return ubin(s, s, {
		g: goyang(s, s, 6),
		cat: bercak(s, s, '.03', 17, [1, 0.95, 0.85], 2.2, -1)
	}, (u) => `<g filter="url(#g)">${u(kotak + jahit)}</g><rect width="${s}" height="${s}" filter="url(#cat)" opacity=".7"/>`);
};

/** Bingkai tinta 9 bagian (border-image). Sudut 30, tepinya ditarik mengikuti lebar kotak. */
function bingkai(tebal, warna = TINTA) {
	const P = [[24, 5], [60, 3.6], [96, 5.4], [109, 9], [115.4, 23], [116.6, 60], [115, 97], [110, 110], [96, 115.4], [60, 116.8], [24, 115], [10, 110.6], [4.8, 97], [3.4, 60], [5, 24], [9.6, 9.6]];
	const k = new Kanvas('tinta');
	k.garis(P, tebal, { closed: true, color: warna });
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${k.o.join('').replace(/ stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="[^"]*"/g, '')}</svg>`;
}

/** Si Belang rebahan, latar transparan. */
function belang() {
	ruangan.baru();
	ruangan.kucing(318, 432, 2.9);
	const k = ruangan.k;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480"><defs>${k.defs.join('')}</defs>${k.o.join('\n')}</svg>`;
}

/** nama → { svg, lebar, tinggi, akhir: [lebar, tinggi], mutu, transparan } */
export const TEKSTUR = {
	meja: { gambar: meja, ukuran: [1120, 768], akhir: [1120, 768], mutu: 0.6 },
	kertas: { gambar: kertas, ukuran: [512, 512], akhir: [512, 512], mutu: 0.55 },
	sapuan: { gambar: sapuan, ukuran: [384, 384], akhir: [384, 384], mutu: 0.55 },
	batik: { gambar: batik, ukuran: [144, 144], akhir: [144, 144], mutu: 0.8, transparan: true },
	taplak: { gambar: taplak, ukuran: [128, 128], akhir: [128, 128], mutu: 0.75 },
	belang: { gambar: belang, ukuran: [640, 480], akhir: [480, 360], mutu: 0.86, transparan: true }
};
export const BINGKAI = { bingkai: () => bingkai(6.4), 'bingkai-kecil': () => bingkai(7.6), 'bingkai-krem': () => bingkai(6, '#f4e7c9') };
