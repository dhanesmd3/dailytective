<!-- Teks petunjuk yang menyebut tanda grid: ✗ dan ● diganti gambar yang sama dengan isi selnya. -->
<script lang="ts">
	import Ikon from './Ikon.svelte';

	let { teks }: { teks: string } = $props();
	const bagian = $derived(teks.split(/([✗●])/));
</script>

{#each bagian as b, i (i)}{#if b === '✗' || b === '●'}<span class="tanda"><Ikon id={b === '✗' ? 'ui_silang' : 'ui_bulat'} ukuran={17} /><span class="sr-only">{b}</span></span>{:else}{b}{/if}{/each}

<style>
	.tanda {
		display: inline-block;
		vertical-align: -4px;
	}
</style>
