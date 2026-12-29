// Aturan main v2 (dokumen 09). Fungsi murni: menerima kasus + sesi, mengembalikan sesi baru dan respons.
// Server memanggil fungsi ini lalu menyimpan sesinya.

import { bagianTuduhan, hitungBenar, jawabanKasus, samaKombinasi } from './solver';
import type {
	Adegan,
	BagianTuduhan,
	DataDunia,
	KasusFile,
	Kombinasi,
	Penjelasan,
	Penugasan,
	Sesi,
	Tuduhan
} from './types';

export const MAKS_TUDUHAN = 3;

// --- Data publik ---

export interface OpsiTampil {
	id: string;
	nama: string;
	/** Nama sifat yang bisa disebut clue, sudah dalam bahasa pemain. */
	sifat: string[];
}

export interface TersangkaTampil {
	id: string;
	nama: string;
	peran: string;
	usia: number;
	atribut: Record<string, unknown>;
	kebiasaan: string;
}

export interface PilihanTampil {
	siapa: TersangkaTampil[];
	pakai: OpsiTampil[];
	dimana: OpsiTampil[];
	kenapa?: OpsiTampil[];
}

export interface KasusPublik {
	id: number;
	tanggal: string;
	judul: string;
	jenis: string;
	kesulitan: { bintang: number; label: string };
	maks_tuduhan: number;
	/** Bagian tuduhan kasus ini: siapa/pakai/dimana, + kenapa (Minggu), + palsu (Sabtu). */
	bagian: BagianTuduhan[];
	adegan: Adegan;
	cerita: string;
	clue_awal: { id: string; teks: string }[];
	/** Kartu tertutup: judul dan lambangnya saja. Isinya dikirim satu per satu saat dibuka. */
	kartu: { id: string; judul: string; lambang?: string }[];
	/** Hari bukti palsu: satu clue awal ditanam pelaku. */
	ada_palsu: boolean;
	pilihan: PilihanTampil;
}

/** Bagian kasus yang boleh dikirim di awal. TIDAK berisi isi kartu, logika, maupun solusi. */
export function kasusPublik(kasus: KasusFile, dunia: DataDunia): KasusPublik {
	const kar = new Map(dunia.karakter.map((k) => [k.id, k]));
	const bar = new Map(dunia.barang.map((b) => [b.id, b]));
	const lok = new Map(dunia.lokasi.map((l) => [l.id, l]));
	const mot = new Map(dunia.motif.map((m) => [m.id, m]));
	const sif = new Map(dunia.sifat.map((s) => [s.id, s.nama]));
	const namaSifat = (ids?: string[]) => (ids ?? []).map((s) => sif.get(s) ?? s);
	return {
		id: kasus.id,
		tanggal: kasus.tanggal,
		judul: kasus.judul,
		jenis: kasus.jenis,
		kesulitan: kasus.kesulitan,
		maks_tuduhan: MAKS_TUDUHAN,
		bagian: bagianTuduhan(kasus),
		adegan: kasus.adegan,
		cerita: kasus.cerita,
		clue_awal: kasus.clue_awal.map((c) => ({ id: c.id, teks: c.teks })),
		kartu: kasus.kartu.map((k) => ({ id: k.id, judul: k.judul, lambang: k.lambang })),
		ada_palsu: !!kasus.bukti_palsu,
		pilihan: {
			siapa: kasus.pilihan.siapa.map((id) => {
				const k = kar.get(id)!;
				return { id, nama: k.nama, peran: k.peran, usia: k.usia, atribut: { ...k.atribut }, kebiasaan: k.kebiasaan };
			}),
			pakai: kasus.pilihan.pakai.map((id) => ({ id, nama: bar.get(id)!.nama, sifat: namaSifat(bar.get(id)!.sifat) })),
			dimana: kasus.pilihan.dimana.map((id) => ({ id, nama: lok.get(id)!.nama, sifat: namaSifat(lok.get(id)!.sifat) })),
			kenapa: kasus.pilihan.kenapa?.map((id) => ({ id, nama: mot.get(id)!.nama, sifat: [] }))
		}
	};
}

