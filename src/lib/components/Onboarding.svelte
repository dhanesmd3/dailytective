<script lang="ts">
	import { pakaiT, type KunciTeks } from '$lib/i18n';
	import Ikon from './Ikon.svelte';
	import Lambang from './Lambang.svelte';
	import MatriksSkor from './MatriksSkor.svelte';
	import Modal from './Modal.svelte';
	import Potret from './Potret.svelte';

	let { selesai }: { selesai: () => void } = $props();
	const t = pakaiT();
	const JUMLAH = 4;
	let langkah = $state(0);
	const judul = $derived(t(`ob.${langkah + 1}.judul` as KunciTeks));
	const isi = $derived(t(`ob.${langkah + 1}.isi` as KunciTeks));

	// Papan contoh untuk langkah 2: kantong kresek sudah dipasang ke Dimas, jadi pudar di Mbok Sri.
	const BARANG = ['kantong_kresek', 'sarung', 'tas_belanja'];
</script>

<Modal judul={t('ob.judul')} tutup={selesai} labelTutup={t('umum.tutup')} lebar={560}>
	<div class="peraga" aria-hidden="true">
		{#if langkah === 0}
			<div class="gambar"><img src="/adegan/2026-11-02.webp" alt="" width="1344" height="784" /></div>
		{:else if langkah === 1}
			<div class="mini">
				<Potret id="dimas" ukuran={58} />
				<span class="slot terisi"><Ikon id={BARANG[0]} ukuran={44} /></span>
				<Potret id="sri" ukuran={58} />
				<span class="slot">{#each BARANG as b, i (b)}<i class:pudar={i === 0}><Ikon id={b} ukuran={36} /></i>{/each}</span>
			</div>
		{:else if langkah === 2}
			<div class="dua-kartu">
				<div class="punggung"><Lambang id="tono" ukuran={66} /><strong>{t('ob.demo.kartu')}</strong></div>
				<Ikon id="ui_panah" ukuran={38} />
				<div class="muka"><strong>{t('ob.demo.kartu')}</strong><p>{t('ob.demo.kartu_isi')}</p></div>
			</div>
		{:else}
			<div class="tuduh">
				<p class="umpan">{t('ob.demo.umpan')}</p>
				<MatriksSkor totalKartu={4} kartuMinimum={2} posisi={{ kartu: 2, tebakan: 1 }} />
			</div>
		{/if}
	</div>
	<div class="titik" aria-hidden="true">
		{#each Array.from({ length: JUMLAH }, (_, i) => i) as i (i)}
			<span class:aktif={i === langkah}></span>
		{/each}
	</div>
	<p class="nomor">{t('ob.langkah', { n: langkah + 1, m: JUMLAH })}</p>
	<h3>{judul}</h3>
	<p class="isi">{isi}</p>

	{#snippet kaki()}
		<div class="aksi">
			{#if langkah > 0}
				<button class="tombol krem kecil" onclick={() => langkah--}>{t('umum.kembali')}</button>
			{/if}
			{#if langkah < JUMLAH - 1}
				<button class="tombol" onclick={() => langkah++}>{t('umum.lanjut')}</button>
			{:else}
				<button class="tombol merah" onclick={selesai}>{t('ob.mulai')}</button>
			{/if}
		</div>
	{/snippet}
</Modal>

<style>
	.peraga {
		min-height: 180px;
		display: grid;
		place-items: center;
		margin-bottom: 10px;
	}
	.gambar {
		width: 100%;
		border: var(--garis);
		border-image: var(--bingkai);
		border-radius: var(--sudut);
		overflow: hidden;
		line-height: 0;
	}
	.gambar img {
		width: 100%;
		height: auto;
	}
	.mini {
		display: grid;
		grid-template-columns: auto 170px;
		align-items: center;
		gap: 10px 14px;
	}
	.slot {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 8px;
		min-height: 62px;
		border: 2.5px dashed #a98a5f;
		border-radius: 12px 9px 13px 8px;
	}
	.slot.terisi {
		border: 2.5px solid var(--tinta);
		background: var(--kertas-terang);
	}
	.pudar {
		opacity: 0.22;
		filter: grayscale(1);
	}
	.dua-kartu {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.punggung,
	.muka {
		width: 170px;
		min-height: 132px;
		border: var(--garis);
		border-image: var(--bingkai);
		border-radius: var(--sudut);
		padding: 10px;
		box-shadow: var(--bayangan-kecil);
		display: grid;
		gap: 4px;
		align-content: center;
		font-size: 13px;
	}
	.punggung {
		background:
			radial-gradient(62% 58% at 50% 70%, var(--biru-malam) 45%, transparent),
			var(--batik) 50% 50% / 48px,
			var(--sapuan),
			var(--biru-malam);
		background-blend-mode: normal, soft-light, multiply;
		color: var(--kertas-terang);
		justify-items: center;
		text-align: center;
	}
	.muka {
		background: var(--kertas-terang);
		align-content: start;
	}
	.tuduh {
		width: 100%;
		display: grid;
		gap: 8px;
	}
	.umpan {
		font-weight: 700;
		color: var(--merah-bata);
		text-align: center;
	}
	.titik {
		display: flex;
		justify-content: center;
		gap: 6px;
		margin: -4px 0 8px;
	}
	.titik span {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		border: 2px solid var(--tinta);
	}
	.titik span.aktif {
		background: var(--tinta);
		width: 20px;
		border-radius: 999px;
	}
	.nomor {
		font-size: 13px;
		font-weight: 700;
		color: var(--coklat-teks);
	}
	h3 {
		font-size: 23px;
		margin: 4px 0 8px;
	}
	.isi {
		font-size: 15px;
	}
	.aksi {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
	}
</style>
