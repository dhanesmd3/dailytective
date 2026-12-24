import { describe, expect, it } from 'vitest';
import { muatDunia, muatSemuaKasus } from '../server/data';
import {
	bukaJawaban,
	bukaKartu,
	GalatPermainan,
	hasilAkhir,
	hitungStatistik,
	type InfoSolver,
	kasusPublik,
	kodeGelar,
	peringkat,
	sesiBaru,
	teksShare,
	tuduh,
	ulangi
} from './permainan';
import { analisis, konteksDari } from './solver';
import type { KasusFile, Sesi } from './types';
import { rilisBerikutnya, tanggalKasusAktif } from './waktu';

const dunia = muatDunia();
const semua = muatSemuaKasus().map((k) => k.kasus);
const ambil = (t: string) => semua.find((k) => k.tanggal === t)! as KasusFile;
const info = (kasus: KasusFile): InfoSolver => {
	const lap = analisis(kasus, konteksDari(dunia));
	return { kartu_minimum: lap.kartuMinimum!, jalur_terpendek: lap.jalur[0] };
};

const nastar = ambil('2026-11-02'); // raka + tas_belanja + lemari_telepon, minimum 2 kartu dari 4
const infoNastar = info(nastar);
const t0 = new Date('2026-11-02T00:00:00Z');
const t = (detik: number) => new Date(t0.getTime() + detik * 1000);
const BENAR = { siapa: 'raka', pakai: 'tas_belanja', dimana: 'lemari_telepon' };
const SALAH = [
	{ siapa: 'dimas', pakai: 'tas_belanja', dimana: 'lemari_telepon' },
	{ siapa: 'sri', pakai: 'tas_belanja', dimana: 'lemari_telepon' },
	{ siapa: 'raka', pakai: 'sarung', dimana: 'lemari_telepon' }
];

function kodeGalat(f: () => unknown): string | undefined {
	try {
		f();
	} catch (e) {
		if (e instanceof GalatPermainan) return e.kode;
		throw e;
	}
}

describe('data publik', () => {
	it.each(semua.map((k) => [k.tanggal, k] as const))('%s tidak membocorkan solusi atau isi kartu', (_, kasus) => {
		const pub = kasusPublik(kasus, dunia);
		const json = JSON.stringify(pub);
		expect(json).not.toContain('"solusi"');
		expect(json).not.toContain('"logika"');
		expect(json).not.toContain('"penjelasan"');
		expect(json).not.toContain('bukti_palsu');
		for (const k of kasus.kartu) expect(json).not.toContain(k.teks);
		expect(pub.kartu.map((k) => k.id)).toEqual(kasus.kartu.map((k) => k.id));
		expect(pub.ada_palsu).toBe(!!kasus.bukti_palsu);
	});

	it('bagian tuduhan mengikuti twist harian', () => {
		expect(kasusPublik(nastar, dunia).bagian).toEqual(['siapa', 'pakai', 'dimana']);
		expect(kasusPublik(ambil('2026-11-07'), dunia).bagian).toEqual(['siapa', 'pakai', 'dimana', 'palsu']);
		expect(kasusPublik(ambil('2026-11-08'), dunia).bagian).toEqual(['siapa', 'pakai', 'dimana', 'kenapa']);
	});
});

describe('kartu clue', () => {
	it('membuka kartu, membaca ulang gratis, dan menolak kartu asing', () => {
		let sesi = sesiBaru('p', nastar, t0);
		const a = bukaKartu(nastar, sesi, 'K2');
		sesi = a.sesi;
		expect(a.kartu).toMatchObject({ id: 'K2', nomor: 1 });
		expect(a.kartu.teks).toContain('Dimas');
		sesi = bukaKartu(nastar, sesi, 'K1').sesi;
		expect(bukaKartu(nastar, sesi, 'K2').sesi.kartu).toEqual(['K2', 'K1']);
		expect(kodeGalat(() => bukaKartu(nastar, sesi, 'K99'))).toBe('kartu_tidak_dikenal');
	});

	it('kartu baru tidak bisa dibuka setelah kasus selesai, kartu lama tetap bisa dibaca', () => {
		let sesi = bukaKartu(nastar, sesiBaru('p', nastar, t0), 'K1').sesi;
		sesi = tuduh(nastar, sesi, BENAR, t(30), infoNastar).sesi;
		expect(kodeGalat(() => bukaKartu(nastar, sesi, 'K3'))).toBe('kasus_selesai');
		expect(bukaKartu(nastar, sesi, 'K1').kartu.id).toBe('K1');
	});
});

