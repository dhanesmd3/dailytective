<!--
	Clue awal (gratis) + kartu clue tertutup. Membuka kartu menurunkan skor, jadi butuh dua ketukan:
	ketukan pertama "mengangkat" kartu, ketukan kedua (dalam 3 detik) membukanya.
-->
<script lang="ts">
	import type { KartuTerbuka, KasusPublik } from '$lib/engine/permainan';
	import { pakaiT } from '$lib/i18n';
	import Lambang from './Lambang.svelte';

	let {
		kasus,
		terbuka,
		bisaBuka,
		sibuk,
		onbuka
	}: {
		kasus: KasusPublik;
		terbuka: KartuTerbuka[];
		bisaBuka: boolean;
		sibuk: string | null;
		onbuka: (id: string) => void;
	} = $props();

	const t = pakaiT();
	const isi = $derived(new Map(terbuka.map((k) => [k.id, k])));
	let diangkat = $state<string | null>(null);
	let timer: ReturnType<typeof setTimeout>;

	function ketuk(id: string) {
		if (diangkat !== id) {
			diangkat = id;
			clearTimeout(timer);
			timer = setTimeout(() => (diangkat = null), 3000);
			return;
		}
		diangkat = null;
		onbuka(id);
	}
</script>

<section class="kartu panel" aria-labelledby="judul-clue">
	<h2 id="judul-clue">{t('clue.awal')}</h2>
	{#if kasus.ada_palsu}
		<p class="palsu">{t('clue.palsu_ket')}</p>
	{/if}
	<ol class="awal">
		{#each kasus.clue_awal as c, i (c.id)}
			<li><span class="nomor">{i + 1}</span><p>{c.teks}</p></li>
		{/each}
	</ol>

	<div class="kepala-kartu">
		<h2>{t('kartu.judul')}</h2>
		<span class="hitung" aria-live="polite">
			<span class="kotak" aria-hidden="true">
				{#each kasus.kartu as k (k.id)}<span class:isi={isi.has(k.id)}></span>{/each}
			</span>
			{t('kartu.dibuka', { a: terbuka.length, b: kasus.kartu.length })}
		</span>
	</div>
	<p class="ket">{bisaBuka ? t('kartu.ket') : t('kartu.selesai')}</p>

	<ul class="daftar-kartu">
		{#each kasus.kartu as k (k.id)}
			{@const buka = isi.get(k.id)}
			<li>
				{#if buka}
					<article class="muka">
						<span class="sudut" aria-hidden="true"><Lambang id={k.lambang} ukuran={46} /></span>
						<span class="no">{t('kartu.n', { n: buka.nomor })}</span>
						<h3>{buka.judul}</h3>
						<p>{buka.teks}</p>
					</article>
				{:else}
					<button
						class="punggung"
						class:diangkat={diangkat === k.id}
						disabled={!bisaBuka || sibuk !== null}
						aria-label={t('kartu.aria', { judul: k.judul })}
						onclick={() => ketuk(k.id)}
					>
						<Lambang id={k.lambang} />
						<strong>{k.judul}</strong>
						<span class="aksi">{sibuk === k.id ? '…' : diangkat === k.id ? t('kartu.yakin') : t('kartu.buka')}</span>
					</button>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.panel {
		padding: 14px 16px 16px;
		display: grid;
		gap: 10px;
	}
	h2 {
		font-size: 21px;
	}
	.palsu {
		background: rgba(178, 58, 42, 0.14);
		border: 2px dashed var(--merah-bata);
		border-radius: 12px 8px 14px 9px / 9px 13px 8px 12px;
		padding: 7px 10px;
		font-size: 13px;
		font-weight: 600;
		color: #7d2418;
	}
	ol,
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.awal {
		display: grid;
		gap: 6px;
	}
	.awal li {
		display: flex;
		gap: 10px;
		align-items: flex-start;
	}
	.nomor {
		flex: none;
		display: inline-grid;
		place-items: center;
		width: 26px;
		height: 25px;
		border-radius: 47% 53% 44% 56% / 54% 45% 55% 46%;
		background: var(--tinta);
		color: var(--krem);
		font-family: var(--font-judul);
		font-size: 12px;
		margin-top: 1px;
	}
	.kepala-kartu {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		margin-top: 6px;
		padding-top: 10px;
		border-top: 2px dashed var(--garis-halus);
	}
	.hitung {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-weight: 700;
		font-size: 13px;
	}
	.kotak {
		display: inline-flex;
		gap: 3px;
	}
	.kotak span {
		width: 12px;
		height: 16px;
		border: 2px solid var(--tinta);
		border-radius: 4px 3px 4px 3px;
		background: var(--biru-malam);
	}
	.kotak span.isi {
		background: var(--kertas-terang);
		transform: rotate(7deg);
	}
	.ket {
		font-size: 12px;
		color: var(--coklat-teks);
		margin-top: -4px;
	}
	.daftar-kartu {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
		gap: 12px;
	}
	.daftar-kartu li {
		display: grid;
	}
	/* HP: dua kartu tertutup per baris; kartu yang sudah dibuka selebar layar supaya enak dibaca */
	@media (max-width: 640px) {
		.daftar-kartu {
			grid-template-columns: 1fr 1fr;
		}
		.daftar-kartu li:has(.muka) {
			grid-column: 1 / -1;
		}
		.muka {
			min-height: 0 !important;
		}
	}
	.punggung,
	.muka {
		border: var(--garis);
		border-image: var(--bingkai);
		border-radius: var(--sudut);
		padding: 10px 12px;
		min-height: 150px;
		box-shadow: var(--bayangan-kecil);
	}
	.punggung {
		display: grid;
		gap: 3px;
		align-content: center;
		justify-items: center;
		text-align: center;
		cursor: pointer;
		color: var(--kertas-terang);
		/* batik kawung di atas sapuan cat; bagian tengah digelapkan supaya judul terbaca */
		background:
			radial-gradient(62% 58% at 50% 62%, var(--biru-malam) 45%, transparent),
			var(--batik) 50% 50% / 48px,
			var(--sapuan),
			var(--biru-malam);
		background-blend-mode: normal, soft-light, multiply;
		box-shadow: var(--tepi-basah), var(--bayangan-kecil);
		transition: transform 160ms;
	}
	.punggung strong {
		font-family: var(--font-judul);
		font-weight: 400;
		font-size: 16px;
		line-height: 1.15;
		text-shadow: 0 1px 2px rgba(20, 10, 5, 0.55);
	}
	.daftar-kartu li:nth-child(odd) .punggung:not(.diangkat) {
		transform: rotate(-0.7deg);
	}
	.daftar-kartu li:nth-child(3n + 2) .punggung:not(.diangkat) {
		transform: rotate(0.8deg);
	}
	.punggung:hover:not(:disabled, .diangkat) {
		transform: translateY(-3px) rotate(0.5deg) !important;
	}
	.punggung .aksi {
		font-size: 12.5px;
		font-weight: 650;
	}
	.punggung.diangkat {
		background:
			radial-gradient(62% 58% at 50% 62%, var(--merah) 45%, transparent),
			var(--batik) 50% 50% / 48px,
			var(--sapuan),
			var(--merah);
		transform: translateY(-5px) rotate(-2deg);
	}
	.punggung:disabled {
		cursor: not-allowed;
		filter: saturate(0.45) brightness(0.92);
	}
	.muka {
		position: relative;
		background: var(--kertas-terang) var(--kertas);
		background-blend-mode: soft-light;
		display: grid;
		gap: 3px;
		align-content: start;
		animation: balik 280ms ease-out;
	}
	.sudut {
		position: absolute;
		top: 6px;
		right: 6px;
	}
	.muka .no {
		font-size: 12px;
		font-weight: 650;
		color: var(--coklat-teks);
	}
	.muka .no,
	.muka h3 {
		padding-right: 46px;
	}
	.muka h3 {
		font-size: 16px;
	}
	.muka p {
		font-size: 14px;
	}
	@keyframes balik {
		from {
			transform: rotateY(90deg);
		}
		to {
			transform: none;
		}
	}
</style>
