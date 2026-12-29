<script lang="ts">
	import belang from '$lib/assets/antarmuka/belang.webp?url';
	import Permainan from '$lib/components/Permainan.svelte';
	import HitungMundur from '$lib/components/HitungMundur.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { pakaiT } from '$lib/i18n';

	let { data } = $props();
	const t = pakaiT();
</script>

<!-- Isi berubah tiap hari dan bergantung sesi pemain: tidak untuk diindeks, beranda yang muncul di pencarian. -->
<Seo
	judul={data.kasus ? `${t('umum.kasus_no', { id: data.kasus.id })} · ${data.kasus.judul} · Dailytective` : 'Dailytective'}
	deskripsi={t('seo.kasus.desk')}
	indeks={false}
/>

{#if data.kasus}
	{#key `${data.hari_ini}:${data.kasus.id}:${data.bahasa}`}
		<Permainan {data} kasus={data.kasus} />
	{/key}
{:else}
	<main class="kosong">
		<Logo ukuran={30} />
		<img src={belang} width="240" height="180" alt="" />
		<h1>{t('beranda.belum_ada')}</h1>
		<p class="redup">{t('beranda.terbit_dalam')} <HitungMundur berikutnya={data.berikutnya} serverTime={data.server_time} /></p>
		<a class="tombol" href="/">{t('beranda.kembali')}</a>
	</main>
{/if}

<style>
	.kosong {
		max-width: 520px;
		margin: 8vh auto;
		padding: 0 16px;
		display: grid;
		gap: 16px;
		justify-items: center;
		text-align: center;
	}
</style>