describe('tuduhan', () => {
	it('memberi jumlah bagian benar dan menang di tuduhan yang tepat', () => {
		let sesi = sesiBaru('p', nastar, t0);
		const r1 = tuduh(nastar, sesi, SALAH[2], t(10), infoNastar);
		expect(r1.hasil).toMatchObject({ benar: 2, dari: 3, tuduhan_ke: 1, selesai: false });
		sesi = r1.sesi;
		const r2 = tuduh(nastar, sesi, BENAR, t(75), infoNastar);
		expect(r2.hasil.selesai).toBe(true);
		expect(r2.sesi.status).toBe('menang');
		expect(r2.hasil.akhir).toMatchObject({ menang: true, durasi_detik: 75, kode_gelar: 'ulung' });
		expect(r2.hasil.akhir?.jawaban?.penugasan.raka).toEqual({ pakai: 'tas_belanja', dimana: 'lemari_telepon' });
	});

	it('menolak tuduhan ganda, pilihan asing, dan bagian yang kurang', () => {
		const sesi = tuduh(nastar, sesiBaru('p', nastar, t0), SALAH[0], t(1), infoNastar).sesi;
		expect(kodeGalat(() => tuduh(nastar, sesi, SALAH[0], t(2), infoNastar))).toBe('tuduhan_ganda');
		expect(kodeGalat(() => tuduh(nastar, sesi, { ...BENAR, siapa: 'nenek' }, t(2), infoNastar))).toBe('pilihan_tidak_valid');
		expect(kodeGalat(() => tuduh(nastar, sesi, { siapa: 'raka' }, t(2), infoNastar))).toBe('pilihan_tidak_valid');
	});

	it('kasus bukti palsu meminta clue palsunya juga', () => {
		const rendang = ambil('2026-11-07');
		const j = { siapa: 'wati', pakai: 'cuka', dimana: 'teras' };
		const sesi = sesiBaru('p', rendang, t0);
		expect(kodeGalat(() => tuduh(rendang, sesi, j, t(1), info(rendang)))).toBe('pilihan_tidak_valid');
		const salah = tuduh(rendang, sesi, { ...j, palsu: 'A1' }, t(1), info(rendang));
		expect(salah.hasil).toMatchObject({ benar: 3, dari: 4 });
		expect(tuduh(rendang, salah.sesi, { ...j, palsu: 'A2' }, t(2), info(rendang)).sesi.status).toBe('menang');
	});
});

describe('gagal, ulangi, buka jawaban', () => {
	const gagal = (): Sesi => {
		let sesi = bukaKartu(nastar, sesiBaru('p', nastar, t0), 'K3').sesi;
		SALAH.forEach((k, i) => (sesi = tuduh(nastar, sesi, k, t(i + 1), infoNastar).sesi));
		return sesi;
	};

	it('jawaban dirahasiakan sampai pemain memilih membukanya', () => {
		const sesi = gagal();
		expect(sesi.status).toBe('kalah');
		const akhir = hasilAkhir(nastar, sesi, infoNastar);
		expect(akhir).toMatchObject({ menang: false, kode_gelar: 'ditutup', bisa_ulang: true, jawaban: null });
		expect(kodeGalat(() => tuduh(nastar, sesi, BENAR, t(9), infoNastar))).toBe('kasus_selesai');

		const buka = hasilAkhir(nastar, bukaJawaban(sesi), infoNastar);
		expect(buka.bisa_ulang).toBe(false);
		expect(buka.jawaban?.solusi).toEqual(BENAR);
		expect(buka.jawaban?.semua_kartu).toHaveLength(nastar.kartu.length);
		expect(kodeGalat(() => ulangi(bukaJawaban(sesi), t(10)))).toBe('tidak_bisa_ulang');
	});

	it('mengulang menyimpan kartu yang terbuka dan mereset tuduhan', () => {
		const ulang = ulangi(gagal(), t(100));
		expect(ulang).toMatchObject({ status: 'berjalan', tuduhan: [], kartu: ['K3'], percobaan: 2 });
		expect(ulang.pertama?.status).toBe('kalah');
		const menang = tuduh(nastar, ulang, BENAR, t(130), infoNastar);
		expect(menang.hasil.akhir).toMatchObject({ menang: true, kode_gelar: 'pantang_menyerah', percobaan: 2 });
		expect(menang.hasil.akhir?.pertama).toMatchObject({ kartu: 1, menang: false, tuduhan_benar: [false, false, false] });
	});
});

