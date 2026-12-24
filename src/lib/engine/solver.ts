// Solver kasus v2 (logic grid). Satu "dunia" = pasangan lengkap setiap tersangka (barang, tempat, motif)
// + siapa pelakunya (+ clue awal mana yang palsu). Jumlah dunia paling banyak
// 4 × 4! × 4! × 4! = 55.296 (Minggu, dengan motif), jadi cukup dicoba semua.

import type {
	Karakter,
	KasusFile,
	Kategori,
	KategoriPasangan,
	Kombinasi,
	Logika,
	NilaiAtribut,
	Operator,
	PilihanKasus,
	Penugasan,
	Rujukan
} from './types';
import { KATEGORI } from './types';

export type PetaKarakter = Map<string, Karakter>;

export function petaKarakter(karakter: Karakter[]): PetaKarakter {
	return new Map(karakter.map((k) => [k.id, k]));
}

/** Sifat barang dan tempat, per id. */
export type PetaSifat = Map<string, string[]>;

export interface Konteks {
	kar: PetaKarakter;
	sifat: PetaSifat;
}

export function konteksDari(dunia: {
	karakter: Karakter[];
	barang: { id: string; sifat?: string[] }[];
	lokasi: { id: string; sifat?: string[] }[];
}): Konteks {
	return {
		kar: petaKarakter(dunia.karakter),
		sifat: new Map([...dunia.barang, ...dunia.lokasi].map((x) => [x.id, x.sifat ?? []]))
	};
}

/** Kategori yang dipakai kasus ini: selalu siapa/pakai/dimana, ditambah kenapa kalau ada motif. */
export function kategoriDari(pilihan: PilihanKasus): Kategori[] {
	return KATEGORI.filter((k) => (pilihan[k]?.length ?? 0) > 0);
}

export function pasanganDari(pilihan: PilihanKasus): KategoriPasangan[] {
	return kategoriDari(pilihan).filter((k): k is KategoriPasangan => k !== 'siapa');
}

// --- Dunia ---

/**
 * Satu dunia. `pas.pakai[i]` = indeks barang milik tersangka ke-i; `inv.pakai[j]` = indeks tersangka
 * pemilik barang ke-j. `palsu` = indeks clue awal yang palsu (atau -1).
 */
export interface Dunia {
	pelaku: number;
	pas: Record<KategoriPasangan, number[]>;
	inv: Record<KategoriPasangan, number[]>;
	palsu: number;
}

export function permutasi(n: number): number[][] {
	if (n === 0) return [[]];
	const hasil: number[][] = [];
	for (const sisa of permutasi(n - 1)) {
		for (let i = 0; i <= sisa.length; i++) hasil.push([...sisa.slice(0, i), n - 1, ...sisa.slice(i)]);
	}
	return hasil;
}

function balik(p: number[]): number[] {
	const r = new Array<number>(p.length);
	p.forEach((v, i) => (r[v] = i));
	return r;
}

/** Semua dunia yang mungkin untuk pilihan ini. `jumlahPalsu` = banyak clue awal kalau ada bukti palsu. */
export function semuaDunia(pilihan: PilihanKasus, jumlahPalsu = 0): Dunia[] {
	const n = pilihan.siapa.length;
	const perm = permutasi(n).map((p) => ({ p, i: balik(p) }));
	const kosong = { p: [] as number[], i: [] as number[] };
	const adaMotif = !!pilihan.kenapa?.length;
	const daftarPalsu = jumlahPalsu > 0 ? Array.from({ length: jumlahPalsu }, (_, i) => i) : [-1];
	const hasil: Dunia[] = [];
	for (const a of perm)
		for (const b of perm)
			for (const c of adaMotif ? perm : [kosong])
				for (let pelaku = 0; pelaku < n; pelaku++)
					for (const palsu of daftarPalsu)
						hasil.push({
							pelaku,
							pas: { pakai: a.p, dimana: b.p, kenapa: c.p },
							inv: { pakai: a.i, dimana: b.i, kenapa: c.i },
							palsu
						});
	return hasil;
}

