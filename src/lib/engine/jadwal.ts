// Jadwal mingguan dan ukuran kasus (dokumen 09 bagian 6). Dipakai validator, generator, dan UI.

/** Banyak tersangka per bintang: hari mudah 3 orang, selain itu 4. */
export const UKURAN_PER_BINTANG = { 1: 3, 2: 4, 3: 4 } as const;
/** Kesulitan per hari, indeks 0 = Minggu. */
export const BINTANG_PER_HARI = [3, 1, 1, 2, 2, 2, 3] as const;
/** Sabtu: satu clue awal ditanam pelaku (bukti palsu). */
export const HARI_PALSU = 6;
/** Minggu: kasus besar dengan motif. */
export const HARI_MOTIF = 0;
/** Teks draf dari generator yang wajib ditulis ulang sebelum terbit. */
export const PENANDA_DRAF = '[DRAF]';
