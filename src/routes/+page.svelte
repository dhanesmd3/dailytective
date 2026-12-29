<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { api } from '$lib/client/api';
	import { baca, KUNCI, tulis } from '$lib/client/lokal';
	import belang from '$lib/assets/antarmuka/belang.webp?url';
	import Bintang from '$lib/components/Bintang.svelte';
	import HitungMundur from '$lib/components/HitungMundur.svelte';
	import Ikon from '$lib/components/Ikon.svelte';
	import KakiSitus from '$lib/components/KakiSitus.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Onboarding from '$lib/components/Onboarding.svelte';
	import Potret from '$lib/components/Potret.svelte';
	import PengaturanModal from '$lib/components/PengaturanModal.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import StatistikModal from '$lib/components/StatistikModal.svelte';
	import { formatTanggal, namaHari } from '$lib/engine/waktu';
	import { gantiBahasa, pakaiT, type KunciTeks } from '$lib/i18n';
	import { labelJenis } from '$lib/teks';

	let { data } = $props();

	const t = pakaiT();
	let modal = $state<null | 'onboarding' | 'statistik' | 'pengaturan'>(null);
	let daftarPratinjau = $state<Awaited<ReturnType<typeof api.pratinjau>>['kasus']>([]);

	const q = $derived(page.url.search);
	const sesi = $derived(data.sesi);
	const st = $derived(data.statistik);

	onMount(async () => {
		if (!baca(KUNCI.onboarding, false)) modal = 'onboarding';
		if (data.pratinjau) daftarPratinjau = (await api.pratinjau()).kasus;
	});

	function selesaiOnboarding() {
		tulis(KUNCI.onboarding, true);
		modal = null;
	}

	// Data terstruktur untuk mesin pencari: situs + game gratis yang dimainkan di browser
	const jsonld = $derived([
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: 'Dailytective',
			url: `${data.situs}/`,
			inLanguage: ['id', 'en'],
			description: t('seo.beranda.desk')
		},
		{
			'@context': 'https://schema.org',
			'@type': 'VideoGame',
			name: 'Dailytective',
			url: `${data.situs}/`,
			image: `${data.situs}/og.png`,
			description: t('seo.beranda.desk'),
			genre: ['Puzzle', 'Detective', 'Mystery'],
			gamePlatform: 'Web browser',
			applicationCategory: 'Game',
			operatingSystem: 'Any',
			inLanguage: ['id', 'en'],
			isAccessibleForFree: true,
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' }
		}
	]);

	const TOKOH = ['benny', 'lia', 'hendra', 'dimas', 'sekar', 'sri', 'tono', 'joko', 'wati', 'raka'];
</script>

<Seo judul={t('seo.beranda.judul')} deskripsi={t('seo.beranda.desk')} {jsonld} />

