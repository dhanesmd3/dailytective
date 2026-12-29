<!--
	Form tuduhan: pilih pelaku, lalu barang, tempat, (motif), (clue palsu). Memilih pelaku otomatis mengisi
	pasangannya dari tanda ● di grid. Penilaian tetap di server; di sini hanya pilihan dan riwayat.
-->
<script lang="ts">
	import { pasanganDariGrid } from '$lib/client/grid';
	import type { Tanda } from '$lib/client/lokal';
	import type { KasusPublik } from '$lib/engine/permainan';
	import type { BagianTuduhan, Kategori, Kombinasi, Tuduhan } from '$lib/engine/types';
	import { pakaiT } from '$lib/i18n';
	import { labelKategori, umpanBalik } from '$lib/teks';
	import Ikon from './Ikon.svelte';
	import Potret from './Potret.svelte';

	let {
		kasus,
		tuduhan,
		tanda,
		sibuk,
		ontuduh
	}: {
		kasus: KasusPublik;
		tuduhan: Tuduhan[];
		tanda: Record<string, Tanda>;
		sibuk: boolean;
		ontuduh: (k: Partial<Kombinasi>) => void;
	} = $props();

	const t = pakaiT();
	let pilih = $state<Partial<Record<BagianTuduhan, string>>>({});
	const sisa = $derived(kasus.maks_tuduhan - tuduhan.length);
	const lengkap = $derived(kasus.bagian.every((b) => pilih[b]));
	const sama = (a: Partial<Kombinasi>) => kasus.bagian.every((b) => a[b] === pilih[b]);
	const ganda = $derived(lengkap && tuduhan.some(sama));

	const opsi = (b: BagianTuduhan): { id: string; nama: string }[] =>
		b === 'palsu'
			? kasus.clue_awal.map((c, i) => ({ id: c.id, nama: t('clue.awal_n', { n: i + 1 }) }))
			: ((kasus.pilihan[b] ?? []) as { id: string; nama: string }[]);
	const nama = (b: BagianTuduhan, id: string | undefined) => opsi(b).find((o) => o.id === id)?.nama ?? '?';

	function isiDariGrid(siapa: string) {
		const baru = { ...pilih, siapa };
		for (const k of ['pakai', 'dimana', 'kenapa'] as Kategori[]) {
			if (!kasus.bagian.includes(k)) continue;
			const id = pasanganDariGrid(tanda, siapa, k, opsi(k));
			if (id) baru[k] = id;
		}
		pilih = baru;
	}

	function pilihOpsi(b: BagianTuduhan, id: string) {
		if (b === 'siapa' && pilih.siapa !== id) isiDariGrid(id);
		else pilih = { ...pilih, [b]: id };
	}

	function kirim() {
		if (!lengkap || ganda || sibuk) return;
		ontuduh({ ...pilih });
	}
</script>

<section class="kartu form" aria-labelledby="judul-tuduh">
	<div class="kepala">
		<h2 id="judul-tuduh">{t('tuduh.judul')}</h2>
		<span class="sisa">
			{#each Array.from({ length: kasus.maks_tuduhan }, (_, i) => i) as i (i)}
				<span class="jatah" class:terpakai={i < tuduhan.length}><Ikon id="ui_tuduh" ukuran={26} /></span>
			{/each}
			<span>{t('tuduh.sisa_dari', { sisa, maks: kasus.maks_tuduhan })}</span>
		</span>
	</div>

	{#each kasus.bagian as b (b)}
		<fieldset>
			<legend class="label">{labelKategori(t, b)}</legend>
			<div class="opsi" class:siapa={b === 'siapa'}>
				{#each opsi(b) as o (o.id)}
					<button class="pilih" class:aktif={pilih[b] === o.id} aria-pressed={pilih[b] === o.id} onclick={() => pilihOpsi(b, o.id)}>
						{#if b === 'siapa'}
							<Potret id={o.id} ukuran={36} />
						{:else if b !== 'palsu'}
							<Ikon id={o.id} ukuran={30} />
						{/if}
						<span>{o.nama}</span>
					</button>
				{/each}
			</div>
		</fieldset>
	{/each}

	<div class="kirim">
		{#if pilih.siapa}
			<button class="tombol-teks gelap" onclick={() => isiDariGrid(pilih.siapa!)}>{t('tuduh.dari_grid')}</button>
		{/if}
		<button class="tombol merah" disabled={!lengkap || ganda || sibuk} onclick={kirim}>
			{sibuk ? '…' : t('tuduh.tombol')}
		</button>
	</div>
	{#if !lengkap}
		<p class="catatan">{t('tuduh.lengkapi')}</p>
	{:else if ganda}
		<p class="catatan peringatan">{t('tuduh.ganda')}</p>
	{/if}

	{#if tuduhan.length}
		<div class="riwayat">
			<h3 class="label">{t('tuduh.sebelumnya')}</h3>
			<ol>
				{#each tuduhan as tu, i (i)}
					<li>
						<span class="isi">{kasus.bagian.map((b) => nama(b, tu[b])).join(' · ')}</span>
						<span class="umpan" class:benar={tu.benar === kasus.bagian.length}>{tu.benar === kasus.bagian.length ? t('hasil.terpecahkan') : umpanBalik(t, tu.benar, kasus.bagian.length)}</span>
					</li>
				{/each}
			</ol>
		</div>
	{/if}
</section>

<style>
	.form {
		padding: 14px 16px 16px;
		display: grid;
		gap: 10px;
	}
	.kepala {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
	}
	h2 {
		font-size: 21px;
	}
	.sisa {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 12px;
		font-weight: 700;
	}
	/* tangan menunjuk = kesempatan menuduh; yang sudah dipakai memudar */
	.jatah.terpakai {
		filter: grayscale(1);
		opacity: 0.35;
	}
	fieldset {
		border: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 4px;
	}
	legend {
		color: var(--coklat-teks);
		margin-bottom: 4px;
	}
	.opsi {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}
	.pilih {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 253, 246, 0.8);
		border: 2px solid var(--garis-halus);
		border-radius: 12px 9px 13px 8px / 9px 13px 8px 12px;
		padding: 4px 9px;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		min-height: 36px;
		color: var(--tinta);
	}
	.opsi.siapa .pilih {
		padding: 3px 9px 3px 3px;
	}
	.pilih.aktif {
		background: var(--mustard) var(--sapuan);
		background-blend-mode: multiply;
		border-color: var(--tinta);
		box-shadow: var(--tepi-basah), 0 2px 0 var(--tinta);
		transform: rotate(-1deg);
	}
	.kirim {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: 8px;
		margin-top: 2px;
	}
	.catatan {
		font-size: 12px;
		color: var(--coklat-teks);
		text-align: right;
	}
	.catatan.peringatan {
		color: var(--merah-bata);
		font-weight: 700;
	}
	.riwayat {
		border-top: 2px dashed var(--garis-halus);
		padding-top: 8px;
	}
	.riwayat h3 {
		color: var(--coklat-teks);
		margin-bottom: 4px;
	}
	.riwayat ol {
		margin: 0;
		padding-left: 18px;
		display: grid;
		gap: 4px;
		font-size: 13px;
	}
	.riwayat li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 10px;
	}
	.umpan {
		font-weight: 700;
		color: var(--merah-bata);
	}
	.umpan.benar {
		color: var(--hijau-sukses);
	}
</style>