// --- Sesi ---

export function sesiBaru(pemainId: string, kasus: KasusFile, sekarang: Date): Sesi {
	return {
		versi: 2,
		pemain_id: pemainId,
		kasus_id: kasus.id,
		tanggal: kasus.tanggal,
		kartu: [],
		tuduhan: [],
		status: 'berjalan',
		mulai_at: sekarang.toISOString(),
		selesai_at: null
	};
}

export interface KartuTerbuka {
	id: string;
	judul: string;
	teks: string;
	/** Urutan dibuka (1, 2, ...). */
	nomor: number;
}

export function kartuTerbuka(kasus: KasusFile, sesi: Sesi): KartuTerbuka[] {
	return sesi.kartu.flatMap((id, i) => {
		const k = kasus.kartu.find((x) => x.id === id);
		return k ? [{ id, judul: k.judul, teks: k.teks, nomor: i + 1 }] : [];
	});
}

export type GalatMain =
	| 'kartu_tidak_dikenal'
	| 'kasus_selesai'
	| 'tuduhan_habis'
	| 'tuduhan_ganda'
	| 'pilihan_tidak_valid'
	| 'tidak_bisa_ulang';

export class GalatPermainan extends Error {
	constructor(public kode: GalatMain) {
		super(kode);
	}
}

/**
 * Membuka satu kartu clue. Kartu yang sudah dibuka bisa dibaca lagi kapan saja; kartu baru hanya selama
 * kasus berjalan. Tidak ada batas: setiap kartu yang dibuka hanya mengurangi skor.
 */
export function bukaKartu(kasus: KasusFile, sesi: Sesi, kartuId: string): { sesi: Sesi; kartu: KartuTerbuka } {
	if (!kasus.kartu.some((k) => k.id === kartuId)) throw new GalatPermainan('kartu_tidak_dikenal');
	let baru = sesi;
	if (!sesi.kartu.includes(kartuId)) {
		if (sesi.status !== 'berjalan') throw new GalatPermainan('kasus_selesai');
		baru = { ...sesi, kartu: [...sesi.kartu, kartuId] };
	}
	return { sesi: baru, kartu: kartuTerbuka(kasus, baru).find((k) => k.id === kartuId)! };
}

/** Hasil solver yang dibutuhkan layar hasil (dihitung server sekali per kasus). */
export interface InfoSolver {
	kartu_minimum: number;
	/** Satu himpunan kartu terkecil yang sudah cukup untuk menjawab. */
	jalur_terpendek: string[];
}

/** Bagian layar hasil yang membocorkan jawaban. */
export interface JawabanTampil {
	solusi: Kombinasi;
	/** Grid lengkap: pasangan setiap tersangka. */
	penugasan: Penugasan;
	penjelasan: Penjelasan[];
	komentar_nenek: string;
	/** Semua kartu beserta isinya, untuk penjelasan di layar hasil. */
	semua_kartu: { id: string; judul: string; teks: string }[];
	kartu_minimum: number;
	jalur_terpendek: string[];
}

export interface HasilAkhir {
	menang: boolean;
	kode_gelar: KodeGelar;
	durasi_detik: number;
	percobaan: number;
	/** null selama pemain yang gagal belum memilih membuka jawaban: jawabannya tidak dikirim sama sekali. */
	jawaban: JawabanTampil | null;
	/** Boleh mengulang: gagal dan jawaban belum dibuka. */
	bisa_ulang: boolean;
	/** Ringkasan percobaan pertama untuk teks share, kalau sesi ini sudah pernah diulang. */
	pertama: { kartu: number; tuduhan_benar: boolean[]; menang: boolean; durasi_detik: number } | null;
}

export interface HasilTuduh {
	benar: number;
	/** Jumlah bagian yang dinilai (3, atau 4 dengan motif/bukti palsu). */
	dari: number;
	tuduhan_ke: number;
	selesai: boolean;
	akhir?: HasilAkhir;
}

