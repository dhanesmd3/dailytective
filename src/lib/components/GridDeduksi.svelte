<!--
	Grid deduksi ala logic puzzle (dokumen 09 bagian 3). Bentuk tangga: kolom = barang, tempat, (motif);
	baris = tersangka, (motif), tempat. Setiap sel memasangkan dua pilihan dari kategori berbeda.
	Ketuk: kosong → ✗ → ● → kosong. Menandai ● bisa otomatis menyilang sisa baris & kolom di kotak itu.
	Isinya hanya catatan pemain (localStorage); server tidak pernah melihatnya.
-->
<script lang="ts">
	import { kunciSel } from '$lib/client/grid';
	import type { Tanda } from '$lib/client/lokal';
	import { bunyi } from '$lib/client/suara';
	import type { KasusPublik } from '$lib/engine/permainan';
	import type { Kategori } from '$lib/engine/types';
	import { pakaiT } from '$lib/i18n';
	import { labelKategori } from '$lib/teks';
	import Ikon from './Ikon.svelte';
	import Potret from './Potret.svelte';

	let {
		kasus,
		tanda = $bindable(),
		kunci = false
	}: { kasus: KasusPublik; tanda: Record<string, Tanda>; kunci?: boolean } = $props();

	const t = pakaiT();
	const kat = $derived(kasus.bagian.filter((b): b is Kategori => b !== 'palsu'));
	/** Kolom: semua kategori kecuali yang pertama. Baris: kategori pertama, lalu sisanya dari belakang. */
	const kolom = $derived(kat.slice(1));
	const baris = $derived([kat[0], ...kat.slice(1).reverse().slice(0, -1)]);
	/** Kolom yang dipakai baris ke-i (bentuk tangga). */
	const kolomUntuk = (i: number) => kolom.slice(0, kolom.length - i);

	const opsi = (k: Kategori) => (kasus.pilihan[k] ?? []) as { id: string; nama: string }[];
	const n = $derived(kasus.pilihan.siapa.length);

	let otomatis = $state(true);
	let riwayat = $state<Record<string, Tanda>[]>([]);
	let yakinHapus = $state(false);

	function ketuk(kb: Kategori, b: string, kk: Kategori, k: string) {
		if (kunci) return;
		const sel = kunciSel(kb, b, kk, k);
		const lama = tanda[sel];
		const baru: Tanda | undefined = lama === undefined ? 'x' : lama === 'x' ? 'v' : undefined;
		riwayat = [...riwayat.slice(-49), { ...tanda }];
		const isi = { ...tanda };
		if (baru) isi[sel] = baru;
		else delete isi[sel];
		if (baru === 'v' && otomatis) {
			// pasangan pasti: pilihan lain di baris & kolom kotak ini tidak mungkin
			for (const o of opsi(kk)) if (o.id !== k) isi[kunciSel(kb, b, kk, o.id)] ??= 'x';
			for (const o of opsi(kb)) if (o.id !== b) isi[kunciSel(kb, o.id, kk, k)] ??= 'x';
		}
		tanda = isi;
		bunyi('periksa');
	}

	function urungkan() {
		const lalu = riwayat.at(-1);
		if (!lalu) return;
		riwayat = riwayat.slice(0, -1);
		tanda = lalu;
	}

	let timerHapus: ReturnType<typeof setTimeout>;
	function kosongkan() {
		if (!yakinHapus) {
			yakinHapus = true;
			clearTimeout(timerHapus);
			timerHapus = setTimeout(() => (yakinHapus = false), 3000);
			return;
		}
		riwayat = [...riwayat.slice(-49), { ...tanda }];
		tanda = {};
		yakinHapus = false;
	}

	const labelIsi = (v: Tanda | undefined) => (v === 'v' ? t('grid.pasangan') : v === 'x' ? t('grid.bukan') : t('grid.kosong'));
</script>

