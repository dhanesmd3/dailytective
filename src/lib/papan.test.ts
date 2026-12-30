import { describe, expect, it } from 'vitest';
import { catatanKosong, dicoret, gugur, pasang, pemilik, ubahSilang } from './papan';

describe('catatan papan tersangka', () => {
	it('satu barang hanya untuk satu orang: memasang ke orang lain memindahkannya', () => {
		let c = pasang(catatanKosong(), 'raka', 'pakai', 'sarung');
		c = pasang(c, 'sri', 'pakai', 'sarung');
		expect(pemilik(c, 'pakai', 'sarung')).toBe('sri');
		expect(c.isi.raka.pakai).toBeUndefined();
		expect(gugur(c, 'raka', 'pakai', 'sarung')).toBe(true);
		expect(gugur(c, 'sri', 'pakai', 'sarung')).toBe(false);
	});

	it('barang dan tempat tidak saling mengganggu', () => {
		const c = pasang(pasang(catatanKosong(), 'raka', 'pakai', 'sarung'), 'raka', 'dimana', 'rak_buku');
		expect(c.isi.raka).toEqual({ pakai: 'sarung', dimana: 'rak_buku' });
	});

	it('mencoret isi slot mengosongkannya, memasang lagi menghapus coretan', () => {
		let c = ubahSilang(pasang(catatanKosong(), 'sri', 'pakai', 'sarung'), 'sri', 'pakai', 'sarung');
		expect(c.isi.sri.pakai).toBeUndefined();
		expect(dicoret(c, 'sri', 'pakai', 'sarung')).toBe(true);
		c = pasang(c, 'sri', 'pakai', 'sarung');
		expect(dicoret(c, 'sri', 'pakai', 'sarung')).toBe(false);
		expect(ubahSilang(ubahSilang(c, 'sri', 'pakai', 'x'), 'sri', 'pakai', 'x').silang).toEqual([]);
	});
});
