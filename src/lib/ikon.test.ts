import { describe, expect, it } from 'vitest';
import barang from '../../data/barang.json';
import karakter from '../../data/karakter.json';
import lokasi from '../../data/lokasi.json';
import motif from '../../data/motif.json';

const nama = (daftar: Record<string, unknown>) => new Set(Object.keys(daftar).map((p) => p.slice(p.lastIndexOf('/') + 1, -5)));
const ada = nama(import.meta.glob('./assets/ikon/*.webp'));
const potret = nama(import.meta.glob('./assets/potret/*.webp'));
const kasus = import.meta.glob<{ kartu: { id: string; lambang?: string }[] }>('../../kasus/*.json', { eager: true, import: 'default' });

describe('ikon', () => {
	it('setiap barang, lokasi, dan motif punya gambar', () => {
		const semua = [...barang.barang, ...lokasi.lokasi, ...motif.motif].map((x) => x.id);
		expect(semua.filter((id) => !ada.has(id))).toEqual([]);
	});

	it('setiap tokoh punya potret', () => {
		expect(karakter.tersangka.map((k) => k.id).filter((id) => !potret.has(id))).toEqual([]);
	});

	it('lambang kartu clue selalu ada gambarnya', () => {
		const salah = Object.entries(kasus).flatMap(([file, k]) =>
			k.kartu.filter((c) => c.lambang && !ada.has(c.lambang) && !potret.has(c.lambang)).map((c) => `${file} ${c.id}: ${c.lambang}`)
		);
		expect(salah).toEqual([]);
	});
});