<main>
	<header>
		<div class="atas">
			<Logo ukuran={50} />
			<div class="bahasa" role="group" aria-label="{t('atur.bahasa')} · Language">
				{#each [['id', 'ID'], ['en', 'EN']] as const as [kode, label] (kode)}
					<button aria-pressed={t.bahasa === kode} lang={kode} onclick={() => gantiBahasa(kode)}>{label}</button>
				{/each}
			</div>
		</div>
		<p class="tagline">{t('umum.tagline')}</p>
	</header>

	<div class="papan">
		{#if data.kasus}
			{@const k = data.kasus}
			<article class="kasus kartu">
				{#if k.adegan.gambar}
					<img class="foto" src="/adegan/{k.adegan.gambar}" alt={k.adegan.keterangan} width="1344" height="784" />
				{/if}
				<p class="meta">
					{t('umum.kasus_no', { id: k.id })} · {namaHari(k.tanggal, t.bahasa)}, {formatTanggal(k.tanggal, t.bahasa)} · <Bintang jumlah={k.kesulitan.bintang} />
				</p>
				<h1>{k.judul}</h1>
				<p class="jenis">{labelJenis(t, k.jenis).label}</p>
				<div class="tersangka" aria-label={t('beranda.tersangka')}>
					{#each k.pilihan.siapa as s (s.id)}
						<Potret id={s.id} ukuran={64} label={s.nama} />
					{/each}
				</div>
				{#if !sesi}
					<p>{t('beranda.menunggu', { kartu: k.kartu.length, maks: k.maks_tuduhan })}</p>
					<a class="tombol merah besar" href="/kasus{q}">{t('beranda.buka')}</a>
				{:else if sesi.status === 'berjalan'}
					<p>{t('beranda.berjalan', { k: sesi.kartu.length, t: sesi.tuduhan.length })}</p>
					<a class="tombol merah besar" href="/kasus{q}">{t('beranda.lanjutkan')}</a>
				{:else}
					<p class="selesai" class:menang={sesi.status === 'menang'}>
						{#if sesi.akhir?.jawaban || sesi.status === 'menang'}
							<span class="stempel">{sesi.status === 'menang' ? t('hasil.terpecahkan') : t('hasil.ditutup')}</span>
							{sesi.akhir ? t(`gelar.${sesi.akhir.kode_gelar}` as KunciTeks) : ''}
						{:else}
							<span class="stempel">{t('hasil.belum_terpecahkan')}</span>
						{/if}
					</p>
					{#if sesi.akhir?.bisa_ulang}
						<a class="tombol merah besar" href="/kasus{q}">{t('hasil.ulangi')}</a>
					{:else}
						<a class="tombol besar" href="/kasus{q}">{t('beranda.lihat_hasil')}</a>
					{/if}
				{/if}
			</article>
		{:else}
			<article class="kasus kartu kosong">
				<img src={belang} width="280" height="210" alt="" />
				<h1>{t('beranda.belum_ada')}</h1>
				<p>{t('beranda.tenang')}</p>
			</article>
		{/if}

		<aside class="samping">
			<div class="kotak">
				<span class="label redup">{t('beranda.berikutnya')}</span>
				<p class="besar"><HitungMundur berikutnya={data.berikutnya} serverTime={data.server_time} /></p>
				<p class="redup kecil">{t('beranda.jadwal')}</p>
			</div>
			<div class="kotak">
				<span class="label redup">{t('beranda.streak')}</span>
				<p class="besar streak"><span class:padam={!st.streak}><Ikon id="ui_api" ukuran={40} /></span> {st.streak} <span class="kecil redup">{t('beranda.streak_ket', { n: st.streak_terpanjang })}</span></p>
				<p class="redup kecil">{t('beranda.ringkas', { d: st.dimainkan, p: st.persen_menang })}</p>
			</div>
			<div class="tombol-baris">
				<button class="tombol krem kecil" onclick={() => (modal = 'statistik')}>{t('main.statistik')}</button>
				<button class="tombol krem kecil" onclick={() => (modal = 'onboarding')}>{t('main.cara_main')}</button>
				<button class="tombol krem kecil" onclick={() => (modal = 'pengaturan')}>{t('main.pengaturan')}</button>
			</div>
			{#if data.kasus}<img class="belang" src={belang} width="270" height="203" alt="" />{/if}
		</aside>
	</div>

	<section class="pemeran" aria-label={t('beranda.pemeran')}>
		<span class="label redup">{t('beranda.pemeran')}</span>
		<div class="deret">
			{#each TOKOH as tokoh (tokoh)}
				<Potret id={tokoh} ukuran={62} />
			{/each}
		</div>
	</section>

	{#if data.pratinjau}
		<section class="pratinjau">
			<h2>{t('beranda.pratinjau')}</h2>
			<p class="redup kecil">{t('beranda.pratinjau_ket', { tanggal: data.hari_ini })}</p>
			<ul>
				{#each daftarPratinjau as p (p.id)}
					<li class:aktif={p.tanggal === data.hari_ini}>
						<span class="tgl">{p.tanggal} · {namaHari(p.tanggal, t.bahasa)}</span>
						<span class="jdl">#{p.id} {p.judul}</span>
						<Bintang jumlah={p.bintang} />
						<span class="st">{p.status ?? t('beranda.belum_main')}</span>
						<a href="/?tanggal={p.tanggal}">{t('beranda.beranda')}</a>
						<a href="/kasus?tanggal={p.tanggal}">{t('beranda.main')}</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</main>

<KakiSitus />

{#if modal === 'onboarding'}
	<Onboarding selesai={selesaiOnboarding} />
{:else if modal === 'statistik'}
	<StatistikModal statistik={st} tutup={() => (modal = null)} />
{:else if modal === 'pengaturan'}
	<PengaturanModal tutup={() => (modal = null)} />
{/if}

<style>
	main {
		max-width: 1040px;
		margin: 0 auto;
		padding: 40px 20px 60px;
		display: grid;
		gap: 28px;
	}
	header {
		display: grid;
		gap: 8px;
	}
	.atas {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	.bahasa {
		display: inline-flex;
		background: rgba(30, 14, 6, 0.42);
		border: 3px solid var(--krem-redup);
		border-image: var(--bingkai-krem);
		border-radius: var(--sudut-kecil);
		overflow: hidden;
	}
	.bahasa button {
		background: transparent;
		border: none;
		color: var(--krem);
		font-weight: 700;
		font-size: 13px;
		padding: 6px 12px;
		min-height: 34px;
		cursor: pointer;
	}
	.bahasa button[aria-pressed='true'] {
		background: var(--krem);
		color: var(--tinta);
	}
	.tagline {
		color: var(--krem);
		font-size: 19px;
		text-shadow: 0 1px 3px rgba(20, 8, 2, 0.7);
	}
	.papan {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(240px, 1fr);
		gap: 22px;
		padding: 30px;
		/* taplak kotak-kotak Nenek digelar di atas meja */
		background: #d8452f var(--taplak) 50% 0 / 76px;
		border: var(--garis);
		border-image: var(--bingkai);
		border-radius: var(--sudut);
		box-shadow: inset 0 0 40px rgba(70, 20, 8, 0.35), var(--bayangan);
	}
	@media (max-width: 760px) {
		.papan {
			grid-template-columns: minmax(0, 1fr);
			padding: 16px;
		}
	}
	.kasus {
		padding: 22px 24px;
		display: grid;
		gap: 12px;
		align-content: start;
	}
	/* foto TKP: tepi putih, sedikit miring */
	.foto {
		width: 100%;
		height: auto;
		aspect-ratio: 2 / 1;
		object-fit: cover;
		background: var(--kertas-terang);
		border: 3px solid var(--tinta);
		border-image: var(--bingkai-kecil);
		border-radius: var(--sudut-kecil);
		padding: 7px;
		box-shadow: var(--bayangan-kecil);
		transform: rotate(-0.8deg);
	}
	.kosong {
		justify-items: center;
		align-content: center;
		text-align: center;
	}
	.kosong img {
		max-width: 70%;
		height: auto;
	}
	.meta {
		font-weight: 600;
		color: var(--coklat-teks);
		font-size: 14px;
	}
	h1 {
		font-size: 37px;
	}
	.jenis {
		font-family: var(--font-judul);
		color: var(--merah-bata);
		font-size: 17px;
	}
	.tersangka {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}
	.tombol.besar {
		font-size: 18px;
		padding: 14px 30px;
		justify-self: start;
	}
	.selesai {
		display: flex;
		align-items: center;
		gap: 16px;
		margin: 4px 0 10px;
		font-family: var(--font-judul);
		font-size: 18px;
	}
	.selesai .stempel {
		color: var(--merah-bata);
		font-size: 18px;
	}
	.selesai.menang .stempel {
		color: var(--hijau-sukses);
	}
	.samping {
		display: grid;
		gap: 14px;
		grid-template-rows: auto auto auto 1fr;
	}
	/* Si Belang ketiduran di sisa taplak */
	.belang {
		align-self: end;
		justify-self: center;
		max-width: 100%;
		height: auto;
		filter: drop-shadow(0 7px 0 rgba(60, 15, 6, 0.35));
	}
	@media (max-width: 760px) {
		.belang {
			display: none;
		}
		.kasus {
			padding: 16px;
		}
		h1 {
			font-size: 30px;
		}
	}
	/* catatan kecil di atas taplak */
	.kotak {
		background: #fde08c var(--kertas);
		background-blend-mode: multiply;
		color: var(--tinta);
		border: var(--garis);
		border-image: var(--bingkai);
		border-radius: var(--sudut);
		box-shadow: var(--bayangan-kecil);
		padding: 12px 16px;
		transform: rotate(0.8deg);
	}
	.kotak + .kotak {
		background-color: #c4e2f0;
		transform: rotate(-0.9deg);
	}
	.kotak :global(a) {
		color: var(--merah-bata);
	}
	.kotak .redup {
		color: var(--coklat-teks);
	}
	.streak {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.padam {
		filter: grayscale(1);
		opacity: 0.5;
	}
	.besar {
		font-size: 28px;
		font-family: var(--font-judul);
	}
	.kecil {
		font-size: 13px;
		font-family: var(--font-isi);
	}
	.tombol-baris {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.pemeran {
		display: grid;
		gap: 10px;
	}
	.deret {
		display: flex;
		gap: 12px;
		flex-wrap: wrap;
	}
	.pratinjau {
		border: 3px dashed var(--krem-redup);
		border-radius: 18px 12px 20px 13px / 13px 18px 12px 20px;
		background: rgba(30, 14, 6, 0.42);
		padding: 16px 18px;
	}
	.pratinjau h2 {
		font-size: 18px;
		margin-bottom: 4px;
	}
	.pratinjau ul {
		list-style: none;
		padding: 0;
		margin: 12px 0 0;
		display: grid;
		gap: 6px;
	}
	.pratinjau li {
		display: flex;
		gap: 12px;
		align-items: center;
		flex-wrap: wrap;
		font-size: 14px;
		padding: 6px 10px;
		border-radius: 8px;
		background: rgba(30, 14, 6, 0.4);
	}
	.pratinjau li.aktif {
		outline: 2px solid var(--mustard);
	}
	.tgl {
		font-variant-numeric: tabular-nums;
		color: var(--krem-redup);
		width: 170px;
	}
	.jdl {
		font-weight: 700;
		flex: 1;
	}
	.st {
		font-size: 12px;
		color: var(--krem-redup);
		width: 80px;
	}
</style>
