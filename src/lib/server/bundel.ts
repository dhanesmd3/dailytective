// Data dunia dan kasus yang dimasukkan ke bundle server saat build (import.meta.glob), supaya server
// serverless seperti Vercel tidak perlu membaca folder proyek saat runtime. Modul ini ada di $lib/server,
// jadi SvelteKit menolak kalau ada kode klien yang mengimpornya: isi kasus tidak pernah sampai ke browser.
// Saat dev, Vite memantau pola glob ini, jadi kasus yang diedit atau ditambah langsung terbaca.

import type { DataDunia, KasusFile } from '../engine/types';
import { POLA_FILE_KASUS, rakitDunia } from './data';

// Pola relatif ke file ini (bukan '/data/...' dari root): di Windows, root yang terbaca "d:" vs "D:" membuat
// pola absolut gagal dimuat saat dev.
const fileData = import.meta.glob('../../../data/*.json', { eager: true, import: 'default' });
const fileKasus = import.meta.glob<KasusFile>('../../../kasus/*.json', { eager: true, import: 'default' });
const namaFile = (path: string) => path.slice(path.lastIndexOf('/') + 1);

export function duniaBundel(): DataDunia {
	return rakitDunia((nama) => {
		const isi = fileData[`../../../data/${nama}.json`];
		if (!isi) throw new Error(`data/${nama}.json tidak ditemukan`);
		return isi;
	});
}

export function kasusBundel(): KasusFile[] {
	return Object.entries(fileKasus)
		.filter(([path]) => POLA_FILE_KASUS.test(namaFile(path)))
		.sort(([a], [b]) => namaFile(a).localeCompare(namaFile(b)))
		.map(([, kasus]) => kasus);
}
