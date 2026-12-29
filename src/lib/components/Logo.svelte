<!-- Si Belang mengintip dari kaca pembesar, dengan judul bergaris tinta supaya terbaca di kayu maupun kertas. -->
<script lang="ts">
	import Ikon from './Ikon.svelte';

	let { ukuran = 26 }: { ukuran?: number } = $props();
</script>

<span class="logo" style:font-size="min({ukuran}px, 7.4vw)">
	<Ikon id="ui_logo" ukuran={Math.round(ukuran * 1.75)} />
	<span class="nama">Daily<span class="aksen">tective</span></span>
</span>

<style>
	.logo {
		display: inline-flex;
		align-items: center;
		gap: 0.22em;
		line-height: 1;
	}
	.logo :global(img) {
		width: 1.75em;
		height: 1.75em;
	}
	.nama {
		font-family: var(--font-judul);
		color: var(--kertas-terang);
		letter-spacing: 0.06em;
		/* garis tinta mengelilingi huruf, seperti judul komik */
		--g: max(1.5px, 0.062em);
		text-shadow:
			var(--g) 0 var(--tinta),
			calc(-1 * var(--g)) 0 var(--tinta),
			0 var(--g) var(--tinta),
			0 calc(-1 * var(--g)) var(--tinta),
			var(--g) var(--g) var(--tinta),
			calc(-1 * var(--g)) var(--g) var(--tinta),
			var(--g) calc(-1 * var(--g)) var(--tinta),
			calc(-1 * var(--g)) calc(-1 * var(--g)) var(--tinta),
			0 calc(2.6 * var(--g)) var(--tinta);
	}
	.aksen {
		color: var(--mustard);
	}
</style>