/** Penugasan (id) → dunia, untuk mengecek solusi yang ditulis penulis. */
export function duniaDariSolusi(kasus: KasusFile): Dunia {
	const { pilihan, solusi } = kasus;
	const pas = { pakai: [] as number[], dimana: [] as number[], kenapa: [] as number[] };
	for (const kat of pasanganDari(pilihan)) {
		pas[kat] = pilihan.siapa.map((s) => pilihan[kat]!.indexOf(solusi.penugasan[s]?.[kat] ?? ''));
	}
	return {
		pelaku: pilihan.siapa.indexOf(solusi.pelaku),
		pas,
		inv: { pakai: balik(pas.pakai), dimana: balik(pas.dimana), kenapa: balik(pas.kenapa) },
		palsu: kasus.bukti_palsu ? kasus.clue_awal.findIndex((c) => c.id === kasus.bukti_palsu) : -1
	};
}

export function penugasanDari(d: Dunia, pilihan: PilihanKasus): Penugasan {
	const hasil: Penugasan = {};
	pilihan.siapa.forEach((s, i) => {
		hasil[s] = {
			pakai: pilihan.pakai[d.pas.pakai[i]],
			dimana: pilihan.dimana[d.pas.dimana[i]],
			...(pilihan.kenapa?.length ? { kenapa: pilihan.kenapa[d.pas.kenapa[i]] } : {})
		};
	});
	return hasil;
}

/** Jawaban (tuduhan yang benar) dari satu dunia. */
export function jawabanDari(d: Dunia, kasus: Pick<KasusFile, 'pilihan' | 'clue_awal'>, adaPalsu: boolean): Kombinasi {
	const { pilihan } = kasus;
	const p = d.pelaku;
	return {
		siapa: pilihan.siapa[p],
		pakai: pilihan.pakai[d.pas.pakai[p]],
		dimana: pilihan.dimana[d.pas.dimana[p]],
		...(pilihan.kenapa?.length ? { kenapa: pilihan.kenapa[d.pas.kenapa[p]] } : {}),
		...(adaPalsu ? { palsu: kasus.clue_awal[d.palsu]?.id } : {})
	};
}

// --- Logika ---

function bandingkan(kiri: NilaiAtribut, op: Operator, kanan: NilaiAtribut): boolean {
	switch (op) {
		case '=':
			return kiri === kanan;
		case '!=':
			return kiri !== kanan;
		case '<':
			return kiri < kanan;
		case '<=':
			return kiri <= kanan;
		case '>':
			return kiri > kanan;
		case '>=':
			return kiri >= kanan;
	}
}

/** Nilai atribut seorang karakter. "usia" diambil dari karakter, "ciri" tidak di sini (keanggotaan). */
export function nilaiAtribut(k: Karakter, atribut: string): NilaiAtribut {
	if (atribut === 'usia') return k.usia;
	const v = (k.atribut as unknown as Record<string, NilaiAtribut>)[atribut];
	if (v === undefined) throw new Error(`Atribut tidak dikenal: ${atribut}`);
	return v;
}

export function punyaAtribut(k: Karakter, atribut: string, nilai: NilaiAtribut, op: Operator = '='): boolean {
	if (atribut === 'ciri') {
		const punya = k.ciri.includes(String(nilai));
		return op === '!=' ? !punya : punya;
	}
	return bandingkan(nilaiAtribut(k, atribut), op, nilai);
}

export type Syarat = (d: Dunia) => boolean;

/** Mengubah rujukan jadi fungsi dunia → indeks tersangka. Melempar galat kalau id tidak ada di pilihan. */
function kompilasiRujukan(r: Rujukan, pilihan: PilihanKasus): (d: Dunia) => number {
	if ('pelaku' in r) return (d) => d.pelaku;
	if ('siapa' in r) {
		const i = pilihan.siapa.indexOf(r.siapa);
		if (i < 0) throw new Error(`Rujukan siapa "${r.siapa}" tidak ada di pilihan`);
		return () => i;
	}
	const kat = (Object.keys(r)[0] ?? '') as KategoriPasangan;
	const id = (r as Record<string, string>)[kat];
	const j = pilihan[kat]?.indexOf(id) ?? -1;
	if (j < 0) throw new Error(`Rujukan ${kat} "${id}" tidak ada di pilihan`);
	return (d) => d.inv[kat][j];
}

