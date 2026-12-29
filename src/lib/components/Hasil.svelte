<!--
	Layar hasil, tampil di atas papan kasus (satu halaman). Menang / ditutup: jawaban, komentar Nenek,
	matriks skor, jalur kartu tercepat, alur logika, grid lengkap. Gagal: ulangi atau buka jawaban.
-->
<script lang="ts">
	import { teksShare, type HasilAkhir, type KartuTerbuka, type KasusPublik, type StatistikPribadi } from '$lib/engine/permainan';
	import type { BagianTuduhan, Tuduhan } from '$lib/engine/types';
	import { formatDurasi } from '$lib/engine/waktu';
	import { pakaiT, type KunciTeks } from '$lib/i18n';
	import { labelKategori, umpanBalik } from '$lib/teks';
	import HitungMundur from './HitungMundur.svelte';
	import Ikon from './Ikon.svelte';
	import Konfirmasi from './Konfirmasi.svelte';
	import MatriksSkor from './MatriksSkor.svelte';
	import Potret from './Potret.svelte';

	let {
		kasus,
		akhir,
		terbuka,
		tuduhan,
		statistik,
		berikutnya,
		serverTime,
		bukaStatistik,
		ulangi,
		bukaJawaban,
		sibuk = false
	}: {
		kasus: KasusPublik;
		akhir: HasilAkhir;
		terbuka: KartuTerbuka[];
		tuduhan: Tuduhan[];
		statistik: StatistikPribadi;
		berikutnya: string;
		serverTime: string;
		bukaStatistik: () => void;
		ulangi: () => void;
		bukaJawaban: () => void;
		sibuk?: boolean;
	} = $props();

	const t = pakaiT();
	/** null kalau pemain gagal dan belum memilih membuka jawaban (server memang tidak mengirimnya). */
	const jawaban = $derived(akhir.jawaban);
	const nama = (b: BagianTuduhan, id: string | undefined): string => {
		if (b === 'palsu') {
			const i = kasus.clue_awal.findIndex((c) => c.id === id);
			return i >= 0 ? t('clue.awal_n', { n: i + 1 }) : '?';
		}
		return (kasus.pilihan[b] as { id: string; nama: string }[] | undefined)?.find((p) => p.id === id)?.nama ?? '?';
	};
	const dibuka = $derived(new Set(terbuka.map((k) => k.id)));

	/** Label clue untuk chip di penjelasan: "Clue 2" atau judul kartu. */
	function labelBukti(id: string): { teks: string; dibuka: boolean } {
		const i = kasus.clue_awal.findIndex((c) => c.id === id);
		if (i >= 0) return { teks: t('clue.awal_n', { n: i + 1 }), dibuka: true };
		const k = jawaban?.semua_kartu.find((x) => x.id === id);
		return { teks: k?.judul ?? id, dibuka: dibuka.has(id) };
	}

	const kartuPertama = $derived(akhir.pertama?.kartu ?? terbuka.length);
	const posisi = $derived(
		akhir.menang && akhir.percobaan === 1 ? { kartu: terbuka.length, tebakan: tuduhan.length } : null
	);

	let tanyaBuka = $state(false);
	let pesanSalin = $state('');
	// Teks share selalu menceritakan percobaan pertama; menang di percobaan ulang jadi baris tambahan.
	const teks = $derived(
		teksShare({
			id: kasus.id,
			bintang: kasus.kesulitan.bintang,
			totalKartu: kasus.kartu.length,
			kartuDibuka: kartuPertama,
			tuduhanBenar: akhir.pertama?.tuduhan_benar ?? tuduhan.map((tu) => tu.benar === kasus.bagian.length),
			maksTuduhan: kasus.maks_tuduhan,
			menang: akhir.pertama?.menang ?? akhir.menang,
			durasiDetik: akhir.pertama?.durasi_detik ?? akhir.durasi_detik,
			streak: statistik.streak,
			situs: typeof location === 'undefined' ? 'dailytective.com' : location.host,
			terpecahkanUlang: akhir.pertama && akhir.menang ? akhir.percobaan : undefined,
			label: {
				kartu: (a, b) => t('share.kartu', { a, b }),
				tebakan: (n) => t('share.tebakan', { n }),
				ditutup: t('share.ditutup'),
				ulang: (n) => t('share.ulang', { n })
			}
		})
	);

	async function bagikan() {
		try {
			await navigator.clipboard.writeText(teks);
			pesanSalin = t('hasil.disalin');
		} catch {
			pesanSalin = t('hasil.gagal_salin');
		}
	}
</script>

