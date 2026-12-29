// @ts-nocheck
// Mengubah SVG menjadi PNG/WebP lewat Edge atau Chrome tanpa jendela, jadi tidak perlu paket tambahan.
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const PERAMBAN = [
	process.env.PERAMBAN,
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium'
].find((p) => p && existsSync(p));

const kerja = mkdtempSync(join(tmpdir(), 'ilustrasi-'));
process.on('exit', () => {
	try {
		rmSync(kerja, { recursive: true, force: true, maxRetries: 3 });
	} catch {
		// Folder sementara masih dipegang peramban; dibersihkan sistem.
	}
});

let nomor = 0;
let jalan = 0;
const antre = [];
/** Paling banyak 4 peramban sekaligus, supaya komputer tidak kewalahan. */
async function giliran(tugas) {
	if (jalan >= 4) await new Promise((r) => antre.push(r));
	jalan++;
	try {
		return await tugas();
	} finally {
		jalan--;
		antre.shift()?.();
	}
}

function buka(html, argumen) {
	if (!PERAMBAN) throw new Error('Edge/Chrome tidak ditemukan. Isi environment variable PERAMBAN dengan path-nya.');
	const id = nomor++;
	const file = join(kerja, `${id}.html`);
	writeFileSync(file, html);
	return new Promise((selesai, gagal) =>
		execFile(
			PERAMBAN,
			['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--force-device-scale-factor=1',
				`--user-data-dir=${join(kerja, `profil-${id}`)}`, ...argumen, pathToFileURL(file).href],
			{ encoding: 'utf8', maxBuffer: 1e9, timeout: 60_000 },
			(e, keluaran) => (e ? gagal(e) : selesai(keluaran))
		)
	);
}

/** SVG → PNG (Buffer). */
export const potret = (svg, lebar, tinggi, { transparan = false, tunggu = 0 } = {}) =>
	giliran(async () => {
		const png = join(kerja, `${nomor}.png`);
		await buka(`<body style="margin:0;${transparan ? 'background:transparent' : ''}">${svg}`, [
			`--window-size=${lebar},${tinggi}`,
			`--screenshot=${png}`,
			// Memberi waktu font dari internet selesai dimuat.
			...(tunggu ? [`--virtual-time-budget=${tunggu}`] : []),
			...(transparan ? ['--default-background-color=00000000'] : [])
		]);
		return readFileSync(png);
	});

/** Potong lembar PNG (8 gambar per baris, sisi asal `sisi`) menjadi WebP persegi berukuran `akhir`. */
export const potongWebp = (png, jumlah, sisi, akhir, mutu) =>
	giliran(async () => {
		const dom = await buka(
			`<pre id="o"></pre><img id="m" hidden src="data:image/png;base64,${png.toString('base64')}"><script>onload=()=>{o.textContent=Array.from({length:${jumlah}},(_,n)=>{const c=document.createElement('canvas');c.width=c.height=${akhir};const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,n%8*${sisi},Math.floor(n/8)*${sisi},${sisi},${sisi},0,0,${akhir},${akhir});return c.toDataURL('image/webp',${mutu})}).join('\\n')}</script>`,
			['--dump-dom']
		);
		const hasil = [...dom.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)].map((h) => Buffer.from(h[1], 'base64'));
		if (hasil.length !== jumlah) throw new Error(`Ikon yang dihasilkan ${hasil.length}, seharusnya ${jumlah}`);
		return hasil;
	});

/** PNG → WebP (Buffer) dengan ukuran akhir tertentu. */
export const keWebp = (png, lebar, tinggi, mutu) =>
	giliran(async () => {
		const dom = await buka(
			`<pre id="o"></pre><img id="m" hidden src="data:image/png;base64,${png.toString('base64')}"><script>onload=()=>{const c=document.createElement('canvas');c.width=${lebar};c.height=${tinggi};const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,0,0,${lebar},${tinggi});o.textContent=c.toDataURL('image/webp',${mutu})}</script>`,
			['--dump-dom']
		);
		const hasil = dom.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
		if (!hasil) throw new Error('Peramban tidak menghasilkan WebP');
		return Buffer.from(hasil[1], 'base64');
	});
