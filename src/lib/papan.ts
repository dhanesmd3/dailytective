// Papan tersangka, pengganti grid deduksi. Setiap tersangka punya satu slot per kategori (barang, tempat, motif);
// catatan pemain hanya ada di perangkatnya. Aturan, kartu, dan penilaian tuduhan tetap dari engine/permainan.ts.

export type Slot = 'pakai' | 'dimana' | 'kenapa';

export interface Catatan {
	/** Isi slot: isi[tersangka][slot] = id barang/tempat. */
	isi: Record<string, Partial<Record<Slot, string>>>;
	/** Yang dicoret pemain: "raka:dimana:rak_buku". */
	silang: string[];
}

export const catatanKosong = (): Catatan => ({ isi: {}, silang: [] });

const kunciSilang = (siapa: string, slot: Slot, id: string) => `${siapa}:${slot}:${id}`;

/** Tersangka yang slotnya sudah berisi `id`, kalau ada. */
export function pemilik(c: Catatan, slot: Slot, id: string): string | null {
	return Object.keys(c.isi).find((s) => c.isi[s][slot] === id) ?? null;
}

export function dicoret(c: Catatan, siapa: string, slot: Slot, id: string): boolean {
	return c.silang.includes(kunciSilang(siapa, slot, id));
}

/** Tidak mungkin lagi menurut catatan pemain: dicoret, atau sudah dipasang ke orang lain. */
export function gugur(c: Catatan, siapa: string, slot: Slot, id: string): boolean {
	const p = pemilik(c, slot, id);
	return dicoret(c, siapa, slot, id) || (p !== null && p !== siapa);
}

/** Memasang `id` ke slot. Satu barang/tempat hanya untuk satu orang, jadi pemilik lamanya dikosongkan. */
export function pasang(c: Catatan, siapa: string, slot: Slot, id: string): Catatan {
	const isi = Object.fromEntries(
		Object.entries(c.isi).map(([s, v]) => [s, v[slot] === id ? { ...v, [slot]: undefined } : v])
	);
	isi[siapa] = { ...isi[siapa], [slot]: id };
	return { isi, silang: c.silang.filter((k) => k !== kunciSilang(siapa, slot, id)) };
}

export function kosongkan(c: Catatan, siapa: string, slot: Slot): Catatan {
	return { ...c, isi: { ...c.isi, [siapa]: { ...c.isi[siapa], [slot]: undefined } } };
}

/** Coret atau batal coret. Mencoret isi slot sekaligus mengosongkannya. */
export function ubahSilang(c: Catatan, siapa: string, slot: Slot, id: string): Catatan {
	const k = kunciSilang(siapa, slot, id);
	if (c.silang.includes(k)) return { ...c, silang: c.silang.filter((x) => x !== k) };
	const dasar = c.isi[siapa]?.[slot] === id ? kosongkan(c, siapa, slot) : c;
	return { ...dasar, silang: [...c.silang, k] };
}