export function tuduh(
	kasus: KasusFile,
	sesi: Sesi,
	k: Partial<Kombinasi>,
	sekarang: Date,
	info: InfoSolver
): { sesi: Sesi; hasil: HasilTuduh } {
	if (sesi.status !== 'berjalan') throw new GalatPermainan('kasus_selesai');
	if (sesi.tuduhan.length >= MAKS_TUDUHAN) throw new GalatPermainan('tuduhan_habis');
	const bagian = bagianTuduhan(kasus);
	const bersih: Partial<Kombinasi> = {};
	for (const b of bagian) {
		const nilai = k[b];
		const sah = b === 'palsu' ? kasus.clue_awal.map((c) => c.id) : kasus.pilihan[b]!;
		if (typeof nilai !== 'string' || !sah.includes(nilai)) throw new GalatPermainan('pilihan_tidak_valid');
		bersih[b] = nilai;
	}
	const kombinasi = bersih as Kombinasi;
	if (sesi.tuduhan.some((t) => samaKombinasi(t, kombinasi))) throw new GalatPermainan('tuduhan_ganda');

	const benar = hitungBenar(kombinasi, jawabanKasus(kasus));
	const tuduhan: Tuduhan = { ...kombinasi, benar };
	const daftar = [...sesi.tuduhan, tuduhan];
	const menang = benar === bagian.length;
	const selesai = menang || daftar.length >= MAKS_TUDUHAN;
	const baru: Sesi = {
		...sesi,
		tuduhan: daftar,
		status: selesai ? (menang ? 'menang' : 'kalah') : 'berjalan',
		selesai_at: selesai ? sekarang.toISOString() : null
	};
	return {
		sesi: baru,
		hasil: {
			benar,
			dari: bagian.length,
			tuduhan_ke: daftar.length,
			selesai,
			akhir: selesai ? hasilAkhir(kasus, baru, info) : undefined
		}
	};
}

/**
 * Isi layar hasil. Hanya boleh dipanggil untuk sesi yang sudah selesai.
 * Kalau gagal, jawaban baru ikut setelah pemain memilih membukanya (bukaJawaban), supaya bisa mengulang.
 */
export function hasilAkhir(kasus: KasusFile, sesi: Sesi, info: InfoSolver): HasilAkhir {
	if (sesi.status === 'berjalan') throw new Error('Sesi belum selesai');
	const menang = sesi.status === 'menang';
	const percobaan = sesi.percobaan ?? 1;
	const p = sesi.pertama;
	const dari = bagianTuduhan(kasus).length;
	return {
		menang,
		kode_gelar: kodeGelar(menang, sesi.tuduhan.length, sesi.kartu.length, info.kartu_minimum, percobaan),
		durasi_detik: durasiDetik(sesi),
		percobaan,
		jawaban: menang || sesi.jawaban_dibuka ? jawabanTampil(kasus, info) : null,
		bisa_ulang: bisaUlang(sesi),
		pertama: p
			? {
					kartu: p.kartu.length,
					tuduhan_benar: p.tuduhan.map((tu) => tu.benar === dari),
					menang: p.status === 'menang',
					durasi_detik: durasiDetik(p)
				}
			: null
	};
}

function jawabanTampil(kasus: KasusFile, info: InfoSolver): JawabanTampil {
	return {
		solusi: jawabanKasus(kasus),
		penugasan: kasus.solusi.penugasan,
		penjelasan: kasus.penjelasan,
		komentar_nenek: kasus.komentar_nenek,
		semua_kartu: kasus.kartu.map((k) => ({ id: k.id, judul: k.judul, teks: k.teks })),
		kartu_minimum: info.kartu_minimum,
		jalur_terpendek: info.jalur_terpendek
	};
}

// --- Mengulang kasus setelah gagal ---