/** Mengubah logika clue jadi fungsi cepat atas dunia. */
export function kompilasi(l: Logika, pilihan: PilihanKasus, ktx: Konteks): Syarat {
	const karakter = pilihan.siapa.map((s) => {
		const k = ktx.kar.get(s);
		if (!k) throw new Error(`Karakter tidak dikenal: ${s}`);
		return k;
	});
	const rek = (x: Logika): Syarat => kompilasi(x, pilihan, ktx);
	switch (l.tipe) {
		case 'sama': {
			const a = kompilasiRujukan(l.a, pilihan);
			const b = kompilasiRujukan(l.b, pilihan);
			return (d) => a(d) === b(d);
		}
		case 'beda': {
			const a = kompilasiRujukan(l.a, pilihan);
			const b = kompilasiRujukan(l.b, pilihan);
			return (d) => a(d) !== b(d);
		}
		case 'atribut': {
			const ref = kompilasiRujukan(l.ref, pilihan);
			const cocok = karakter.map((k) => punyaAtribut(k, l.atribut, l.nilai, l.op ?? '='));
			return (d) => cocok[ref(d)];
		}
		case 'sifat': {
			const ref = kompilasiRujukan(l.ref, pilihan);
			const daftar = pilihan[l.kategori];
			const punya = daftar.map((id) => (ktx.sifat.get(id) ?? []).includes(l.sifat));
			const ada = l.ada ?? true;
			return (d) => punya[d.pas[l.kategori][ref(d)]] === ada;
		}
		case 'banding': {
			const a = kompilasiRujukan(l.a, pilihan);
			const b = kompilasiRujukan(l.b, pilihan);
			const nilai = karakter.map((k) => nilaiAtribut(k, l.atribut));
			return (d) => {
				const x = a(d);
				const y = b(d);
				return x !== y && bandingkan(nilai[x], l.op, nilai[y]);
			};
		}
		case 'tidak': {
			const isi = rek(l.isi);
			return (d) => !isi(d);
		}
		case 'atau': {
			const isi = l.isi.map(rek);
			return (d) => isi.some((f) => f(d));
		}
		case 'dan': {
			const isi = l.isi.map(rek);
			return (d) => isi.every((f) => f(d));
		}
		case 'jika': {
			const jika = rek(l.jika);
			const maka = rek(l.maka);
			return (d) => !jika(d) || maka(d);
		}
	}
}

/**
 * Syarat dunia untuk satu clue. Clue awal ke-i di kasus berbukti palsu: benar kalau ia bukan yang palsu,
 * salah kalau ia yang palsu. Kartu clue selalu benar.
 */
export function syaratClue(kasus: KasusFile, id: string, ktx: Konteks): Syarat {
	const l = kasus.logika[id];
	if (!l) throw new Error(`Clue ${id} tidak punya logika`);
	const f = kompilasi(l, kasus.pilihan, ktx);
	const iAwal = kasus.clue_awal.findIndex((c) => c.id === id);
	if (!kasus.bukti_palsu || iAwal < 0) return f;
	return (d) => (d.palsu === iAwal ? !f(d) : f(d));
}

export function samaKombinasi(a: Kombinasi, b: Kombinasi): boolean {
	return KATEGORI.every((kat) => a[kat] === b[kat]) && a.palsu === b.palsu;
}

/** Bagian yang dinilai dalam tuduhan kasus ini. */
export function bagianTuduhan(kasus: Pick<KasusFile, 'pilihan' | 'bukti_palsu'>): (Kategori | 'palsu')[] {
	return [...kategoriDari(kasus.pilihan), ...(kasus.bukti_palsu ? (['palsu'] as const) : [])];
}

/** Jumlah bagian tuduhan yang tepat (feedback "X dari 3/4 benar"). */
export function hitungBenar(tuduhan: Kombinasi, solusi: Kombinasi): number {
	const bagian = [...KATEGORI, 'palsu'] as const;
	return bagian.filter((b) => solusi[b] !== undefined && tuduhan[b] === solusi[b]).length;
}

/** Jawaban resmi kasus (dari solusi yang ditulis). */
export function jawabanKasus(kasus: KasusFile): Kombinasi {
	const p = kasus.solusi.penugasan[kasus.solusi.pelaku];
	return {
		siapa: kasus.solusi.pelaku,
		pakai: p?.pakai ?? '',
		dimana: p?.dimana ?? '',
		...(kasus.pilihan.kenapa?.length ? { kenapa: p?.kenapa } : {}),
		...(kasus.bukti_palsu ? { palsu: kasus.bukti_palsu } : {})
	};
}

// --- Analisis lengkap ---

export interface HasilCek {
	lolos: boolean;
	pesan: string;
}

export type KodeCek = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';