describe('matriks skor', () => {
	it('penalti = kartu di atas minimum + 2 × tuduhan salah', () => {
		expect(peringkat(1, 2, 2)).toBe('legendaris');
		expect(peringkat(1, 0, 2)).toBe('legendaris'); // di bawah minimum tidak dihitung
		expect(peringkat(1, 4, 2)).toBe('ulung');
		expect(peringkat(2, 2, 2)).toBe('ulung');
		expect(peringkat(2, 4, 2)).toBe('tekun');
		expect(peringkat(3, 2, 2)).toBe('tekun');
		expect(peringkat(1, 7, 2)).toBe('beruntung');
		expect(peringkat(3, 3, 2)).toBe('beruntung');
	});

	it('gelar memperhitungkan kalah dan percobaan ulang', () => {
		expect(kodeGelar(false, 3, 0, 2)).toBe('ditutup');
		expect(kodeGelar(true, 1, 2, 2, 2)).toBe('pantang_menyerah');
		expect(kodeGelar(true, 1, 2, 2)).toBe('legendaris');
	});
});

describe('statistik dan streak', () => {
	const tanggal = ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05'];
	const sesi = (tgl: string, status: Sesi['status'], n = 1, kartu = ['K1', 'K2']): Sesi => ({
		versi: 2, pemain_id: 'p', kasus_id: 1, tanggal: tgl, kartu, status,
		tuduhan: Array.from({ length: n }, () => ({ siapa: 'a', pakai: 'b', dimana: 'c', benar: 0 })),
		mulai_at: '', selesai_at: ''
	});

	it('streak berlanjut kalau kasus hari ini belum selesai', () => {
		const st = hitungStatistik([sesi('2026-11-03', 'menang'), sesi('2026-11-04', 'menang', 2, ['K1'])], tanggal, '2026-11-05');
		expect(st.streak).toBe(2);
		expect(st.distribusi).toEqual({ 1: 1, 2: 1, 3: 0, gagal: 0 });
		expect(st.rata_kartu).toBe(1.5);
	});

	it('streak putus kalau gagal atau tidak main', () => {
		expect(hitungStatistik([sesi('2026-11-02', 'menang'), sesi('2026-11-04', 'menang')], tanggal, '2026-11-05').streak).toBe(1);
		const st = hitungStatistik(
			[sesi('2026-11-02', 'menang'), sesi('2026-11-03', 'menang'), sesi('2026-11-04', 'kalah', 3)],
			tanggal,
			'2026-11-04'
		);
		expect(st.streak).toBe(0);
		expect(st.streak_terpanjang).toBe(2);
		expect(st.persen_menang).toBe(67);
	});

	it('mengabaikan sesi format lama', () => {
		const lama = { ...sesi('2026-11-02', 'menang'), versi: undefined } as unknown as Sesi;
		expect(hitungStatistik([lama], tanggal, '2026-11-05').dimainkan).toBe(0);
	});

	it('percobaan ulang tidak mengubah statistik', () => {
		const ulang: Sesi = {
			...sesi('2026-11-02', 'menang'),
			percobaan: 2,
			pertama: { kartu: ['K1'], tuduhan: sesi('x', 'kalah', 3).tuduhan, status: 'kalah', mulai_at: '', selesai_at: '' }
		};
		const st = hitungStatistik([ulang], tanggal, '2026-11-02');
		expect(st.menang).toBe(0);
		expect(st.distribusi.gagal).toBe(1);
	});
});

describe('waktu rilis WIB', () => {
	it('berganti kasus tepat pukul 06.00 WIB', () => {
		expect(tanggalKasusAktif(new Date('2026-11-01T22:59:59Z'))).toBe('2026-11-01'); // 05.59 WIB
		expect(tanggalKasusAktif(new Date('2026-11-01T23:00:00Z'))).toBe('2026-11-02'); // 06.00 WIB
		expect(rilisBerikutnya('2026-11-02').toISOString()).toBe('2026-11-02T23:00:00.000Z');
	});
});

describe('teks share', () => {
	it('kartu terbuka dan tuduhan tanpa spoiler', () => {
		const teks = teksShare({
			id: 128, bintang: 2, totalKartu: 7, kartuDibuka: 3,
			tuduhanBenar: [false, true], maksTuduhan: 3, menang: true,
			durasiDetik: 402, streak: 12, situs: 'dailytective.com'
		});
		expect(teks).toBe(
			'Dailytective #128 🔎 ★★☆\n🟨🟨🟨⬛⬛⬛⬛  3/7 kartu dibuka\n🟥🟩⬜  tebakan ke-2\n⏱ 6:42 · 🔥 12\ndailytective.com'
		);
	});

	it('menambah baris kalau terpecahkan setelah mengulang', () => {
		const teks = teksShare({
			id: 1, bintang: 1, totalKartu: 4, kartuDibuka: 1, tuduhanBenar: [false, false, false], maksTuduhan: 3,
			menang: false, durasiDetik: 5, streak: 0, situs: 'x', terpecahkanUlang: 2
		});
		expect(teks).toContain('kasus ditutup');
		expect(teks).toContain('🔁 terpecahkan di percobaan ke-2');
	});
});
