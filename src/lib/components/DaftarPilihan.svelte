<!--
	Tersangka (dengan ciri tetap yang bisa disebut clue), barang, tempat, dan motif kasus ini.
-->
<script lang="ts">
	import type { KasusPublik } from '$lib/engine/permainan';
	import { pakaiT } from '$lib/i18n';
	import { ciriSingkat, labelKategori } from '$lib/teks';
	import Ikon from './Ikon.svelte';
	import Potret from './Potret.svelte';

	let { kasus }: { kasus: KasusPublik } = $props();
	const t = pakaiT();
	const lain = $derived(
		(['pakai', 'dimana', 'kenapa'] as const).filter((k) => kasus.pilihan[k]?.length).map((k) => ({ k, opsi: kasus.pilihan[k]! }))
	);
</script>

<section class="kartu pilihan" aria-labelledby="judul-pilihan">
	<h2 id="judul-pilihan">{t('papan.pilihan')}</h2>
	<p class="ket">{t('papan.ciri_ket')}</p>

	<ul class="tersangka">
		{#each kasus.pilihan.siapa as s (s.id)}
			<li>
				<Potret id={s.id} ukuran={60} label={s.nama} />
				<div>
					<strong>{s.nama}</strong> <span class="peran">{s.peran}</span>
					<span class="chip-baris">
						{#each ciriSingkat(t, s.atribut, s.usia) as c (c)}<span class="chip">{c}</span>{/each}
					</span>
					<span class="kebiasaan">{s.kebiasaan}</span>
				</div>
			</li>
		{/each}
	</ul>

	<div class="lain">
		{#each lain as { k, opsi } (k)}
			<div class="kelompok">
				<h3 class="label">{labelKategori(t, k)}</h3>
				<ul>
					{#each opsi as o (o.id)}
						<li>
							<Ikon id={o.id} ukuran={44} />
							<span>
								<strong>{o.nama}</strong>
								{#if o.sifat.length}<span class="sifat">{o.sifat.join(' · ')}</span>{/if}
							</span>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>

<style>
	.pilihan {
		padding: 14px 16px 16px;
		display: grid;
		gap: 10px;
	}
	h2 {
		font-size: 21px;
	}
	.ket {
		font-size: 12px;
		color: var(--coklat-teks);
		margin-top: -6px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.tersangka {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 8px;
	}
	.tersangka li {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		background: rgba(255, 253, 246, 0.72);
		border: var(--garis);
		border-image: var(--bingkai-kecil);
		border-radius: var(--sudut-kecil);
		padding: 8px;
	}
	.tersangka li > div {
		display: grid;
		gap: 3px;
		min-width: 0;
	}
	.peran {
		font-size: 12px;
		color: var(--coklat-teks);
	}
	.chip-baris {
		display: flex;
		flex-wrap: wrap;
		gap: 3px;
	}
	.chip {
		font-size: 12px;
		font-weight: 600;
		background: #f3d892;
		border-radius: 8px 5px 9px 6px / 6px 9px 5px 8px;
		padding: 1px 7px;
	}
	.kebiasaan {
		font-size: 12px;
		font-style: italic;
	}
	.lain {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
		gap: 10px;
	}
	.kelompok h3 {
		color: var(--coklat-teks);
		margin-bottom: 4px;
	}
	.kelompok ul {
		display: grid;
		gap: 4px;
	}
	.kelompok li {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
	}
	.kelompok li > span {
		display: grid;
	}
	.sifat {
		font-size: 12px;
		color: var(--coklat-teks);
	}
</style>
