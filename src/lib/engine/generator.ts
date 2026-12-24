// Generator kasus semi-otomatis v2. Membantu penulis, tidak menggantikannya: keluarannya draf yang LOLOS
// solver, dengan teks bertanda [DRAF] yang wajib ditulis ulang (cerita, kalimat clue, penjelasan).
//
// Cara kerja: pilih tersangka/barang/tempat dan satu dunia solusi, susun banyak calon clue yang benar
// untuk dunia itu, pilih clue awal yang masih menyisakan banyak jawaban, lalu tambah kartu satu per satu
// sampai grid terisi penuh. Diulang sampai cek S1–S6 lolos.

import { analisis, kompilasi, konteksDari, permutasi, semuaDunia, type Dunia, type LaporanSolver } from './solver';
import type {
	DataDunia,
	JenisKasus,
	KasusFile,
	KategoriPasangan,
	Logika,
	PilihanKasus,
	Penugasan,
	Rujukan
} from './types';
import { BINTANG_PER_HARI, HARI_MOTIF, HARI_PALSU, PENANDA_DRAF, UKURAN_PER_BINTANG } from './jadwal';
import { indeksHari, namaHari } from './waktu';

export { PENANDA_DRAF };

export interface OpsiGenerator {
	tanggal: string;
	id: number;
	jenis: JenisKasus;
	/** Bawaan: sesuai jadwal mingguan. */
	bintang?: 1 | 2 | 3;
	seed?: number;
	/** Pakai pilihan & solusi tertentu (mis. dari cerita yang sudah ditulis). */
	pilihan?: PilihanKasus;
	solusi?: { pelaku: string; penugasan: Penugasan };
	percobaan?: number;
}

export interface HasilGenerator {
	kasus: KasusFile;
	laporan: LaporanSolver;
	percobaan: number;
}

const KELOMPOK_BARANG: Record<JenisKasus, string> = {
	pencurian: 'membuka',
	kehilangan: 'membawa',
	sabotase: 'sabotase',
	kejahilan: 'kejahilan',
	pecah_rusak: 'merusak',
	pembunuhan: 'merusak'
};

/** RNG deterministik (mulberry32) supaya draf bisa diulang dengan seed yang sama. */
function rng(seed: number) {
	let a = seed >>> 0;
	const acak = () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const ambil = <T>(xs: readonly T[]) => xs[Math.floor(acak() * xs.length)];
	const kocok = <T>(xs: readonly T[]) => {
		const h = [...xs];
		for (let i = h.length - 1; i > 0; i--) {
			const j = Math.floor(acak() * (i + 1));
			[h[i], h[j]] = [h[j], h[i]];
		}
		return h;
	};
	return { acak, ambil, kocok, sampel: <T>(xs: readonly T[], n: number) => kocok(xs).slice(0, n) };
}

interface Calon {
	logika: Logika;
	teks: string;
}

const ATRIBUT_TEKS: { atribut: string; nilai: string | boolean; teks: string }[] = [
	{ atribut: 'tangan', nilai: 'kidal', teks: 'kidal' },
	{ atribut: 'tangan', nilai: 'kanan', teks: 'tidak kidal' },
	{ atribut: 'kacamata', nilai: true, teks: 'berkacamata' },
	{ atribut: 'kacamata', nilai: false, teks: 'tidak berkacamata' },
	{ atribut: 'kelamin', nilai: 'L', teks: 'laki-laki' },
	{ atribut: 'kelamin', nilai: 'P', teks: 'perempuan' },
	{ atribut: 'tinggal_di_rumah', nilai: false, teks: 'datang dari luar rumah' },
	{ atribut: 'tinggi', nilai: 'tinggi', teks: 'bertubuh tinggi' },
	{ atribut: 'tinggi', nilai: 'pendek', teks: 'bertubuh pendek' }
];