<div class="hasil">
	<div class="status" class:menang={akhir.menang}>
		<span class="stempel">
			{akhir.menang ? t('hasil.terpecahkan') : jawaban ? t('hasil.ditutup') : t('hasil.belum_terpecahkan')}
		</span>
		<p class="gelar">
			{#if akhir.menang || jawaban}{t(`gelar.${akhir.kode_gelar}` as KunciTeks)}{/if}
			{#if akhir.percobaan > 1}<span class="percobaan">{t('hasil.percobaan_ke', { n: akhir.percobaan })}</span>{/if}
		</p>
	</div>

	<div class="kolom">
		<div class="kiri">
			{#if !jawaban}
				<div class="gagal kartu">
					<h2>{t('hasil.gagal_judul')}</h2>
					<p>{t('hasil.gagal_ket')}</p>
					<h3>{t('hasil.tuduhanmu')}</h3>
					<ol class="tuduhanmu">
						{#each tuduhan as tu, i (i)}
							<li>
								<span>{kasus.bagian.map((b) => nama(b, tu[b])).join(' · ')}</span>
								<span class="chip">{umpanBalik(t, tu.benar, kasus.bagian.length)}</span>
							</li>
						{/each}
					</ol>
					<div class="aksi-gagal">
						{#if akhir.bisa_ulang}
							<button class="tombol merah besar" onclick={ulangi} disabled={sibuk}>{t('hasil.ulangi')}</button>
						{/if}
						<button class="tombol krem kecil" onclick={() => (tanyaBuka = true)} disabled={sibuk}>{t('hasil.buka_jawaban')}</button>
					</div>
				</div>
			{:else}
				<div class="jawaban kartu">
					<h2>{t('hasil.jawaban')}</h2>
					<div class="bagian-bagian" style:--n={kasus.bagian.length}>
						{#each kasus.bagian as b (b)}
							{@const id = jawaban.solusi[b]}
							<div class="bagian">
								{#if b === 'siapa'}
									<Potret id={id ?? ''} ukuran={88} ekspresi="tertangkap" />
								{:else if b === 'pakai' || b === 'dimana'}
									<span class="lingkar"><Ikon id={id ?? ''} ukuran={58} /></span>
								{:else}
									<span class="lingkar tanya"><Ikon id={b === 'palsu' ? 'ui_palsu' : (id ?? '')} ukuran={60} /></span>
								{/if}
								<span class="label">{b === 'siapa' ? t('hasil.pelaku') : labelKategori(t, b)}</span>
								<strong>{nama(b, id)}</strong>
							</div>
						{/each}
					</div>
					{#if jawaban.solusi.palsu}
						<p class="palsu">
							<strong>{t('hasil.palsu')}:</strong>
							"{kasus.clue_awal.find((c) => c.id === jawaban.solusi.palsu)?.teks}"
						</p>
					{/if}
					<blockquote>
						<Potret id="nenek" ukuran={52} />
						<p>"{jawaban.komentar_nenek}"</p>
					</blockquote>
				</div>

				<div class="penjelasan kartu">
					<h2>{t('hasil.alur')}</h2>
					<ol>
						{#each jawaban.penjelasan as l, i (i)}
							<li>
								<p>{l.teks}</p>
								<span class="bukti">
									{#each l.bukti as b (b)}
										{@const lb = labelBukti(b)}
										<span class="chip" class:belum={!lb.dibuka}>{lb.teks}</span>
									{/each}
								</span>
							</li>
						{/each}
					</ol>

					<h3>{t('hasil.grid_lengkap')}</h3>
					<div class="tabel-grid">
						<table>
							<thead>
								<tr>
									{#each kasus.bagian.filter((b) => b !== 'palsu') as b (b)}<th scope="col">{labelKategori(t, b)}</th>{/each}
								</tr>
							</thead>
							<tbody>
								{#each kasus.pilihan.siapa as s (s.id)}
									{@const p = jawaban.penugasan[s.id]}
									<tr class:pelaku={s.id === jawaban.solusi.siapa}>
										<th scope="row"><span class="orang"><Potret id={s.id} ukuran={26} />{s.nama}</span></th>
										<td>{nama('pakai', p?.pakai)}</td>
										<td>{nama('dimana', p?.dimana)}</td>
										{#if kasus.bagian.includes('kenapa')}<td>{nama('kenapa', p?.kenapa)}</td>{/if}
									</tr>
								{/each}
							</tbody>
						</table>
					</div>

					<details>
						<summary>{t('hasil.semua_kartu', { n: jawaban.semua_kartu.length })}</summary>
						<ul>
							{#each jawaban.semua_kartu as k (k.id)}
								<li class:belum={!dibuka.has(k.id)}>
									<strong>{k.judul}</strong>{#if !dibuka.has(k.id)} <em>({t('hasil.kartu_belum')})</em>{/if}: {k.teks}
								</li>
							{/each}
						</ul>
					</details>
				</div>
			{/if}
		</div>

		<div class="kanan">
			<div class="statistik kartu">
				<h2>{t('umum.kasus_no', { id: kasus.id })}</h2>
				<dl>
					<div><dt>{t('hasil.kartu')}</dt><dd>{terbuka.length}<small>/{kasus.kartu.length}</small></dd></div>
					<div><dt>{t('hasil.tebakan')}</dt><dd>{akhir.menang ? t('hasil.tebakan_ke', { n: tuduhan.length }) : t('hasil.gagal')}</dd></div>
					<div><dt>{t('hasil.waktu')}</dt><dd>{formatDurasi(akhir.durasi_detik)}</dd></div>
				</dl>
				<div class="streak">
					<span class="api" class:padam={!statistik.streak}><Ikon id="ui_api" ukuran={46} /></span>
					<div>
						<strong>{statistik.streak}</strong> {t('hasil.berturut')}
						<span class="redup-krem">{t('hasil.terpanjang', { n: statistik.streak_terpanjang })}</span>
					</div>
				</div>
				<button class="tombol krem kecil" onclick={bukaStatistik}>{t('hasil.statistik_lengkap')}</button>
			</div>

			{#if jawaban}
				<div class="skor kartu">
					<h2>{t('skor.judul')}</h2>
					<p class="ket">{t('skor.ket', { min: jawaban.kartu_minimum })}</p>
					<MatriksSkor totalKartu={kasus.kartu.length} kartuMinimum={jawaban.kartu_minimum} {posisi} />
					<h3>{t('hasil.jalur')}</h3>
					{#if jawaban.jalur_terpendek.length}
						<p class="ket">{t('hasil.jalur_ket', { n: jawaban.jalur_terpendek.length })}</p>
						<span class="bukti">
							{#each jawaban.jalur_terpendek as id (id)}
								{@const lb = labelBukti(id)}
								<span class="chip" class:belum={!lb.dibuka}>{lb.teks}</span>
							{/each}
						</span>
					{:else}
						<p class="ket">{t('hasil.jalur_nol')}</p>
					{/if}
				</div>
			{/if}

			<div class="share kartu">
				<h2>{t('hasil.bagikan')}</h2>
				<pre aria-label={t('hasil.teks_share_aria')}>{teks}</pre>
				<button class="tombol" onclick={bagikan}>{t('hasil.salin')}</button>
				<p class="pesan" aria-live="polite">{pesanSalin || t('hasil.jangan_spoiler')}</p>
			</div>

			<div class="berikut">
				<span class="label">{t('hasil.berikutnya')}</span>
				<HitungMundur {berikutnya} {serverTime} />
			</div>
		</div>
	</div>
</div>

{#if tanyaBuka}
	<Konfirmasi
		judul={t('hasil.buka_judul')}
		pesan={t('hasil.buka_konfirmasi')}
		labelYa={t('hasil.buka_ya')}
		batal={() => (tanyaBuka = false)}
		ya={() => {
			tanyaBuka = false;
			bukaJawaban();
		}}
	/>
{/if}

<style>
	.hasil {
		display: grid;
		gap: 14px;
	}
	.kolom {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr);
		gap: 18px;
		align-items: start;
	}
	@media (max-width: 900px) {
		.kolom {
			grid-template-columns: 1fr;
		}
	}
	.kiri,
	.kanan {
		display: grid;
		gap: 14px;
	}
	.kartu {
		padding: 16px 18px;
	}
	.kartu h2 {
		font-size: 22px;
		margin-bottom: 10px;
	}
	.kartu h3 {
		font-size: 17px;
		margin: 14px 0 6px;
	}
	.status {
		display: flex;
		align-items: center;
		gap: 22px;
		padding: 4px;
		color: #ff9a84;
		flex-wrap: wrap;
	}
	.status.menang {
		color: #9be0ac;
	}
	.status .stempel {
		font-size: 28px;
		animation: hentak 600ms cubic-bezier(0.3, 1.6, 0.5, 1);
		background: rgba(30, 14, 6, 0.4);
	}
	.gelar {
		font-family: var(--font-judul);
		font-size: 22px;
		color: var(--krem);
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	.percobaan {
		font-family: var(--font-isi);
		font-size: 13px;
		font-weight: 700;
		color: var(--tinta);
		background: var(--mustard);
		border: 2px solid var(--tinta);
		border-radius: 12px 9px 13px 8px / 9px 12px 8px 13px;
		padding: 2px 10px;
	}
	.gagal {
		display: grid;
		gap: 10px;
	}
	.gagal h2 {
		margin-bottom: 0;
	}
	.tuduhanmu {
		margin: 0;
		padding-left: 22px;
		display: grid;
		gap: 6px;
	}
	.tuduhanmu li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 6px 10px;
		font-weight: 600;
	}
	.aksi-gagal {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		margin-top: 6px;
	}
	.tombol.besar {
		font-size: 18px;
		padding: 12px 26px;
	}
	.bagian-bagian {
		display: grid;
		grid-template-columns: repeat(var(--n), 1fr);
		gap: 10px;
		text-align: center;
	}
	@media (max-width: 560px) {
		.bagian-bagian {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	.bagian {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}
	.bagian .label {
		color: var(--coklat-teks);
		font-size: 12px;
		margin-top: 4px;
	}
	.lingkar {
		width: 88px;
		height: 88px;
		display: grid;
		place-items: center;
		background: var(--kertas-terang) var(--kertas);
		background-blend-mode: multiply;
		border: 3px solid var(--tinta);
		border-radius: 49% 51% 48% 52% / 52% 48% 51% 49%;
	}
	.tanya {
		background-color: #f3cf73;
	}
	.palsu {
		margin-top: 12px;
		background: rgba(178, 58, 42, 0.12);
		border: 2px dashed var(--merah-bata);
		border-radius: 12px 8px 14px 9px / 9px 13px 8px 12px;
		padding: 8px 10px;
		font-size: 14px;
	}
	blockquote {
		display: flex;
		gap: 12px;
		align-items: center;
		margin: 14px 0 0;
		background: var(--kertas-terang);
		border: var(--garis);
		border-image: var(--bingkai-kecil);
		border-radius: var(--sudut-kecil);
		padding: 10px 12px;
		font-style: italic;
		font-weight: 500;
	}
	.penjelasan ol {
		margin: 0;
		padding-left: 22px;
		display: grid;
		gap: 10px;
	}
	.penjelasan li p {
		font-weight: 500;
	}
	.bukti {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		margin-top: 4px;
	}
	.chip {
		font-size: 12px;
		font-weight: 700;
		background: var(--mustard) var(--sapuan);
		background-blend-mode: multiply;
		border: 2px solid var(--tinta);
		border-radius: 11px 8px 12px 7px / 8px 11px 7px 12px;
		padding: 1px 9px;
	}
	.chip.belum {
		background: transparent;
		border-style: dashed;
		color: var(--coklat-teks);
	}
	.tabel-grid {
		overflow-x: auto;
	}
	.tabel-grid table {
		width: 100%;
		border-collapse: collapse;
		font-size: 13px;
	}
	.tabel-grid th,
	.tabel-grid td {
		text-align: left;
		padding: 5px 8px;
		border-bottom: 1px solid var(--garis-halus);
	}
	.tabel-grid thead th {
		font-size: 12px;
		color: var(--coklat-teks);
	}
	.tabel-grid tr.pelaku {
		background: rgba(236, 174, 48, 0.35);
		font-weight: 700;
	}
	.orang {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	details {
		margin-top: 14px;
		font-size: 14px;
	}
	summary {
		cursor: pointer;
		font-weight: 700;
	}
	details ul {
		margin: 8px 0 0;
		padding-left: 18px;
		display: grid;
		gap: 4px;
	}
	details li.belum {
		color: var(--coklat-teks);
	}
	.ket {
		font-size: 13px;
		color: var(--coklat-teks);
		margin-bottom: 8px;
	}
	dl {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		margin: 0 0 12px;
	}
	dl div {
		background: var(--kertas-terang);
		border: var(--garis);
		border-image: var(--bingkai-kecil);
		border-radius: var(--sudut-kecil);
		text-align: center;
		padding: 6px;
	}
	dt {
		font-size: 12px;
		color: var(--coklat-teks);
		font-weight: 600;
	}
	dd {
		margin: 0;
		font-family: var(--font-judul);
		font-size: 22px;
	}
	dd small {
		font-size: 13px;
		color: var(--coklat-teks);
	}
	.streak {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 12px;
	}
	.api.padam {
		filter: grayscale(1);
		opacity: 0.5;
	}
	.streak strong {
		font-family: var(--font-judul);
		font-size: 22px;
	}
	.redup-krem {
		display: block;
		font-size: 12px;
		color: var(--coklat-teks);
	}
	pre {
		background: var(--kertas-terang);
		border: 2px dashed var(--tinta);
		border-radius: 12px 8px 14px 9px / 9px 13px 8px 12px;
		padding: 10px 12px;
		font-family: var(--font-isi);
		font-size: 14px;
		white-space: pre-wrap;
		margin: 0 0 12px;
	}
	.pesan {
		font-size: 13px;
		color: var(--coklat-teks);
		margin-top: 8px;
	}
	.berikut {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		font-size: 22px;
		color: var(--krem);
		padding: 0 4px;
	}
	.berikut .label {
		font-size: 13px;
		color: var(--krem-redup);
	}
	@keyframes hentak {
		from {
			transform: rotate(-8deg) scale(2.2);
			opacity: 0;
		}
	}
</style>
