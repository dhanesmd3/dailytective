import { describe, expect, it } from 'vitest';
import { muatDunia, muatSemuaKasus } from '../server/data';
import {
	analisis,
	duniaDariSolusi,
	hitungBenar,
	jawabanDari,
	jawabanKasus,
	kompilasi,
	konteksDari,
	permutasi,
	samaKombinasi,
	semuaDunia,
	syaratClue
} from './solver';
import type { KasusFile, Logika } from './types';

const dunia = muatDunia();
const ktx = konteksDari(dunia);
const semua = muatSemuaKasus().map((k) => k.kasus);
const kasusTanggal = (t: string) => structuredClone(semua.find((k) => k.tanggal === t)!) as KasusFile;

describe('dunia', () => {
	it('permutasi n! tanpa duplikat', () => {
		expect(permutasi(3)).toHaveLength(6);
		expect(new Set(permutasi(4).map((p) => p.join())).size).toBe(24);
	});

	it('jumlah dunia: pasangan × pelaku × clue palsu', () => {
		const nastar = kasusTanggal('2026-11-02');
		expect(semuaDunia(nastar.pilihan)).toHaveLength(6 * 6 * 3);
		const rendang = kasusTanggal('2026-11-07');
		expect(semuaDunia(rendang.pilihan, rendang.clue_awal.length)).toHaveLength(24 * 24 * 4 * rendang.clue_awal.length);
		const kalung = kasusTanggal('2026-11-08');
		expect(semuaDunia(kalung.pilihan)).toHaveLength(24 * 24 * 24 * 4);
	});

	it('dunia dari solusi menghasilkan jawaban resmi', () => {
		for (const kasus of semua) {
			const d = duniaDariSolusi(kasus);
			expect(samaKombinasi(jawabanDari(d, kasus, !!kasus.bukti_palsu), jawabanKasus(kasus))).toBe(true);
		}
	});
});

describe('logika clue', () => {
	const kasus = kasusTanggal('2026-11-02');
	const d = duniaDariSolusi(kasus); // raka + tas_belanja + lemari_telepon
	const cek = (l: Logika) => kompilasi(l, kasus.pilihan, ktx)(d);

	it('sama dan beda', () => {
		expect(cek({ tipe: 'sama', a: { siapa: 'raka' }, b: { pakai: 'tas_belanja' } })).toBe(true);
		expect(cek({ tipe: 'sama', a: { siapa: 'sri' }, b: { dimana: 'rak_buku' } })).toBe(true);
		expect(cek({ tipe: 'sama', a: { pakai: 'sarung' }, b: { dimana: 'kolong_sofa' } })).toBe(false);
		expect(cek({ tipe: 'beda', a: { pelaku: true }, b: { siapa: 'dimas' } })).toBe(true);
	});

	it('atribut tokoh, termasuk lewat barang/tempat', () => {
		expect(cek({ tipe: 'atribut', ref: { pelaku: true }, atribut: 'ciri', nilai: 'parfum_mahal' })).toBe(true);
		expect(cek({ tipe: 'atribut', ref: { dimana: 'rak_buku' }, atribut: 'ciri', nilai: 'tangan_bau_bawang' })).toBe(true);
		const raka = dunia.karakter.find((k) => k.id === 'raka')!;
		expect(
			cek({ tipe: 'atribut', ref: { pakai: 'tas_belanja' }, atribut: 'tinggi', nilai: raka.atribut.tinggi })
		).toBe(true);
	});

	it('sifat barang/tempat milik seseorang', () => {
		const sifatTempat = dunia.lokasi.find((l) => l.id === 'lemari_telepon')!.sifat ?? [];
		expect(sifatTempat).toContain('dalam');
		expect(cek({ tipe: 'sifat', ref: { pelaku: true }, kategori: 'dimana', sifat: 'dalam' })).toBe(true);
		expect(cek({ tipe: 'sifat', ref: { pelaku: true }, kategori: 'dimana', sifat: 'luar' })).toBe(false);
		expect(cek({ tipe: 'sifat', ref: { pelaku: true }, kategori: 'dimana', sifat: 'luar', ada: false })).toBe(true);
	});

	it('banding atribut angka antara dua orang', () => {
		const sepatu = (id: string) => Number(dunia.karakter.find((k) => k.id === id)!.atribut.sepatu);
		const lebih = sepatu('raka') > sepatu('sri');
		expect(cek({ tipe: 'banding', a: { pelaku: true }, b: { siapa: 'sri' }, atribut: 'sepatu', op: '>' })).toBe(lebih);
		expect(cek({ tipe: 'banding', a: { pelaku: true }, b: { siapa: 'sri' }, atribut: 'sepatu', op: '<' })).toBe(
			sepatu('raka') < sepatu('sri')
		);
	});

	it('tidak, atau, dan, jika', () => {
		const benar: Logika = { tipe: 'sama', a: { siapa: 'raka' }, b: { pelaku: true } };
		const salah: Logika = { tipe: 'sama', a: { siapa: 'dimas' }, b: { pelaku: true } };
		expect(cek({ tipe: 'tidak', isi: salah })).toBe(true);
		expect(cek({ tipe: 'atau', isi: [salah, benar] })).toBe(true);
		expect(cek({ tipe: 'dan', isi: [salah, benar] })).toBe(false);
		expect(cek({ tipe: 'jika', jika: salah, maka: salah })).toBe(true);
		expect(cek({ tipe: 'jika', jika: benar, maka: salah })).toBe(false);
	});
});

