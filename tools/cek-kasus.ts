// Cek semua kasus di folder kasus/: validator skema + solver S1–S6.
// Pemakaian: npm run cek-kasus            (semua kasus)
//            npm run cek-kasus -- 2026-11-02 (satu kasus, dengan rincian jalur kartu)
// Keluar dengan kode 1 kalau ada kasus yang gagal, supaya bisa dipakai di CI.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { analisis, konteksDari } from '../src/lib/engine/solver';
import { validasiKasus, validasiKoleksi } from '../src/lib/engine/validator';
import { muatDunia, muatSemuaKasus } from '../src/lib/server/data';

const filter = process.argv[2];
const dunia = muatDunia();
const ktx = konteksDari(dunia);
const semua = muatSemuaKasus();
const dipilih = filter ? semua.filter((k) => k.file.startsWith(filter)) : semua;

let gagal = 0;

for (const g of validasiKoleksi(semua.map((k) => k.kasus))) {
	console.log(`✗ koleksi: ${g}`);
	gagal++;
}

for (const { file, kasus } of dipilih) {
	const v = validasiKasus(kasus, dunia);
	console.log(`\n━━ ${file} · #${kasus.id} · ${'★'.repeat(kasus.kesulitan?.bintang ?? 0)} · ${kasus.judul}`);
	for (const g of v.galat) console.log(`  ✗ ${g}`);
	for (const p of v.peringatan) console.log(`  ! ${p}`);
	const gambar = kasus.adegan?.gambar;
	if (gambar && !existsSync(join('static', 'adegan', gambar)))
		console.log(`  ! static/adegan/${gambar} belum ada; sementara tampil ilustrasi vektor`);
	if (v.galat.length) {
		console.log('  → validator gagal, solver dilewati');
		gagal++;
		continue;
	}
	const lap = analisis(kasus, ktx);
	for (const [kode, c] of Object.entries(lap.cek)) console.log(`  ${c.lolos ? '✓' : '✗'} ${kode} ${c.pesan}`);
	for (const t of lap.catatanTarget) console.log(`  ~ target: ${t}`);
	console.log(
		`  dunia: ${lap.totalDunia} → ${lap.sisaSetelahClueAwal} setelah clue awal (${lap.jawabanSetelahClueAwal} jawaban) → ${lap.sisaSetelahSemua} dengan semua kartu`
	);
	if (filter || !lap.lolos) {
		console.log(`  jalur kartu minimal:`);
		for (const j of lap.jalur) console.log(`    · ${j.join(' + ')}`);
	}
	if (!lap.lolos) gagal++;
}

console.log(`\n${dipilih.length - gagal}/${dipilih.length} kasus lolos`);
process.exit(gagal ? 1 : 0);
