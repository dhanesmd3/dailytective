<!-- Footer halaman beranda & halaman statis: taplak kotak-kotak, merek, tautan, dan Si Belang. -->
<script lang="ts">
	import { pakaiT } from '$lib/i18n';
	import belang from '$lib/assets/antarmuka/belang.webp?url';
	import Logo from './Logo.svelte';

	const t = pakaiT();
	const tahun = new Date().getFullYear();
</script>

<footer class="kaki">
	<div class="pita" aria-hidden="true"></div>
	<div class="dalam">
		<div class="merek">
			<a href="/" class="logo" aria-label={t('umum.beranda_aria')}><Logo ukuran={26} /></a>
			<p>{t('umum.tagline')}</p>
			<p class="redup">{t('kaki.jadwal')}</p>
		</div>

		<nav aria-label={t('kaki.main')}>
			<h2>{t('kaki.main')}</h2>
			<a href="/">{t('kaki.kasus_hari_ini')}</a>
			<a href="/cara-main">{t('nav.cara_main')}</a>
			<a href="/statistik">{t('nav.statistik')}</a>
		</nav>

		<nav aria-label={t('kaki.info')}>
			<h2>{t('kaki.info')}</h2>
			<a href="/tentang">{t('nav.tentang')}</a>
			<a href="/privasi">{t('nav.privasi')}</a>
		</nav>

		<img class="kucing" src={belang} width="160" height="120" alt="" loading="lazy" />
	</div>
	<p class="hak">{t('kaki.hak', { tahun })}</p>
</footer>

<style>
	/* kertas krem seperti kartu di dalam game, kontras dengan latar kayu gelap */
	.kaki {
		margin-top: 48px;
		background: var(--krem) var(--kertas);
		color: var(--tinta);
		border-top: 3px solid var(--tinta);
	}
	/* taplak Nenek, sama dengan alas papan di beranda */
	.pita {
		height: 26px;
		background: #d8452f var(--taplak) 0 0 / 52px;
		border-bottom: 3px solid var(--tinta);
	}
	.dalam {
		max-width: 1040px;
		margin: 0 auto;
		padding: 28px 20px 18px;
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) repeat(2, minmax(110px, 0.7fr)) auto;
		gap: 24px 32px;
		align-items: start;
	}
	/* Si Belang di pojok, duduk di garis bawah baris */
	.kucing {
		align-self: end;
		margin-bottom: -26px;
	}
	@media (max-width: 760px) {
		.dalam {
			grid-template-columns: 1fr 1fr;
		}
		.merek {
			grid-column: 1 / -1;
		}
		.kucing {
			grid-column: 1 / -1;
			justify-self: end;
		}
	}
	.merek {
		display: grid;
		gap: 8px;
		font-size: 14px;
	}
	.logo {
		text-decoration: none;
		justify-self: start;
	}
	/* di atas kertas, huruf tinta polos lebih jelas daripada huruf bergaris */
	.logo :global(.nama) {
		color: var(--tinta);
		text-shadow: none;
	}
	.logo :global(.aksen) {
		color: var(--merah-bata);
	}
	.redup {
		color: var(--coklat-teks);
	}
	nav {
		display: grid;
		gap: 8px;
		font-weight: 600;
		font-size: 14px;
	}
	h2 {
		font-size: 17px;
		color: var(--merah-bata);
		margin-bottom: 2px;
	}
	nav a {
		color: var(--tinta);
		text-decoration: none;
		justify-self: start;
	}
	nav a:hover,
	nav a:focus-visible {
		text-decoration: underline;
		text-decoration-color: var(--merah-bata);
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}
	.hak {
		max-width: 1040px;
		margin: 0 auto;
		padding: 12px 20px 22px;
		border-top: 2px dashed var(--garis-halus);
		font-size: 12px;
		color: var(--coklat-teks);
	}
</style>