<div class="grid-deduksi" style:--kolom={kolom.length * n}>
	<div class="bingkai">
		<table aria-label={t('grid.judul')}>
			<thead>
				<tr>
					<th class="pojok" colspan="2" rowspan="2"></th>
					{#each kolom as kk (kk)}
						<th scope="colgroup" colspan={n} class="kat-kolom">{labelKategori(t, kk)}</th>
					{/each}
				</tr>
				<tr>
					{#each kolom as kk (kk)}
						{#each opsi(kk) as o, j (o.id)}
							<th scope="col" class="kepala-kolom" class:awal-kotak={j === 0} title={o.nama}>
								<span class="ikon">
									{#if kk === 'kenapa'}<span class="motif">?</span>{:else}<Ikon id={o.id} ukuran={26} />{/if}
								</span>
								<span class="nama-tegak">{o.nama}</span>
							</th>
						{/each}
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each baris as kb, i (kb)}
					{#each opsi(kb) as b, bi (b.id)}
						<tr class:awal-kotak={bi === 0}>
							{#if bi === 0}
								<th scope="rowgroup" rowspan={n} class="kat-baris"><span>{labelKategori(t, kb)}</span></th>
							{/if}
							<th scope="row" class="kepala-baris" title={b.nama}>
								<span class="isi-baris">
									{#if kb === 'siapa'}<Potret id={b.id} ukuran={24} />{:else if kb === 'kenapa'}<span class="motif">?</span>{:else}<Ikon id={b.id} ukuran={24} />{/if}
									<span class="nama-baris">{b.nama}</span>
								</span>
							</th>
							{#each kolomUntuk(i) as kk (kk)}
								{#each opsi(kk) as k, j (k.id)}
									{@const v = tanda[kunciSel(kb, b.id, kk, k.id)]}
									<td class:awal-kotak={j === 0}>
										<button
											class="sel"
											class:x={v === 'x'}
											class:v={v === 'v'}
											disabled={kunci}
											aria-label={t('grid.sel', { a: b.nama, b: k.nama, isi: labelIsi(v) })}
											onclick={() => ketuk(kb, b.id, kk, k.id)}
										>
											{#if v === 'x'}<span aria-hidden="true">✗</span>{:else if v === 'v'}<span aria-hidden="true">●</span>{/if}
										</button>
									</td>
								{/each}
							{/each}
						</tr>
					{/each}
				{/each}
			</tbody>
		</table>
	</div>

	{#if !kunci}
		<div class="alat">
			<label class="saklar">
				<input type="checkbox" bind:checked={otomatis} />
				{t('grid.otomatis')}
			</label>
			<span class="isi-alat">
				<button class="tombol-teks gelap" onclick={urungkan} disabled={!riwayat.length}>{t('grid.urungkan')}</button>
				<button class="tombol-teks gelap" class:waspada={yakinHapus} onclick={kosongkan} disabled={!Object.keys(tanda).length}>
					{yakinHapus ? t('grid.hapus_konfirmasi') : t('grid.hapus')}
				</button>
			</span>
		</div>
		<p class="ket">{t('grid.ket')}</p>
	{/if}
</div>

<style>
	.grid-deduksi {
		display: grid;
		gap: 8px;
		container-type: inline-size;
	}
	/* Di .bingkai, bukan di .grid-deduksi: @container tidak bisa mengubah wadahnya sendiri. */
	.bingkai {
		overflow-x: auto;
		/* lebar sel menyesuaikan wadah, supaya grid Minggu (12 kolom) tetap muat di HP */
		--label: 112px;
		/* 8px untuk garis tebal antar-kotak, 1px untuk garis tiap kolom */
		--sel: clamp(20px, calc((100cqw - var(--label) - 8px) / var(--kolom) - 1px), 40px);
	}
	@container (max-width: 440px) {
		.bingkai {
			--label: 48px;
		}
		.nama-baris {
			display: none;
		}
	}
	table {
		border-collapse: collapse;
		margin: 0 auto;
	}
	th,
	td {
		padding: 0;
	}
	.kat-kolom {
		font-family: var(--font-judul);
		font-weight: 400;
		font-size: 11px;
		letter-spacing: 0.6px;
		text-transform: uppercase;
		color: var(--coklat-teks);
		border-left: 2.5px solid var(--tinta);
		padding: 0 4px 2px;
		text-align: left;
		white-space: nowrap;
		overflow: hidden;
		max-width: 0;
	}
	.kepala-kolom {
		width: var(--sel);
		vertical-align: bottom;
		font-weight: 600;
	}
	.awal-kotak {
		border-left: 2.5px solid var(--tinta);
	}
	.ikon {
		display: grid;
		place-items: center;
	}
	/* Ikon mengikuti lebar kolom, supaya grid tidak melebar di HP. */
	.ikon :global(img) {
		width: min(30px, calc(var(--sel) - 2px));
		height: auto;
	}
	.nama-tegak {
		display: block;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font-size: 11px;
		line-height: 1;
		margin: 4px auto;
		max-height: 88px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.kat-baris {
		width: 16px;
		border-top: 2.5px solid var(--tinta);
	}
	.kat-baris span {
		display: block;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font-family: var(--font-judul);
		font-weight: 400;
		font-size: 10px;
		letter-spacing: 0.6px;
		text-transform: uppercase;
		color: var(--coklat-teks);
		margin: 0 auto;
		white-space: nowrap;
	}
	.kepala-baris {
		text-align: left;
		padding-right: 6px;
		font-size: 12px;
		font-weight: 600;
		max-width: calc(var(--label) - 16px);
	}
	.isi-baris {
		display: flex;
		align-items: center;
		gap: 5px;
		height: var(--sel);
		overflow: hidden;
	}
	/* Baris Minggu di HP hanya setinggi 20px: potret dan ikon ikut mengecil, tidak terpotong. */
	.isi-baris :global(:is(img, svg)) {
		max-height: calc(var(--sel) - 1px);
		object-fit: contain;
	}
	.nama-baris {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	tr.awal-kotak td,
	tr.awal-kotak .kepala-baris {
		border-top: 2.5px solid var(--tinta);
	}
	.motif {
		display: inline-grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		border: 2px solid var(--tinta);
		font-family: var(--font-judul);
		font-size: 12px;
		flex: none;
	}
	td {
		border-right: 1px solid #c9b48f;
		border-bottom: 1px solid #c9b48f;
	}
	.sel {
		width: var(--sel);
		height: var(--sel);
		display: grid;
		place-items: center;
		background: #fbf3df;
		border: none;
		padding: 0;
		cursor: pointer;
		font-size: calc(var(--sel) * 0.5);
		font-weight: 700;
		line-height: 1;
		color: var(--tinta);
	}
	.sel:hover:not(:disabled) {
		background: #f3dfae;
	}
	.sel:disabled {
		cursor: default;
	}
	.sel.x {
		color: var(--merah-bata);
		background: #f1e2c8;
	}
	.sel.v {
		color: var(--hijau-sukses);
		background: #d9ead3;
	}
	.alat {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.isi-alat {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}
	.saklar {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 600;
	}
	.tombol-teks.gelap {
		color: var(--tinta);
		border-color: var(--coklat-teks);
	}
	.tombol-teks.gelap:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.tombol-teks.waspada {
		border-color: var(--merah-bata);
		color: var(--merah-bata);
	}
	.ket {
		font-size: 12px;
		color: var(--coklat-teks);
	}
</style>
