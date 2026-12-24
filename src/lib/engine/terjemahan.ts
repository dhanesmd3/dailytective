// Mengubah data dunia dan kasus ke bahasa pemain. Hasilnya salinan dengan struktur yang sama, jadi solver,
// aturan main, dan server tidak perlu tahu soal bahasa. Teks yang belum diterjemahkan tetap bahasa Indonesia.

import type { DataDunia, KasusFile } from './types';

export type BahasaData = 'id' | 'en';

export function duniaDalam(dunia: DataDunia, bahasa: BahasaData): DataDunia {
	if (bahasa === 'id') return dunia;
	return {
		karakter: dunia.karakter.map((k) =>
			k.en
				? { ...k, nama: k.en.nama, peran: k.en.peran, kebiasaan: k.en.kebiasaan, atribut: { ...k.atribut, rambut: k.en.rambut } }
				: k
		),
		barang: dunia.barang.map((b) => ({ ...b, nama: b.nama_en ?? b.nama })),
		lokasi: dunia.lokasi.map((l) => ({ ...l, nama: l.nama_en ?? l.nama })),
		motif: dunia.motif.map((m) => ({ ...m, nama: m.nama_en ?? m.nama })),
		ruangan: dunia.ruangan.map((r) => ({ ...r, nama: r.nama_en ?? r.nama })),
		sifat: dunia.sifat.map((s) => ({ ...s, nama: s.nama_en ?? s.nama }))
	};
}

export function kasusDalam(kasus: KasusFile, bahasa: BahasaData): KasusFile {
	const tr = bahasa === 'id' ? undefined : kasus.terjemahan?.[bahasa];
	if (!tr) return kasus;
	return {
		...kasus,
		judul: tr.judul ?? kasus.judul,
		cerita: tr.cerita ?? kasus.cerita,
		adegan: { ...kasus.adegan, keterangan: tr.adegan ?? kasus.adegan.keterangan },
		clue_awal: kasus.clue_awal.map((c) => ({ ...c, teks: tr.clue_awal?.[c.id] ?? c.teks })),
		kartu: kasus.kartu.map((k) => ({
			...k,
			judul: tr.kartu?.[k.id]?.judul ?? k.judul,
			teks: tr.kartu?.[k.id]?.teks ?? k.teks
		})),
		penjelasan: kasus.penjelasan.map((p, i) => ({ ...p, teks: tr.penjelasan?.[i] ?? p.teks })),
		komentar_nenek: tr.komentar_nenek ?? kasus.komentar_nenek
	};
}

/** Daftar teks yang belum diterjemahkan, untuk peringatan validator. */
export function terjemahanKurang(kasus: KasusFile, bahasa: 'en'): string[] {
	const tr = kasus.terjemahan?.[bahasa];
	if (!tr) return ['seluruh kasus'];
	const kurang: string[] = [];
	if (!tr.judul) kurang.push('judul');
	if (!tr.cerita) kurang.push('cerita');
	if (!tr.adegan) kurang.push('adegan');
	for (const c of kasus.clue_awal) if (!tr.clue_awal?.[c.id]) kurang.push(`clue_awal.${c.id}`);
	for (const k of kasus.kartu) {
		if (!tr.kartu?.[k.id]?.judul) kurang.push(`kartu.${k.id}.judul`);
		if (!tr.kartu?.[k.id]?.teks) kurang.push(`kartu.${k.id}.teks`);
	}
	if ((tr.penjelasan?.length ?? 0) !== kasus.penjelasan.length) kurang.push('penjelasan');
	if (!tr.komentar_nenek) kurang.push('komentar_nenek');
	return kurang;
}
