// Validator skema kasus v2 (dokumen 09). Galat = wajib diperbaiki; peringatan = perlu dicek penulis.

import { BINTANG_PER_HARI, HARI_MOTIF, HARI_PALSU, PENANDA_DRAF, UKURAN_PER_BINTANG } from './jadwal';
import { MAKS_KARTU } from './solver';
import { terjemahanKurang } from './terjemahan';
import type { DataDunia, KasusFile, Logika, Rujukan } from './types';
import { KATEGORI_PASANGAN } from './types';
import { apakahTanggalValid, indeksHari, namaHari } from './waktu';

export interface HasilValidasi {
	galat: string[];
	peringatan: string[];
}

const ATRIBUT_DIKENAL = ['tinggi', 'tinggi_cm', 'tangan', 'sepatu', 'kacamata', 'kelamin', 'tinggal_di_rumah', 'ciri', 'usia'];
const ATRIBUT_ANGKA = ['tinggi_cm', 'sepatu', 'usia'];
const JENIS = ['pencurian', 'kehilangan', 'sabotase', 'kejahilan', 'pecah_rusak', 'pembunuhan'];
const MAKS_KATA_CLUE = 30;

export function validasiKasus(kasus: KasusFile, dunia: DataDunia): HasilValidasi {
	const galat: string[] = [];
	const peringatan: string[] = [];

	if (kasus.versi_skema !== 2) galat.push(`versi_skema harus 2, didapat ${kasus.versi_skema}`);
	if (!Number.isInteger(kasus.id) || kasus.id < 1) galat.push('id harus bilangan bulat positif');
	if (!apakahTanggalValid(kasus.tanggal)) galat.push(`tanggal tidak valid: ${kasus.tanggal}`);
	if (!kasus.judul?.trim()) galat.push('judul kosong');
	if (!JENIS.includes(kasus.jenis)) galat.push(`jenis tidak dikenal: ${kasus.jenis}`);
	if (!kasus.cerita?.trim()) galat.push('cerita kosong');
	if (!kasus.komentar_nenek?.trim()) peringatan.push('komentar_nenek kosong');

	// Adegan (kartu ilustrasi)
	if (!kasus.adegan) galat.push('adegan kosong');
	else {
		if (!dunia.ruangan.some((r) => r.id === kasus.adegan.ruangan && r.ilustrasi))
			galat.push(`adegan.ruangan "${kasus.adegan.ruangan}" tidak punya ilustrasi`);
		if (!kasus.adegan.keterangan?.trim()) galat.push('adegan.keterangan kosong');
		if (kasus.adegan.gambar !== undefined && !/^[\w.-]+\.(png|webp|jpe?g)$/i.test(kasus.adegan.gambar))
			galat.push(`adegan.gambar "${kasus.adegan.gambar}" harus nama file .png/.webp/.jpg di static/adegan/`);
	}

	// Pilihan
	const bintang = kasus.kesulitan?.bintang;
	if (![1, 2, 3].includes(bintang)) {
		galat.push(`kesulitan.bintang harus 1, 2, atau 3`);
		return { galat, peringatan };
	}
	const ukuran = UKURAN_PER_BINTANG[bintang];
	const kenal = {
		siapa: new Set(dunia.karakter.map((k) => k.id)),
		pakai: new Set(dunia.barang.map((b) => b.id)),
		dimana: new Set(dunia.lokasi.map((l) => l.id)),
		kenapa: new Set(dunia.motif.map((m) => m.id))
	};
	const kategori = (['siapa', 'pakai', 'dimana', 'kenapa'] as const).filter((k) => k !== 'kenapa' || kasus.pilihan?.kenapa !== undefined);
	for (const kat of kategori) {
		const daftar = kasus.pilihan?.[kat] ?? [];
		if (daftar.length !== ukuran) galat.push(`pilihan.${kat} berisi ${daftar.length}, seharusnya ${ukuran} untuk bintang ${bintang}`);
		if (new Set(daftar).size !== daftar.length) galat.push(`pilihan.${kat} punya id ganda`);
		for (const id of daftar) if (!kenal[kat].has(id)) galat.push(`pilihan.${kat}: id "${id}" tidak ada di data`);
	}
	if (kasus.pilihan?.siapa?.includes('nenek')) galat.push('Nenek tidak boleh jadi tersangka');
	if (galat.length) return { galat, peringatan };

	// Solusi: pelaku + penugasan lengkap yang satu-satu
	const { solusi, pilihan } = kasus;
	if (!pilihan.siapa.includes(solusi?.pelaku)) galat.push(`solusi.pelaku "${solusi?.pelaku}" bukan tersangka`);
	for (const s of pilihan.siapa) if (!solusi?.penugasan?.[s]) galat.push(`solusi.penugasan.${s} kosong`);
	for (const kat of KATEGORI_PASANGAN) {
		if (!pilihan[kat]) continue;
		const dipakai = pilihan.siapa.map((s) => solusi?.penugasan?.[s]?.[kat]);
		for (const v of dipakai) if (!v || !pilihan[kat]!.includes(v)) galat.push(`solusi.penugasan: ${kat} "${v}" tidak ada di pilihan`);
		if (new Set(dipakai).size !== dipakai.length) galat.push(`solusi.penugasan: ${kat} dipakai lebih dari satu tersangka`);
	}

	// Clue awal & kartu
	const semuaId = new Set<string>();
	const tambahId = (id: string, asal: string) => {
		if (!id) galat.push(`${asal}: id kosong`);
		if (semuaId.has(id)) galat.push(`id clue "${id}" dipakai lebih dari sekali (${asal})`);
		semuaId.add(id);
		if (!kasus.logika?.[id]) galat.push(`${asal} ${id} tidak punya logika`);
	};
	const awal = kasus.clue_awal ?? [];
	if (awal.length < 1 || awal.length > 3) galat.push(`clue awal berjumlah ${awal.length}, seharusnya 1–3`);
	for (const c of awal) {
		tambahId(c.id, 'clue awal');
		if (!c.teks?.trim()) galat.push(`clue awal ${c.id}: teks kosong`);
		cekPanjang(c.teks, `clue awal ${c.id}`, peringatan);
	}
	const kartu = kasus.kartu ?? [];
	if (kartu.length < 3 || kartu.length > MAKS_KARTU) galat.push(`kartu berjumlah ${kartu.length}, seharusnya 3–${MAKS_KARTU}`);
	for (const k of kartu) {
		tambahId(k.id, 'kartu');
		if (!k.judul?.trim()) galat.push(`kartu ${k.id}: judul kosong`);
		if (!k.teks?.trim()) galat.push(`kartu ${k.id}: teks kosong`);
		cekPanjang(k.teks, `kartu ${k.id}`, peringatan);
	}
	if (kasus.bukti_palsu !== undefined) {
		if (!awal.some((c) => c.id === kasus.bukti_palsu)) galat.push(`bukti_palsu "${kasus.bukti_palsu}" bukan id clue awal`);
		if (awal.length < 2) galat.push('hari bukti palsu butuh minimal 2 clue awal');
	}

	// Logika
	for (const [id, l] of Object.entries(kasus.logika ?? {})) {
		if (!semuaId.has(id)) peringatan.push(`logika ${id} tidak dipakai clue mana pun`);
		for (const p of periksaLogika(l, kasus, dunia)) galat.push(`logika ${id}: ${p}`);
	}

	// Penjelasan
	if (!kasus.penjelasan?.length) galat.push('penjelasan kosong');
	for (const [i, langkah] of (kasus.penjelasan ?? []).entries()) {
		for (const b of langkah.bukti) if (!semuaId.has(b)) galat.push(`penjelasan langkah ${i + 1} merujuk clue "${b}" yang tidak ada`);
	}

	// Jadwal kesulitan mingguan
	if (apakahTanggalValid(kasus.tanggal)) {
		const hari = indeksHari(kasus.tanggal);
		if (BINTANG_PER_HARI[hari] !== bintang)
			peringatan.push(`${namaHari(kasus.tanggal)} seharusnya bintang ${BINTANG_PER_HARI[hari]}, kasus ini bintang ${bintang}`);
		if (kasus.kesulitan.label !== namaHari(kasus.tanggal))
			peringatan.push(`kesulitan.label "${kasus.kesulitan.label}" tidak sama dengan hari "${namaHari(kasus.tanggal)}"`);
		if (hari === HARI_PALSU && !kasus.bukti_palsu) peringatan.push('Sabtu seharusnya memakai bukti palsu (bukti_palsu)');
		if (hari !== HARI_PALSU && kasus.bukti_palsu) peringatan.push(`bukti palsu dipakai di hari ${namaHari(kasus.tanggal)}; jadwalnya Sabtu`);
		if (hari === HARI_MOTIF && !kasus.pilihan.kenapa) peringatan.push('Minggu seharusnya memakai kategori motif (pilihan.kenapa)');
		if (hari !== HARI_MOTIF && kasus.pilihan.kenapa) peringatan.push(`motif dipakai di hari ${namaHari(kasus.tanggal)}; jadwalnya Minggu`);
	}

	// Terjemahan bahasa Inggris (kasus tetap bisa terbit; teks yang kurang tampil dalam bahasa Indonesia)
	const kurang = terjemahanKurang(kasus, 'en');
	if (kurang.length) peringatan.push(`terjemahan en belum lengkap: ${kurang.slice(0, 6).join(', ')}${kurang.length > 6 ? ', …' : ''}`);
	for (const id of Object.keys(kasus.terjemahan?.en?.kartu ?? {}))
		if (!kartu.some((k) => k.id === id)) galat.push(`terjemahan en: kartu "${id}" tidak ada di kasus`);

	// Draf dari generator tidak boleh terbit sebelum ditulis ulang
	const semuaTeks = JSON.stringify([kasus.judul, kasus.cerita, kasus.adegan, awal, kartu, kasus.penjelasan, kasus.komentar_nenek]);
	if (semuaTeks.includes(PENANDA_DRAF)) galat.push(`masih ada teks ${PENANDA_DRAF} dari generator; tulis ulang sebelum terbit`);

	return { galat, peringatan };
}

