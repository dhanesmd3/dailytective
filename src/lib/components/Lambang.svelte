<!--
	Lambang kartu clue: benda, tempat, atau saksi yang disebut judul kartu, dilihat lewat kaca pembesar.
	Tanpa `id` hanya kaca pembesarnya yang tampil.
-->
<script lang="ts">
	import Ikon from './Ikon.svelte';
	import Potret from './Potret.svelte';

	let { id, ukuran = 84 }: { id?: string; ukuran?: number } = $props();
	const TOKOH = new Set(['nenek', 'benny', 'lia', 'hendra', 'dimas', 'sekar', 'sri', 'tono', 'joko', 'wati', 'raka']);
</script>

<span class="lambang" style:--u="{ukuran}px" aria-hidden="true">
	<Ikon id="ui_lup" {ukuran} />
	{#if id}
		<span class="isi" class:orang={TOKOH.has(id)}>
			{#if TOKOH.has(id)}<Potret {id} ukuran={ukuran * 0.62} />{:else}<Ikon {id} ukuran={ukuran * 0.5} />{/if}
		</span>
	{/if}
</span>

<style>
	.lambang {
		position: relative;
		display: block;
		width: var(--u);
		height: var(--u);
	}
	/* Tengah lensa di gambar kaca pembesar ada di 42% / 42%. */
	.isi {
		position: absolute;
		left: 42%;
		top: 42%;
		transform: translate(-50%, -50%);
	}
</style>
