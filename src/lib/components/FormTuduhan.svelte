<!--
	Form tuduhan: cukup pilih pelakunya; barang, tempat, dan motifnya diambil dari slotnya di papan tersangka.
	Hari bukti palsu juga menanyakan clue mana yang palsu. Penilaian tetap di server; di sini hanya pilihan dan riwayat.
-->
<script lang="ts">
	import type { KasusPublik } from '$lib/engine/permainan';
	import type { BagianTuduhan, Kombinasi, Tuduhan } from '$lib/engine/types';
	import { pakaiT } from '$lib/i18n';
	import type { Catatan, Slot } from '$lib/papan';
	import { labelKategori, umpanBalik } from '$lib/teks';
	import Ikon from './Ikon.svelte';
	import Potret from './Potret.svelte';

	let {
		kasus,
		tuduhan,
		catatan,
		sibuk,
		ontuduh
	}: {
		kasus: KasusPublik;
		tuduhan: Tuduhan[];
		catatan: Catatan;
		sibuk: boolean;
		ontuduh: (k: Partial<Kombinasi>) => void;
	} = $props();

	const t = pakaiT();
	let siapa = $state<string>();
	let palsu = $state<string>();
	const slot = $derived(kasus.bagian.filter((b): b is Slot => b !== 'siapa' && b !== 'palsu'));
	const isi = $derived(siapa ? catatan.isi[siapa] : undefined);
	const pilih = $derived<Partial<Record<BagianTuduhan, string>>>({ siapa, ...isi, palsu });
	const slotPenuh = $derived(slot.every((b) => isi?.[b]));
	const sisa = $derived(kasus.maks_tuduhan - tuduhan.length);
	const lengkap = $derived(kasus.bagian.every((b) => pilih[b]));
	const sama = (a: Partial<Kombinasi>) => kasus.bagian.every((b) => a[b] === pilih[b]);
	const ganda = $derived(lengkap && tuduhan.some(sama));

	const opsi = (b: BagianTuduhan): { id: string; nama: string }[] =>
		b === 'palsu'
			? kasus.clue_awal.map((c, i) => ({ id: c.id, nama: t('clue.awal_n', { n: i + 1 }) }))
			: ((kasus.pilihan[b] ?? []) as { id: string; nama: string }[]);
	const nama = (b: BagianTuduhan, id: string | undefined) => opsi(b).find((o) => o.id === id)?.nama ?? '?';

	function kirim() {
		if (!lengkap || ganda || sibuk) return;
		ontuduh(Object.fromEntries(kasus.bagian.map((b) => [b, pilih[b]])));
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

	<div class="wajah" role="group" aria-labelledby="judul-tuduh">
		{#each kasus.pilihan.siapa as o (o.id)}
			<button class:aktif={siapa === o.id} aria-pressed={siapa === o.id} onclick={() => (siapa = o.id)}>
				<Potret id={o.id} ukuran={60} />
				<span>{o.nama}</span>
			</button>
		{/each}
	</div>

	{#if siapa}
		<ul class="bawaan">
			{#each slot as b (b)}
				<li class:kosong={!isi?.[b]}>
					{#if isi?.[b]}<Ikon id={isi[b]} ukuran={32} /> {nama(b, isi[b])}{:else}{labelKategori(t, b)}: {t('tuduh.belum')}{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if kasus.ada_palsu}
		<fieldset>
			<legend class="label">{t('tuduh.palsu_mana')}</legend>
			<div class="opsi">
				{#each opsi('palsu') as o (o.id)}
					<button class="pilih" class:aktif={palsu === o.id} aria-pressed={palsu === o.id} onclick={() => (palsu = o.id)}>{o.nama}</button>
				{/each}
			</div>
		</fieldset>
	{/if}

	<button class="tombol merah kirim" disabled={!lengkap || ganda || sibuk} onclick={kirim}>
		{sibuk ? '…' : siapa ? t('tuduh.nama', { nama: nama('siapa', siapa) }) : t('tuduh.tombol')}
	</button>
	{#if ganda}
		<p class="catatan peringatan">{t('tuduh.ganda')}</p>
	{:else if !siapa}
		<p class="catatan">{t('tuduh.pilih_orang')}</p>
	{:else if !slotPenuh}
		<p class="catatan">{t('tuduh.isi_slot', { nama: nama('siapa', siapa) })}</p>
	{:else if !lengkap}
		<p class="catatan">{t('tuduh.pilih_palsu')}</p>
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
	.pilih.aktif {
		background: var(--mustard) var(--sapuan);
		background-blend-mode: multiply;
		border-color: var(--tinta);
		box-shadow: var(--tepi-basah), 0 2px 0 var(--tinta);
		transform: rotate(-1deg);
	}
	.wajah {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		gap: 6px;
	}
	.wajah button {
		display: grid;
		justify-items: center;
		gap: 3px;
		padding: 6px 2px;
		background: none;
		border: 2px solid transparent;
		border-radius: 14px 10px 15px 9px;
		color: var(--tinta);
		font-size: 13.5px;
		font-weight: 650;
		line-height: 1.15;
		cursor: pointer;
	}
	.wajah button:hover {
		background: rgba(236, 174, 48, 0.25);
	}
	.wajah button.aktif {
		background: rgba(236, 174, 48, 0.55);
		border-color: var(--tinta);
	}
	.bawaan {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 18px;
		font-size: 14px;
		font-weight: 650;
	}
	.bawaan li {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.bawaan .kosong {
		color: var(--merah-bata);
	}
	.kirim {
		width: 100%;
	}
	.catatan {
		font-size: 13px;
		color: var(--coklat-teks);
		text-align: center;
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
