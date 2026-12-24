<!--
	Clue awal (gratis) + kartu clue tertutup. Membuka kartu menurunkan skor, jadi butuh dua ketukan:
	ketukan pertama "mengangkat" kartu, ketukan kedua (dalam 3 detik) membukanya.
-->
<script lang="ts">
	import type { KartuTerbuka, KasusPublik } from '$lib/engine/permainan';
	import { pakaiT } from '$lib/i18n';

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
						<span class="kaca" aria-hidden="true">🔎</span>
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
		font-size: 18px;
	}
	.palsu {
		background: rgba(178, 58, 42, 0.14);
		border: 2px dashed var(--merah-bata);
		border-radius: 8px;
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
		width: 24px;
		height: 24px;
		border-radius: 50%;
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
		border-top: 2px dashed #c9b48f;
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
		height: 12px;
		border-radius: 3px;
		background: var(--tinta);
	}
	.kotak span.isi {
		background: var(--mustard);
		box-shadow: inset 0 0 0 2px var(--tinta);
	}
	.ket {
		font-size: 12px;
		color: var(--coklat-teks);
		margin-top: -4px;
	}
	.daftar-kartu {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
		gap: 8px;
	}
	.daftar-kartu li {
		display: grid;
	}
	.punggung,
	.muka {
		border: var(--garis);
		border-radius: 9px;
		padding: 10px 12px;
		min-height: 96px;
		box-shadow: var(--bayangan-kecil);
	}
	.punggung {
		display: grid;
		gap: 4px;
		align-content: center;
		justify-items: center;
		text-align: center;
		cursor: pointer;
		color: var(--krem);
		background:
			repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.06) 0 6px, transparent 6px 12px),
			var(--biru-malam);
		transition: transform 120ms;
	}
	.punggung strong {
		font-size: 14px;
	}
	.punggung .aksi {
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.6px;
		opacity: 0.85;
	}
	.punggung.diangkat {
		background: var(--merah-bata);
		transform: translateY(-3px) rotate(-1deg);
	}
	.punggung:disabled {
		cursor: not-allowed;
		opacity: 0.6;
	}
	.kaca {
		font-size: 18px;
	}
	.muka {
		background: #fffaf0;
		display: grid;
		gap: 3px;
		align-content: start;
		animation: balik 280ms ease-out;
	}
	.muka .no {
		font-size: 11px;
		font-weight: 700;
		color: var(--coklat-teks);
		text-transform: uppercase;
		letter-spacing: 0.6px;
	}
	.muka h3 {
		font-size: 14px;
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