function cekPanjang(teks: string | undefined, asal: string, peringatan: string[]) {
	const kata = (teks ?? '').trim().split(/\s+/).length;
	if (kata > MAKS_KATA_CLUE) peringatan.push(`${asal} ${kata} kata (maks. ${MAKS_KATA_CLUE})`);
}

function periksaLogika(l: Logika, kasus: KasusFile, dunia: DataDunia): string[] {
	const masalah: string[] = [];
	const sifatDikenal = new Set(dunia.sifat.map((s) => s.id));
	const cekRujukan = (r: Rujukan) => {
		const kunci = Object.keys(r);
		if (kunci.length !== 1) return void masalah.push(`rujukan harus punya tepat satu kunci: ${JSON.stringify(r)}`);
		const kat = kunci[0];
		if (kat === 'pelaku') return;
		if (!['siapa', 'pakai', 'dimana', 'kenapa'].includes(kat)) return void masalah.push(`rujukan "${kat}" tidak dikenal`);
		const id = (r as Record<string, string>)[kat];
		if (!kasus.pilihan[kat as 'siapa']?.includes(id)) masalah.push(`${kat} "${id}" tidak ada di pilihan`);
	};
	const jalan = (x: Logika) => {
		switch (x.tipe) {
			case 'sama':
			case 'beda':
				cekRujukan(x.a);
				cekRujukan(x.b);
				break;
			case 'atribut':
				cekRujukan(x.ref);
				if (!ATRIBUT_DIKENAL.includes(x.atribut)) masalah.push(`atribut "${x.atribut}" tidak dikenal`);
				break;
			case 'sifat':
				cekRujukan(x.ref);
				if (x.kategori !== 'pakai' && x.kategori !== 'dimana') masalah.push(`sifat.kategori harus pakai/dimana`);
				if (!sifatDikenal.has(x.sifat)) masalah.push(`sifat "${x.sifat}" tidak ada di data/sifat.json`);
				break;
			case 'banding':
				cekRujukan(x.a);
				cekRujukan(x.b);
				if (!ATRIBUT_ANGKA.includes(x.atribut)) masalah.push(`banding hanya untuk ${ATRIBUT_ANGKA.join('/')}`);
				break;
			case 'tidak':
				jalan(x.isi);
				break;
			case 'atau':
			case 'dan':
				if (!x.isi?.length) masalah.push(`${x.tipe} kosong`);
				x.isi?.forEach(jalan);
				break;
			case 'jika':
				jalan(x.jika);
				jalan(x.maka);
				break;
			default:
				masalah.push(`tipe "${(x as { tipe: string }).tipe}" tidak dikenal`);
		}
	};
	jalan(l);
	return masalah;
}

/** Cek lintas kasus: tanggal dan id tidak boleh bentrok. */
export function validasiKoleksi(daftar: KasusFile[]): string[] {
	const galat: string[] = [];
	const tanggal = new Map<string, number>();
	const id = new Map<number, string>();
	for (const k of daftar) {
		if (tanggal.has(k.tanggal)) galat.push(`tanggal ${k.tanggal} dipakai kasus #${tanggal.get(k.tanggal)} dan #${k.id}`);
		tanggal.set(k.tanggal, k.id);
		if (id.has(k.id)) galat.push(`id #${k.id} dipakai di ${id.get(k.id)} dan ${k.tanggal}`);
		id.set(k.id, k.tanggal);
	}
	return galat;
}
