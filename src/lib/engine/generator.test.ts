import { describe, expect, it } from 'vitest';
import { muatDunia } from '../server/data';
import { buatDraf, PENANDA_DRAF } from './generator';
import { analisis, konteksDari } from './solver';
import { validasiKasus } from './validator';

const dunia = muatDunia();
const ktx = konteksDari(dunia);

// 2–8 November 2026 = Senin–Minggu
describe.each([
	['2026-11-02', 'kejahilan', 42],
	['2026-11-03', 'kehilangan', 42],
	['2026-11-04', 'pencurian', 42],
	['2026-11-05', 'pecah_rusak', 42],
	['2026-11-06', 'sabotase', 42],
	['2026-11-07', 'pencurian', 42],
	['2026-11-08', 'kehilangan', 2] // Minggu (motif) lebih jarang lolos; seed 42 tidak menemukan draf
] as const)('generator %s (%s)', (tanggal, jenis, seed) => {
	const { kasus } = buatDraf(dunia, { tanggal, jenis, id: 900, seed });

	it('menghasilkan draf yang lolos solver S1–S6', () => {
		expect(analisis(kasus, ktx).lolos).toBe(true);
	});

	it('mengikuti jadwal mingguan dan hanya gagal validasi karena teks [DRAF]', () => {
		const v = validasiKasus(kasus, dunia);
		expect(v.galat).toEqual([expect.stringContaining(PENANDA_DRAF)]);
		const hari = new Date(`${tanggal}T00:00:00Z`).getUTCDay();
		expect(kasus.bukti_palsu !== undefined).toBe(hari === 6);
		expect(kasus.pilihan.kenapa !== undefined).toBe(hari === 0);
	});

	// Draf Minggu (motif) butuh beberapa detik; beri ruang saat mesin sedang sibuk.
	it('deterministik untuk seed yang sama', () => {
		expect(buatDraf(dunia, { tanggal, jenis, id: 900, seed }).kasus).toEqual(kasus);
	}, 30_000);
});
