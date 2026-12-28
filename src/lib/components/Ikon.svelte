<!--
	Ikon barang ("Pakai apa") dan lokasi ("Di mana"): src/lib/assets/ikon/<id>.webp, dibuat dari tools/ilustrasi/ikon.mjs.
	Id tanpa gambar memakai ikon label.
-->
<script lang="ts">
	let { id, ukuran = 40 }: { id: string; ukuran?: number } = $props();

	/** Pola relatif, supaya tidak terpengaruh huruf drive "d:"/"D:" di Windows. */
	const GAMBAR = Object.fromEntries(
		Object.entries(
			import.meta.glob<string>('../assets/ikon/*.webp', { eager: true, import: 'default', query: '?url' })
		).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1).replace(/\.\w+$/, ''), url])
	);
	const gambar = $derived(GAMBAR[id]);
</script>

{#if gambar}
	<img src={gambar} width={ukuran} height={ukuran} alt="" aria-hidden="true" draggable="false" />
{:else}
	<svg viewBox="0 0 48 48" width={ukuran} height={ukuran} aria-hidden="true">
		<g stroke="#1F1812" stroke-width="2.6" stroke-linejoin="round">
			<path d="M8 22 L22 8 H38 V24 L24 38 Z" fill="#E2A72E" />
			<circle cx="31" cy="15" r="2.5" fill="#F4E7C9" />
		</g>
	</svg>
{/if}

<style>
	img {
		display: block;
		flex: none;
	}
</style>
