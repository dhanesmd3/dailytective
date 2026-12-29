<script lang="ts">
	import { pakaiT } from '$lib/i18n';
	import Ikon from './Ikon.svelte';

	let { jumlah }: { jumlah: number } = $props();
	const t = pakaiT();
</script>

<span class="bintang" aria-label={t('umum.bintang_aria', { n: jumlah })} role="img">
	{#each [1, 2, 3] as i (i)}
		<Ikon id={i <= jumlah ? 'ui_bintang' : 'ui_bintang_kosong'} ukuran={19} />
	{/each}
</span>

<style>
	.bintang {
		display: inline-flex;
		vertical-align: -4px;
	}
</style>