export interface LaporanSolver {
	idKasus: number;
	totalDunia: number;
	/** Dunia yang tersisa setelah clue awal. */
	sisaSetelahClueAwal: number;
	/** Jawaban berbeda yang masih mungkin setelah clue awal. */
	jawabanSetelahClueAwal: number;
	/** Dunia yang tersisa dengan semua clue (harus 1: grid bisa diisi penuh). */
	sisaSetelahSemua: number;
	/** Himpunan kartu minimal yang sudah cukup untuk menjawab, urut dari yang terkecil. */
	jalur: string[][];
	kartuMinimum: number | null;
	kartuTunggalMenjawab: string[];
	clueSalahUntukSolusi: string[];
	cek: Record<KodeCek, HasilCek>;
	/** Target kasar per bintang. Bukan syarat lolos. */
	catatanTarget: string[];
	lolos: boolean;
}

/** Batas kartu: 2^8 subset masih sangat cepat. */
export const MAKS_KARTU = 8;

export function analisis(kasus: KasusFile, ktx: Konteks): LaporanSolver {
	const adaPalsu = !!kasus.bukti_palsu;
	const semua = semuaDunia(kasus.pilihan, adaPalsu ? kasus.clue_awal.length : 0);
	const idAwal = kasus.clue_awal.map((c) => c.id);
	const idKartu = kasus.kartu.map((k) => k.id);
	if (idKartu.length > MAKS_KARTU) throw new Error(`Terlalu banyak kartu (${idKartu.length}); maksimal ${MAKS_KARTU}`);

	const syaratAwal = idAwal.map((id) => syaratClue(kasus, id, ktx));
	const sisaAwal = semua.filter((d) => syaratAwal.every((s) => s(d)));

	// Setiap jawaban berbeda diberi nomor; subset kartu "menjawab" kalau semua dunia tersisa punya nomor yang sama.
	const kunciJawaban = (d: Dunia) => {
		const j = jawabanDari(d, kasus, adaPalsu);
		return `${j.siapa}|${j.pakai}|${j.dimana}|${j.kenapa ?? ''}|${j.palsu ?? ''}`;
	};
	const nomorJawaban = new Map<string, number>();
	const jawabanDunia = sisaAwal.map((d) => {
		const k = kunciJawaban(d);
		if (!nomorJawaban.has(k)) nomorJawaban.set(k, nomorJawaban.size);
		return nomorJawaban.get(k)!;
	});
	const resmi = jawabanKasus(kasus);
	const nomorResmi =
		nomorJawaban.get(`${resmi.siapa}|${resmi.pakai}|${resmi.dimana}|${resmi.kenapa ?? ''}|${resmi.palsu ?? ''}`) ?? -1;

	const n = idKartu.length;
	const kata = Math.max(1, Math.ceil(sisaAwal.length / 32));
	const bitKartu = idKartu.map((id) => {
		const s = syaratClue(kasus, id, ktx);
		const b = new Uint32Array(kata);
		sisaAwal.forEach((d, i) => {
			if (s(d)) b[i >> 5] |= 1 << (i & 31);
		});
		return b;
	});

	/** Untuk satu subset kartu: banyak dunia tersisa dan apakah semuanya berjawaban resmi. */
	const memo = new Map<number, { dunia: number; menjawab: boolean }>();
	const nilai = (mask: number) => {
		const ada = memo.get(mask);
		if (ada) return ada;
		let dunia = 0;
		let menjawab = true;
		for (let w = 0; w < kata; w++) {
			let v = w === kata - 1 && sisaAwal.length % 32 ? (1 << sisaAwal.length % 32) - 1 : 0xffffffff;
			for (let i = 0; i < n; i++) if (mask & (1 << i)) v &= bitKartu[i][w];
			while (v) {
				const bit = v & -v;
				const idx = (w << 5) + (31 - Math.clz32(bit));
				dunia++;
				if (jawabanDunia[idx] !== nomorResmi) menjawab = false;
				v ^= bit;
			}
		}
		const hasil = { dunia, menjawab: menjawab && dunia > 0 };
		memo.set(mask, hasil);
		return hasil;
	};

	const penuh = (1 << n) - 1;
	const akhir = nilai(penuh);
	const duniaResmi = duniaDariSolusi(kasus);
	const sisaSemua = sisaAwal.filter((_, i) => {
		for (let k = 0; k < n; k++) if (!((bitKartu[k][i >> 5] >>> (i & 31)) & 1)) return false;
		return true;
	});
	const unikDanResmi =
		sisaSemua.length === 1 &&
		JSON.stringify(penugasanDari(sisaSemua[0], kasus.pilihan)) === JSON.stringify(penugasanDari(duniaResmi, kasus.pilihan)) &&
		sisaSemua[0].pelaku === duniaResmi.pelaku &&
		sisaSemua[0].palsu === duniaResmi.palsu;

	// Subset kartu minimal yang menjawab. Menambah kartu hanya mempersempit, jadi cukup cek membuang satu.
	const jalur: string[][] = [];
	for (let mask = 0; mask <= penuh; mask++) {
		if (!nilai(mask).menjawab) continue;
		let minimal = true;
		for (let i = 0; i < n && minimal; i++) if (mask & (1 << i) && nilai(mask & ~(1 << i)).menjawab) minimal = false;
		if (minimal) jalur.push(idKartu.filter((_, i) => mask & (1 << i)));
	}
	jalur.sort((a, b) => a.length - b.length || a.join().localeCompare(b.join()));
	const kartuMinimum = jalur.length ? jalur[0].length : null;
	const kartuTunggalMenjawab = idKartu.filter((_, i) => nilai(1 << i).menjawab);

	const clueSalahUntukSolusi = [...idAwal, ...idKartu].filter((id) => !syaratClue(kasus, id, ktx)(duniaResmi));

	const bintang = kasus.kesulitan.bintang;
	const target = TARGET[bintang];
	const cek: LaporanSolver['cek'] = {
		S1: {
			lolos: unikDanResmi,
			pesan: unikDanResmi
				? 'Dengan semua clue, grid terisi penuh dan cocok dengan solusi'
				: sisaSemua.length === 1
					? 'Satu dunia tersisa, tapi tidak sama dengan solusi yang ditulis'
					: `${sisaSemua.length} kemungkinan grid tersisa dengan semua clue (harus 1)`
		},
		S2: {
			lolos: nomorJawaban.size > 1 && kartuMinimum !== 0,
			pesan: `${nomorJawaban.size} jawaban masih mungkin setelah clue awal (harus > 1: kartu harus berguna)`
		},
		S3: {
			lolos: kartuMinimum !== null && kartuMinimum < n,
			pesan:
				kartuMinimum === null
					? 'Bahkan dengan semua kartu, jawabannya belum tunggal'
					: `Kartu minimum ${kartuMinimum} dari ${n} (harus kurang dari semua kartu, supaya skor bermakna)`
		},
		S4: {
			lolos: jalur.length >= 2,
			pesan: `${jalur.length} jalur kartu minimal (minimal 2, supaya pemain punya pilihan)`
		},
		S5: {
			lolos: bintang === 1 || kartuTunggalMenjawab.length === 0,
			pesan:
				kartuTunggalMenjawab.length === 0
					? 'Tidak ada satu kartu yang langsung menjawab'
					: `Kartu ${kartuTunggalMenjawab.join(', ')} langsung menjawab bersama clue awal` +
						(bintang === 1 ? ' (diizinkan untuk bintang 1)' : '')
		},
		S6: {
			lolos: clueSalahUntukSolusi.length === 0,
			pesan:
				clueSalahUntukSolusi.length === 0
					? adaPalsu
						? 'Semua clue cocok dengan solusi (bukti palsu memang salah)'
						: 'Semua clue benar untuk solusi'
					: `Clue ${clueSalahUntukSolusi.join(', ')} tidak cocok dengan solusi`
		}
	};

	const catatanTarget: string[] = [];
	if (kartuMinimum !== null && (kartuMinimum < target.kartu[0] || kartuMinimum > target.kartu[1]))
		catatanTarget.push(`Kartu minimum ${kartuMinimum}, target ${target.kartu[0]}–${target.kartu[1]}`);
	if (nomorJawaban.size < target.jawabanAwal)
		catatanTarget.push(`Jawaban mungkin setelah clue awal ${nomorJawaban.size}, target minimal ${target.jawabanAwal}`);

	return {
		idKasus: kasus.id,
		totalDunia: semua.length,
		sisaSetelahClueAwal: sisaAwal.length,
		jawabanSetelahClueAwal: nomorJawaban.size,
		sisaSetelahSemua: sisaSemua.length,
		jalur,
		kartuMinimum,
		kartuTunggalMenjawab,
		clueSalahUntukSolusi,
		cek,
		catatanTarget,
		lolos: Object.values(cek).every((c) => c.lolos) && akhir.dunia >= 1
	};
}

const TARGET: Record<1 | 2 | 3, { kartu: [number, number]; jawabanAwal: number }> = {
	1: { kartu: [1, 2], jawabanAwal: 3 },
	2: { kartu: [2, 3], jawabanAwal: 6 },
	3: { kartu: [2, 4], jawabanAwal: 10 }
};
