// @ts-nocheck
// Membuat ulang ilustrasi cat air. Cara pakai: lihat README.md di folder ini.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { A as RUANG_TAMU } from './adegan-ruang-tamu.mjs';
import { A as LAIN } from './adegan-lain.mjs';
import { IKON, lembar } from './ikon.mjs';
import { situs } from './situs.mjs';
import { BINGKAI, TEKSTUR } from './tekstur.mjs';
import { keWebp, potongWebp, potret } from './peramban.mjs';
import { siapkanFoto } from './ruangan.mjs';
import * as TOKOH from './tokoh.mjs';

const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ADEGAN = { ...RUANG_TAMU, ...LAIN };
const ID_TOKOH = ['benny', 'lia', 'hendra', 'dimas', 'sekar', 'sri', 'tono', 'joko', 'wati', 'raka', 'nenek'];

const argumen = process.argv.slice(2);
const ke = argumen.indexOf('--ke');
const tujuan = ke >= 0 ? argumen.splice(ke, 2)[1] : null;
const ID_IKON = Object.keys(IKON);
const IKON_PERSEGI = 384;
/** ruang_kerja dan teras adalah nama adegan sekaligus ikon tempat, jadi ikon ditulis "ikon:teras". */
const semuaIkon = ID_IKON.map((n) => `ikon:${n}`);
const semuaBahan = [...Object.keys(TEKSTUR), ...Object.keys(BINGKAI)].map((n) => `antarmuka:${n}`);
const semua = [...ID_TOKOH, ...Object.keys(ADEGAN), ...semuaIkon, ...semuaBahan, 'situs'];
const KELOMPOK = { ikon: semuaIkon, antarmuka: semuaBahan };
const pilihan = argumen.includes('semua') ? semua : argumen.flatMap((n) => KELOMPOK[n] ?? [n]);
const salah = pilihan.filter((n) => !semua.includes(n));

if (!pilihan.length || salah.length || (ke >= 0 && !tujuan)) {
	if (salah.length) console.error(`Tidak dikenal: ${salah.join(', ')}\n`);
	console.log('node tools/ilustrasi/buat.mjs <nama ...|ikon|antarmuka|situs|semua> [--ke <folder>]\n');
	console.log(`Tokoh : ${ID_TOKOH.join(' ')}\nAdegan: ${Object.keys(ADEGAN).join(' ')}\nIkon  : ${semuaIkon.join(' ')}\nBahan : ${semuaBahan.join(' ')}\nSitus : situs (ikon aplikasi, favicon, gambar pratinjau tautan)`);
	process.exit(1);
}

function simpan(folderBiasa, nama, isi) {
	const folder = tujuan ? resolve(tujuan, folderBiasa === FOLDER_IKON ? 'ikon' : '') : join(AKAR, folderBiasa);
	mkdirSync(folder, { recursive: true });
	const file = join(folder, nama.includes('.') ? nama : `${nama}.webp`);
	writeFileSync(file, isi);
	console.log(`✓ ${relative(AKAR, file)} (${Math.round(isi.length / 1024)} KB)`);
}

const FOLDER_IKON = 'src/lib/assets/ikon';
const FOLDER_ANTARMUKA = 'src/lib/assets/antarmuka';
const ikon = pilihan.filter((n) => n.startsWith('ikon:')).map((n) => n.slice(5));
if (ikon.length) {
	const { html, lebar, tinggi } = lembar(ikon, IKON_PERSEGI);
	const png = await potret(html, lebar, tinggi, { transparan: true });
	(await potongWebp(png, ikon.length, IKON_PERSEGI, 192, 0.86)).forEach((webp, i) => simpan(FOLDER_IKON, ikon[i], webp));
}

await Promise.all(
	pilihan
		.filter((n) => n.startsWith('antarmuka:'))
		.map(async (n) => {
			const nama = n.slice(10);
			if (nama in BINGKAI) return simpan(FOLDER_ANTARMUKA, `${nama}.svg`, BINGKAI[nama]());
			const { gambar, ukuran, akhir, mutu, transparan } = TEKSTUR[nama];
			simpan(FOLDER_ANTARMUKA, nama, await keWebp(await potret(gambar(), ...ukuran, { transparan }), ...akhir, mutu));
		})
);

const gambar = pilihan.filter((n) => !n.includes(':') && n !== 'situs');
if (gambar.some((n) => n in RUANG_TAMU)) await siapkanFoto();
await Promise.all(
	gambar.map(async (nama) => {
		const tokoh = ID_TOKOH.includes(nama);
		const webp = tokoh
			? await keWebp(await potret(TOKOH[nama](), 768, 768), 512, 512, 0.84)
			: await keWebp(await potret(ADEGAN[nama](), 1344, 784), 1344, 784, 0.82);
		simpan(tokoh ? 'src/lib/assets/potret' : 'static/adegan', nama, webp);
	})
);

// Paling akhir: memakai potret, ikon, dan tekstur yang sudah jadi.
if (pilihan.includes('situs')) for (const [nama, isi] of Object.entries(await situs(AKAR))) simpan('static', nama, isi);
