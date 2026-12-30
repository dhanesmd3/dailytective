<!--
	Satu kasus dalam satu halaman (dokumen 09 bagian 2): kartu ilustrasi + cerita, clue awal + kartu tertutup,
	tersangka & barang bukti, papan tersangka, dan form tuduhan. Setelah selesai, layar hasil tampil di atas papan.
	Semua aturan (kartu, tuduhan, solusi) diputuskan server; komponen ini hanya menampilkan.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import { api, pesanGalat } from '$lib/client/api';
	import { baca, KUNCI, tulis } from '$lib/client/lokal';
	import { bunyi } from '$lib/client/suara';
	import type { HasilAkhir, KartuTerbuka, KasusPublik, StatistikPribadi } from '$lib/engine/permainan';
	import type { Kombinasi, StatusSesi, Tuduhan } from '$lib/engine/types';
	import type { DataHariIni } from '$lib/server/layanan';
	import { pakaiT } from '$lib/i18n';
	import { catatanKosong, type Catatan } from '$lib/papan';
	import DaftarPilihan from './DaftarPilihan.svelte';
	import FormTuduhan from './FormTuduhan.svelte';
	import Hasil from './Hasil.svelte';
	import KartuAdegan from './KartuAdegan.svelte';
	import Konfirmasi from './Konfirmasi.svelte';
	import Logo from './Logo.svelte';
	import Onboarding from './Onboarding.svelte';
	import PanelClue from './PanelClue.svelte';
	import PapanTersangka from './PapanTersangka.svelte';
	import PengaturanModal from './PengaturanModal.svelte';
	import StatistikModal from './StatistikModal.svelte';

	let { data, kasus: kasusProp }: { data: DataHariIni; kasus: KasusPublik } = $props();

	const t = pakaiT();

	// Komponen ini di-{#key} per tanggal dan bahasa, jadi cukup memakai nilai awal dari server;
	// setelah itu state diperbarui dari respons API.
	const kasus = untrack(() => kasusProp);
	const awal = untrack(() => data.sesi);
	let terbuka = $state<KartuTerbuka[]>(awal?.kartu ?? []);
	let tuduhan = $state<Tuduhan[]>(awal?.tuduhan ?? []);
	let status = $state<StatusSesi | null>(awal?.status ?? null);
	let akhir = $state<HasilAkhir | null>(awal?.akhir ?? null);
	let statistik = $state<StatistikPribadi>(untrack(() => data.statistik));
	let percobaan = $state(awal?.percobaan ?? 1);
	let catatan = $state.raw<Catatan>(catatanKosong());

	let modal = $state<null | 'statistik' | 'onboarding' | 'pengaturan' | 'reset'>(null);
	let lembarClue = $state(false);
	let sibukKartu = $state<string | null>(null);
	let sibukTuduh = $state(false);
	let sibukHasil = $state(false);
	let pesan = $state('');

	const q = page.url.search;
	const berjalan = $derived(status === null || status === 'berjalan');

	let siap = $state(false);
	onMount(() => {
		catatan = baca(KUNCI.papan(kasus.tanggal), catatanKosong());
		if (!baca(KUNCI.onboarding, false)) modal = 'onboarding';
		else if (status === null) mulai();
		siap = true;
	});
	$effect(() => {
		if (siap) tulis(KUNCI.papan(kasus.tanggal), catatan);
	});
	$effect(() => {
		if (siap) tulis(KUNCI.statistik, statistik);
	});

	let timerPesan: ReturnType<typeof setTimeout>;
	function tampilkanPesan(p: string) {
		pesan = p;
		clearTimeout(timerPesan);
		timerPesan = setTimeout(() => (pesan = ''), 3500);
	}

	function selesaiOnboarding() {
		tulis(KUNCI.onboarding, true);
		modal = null;
		if (status === null) mulai();
	}

	/** Waktu main dihitung sejak papan pertama kali terbuka (setelah onboarding). */
	async function mulai() {
		try {
			const r = await api.mulai(kasus.id);
			status = r.sesi.status;
		} catch (e) {
			tampilkanPesan(pesanGalat(t, e));
		}
	}

	async function buka(id: string) {
		if (terbuka.some((k) => k.id === id) || !berjalan) return;
		sibukKartu = id;
		try {
			const r = await api.buka(kasus.id, id);
			terbuka = [...terbuka, r.kartu];
			status ??= 'berjalan';
			bunyi('bukti');
		} catch (e) {
			tampilkanPesan(pesanGalat(t, e));
		} finally {
			sibukKartu = null;
		}
	}

	async function tuduh(k: Partial<Kombinasi>) {
		sibukTuduh = true;
		try {
			const r = await api.tuduh(kasus.id, k);
			tuduhan = r.tuduhan;
			status ??= 'berjalan';
			bunyi(r.benar === r.dari ? 'menang' : 'salah');
			if (r.selesai && r.akhir) {
				akhir = r.akhir;
				status = r.akhir.menang ? 'menang' : 'kalah';
				if (r.statistik) statistik = r.statistik;
				window.scrollTo({ top: 0, behavior: 'smooth' });
			}
		} catch (e) {
			tampilkanPesan(pesanGalat(t, e));
		} finally {
			sibukTuduh = false;
		}
	}

	/** Setelah gagal: 3 kesempatan baru. Kartu yang sudah terbuka dan catatan papan tetap. */
	async function ulangiKasus() {
		sibukHasil = true;
		try {
			const r = await api.ulangi(kasus.id);
			terbuka = r.sesi.kartu;
			tuduhan = r.sesi.tuduhan;
			status = r.sesi.status;
			percobaan = r.sesi.percobaan;
			akhir = null;
		} catch (e) {
			tampilkanPesan(pesanGalat(t, e));
		} finally {
			sibukHasil = false;
		}
	}

	async function bukaJawabanKasus() {
		sibukHasil = true;
		try {
			const r = await api.bukaJawaban(kasus.id);
			akhir = r.sesi.akhir;
		} catch (e) {
			tampilkanPesan(pesanGalat(t, e));
		} finally {
			sibukHasil = false;
		}
	}

	async function resetSesi() {
		modal = null;
		await api.resetSesi(kasus.id);
		tulis(KUNCI.papan(kasus.tanggal), catatanKosong());
		location.reload();
	}