export function bisaUlang(sesi: Sesi): boolean {
	return sesi.status === 'kalah' && !sesi.jawaban_dibuka;
}

/**
 * Mulai lagi dengan 3 kesempatan menuduh. Kartu yang sudah dibuka tetap terbuka (sudah terbaca).
 * Hasil percobaan pertama disimpan untuk statistik dan teks share.
 */
export function ulangi(sesi: Sesi, sekarang: Date): Sesi {
	if (!bisaUlang(sesi)) throw new GalatPermainan('tidak_bisa_ulang');
	const { kartu, tuduhan, status, mulai_at, selesai_at } = sesi;
	return {
		...sesi,
		pertama: sesi.pertama ?? { kartu, tuduhan, status, mulai_at, selesai_at },
		percobaan: (sesi.percobaan ?? 1) + 1,
		tuduhan: [],
		status: 'berjalan',
		mulai_at: sekarang.toISOString(),
		selesai_at: null
	};
}

/** Menyerah dan lihat jawaban. Sesudahnya kasus tidak bisa diulang. */
export function bukaJawaban(sesi: Sesi): Sesi {
	if (sesi.status !== 'kalah') throw new GalatPermainan('kasus_selesai');
	return { ...sesi, jawaban_dibuka: true };
}

export function durasiDetik(sesi: Pick<Sesi, 'mulai_at' | 'selesai_at'>): number {
	if (!sesi.selesai_at) return 0;
	return Math.max(0, Math.round((Date.parse(sesi.selesai_at) - Date.parse(sesi.mulai_at)) / 1000));
}

// --- Skor ---

export type KodeGelar = 'legendaris' | 'ulung' | 'tekun' | 'beruntung' | 'pantang_menyerah' | 'ditutup';

/** Peringkat menang, dari yang terbaik. Urutan ini juga urutan warna di matriks skor. */
export const PERINGKAT = ['legendaris', 'ulung', 'tekun', 'beruntung'] as const;
export type Peringkat = (typeof PERINGKAT)[number];

/**
 * Matriks skor: dua sumbu, kartu yang dibuka (dibanding minimum solver) dan tuduhan ke berapa.
 * Penalti = kartu lebih dari minimum + 2 × tuduhan yang salah. Kartu di bawah minimum tidak menambah skor.
 */
export function peringkat(tebakanKe: number, kartuDibuka: number, kartuMinimum: number): Peringkat {
	const penalti = Math.max(0, kartuDibuka - kartuMinimum) + 2 * (tebakanKe - 1);
	if (penalti === 0) return 'legendaris';
	if (penalti <= 2) return 'ulung';
	if (penalti <= 4) return 'tekun';
	return 'beruntung';
}

/** Gelar sebagai kode; UI menerjemahkannya lewat kamus `gelar.<kode>`. */
export function kodeGelar(
	menang: boolean,
	tebakanKe: number,
	kartuDibuka: number,
	kartuMinimum: number,
	percobaan = 1
): KodeGelar {
	if (!menang) return 'ditutup';
	if (percobaan > 1) return 'pantang_menyerah';
	return peringkat(tebakanKe, kartuDibuka, kartuMinimum);
}

// --- Statistik pribadi ---

export interface StatistikPribadi {
	dimainkan: number;
	menang: number;
	persen_menang: number;
	streak: number;
	streak_terpanjang: number;
	distribusi: { 1: number; 2: number; 3: number; gagal: number };
	rata_kartu: number;
}

/** Hasil yang dihitung untuk statistik: percobaan pertama, kalau kasusnya pernah diulang. */
function resmi(s: Sesi): Sesi {
	return s.pertama ? { ...s, ...s.pertama } : s;
}

/**
 * Streak dihitung atas tanggal-tanggal yang punya kasus (hari tanpa kasus tidak memutus streak).
 * Kasus hari ini yang belum selesai juga tidak memutus streak. Mengulang kasus tidak mengubah statistik.
 */