export function buatDraf(dunia: DataDunia, opsi: OpsiGenerator): HasilGenerator {
	const r = rng(opsi.seed ?? Date.parse(opsi.tanggal));
	const ktx = konteksDari(dunia);
	const hari = indeksHari(opsi.tanggal);
	const bintang = opsi.bintang ?? BINTANG_PER_HARI[hari];
	const n = opsi.pilihan?.siapa.length ?? UKURAN_PER_BINTANG[bintang];
	const pakaiMotif = opsi.pilihan ? !!opsi.pilihan.kenapa : hari === HARI_MOTIF;
	const pakaiPalsu = hari === HARI_PALSU;
	const maks = opsi.percobaan ?? 300;

	const namaK = new Map(dunia.karakter.map((k) => [k.id, k.nama]));
	const namaB = new Map(dunia.barang.map((b) => [b.id, b.nama.toLowerCase()]));
	const namaL = new Map(dunia.lokasi.map((l) => [l.id, l.nama]));
	const namaM = new Map(dunia.motif.map((m) => [m.id, m.nama.toLowerCase()]));
	const namaS = new Map(dunia.sifat.map((s) => [s.id, s.nama.toLowerCase()]));
	const ruanganIlustrasi = dunia.ruangan.filter((x) => x.ilustrasi).map((x) => x.id);
	let terakhir: HasilGenerator | null = null;

	for (let percobaan = 1; percobaan <= maks; percobaan++) {
		// 1. Pilihan dan dunia solusi
		const pilihan: PilihanKasus = opsi.pilihan ?? {
			siapa: r.sampel(dunia.karakter.map((k) => k.id), n),
			pakai: r.sampel(dunia.barang.filter((b) => b.kelompok === KELOMPOK_BARANG[opsi.jenis]).map((b) => b.id), n),
			dimana: r.sampel(ruanganIlustrasi, n),
			...(pakaiMotif ? { kenapa: r.sampel(dunia.motif.map((m) => m.id), n) } : {})
		};
		const kat: KategoriPasangan[] = pakaiMotif ? ['pakai', 'dimana', 'kenapa'] : ['pakai', 'dimana'];
		const penugasan: Penugasan =
			opsi.solusi?.penugasan ??
			(() => {
				const p = Object.fromEntries(kat.map((k) => [k, r.ambil(permutasi(n))]));
				return Object.fromEntries(
					pilihan.siapa.map((s, i) => [
						s,
						{
							pakai: pilihan.pakai[p.pakai[i]],
							dimana: pilihan.dimana[p.dimana[i]],
							...(pakaiMotif ? { kenapa: pilihan.kenapa![p.kenapa[i]] } : {})
						}
					])
				);
			})();
		const pelaku = opsi.solusi?.pelaku ?? r.ambil(pilihan.siapa);
		const milik = (k: KategoriPasangan, id: string) => pilihan.siapa.find((s) => penugasan[s][k] === id)!;

		// 2. Calon clue: semuanya benar untuk dunia solusi
		const refTeks = (ref: Rujukan): string =>
			'pelaku' in ref
				? 'Pelakunya'
				: 'siapa' in ref
					? namaK.get(ref.siapa)!
					: 'pakai' in ref
						? `Orang yang memegang ${namaB.get(ref.pakai)}`
						: 'dimana' in ref
							? `Orang yang berada di ${namaL.get(ref.dimana)}`
							: `Orang dengan motif ${namaM.get(ref.kenapa)}`;
		const orangDari = (ref: Rujukan): string =>
			'pelaku' in ref ? pelaku : 'siapa' in ref ? ref.siapa : 'pakai' in ref ? milik('pakai', ref.pakai) : 'dimana' in ref ? milik('dimana', ref.dimana) : milik('kenapa', ref.kenapa);

		const calon: Calon[] = [];
		const rujukan: Rujukan[] = [
			...pilihan.siapa.map((siapa) => ({ siapa })),
			...pilihan.pakai.map((pakai) => ({ pakai })),
			...pilihan.dimana.map((dimana) => ({ dimana })),
			...(pilihan.kenapa ?? []).map((kenapa) => ({ kenapa }))
		];
		// sama/beda antar dua rujukan dari kategori berbeda
		for (const a of rujukan)
			for (const b of rujukan) {
				const ka = Object.keys(a)[0];
				const kb = Object.keys(b)[0];
				if (ka >= kb) continue;
				const sama = orangDari(a) === orangDari(b);
				calon.push({
					logika: { tipe: sama ? 'sama' : 'beda', a, b },
					teks: `${refTeks(a)} ${sama ? 'adalah' : 'bukan'} ${refTeks(b).replace(/^Orang/, 'orang')}.`
				});
			}
		// atribut orang yang dirujuk (termasuk pelaku)
		for (const ref of [...rujukan.filter((x) => !('siapa' in x)), { pelaku: true } as const])
			for (const at of ATRIBUT_TEKS) {
				const k = ktx.kar.get(orangDari(ref))!;
				if ((k.atribut as unknown as Record<string, unknown>)[at.atribut] !== at.nilai) continue;
				calon.push({ logika: { tipe: 'atribut', ref, atribut: at.atribut, nilai: at.nilai }, teks: `${refTeks(ref)} ${at.teks}.` });
			}
		// sifat barang/tempat yang dipegang
		for (const ref of [...rujukan.filter((x) => 'siapa' in x), { pelaku: true } as const])
			for (const k of ['pakai', 'dimana'] as const) {
				const id = penugasan[orangDari(ref)][k];
				for (const s of ktx.sifat.get(id) ?? [])
					calon.push({
						logika: { tipe: 'sifat', ref, kategori: k, sifat: s },
						teks: `${refTeks(ref)} ${k === 'pakai' ? 'memegang benda' : 'berada di tempat'} ${namaS.get(s)}.`
					});
			}
		// banding tinggi
		for (const a of rujukan.filter((x) => !('siapa' in x)))
			for (const b of rujukan.filter((x) => 'siapa' in x)) {
				const x = ktx.kar.get(orangDari(a))!;
				const y = ktx.kar.get(orangDari(b))!;
				if (x.id === y.id) continue;
				const op = x.atribut.tinggi_cm > y.atribut.tinggi_cm ? '>' : '<';
				calon.push({
					logika: { tipe: 'banding', a, b, atribut: 'tinggi_cm', op },
					teks: `${refTeks(a)} lebih ${op === '>' ? 'tinggi' : 'pendek'} dari ${refTeks(b)}.`
				});
			}

		// 3. Pilih clue awal (dan bukti palsu di hari Sabtu), lalu kartu
		const kocok = r.kocok(calon);
		const jumlahAwal = bintang === 1 ? 2 : bintang === 2 ? 2 : 3;
		const awal = kocok.slice(0, jumlahAwal);
		let palsu: string | undefined;
		if (pakaiPalsu) {
			// ganti satu clue awal dengan kebalikannya: itu yang ditanam pelaku
			const i = Math.floor(r.acak() * awal.length);
			const asli = awal[i];
			awal[i] = { logika: { tipe: 'tidak', isi: asli.logika }, teks: `TIDAK BENAR: ${asli.teks}` };
			palsu = `A${i + 1}`;
		}
		const sisaCalon = kocok.slice(jumlahAwal);

		const draf: KasusFile = {
			versi_skema: 2,
			id: opsi.id,
			tanggal: opsi.tanggal,
			judul: `${PENANDA_DRAF} Judul kasus`,
			jenis: opsi.jenis,
			kesulitan: { bintang, label: namaHari(opsi.tanggal) },
			adegan: { ruangan: r.ambil(ruanganIlustrasi), waktu: 'malam', keterangan: `${PENANDA_DRAF} Ruangan, pukul berapa` },
			cerita: `${PENANDA_DRAF} Dua–tiga kalimat: apa yang terjadi, kapan, siapa yang melapor. Masing-masing tersangka memegang satu barang dan berada di satu tempat.`,
			pilihan,
			clue_awal: awal.map((c, i) => ({ id: `A${i + 1}`, teks: `${PENANDA_DRAF} ${c.teks}` })),
			kartu: [],
			...(palsu ? { bukti_palsu: palsu } : {}),
			solusi: { pelaku, penugasan },
			logika: Object.fromEntries(awal.map((c, i) => [`A${i + 1}`, c.logika])),
			penjelasan: [],
			komentar_nenek: `${PENANDA_DRAF} Komentar Nenek untuk pelaku.`
		};

		// Kartu: tambah calon yang mempersempit dunia sampai tinggal satu dunia
		const semua = semuaDunia(pilihan, palsu ? awal.length : 0);
		const syaratAwal = draf.clue_awal.map((c, i) => {
			const f = kompilasi(draf.logika[c.id], pilihan, ktx);
			return (d: Dunia) => (palsu && d.palsu === i ? !f(d) : f(d));
		});
		let sisa = semua.filter((d) => syaratAwal.every((s) => s(d)));
		const kartu: Calon[] = [];
		const target = bintang === 1 ? 4 : bintang === 2 ? 5 : 6;
		for (const c of sisaCalon) {
			if (sisa.length <= 1 && kartu.length >= target) break;
			const f = kompilasi(c.logika, pilihan, ktx);
			const baru = sisa.filter(f);
			if (baru.length === sisa.length) {
				if (sisa.length <= 1 && kartu.length < target) kartu.push(c); // kartu cadangan: jalur alternatif
				continue;
			}
			kartu.push(c);
			sisa = baru;
		}
		draf.kartu = kartu.map((c, i) => ({ id: `K${i + 1}`, judul: `${PENANDA_DRAF} Judul kartu ${i + 1}`, teks: `${PENANDA_DRAF} ${c.teks}` }));
		for (const [i, c] of kartu.entries()) draf.logika[`K${i + 1}`] = c.logika;
		if (draf.kartu.length > 8 || draf.kartu.length < 3) continue;
		draf.penjelasan = [
			{ teks: `${PENANDA_DRAF} Langkah logika dari clue awal.`, bukti: draf.clue_awal.map((c) => c.id) },
			{ teks: `${PENANDA_DRAF} Langkah logika dari kartu.`, bukti: draf.kartu.map((k) => k.id) }
		];

		const laporan = analisis(draf, ktx);
		terakhir = { kasus: draf, laporan, percobaan };
		if (laporan.lolos && laporan.catatanTarget.length === 0) return terakhir;
	}
	if (terakhir?.laporan.lolos) return terakhir;
	throw new Error(`Tidak menemukan draf yang lolos dalam ${maks} percobaan; coba seed lain.`);
}
