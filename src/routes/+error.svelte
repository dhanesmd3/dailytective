<script lang="ts">
	import { page } from '$app/state';
	import belang from '$lib/assets/antarmuka/belang.webp?url';
	import Logo from '$lib/components/Logo.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { pakaiT } from '$lib/i18n';

	const t = pakaiT();
</script>

<Seo judul="{page.status} · Dailytective" deskripsi={t('galat.umum')} indeks={false} />

<main>
	<Logo ukuran={30} />
	<img src={belang} width="240" height="180" alt="" />
	<p class="kode">{page.status}</p>
	<p>{page.status === 404 ? t('galat.tidak_ditemukan') : (page.error?.message ?? t('galat.umum'))}</p>
	<a class="tombol" href="/">{t('beranda.kembali')}</a>
</main>

<style>
	main {
		max-width: 520px;
		margin: 9vh auto;
		padding: 0 16px;
		display: grid;
		gap: 14px;
		justify-items: center;
		text-align: center;
	}
	.kode {
		font-family: var(--font-judul);
		font-size: 72px;
		color: var(--mustard);
		line-height: 1;
	}
</style>