export function hitungStatistik(semuaSesi: Sesi[], tanggalKasus: string[], hariIni: string): StatistikPribadi {
	const sesiPemain = semuaSesi.filter((s) => s.versi === 2).map(resmi);
	const perTanggal = new Map(sesiPemain.map((s) => [s.tanggal, s]));
	const selesai = sesiPemain.filter((s) => s.status !== 'berjalan' && s.tanggal <= hariIni);
	const menang = selesai.filter((s) => s.status === 'menang');
	const distribusi = { 1: 0, 2: 0, 3: 0, gagal: 0 };
	for (const s of selesai) {
		if (s.status === 'menang') distribusi[s.tuduhan.length as 1 | 2 | 3]++;
		else distribusi.gagal++;
	}

	const urut = tanggalKasus.filter((t) => t <= hariIni).sort();
	let streak = 0;
	for (let i = urut.length - 1; i >= 0; i--) {
		const s = perTanggal.get(urut[i]);
		if (urut[i] === hariIni && (!s || s.status === 'berjalan')) continue;
		if (s?.status === 'menang') streak++;
		else break;
	}
	let terpanjang = 0;
	let jalan = 0;
	for (const t of urut) {
		if (perTanggal.get(t)?.status === 'menang') terpanjang = Math.max(terpanjang, ++jalan);
		else jalan = 0;
	}

	return {
		dimainkan: selesai.length,
		menang: menang.length,
		persen_menang: selesai.length ? Math.round((menang.length / selesai.length) * 100) : 0,
		streak,
		streak_terpanjang: terpanjang,
		distribusi,
		rata_kartu: selesai.length
			? Math.round((selesai.reduce((n, s) => n + s.kartu.length, 0) / selesai.length) * 10) / 10
			: 0
	};
}

// --- Teks share ---

export function teksShare(p: {
	id: number;
	bintang: number;
	/** Banyak kartu di kasus ini dan yang dibuka pemain. */
	totalKartu: number;
	kartuDibuka: number;
	tuduhanBenar: boolean[];
	maksTuduhan: number;
	menang: boolean;
	durasiDetik: number;
	streak: number;
	situs: string;
	/** Label dalam bahasa pemain. Bawaan: bahasa Indonesia. */
	label?: { kartu: (a: number, b: number) => string; tebakan: (n: number) => string; ditutup: string; ulang?: (n: number) => string };
	/** Terpecahkan di percobaan ulang ke-n: baris tambahan. Kotak-kotaknya tetap percobaan pertama. */
	terpecahkanUlang?: number;
}): string {
	const label = p.label ?? {
		kartu: (a: number, b: number) => `${a}/${b} kartu dibuka`,
		tebakan: (n: number) => `tebakan ke-${n}`,
		ditutup: 'kasus ditutup'
	};
	const bintang = '★'.repeat(p.bintang) + '☆'.repeat(3 - p.bintang);
	const kartu = '🟨'.repeat(p.kartuDibuka) + '⬛'.repeat(Math.max(0, p.totalKartu - p.kartuDibuka));
	const tuduhan =
		p.tuduhanBenar.map((b) => (b ? '🟩' : '🟥')).join('') +
		'⬜'.repeat(Math.max(0, p.maksTuduhan - p.tuduhanBenar.length));
	const ket = p.menang ? label.tebakan(p.tuduhanBenar.length) : label.ditutup;
	const m = Math.floor(p.durasiDetik / 60);
	const s = String(p.durasiDetik % 60).padStart(2, '0');
	const ulang = label.ulang ?? ((n: number) => `terpecahkan di percobaan ke-${n}`);
	return [
		`Dailytective #${p.id} 🔎 ${bintang}`,
		`${kartu}  ${label.kartu(p.kartuDibuka, p.totalKartu)}`,
		`${tuduhan}  ${ket}`,
		...(p.terpecahkanUlang ? [`🔁 ${ulang(p.terpecahkanUlang)}`] : []),
		`⏱ ${m}:${s} · 🔥 ${p.streak}`,
		p.situs
	].join('\n');
}
