<!--
	Kartu pembuka kasus: ilustrasi tempat kejadian ditemukan (bukan petunjuk jawaban), cerita, dan aturan.
	Menggantikan context card + TKP versi lama.
-->
<script lang="ts">
	import type { KasusPublik } from '$lib/engine/permainan';
	import { namaHari } from '$lib/engine/waktu';
	import { pakaiT } from '$lib/i18n';
	import { labelJenis } from '$lib/teks';
	import Bintang from './Bintang.svelte';
	import Adegan from './ruang/Adegan.svelte';

	let { kasus }: { kasus: KasusPublik } = $props();
	const t = pakaiT();
	/** Ilustrasi jadi; kalau gagal dimuat, kembali ke ilustrasi vektor. */
	let gambarGagal = $state(false);
	const gambar = $derived(kasus.adegan.gambar && !gambarGagal ? `/adegan/${kasus.adegan.gambar}` : null);
	const adaMotif = $derived(kasus.bagian.includes('kenapa'));
</script>

<article class="kartu adegan">
	<figure>
		<div class="gambar">
			{#if gambar}
				<img src={gambar} alt={kasus.adegan.keterangan} width="1200" height="700" onerror={() => (gambarGagal = true)} />
			{:else}
				<Adegan id={kasus.adegan.ruangan} state={kasus.adegan} />
			{/if}
		</div>
		<figcaption>{kasus.adegan.keterangan}</figcaption>
	</figure>
	<div class="isi">
		<p class="meta">
			{t('umum.kasus_no', { id: kasus.id })} · {namaHari(kasus.tanggal, t.bahasa)} · <Bintang jumlah={kasus.kesulitan.bintang} />
			· <span class="jenis">{labelJenis(t, kasus.jenis).label}</span>
		</p>
		<h1>{kasus.judul}</h1>
		<p class="cerita">{kasus.cerita}</p>
		<p class="aturan">{t('papan.aturan', { motif: adaMotif ? t('papan.aturan_motif') : '' })}</p>
	</div>
</article>

<style>
	.adegan {
		overflow: hidden;
	}
	figure {
		margin: 0;
		position: relative;
		border-bottom: var(--garis);
		line-height: 1.4;
	}
	.gambar {
		background: var(--kayu-gelap);
		line-height: 0;
	}
	.gambar :global(svg) {
		width: 100%;
		height: auto;
		display: block;
	}
	/* Rasio 12:7 seperti ilustrasi vektor; gambar dengan rasio lain dipotong dari tengah. */
	.gambar img {
		width: 100%;
		height: auto;
		aspect-ratio: 12 / 7;
		object-fit: cover;
		display: block;
	}
	figcaption {
		position: absolute;
		left: 10px;
		bottom: 10px;
		right: 10px;
		width: fit-content;
		max-width: calc(100% - 20px);
		background: var(--krem) var(--kertas);
		color: var(--tinta);
		border: var(--garis);
		border-image: var(--bingkai-kecil);
		font-size: 13px;
		font-weight: 600;
		padding: 3px 11px;
		border-radius: var(--sudut-kecil);
		transform: rotate(-0.8deg);
	}
	/* Di HP keterangan pindah ke bawah gambar, supaya benda penting di adegan tidak tertutup. */
	@media (max-width: 640px) {
		figcaption {
			position: static;
			width: auto;
			max-width: none;
			background: var(--kayu-gelap);
			color: var(--krem);
			border: none;
			padding: 8px 18px;
			border-radius: 0;
			transform: none;
		}
	}
	.isi {
		padding: 14px 18px 16px;
		display: grid;
		gap: 8px;
	}
	.meta {
		font-size: 13px;
		font-weight: 600;
		color: var(--coklat-teks);
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	.jenis {
		font-family: var(--font-judul);
		color: var(--merah-bata);
		font-size: 14px;
	}
	h1 {
		font-size: 28px;
	}
	.cerita {
		font-size: 15px;
	}
	.aturan {
		font-size: 13px;
		font-weight: 600;
		background: rgba(236, 174, 48, 0.26);
		border-left: 5px solid var(--mustard);
		padding: 7px 11px;
		border-radius: 3px 14px 10px 5px / 6px 9px 16px 4px;
	}
</style>
