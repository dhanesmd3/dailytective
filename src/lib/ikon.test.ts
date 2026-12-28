import { describe, expect, it } from 'vitest';
import barang from '../../data/barang.json';
import lokasi from '../../data/lokasi.json';

const ada = new Set(Object.keys(import.meta.glob('./assets/ikon/*.webp')).map((p) => p.slice(p.lastIndexOf('/') + 1, -5)));

describe('ikon', () => {
	it('setiap barang dan lokasi punya gambar', () => {
		const semua = [...barang.barang, ...lokasi.lokasi].map((x) => x.id);
		expect(semua.filter((id) => !ada.has(id))).toEqual([]);
	});
});
