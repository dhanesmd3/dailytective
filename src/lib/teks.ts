// Teks UI yang butuh sedikit logika (jenis kasus, feedback tuduhan, atribut). Teksnya sendiri ada di i18n/kamus.ts.

import type { BagianTuduhan } from '$lib/engine/types';
import type { FungsiT, KunciTeks } from '$lib/i18n';

const JENIS = ['pencurian', 'kehilangan', 'sabotase', 'kejahilan', 'pecah_rusak', 'pembunuhan'] as const;

export function labelJenis(t: FungsiT, jenis: string): { label: string; pakai: string; dimana: string } {
	if (!(JENIS as readonly string[]).includes(jenis)) return { label: jenis, pakai: '', dimana: '' };
	return {
		label: t(`jenis.${jenis}` as KunciTeks),
		pakai: t(`jenis.${jenis}.pakai` as KunciTeks),
		dimana: t(`jenis.${jenis}.dimana` as KunciTeks)
	};
}

export function labelKategori(t: FungsiT, k: BagianTuduhan): string {
	return k === 'palsu' ? t('tuduh.palsu') : t(`kat.${k}` as KunciTeks);
}

/** Feedback tuduhan salah (GDD bagian 7). Hanya menyebut jumlah, tidak bagian mana. */
export function umpanBalik(t: FungsiT, benar: number, dari: number): string {
	const angka = t.bahasa === 'en' ? ['Zero', 'One', 'Two', 'Three', 'Four'] : ['Nol', 'Satu', 'Dua', 'Tiga', 'Empat'];
	if (benar === 0) return t('tuduh.meleset');
	if (benar === dari - 1) return t('tuduh.hampir', { n: angka[benar] });
	return t('tuduh.sebagian', { n: angka[benar], m: angka[dari - benar].toLowerCase() });
}

/** Ciri tersangka yang bisa disebut clue, sebagai chip singkat: "178 cm", "kidal", "sepatu 43", ... */
export function ciriSingkat(t: FungsiT, a: Record<string, unknown>, usia: number): string[] {
	return [
		`${a.tinggi_cm} cm`,
		a.tangan === 'kidal' ? t('atr.kidal') : t('atr.kanan'),
		t('atr.sepatu_n', { n: String(a.sepatu) }),
		a.kacamata ? t('atr.berkacamata') : t('atr.tanpa_kacamata'),
		a.tinggal_di_rumah ? t('atr.di_rumah') : t('atr.dari_luar'),
		t('atr.usia_n', { n: usia })
	];
}
