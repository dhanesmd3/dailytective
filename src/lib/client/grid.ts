// Helper grid deduksi yang dipakai bersama oleh GridDeduksi dan form tuduhan.

import type { Kategori } from '$lib/engine/types';
import type { Tanda } from './lokal';

const URUT: Record<Kategori, number> = { siapa: 0, pakai: 1, dimana: 2, kenapa: 3 };

/** Kunci sel kanonis: kategori dengan urutan lebih kecil di depan, jadi (A,B) dan (B,A) sama. */
export function kunciSel(ka: Kategori, a: string, kb: Kategori, b: string): string {
	return URUT[ka] < URUT[kb] ? `${ka}:${a}|${kb}:${b}` : `${kb}:${b}|${ka}:${a}`;
}

/** Pasangan yang sudah ditandai ● untuk satu tersangka di satu kategori, kalau tepat satu. */
export function pasanganDariGrid(
	tanda: Record<string, Tanda>,
	siapa: string,
	kat: Kategori,
	opsi: { id: string }[]
): string | null {
	const cocok = opsi.filter((o) => tanda[kunciSel('siapa', siapa, kat, o.id)] === 'v');
	return cocok.length === 1 ? cocok[0].id : null;
}