describe('analisis kasus terbit', () => {
	const MIN: Record<string, number> = {
		'2026-11-02': 2,
		'2026-11-03': 2,
		'2026-11-04': 2,
		'2026-11-05': 3,
		'2026-11-06': 2,
		'2026-11-07': 2,
		'2026-11-08': 3
	};

	it.each(semua.map((k) => [k.tanggal, k] as const))('%s lolos S1–S6', (tanggal, kasus) => {
		const lap = analisis(kasus, ktx);
		expect(Object.entries(lap.cek).filter(([, c]) => !c.lolos)).toEqual([]);
		expect(lap.sisaSetelahSemua).toBe(1);
		expect(lap.jawabanSetelahClueAwal).toBeGreaterThan(1);
		expect(lap.kartuMinimum).toBe(MIN[tanggal]);
		expect(lap.jalur.length).toBeGreaterThanOrEqual(2);
	});

	it('menolak kasus yang grid-nya tidak unik', () => {
		const kasus = kasusTanggal('2026-11-02');
		kasus.clue_awal = kasus.clue_awal.filter((c) => c.id !== 'A2');
		delete kasus.logika.A2;
		const lap = analisis(kasus, ktx);
		expect(lap.cek.S1.lolos).toBe(false);
		expect(lap.lolos).toBe(false);
	});

	it('menolak kartu yang bertentangan dengan solusi', () => {
		const kasus = kasusTanggal('2026-11-02');
		kasus.logika.K2 = { tipe: 'sama', a: { siapa: 'dimas' }, b: { pakai: 'sarung' } };
		const lap = analisis(kasus, ktx);
		expect(lap.clueSalahUntukSolusi).toContain('K2');
		expect(lap.lolos).toBe(false);
	});
});

describe('bukti palsu', () => {
	const kasus = kasusTanggal('2026-11-07');

	it('clue palsu bernilai salah di dunia solusi, clue lain benar', () => {
		const d = duniaDariSolusi(kasus);
		expect(kompilasi(kasus.logika[kasus.bukti_palsu!], kasus.pilihan, ktx)(d)).toBe(false);
		for (const c of kasus.clue_awal) expect(syaratClue(kasus, c.id, ktx)(d)).toBe(true);
	});

	it('jawaban menyertakan clue palsu dan dinilai sebagai bagian keempat', () => {
		const j = jawabanKasus(kasus);
		expect(j.palsu).toBe(kasus.bukti_palsu);
		expect(hitungBenar(j, j)).toBe(4);
		expect(hitungBenar({ ...j, palsu: 'A1' }, j)).toBe(3);
	});
});