</script>

<div class="halaman">
	<header>
		<a href="/{q}" class="beranda" aria-label={t('umum.beranda_aria')}><Logo ukuran={25} /></a>
		<div class="meta">
			<span class="nomor">{t('umum.kasus_no', { id: kasus.id })}</span>
			<strong class="judul">{kasus.judul}</strong>
			{#if percobaan > 1}<span class="percobaan">{t('hasil.percobaan_ke', { n: percobaan })}</span>{/if}
		</div>
		<nav>
			{#if data.pratinjau}
				<span class="pratinjau" title={t('main.pratinjau_ket')}>{t('main.pratinjau', { tanggal: kasus.tanggal })}</span>
				<button class="tombol-teks" onclick={() => (modal = 'reset')}>{t('main.ulangi')}</button>
			{/if}
			<button class="tombol-teks" onclick={() => (modal = 'onboarding')}>{t('main.cara_main')}</button>
			<button class="tombol-teks" onclick={() => (modal = 'statistik')}>{t('main.statistik')}</button>
			<button class="tombol-teks" onclick={() => (modal = 'pengaturan')}>{t('main.pengaturan')}</button>
		</nav>
	</header>

	{#if akhir}
		<section class="bagian-hasil">
			<Hasil
				{kasus}
				{akhir}
				{terbuka}
				{tuduhan}
				{statistik}
				berikutnya={data.berikutnya}
				serverTime={data.server_time}
				bukaStatistik={() => (modal = 'statistik')}
				ulangi={ulangiKasus}
				bukaJawaban={bukaJawabanKasus}
				sibuk={sibukHasil}
			/>
		</section>
	{/if}

	<main class="papan">
		<div class="adegan"><KartuAdegan {kasus} /></div>
		<div class="clue" id="panel-clue">
			<PanelClue {kasus} {terbuka} bisaBuka={berjalan} sibuk={sibukKartu} onbuka={buka} />
		</div>
		<div class="pilihan"><DaftarPilihan {kasus} /></div>
		<div class="kanan">
			<div class="tempel">
				<section class="kartu papan-kartu" aria-labelledby="judul-papan">
					<h2 id="judul-papan">{t('slot.judul')}</h2>
					<PapanTersangka {kasus} bind:catatan />
				</section>
				{#if berjalan}
					<FormTuduhan {kasus} {tuduhan} {catatan} sibuk={sibukTuduh} ontuduh={tuduh} />
				{/if}
			</div>
		</div>
	</main>

	{#if berjalan}
		<button class="tombol buka-lembar" aria-expanded={lembarClue} aria-controls="lembar-clue" onclick={() => (lembarClue = !lembarClue)}>
			{t('papan.lihat_clue')} <span class="jumlah">{kasus.clue_awal.length + terbuka.length}</span>
		</button>
	{/if}
	{#if lembarClue}
		<button class="tirai" aria-label={t('umum.tutup')} onclick={() => (lembarClue = false)}></button>
		<div class="lembar kartu" id="lembar-clue" role="dialog" aria-label={t('papan.lembar_judul')}>
			<div class="kepala-lembar">
				<h2>{t('papan.lembar_judul')}</h2>
				<button class="tombol krem kecil" onclick={() => (lembarClue = false)}>{t('umum.tutup')}</button>
			</div>
			{#if kasus.ada_palsu}<p class="palsu">{t('clue.palsu_ket')}</p>{/if}
			<ol>
				{#each kasus.clue_awal as c, i (c.id)}
					<li><strong>{t('clue.awal_n', { n: i + 1 })}.</strong> {c.teks}</li>
				{/each}
				{#each terbuka as k (k.id)}
					<li class="dari-kartu"><strong>{k.judul}.</strong> {k.teks}</li>
				{/each}
			</ol>
		</div>
	{/if}
</div>

{#if modal === 'onboarding'}
	<Onboarding selesai={selesaiOnboarding} />
{:else if modal === 'statistik'}
	<StatistikModal {statistik} tutup={() => (modal = null)} />
{:else if modal === 'pengaturan'}
	<PengaturanModal tutup={() => (modal = null)} />
{:else if modal === 'reset'}
	<Konfirmasi
		judul={t('main.ulangi')}
		pesan={t('main.ulangi_konfirmasi')}
		labelYa={t('main.ulangi')}
		ya={resetSesi}
		batal={() => (modal = null)}
	/>
{/if}

{#if pesan}
	<div class="toast" role="status">{pesan}</div>
{/if}

<style>
	.halaman {
		max-width: 1440px;
		margin: 0 auto;
		padding: 12px 20px 40px;
	}
	header {
		display: flex;
		align-items: center;
		gap: 18px;
		flex-wrap: wrap;
		padding-bottom: 12px;
		border-bottom: 3px solid var(--kayu-garis);
		margin-bottom: 14px;
	}
	.beranda {
		text-decoration: none;
	}
	.meta {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		flex: 1;
		font-size: 14px;
		font-weight: 600;
	}
	.nomor {
		font-family: var(--font-judul);
		color: var(--mustard);
		font-size: 16px;
	}
	.judul {
		font-family: var(--font-judul);
		font-weight: 400;
		font-size: 21px;
		line-height: 1.15;
		text-shadow: 0 2px 0 rgba(20, 8, 2, 0.55);
	}
	.percobaan {
		font-size: 12px;
		font-weight: 700;
		color: var(--tinta);
		background: var(--mustard);
		border-radius: 11px 8px 12px 7px / 8px 11px 7px 12px;
		padding: 2px 9px;
	}
	nav {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		align-items: center;
	}
	.pratinjau {
		font-size: 12px;
		font-weight: 700;
		background: var(--biru-malam);
		border: 2px solid var(--krem-redup);
		border-radius: 9px 6px 10px 5px / 6px 9px 5px 10px;
		padding: 3px 8px;
	}
	.bagian-hasil {
		margin-bottom: 22px;
		padding-bottom: 22px;
		border-bottom: 3px dashed var(--kayu-garis);
	}

	/* Papan: desktop dua kolom (kanan menempel saat di-scroll), HP satu kolom berurutan. */
	.papan {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(380px, 1fr);
		grid-template-areas:
			'adegan kanan'
			'clue kanan'
			'pilihan kanan';
		grid-template-rows: auto auto 1fr;
		gap: 16px 20px;
		align-items: start;
	}
	.adegan {
		grid-area: adegan;
	}
	.clue {
		grid-area: clue;
	}
	.pilihan {
		grid-area: pilihan;
	}
	.kanan {
		grid-area: kanan;
		align-self: stretch;
	}
	.tempel {
		position: sticky;
		top: 12px;
		display: grid;
		gap: 16px;
		/* papan Minggu + form bisa lebih tinggi dari layar: gulir di dalam kolom kanan */
		max-height: calc(100vh - 24px);
		overflow-y: auto;
		/* ruang untuk bayangan dan garis tinta yang keluar sedikit dari kotaknya */
		padding: 3px 4px 10px;
		margin-inline: -4px;
	}
	.papan-kartu {
		padding: 14px 16px 16px;
		display: grid;
		gap: 8px;
	}
	.papan-kartu h2 {
		font-size: 21px;
	}
	.buka-lembar,
	.tirai,
	.lembar {
		display: none;
	}
	@media (max-width: 1023px) {
		.papan {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 14px;
		}
		.kanan,
		.tempel {
			display: contents;
		}
		.adegan {
			order: 1;
		}
		.pilihan {
			order: 2;
		}
		.clue {
			order: 3;
		}
		.papan-kartu {
			order: 4;
		}
		.tempel > :global(.form) {
			order: 5;
		}
		.buka-lembar {
			display: inline-flex;
			position: fixed;
			right: 14px;
			bottom: 14px;
			z-index: 30;
		}
		.jumlah {
			background: var(--tinta);
			color: var(--krem);
			border-radius: 9px 7px 10px 6px / 7px 9px 6px 10px;
			padding: 0 7px;
			font-size: 12px;
		}
		.tirai {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 39;
			background: rgba(24, 11, 4, 0.55);
			border: none;
		}
		.lembar {
			display: grid;
			gap: 8px;
			position: fixed;
			left: 8px;
			right: 8px;
			bottom: 0;
			max-height: 60vh;
			overflow-y: auto;
			z-index: 40;
			padding: 14px 16px 20px;
			margin-bottom: -6px;
		}
		.kepala-lembar {
			display: flex;
			justify-content: space-between;
			align-items: center;
		}
		.lembar h2 {
			font-size: 17px;
		}
		.lembar ol {
			margin: 0;
			padding-left: 18px;
			display: grid;
			gap: 6px;
			font-size: 14px;
		}
		.lembar .dari-kartu::marker {
			color: var(--biru-malam);
		}
		.lembar .palsu {
			font-size: 12px;
			font-weight: 700;
			color: var(--merah-bata);
		}
	}
	@media (max-width: 640px) {
		.papan-kartu {
			padding-inline: 8px;
		}
		.halaman {
			padding: 10px 10px 80px;
		}
		header {
			gap: 10px;
		}
		.meta {
			flex-basis: 100%;
		}
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: 22px;
		transform: translateX(-50%);
		background: var(--kertas-terang) var(--kertas);
		color: var(--tinta);
		border: var(--garis);
		border-image: var(--bingkai-kecil);
		border-radius: var(--sudut-kecil);
		padding: 10px 18px;
		font-weight: 600;
		z-index: 60;
		box-shadow: var(--bayangan);
	}
</style>
