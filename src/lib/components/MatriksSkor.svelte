<!--
	Matriks skor: baris = kartu yang dibuka (dari kartu minimum kasus ke atas), kolom = tuduhan ke berapa.
	Setiap sel berisi peringkat yang didapat; posisi pemain ditandai. Rumusnya di engine/permainan.ts (peringkat).
-->
<script lang="ts">
	import { MAKS_TUDUHAN, peringkat } from '$lib/engine/permainan';
	import { pakaiT, type KunciTeks } from '$lib/i18n';

	let {
		totalKartu,
		kartuMinimum,
		posisi = null
	}: {
		totalKartu: number;
		kartuMinimum: number;
		/** Tempat pemain di matriks (kalau menang di percobaan pertama). */
		posisi?: { kartu: number; tebakan: number } | null;
	} = $props();

	const t = pakaiT();
	const baris = $derived(Array.from({ length: Math.max(1, totalKartu - kartuMinimum + 1) }, (_, i) => kartuMinimum + i));
	const kolom = Array.from({ length: MAKS_TUDUHAN }, (_, i) => i + 1);
	const barisPemain = $derived(posisi ? Math.max(kartuMinimum, posisi.kartu) : null);
</script>

<div class="matriks">
	<table>
		<thead>
			<tr>
				<th scope="col" class="sudut">{t('skor.kartu')}</th>
				{#each kolom as k (k)}<th scope="col">{t('skor.tuduhan_n', { n: k })}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each baris as kartu (kartu)}
				<tr>
					<th scope="row">{kartu === kartuMinimum ? `≤ ${kartu}` : kartu}</th>
					{#each kolom as k (k)}
						{@const p = peringkat(k, kartu, kartuMinimum)}
						{@const di = barisPemain === kartu && posisi?.tebakan === k}
						<td class={p} class:di>
							{t(`peringkat.${p}` as KunciTeks)}
							{#if di}<span class="kamu">{t('skor.kamu')}</span>{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.matriks {
		overflow-x: auto;
	}
	table {
		border-collapse: separate;
		border-spacing: 3px;
		width: 100%;
		font-size: 12px;
	}
	th {
		font-weight: 700;
		color: var(--coklat-teks);
		text-align: center;
		padding: 2px 4px;
		white-space: nowrap;
	}
	.sudut {
		text-align: left;
	}
	tbody th {
		text-align: left;
		font-variant-numeric: tabular-nums;
	}
	td {
		text-align: center;
		padding: 5px 4px;
		border-radius: 9px 6px 10px 5px / 6px 9px 5px 8px;
		background: transparent var(--kertas);
		background-blend-mode: multiply;
		font-weight: 700;
		position: relative;
	}
	td.legendaris {
		background-color: var(--mustard);
	}
	td.ulung {
		background-color: #f0cf7c;
	}
	td.tekun {
		background-color: #f2dfb2;
	}
	td.beruntung {
		background-color: #f1e6cf;
		color: var(--coklat-teks);
	}
	td.di {
		outline: 3px solid var(--merah-bata);
		outline-offset: -1px;
	}
	.kamu {
		display: block;
		font-size: 11px;
		color: var(--merah-bata);
	}
</style>
