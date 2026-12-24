<script lang="ts">
	import { pakaiT, type KunciTeks } from '$lib/i18n';
	import Ikon from './Ikon.svelte';
	import MatriksSkor from './MatriksSkor.svelte';
	import Modal from './Modal.svelte';
	import Potret from './Potret.svelte';
	import Adegan from './ruang/Adegan.svelte';

	let { selesai }: { selesai: () => void } = $props();
	const t = pakaiT();
	const JUMLAH = 4;
	let langkah = $state(0);
	const judul = $derived(t(`ob.${langkah + 1}.judul` as KunciTeks));
	const isi = $derived(t(`ob.${langkah + 1}.isi` as KunciTeks));

	// Grid contoh untuk langkah 2: Dimas ● kantong kresek, sisa baris & kolom ✗.
	const ORANG = ['dimas', 'sri', 'raka'];
	const BARANG = ['kantong_kresek', 'sarung', 'tas_belanja'];
	const contoh = (o: number, b: number) => (o === 0 && b === 0 ? 'v' : o === 0 || b === 0 ? 'x' : '');
</script>

<Modal judul={t('ob.judul')} tutup={selesai} labelTutup={t('umum.tutup')} lebar={560}>
	<div class="peraga" aria-hidden="true">
		{#if langkah === 0}
			<div class="gambar"><Adegan id="ruang_tamu" state={{ waktu: 'malam', tambah: ['bekas_toples'], belang: 'sofa' }} /></div>
		{:else if langkah === 1}
			<table class="mini">
				<thead>
					<tr><th></th>{#each BARANG as b (b)}<th><Ikon id={b} ukuran={26} /></th>{/each}</tr>
				</thead>
				<tbody>
					{#each ORANG as o, i (o)}
						<tr>
							<th><Potret id={o} ukuran={30} /></th>
							{#each BARANG as b, j (b)}
								{@const v = contoh(i, j)}
								<td class:x={v === 'x'} class:v={v === 'v'}>{v === 'v' ? '●' : v === 'x' ? '✗' : ''}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if langkah === 2}
			<div class="dua-kartu">
				<div class="punggung"><span>🔎</span><strong>{t('ob.demo.kartu')}</strong></div>
				<span class="panah">→</span>
				<div class="muka"><strong>{t('ob.demo.kartu')}</strong><p>{t('ob.demo.kartu_isi')}</p></div>
			</div>
		{:else}
			<div class="tuduh">
				<p class="umpan">{t('ob.demo.umpan')}</p>
				<MatriksSkor totalKartu={4} kartuMinimum={2} posisi={{ kartu: 2, tebakan: 1 }} />
			</div>
		{/if}
	</div>
	<div class="titik" aria-hidden="true">
		{#each Array.from({ length: JUMLAH }, (_, i) => i) as i (i)}
			<span class:aktif={i === langkah}></span>
		{/each}
	</div>
	<p class="nomor">{t('ob.langkah', { n: langkah + 1, m: JUMLAH })}</p>
	<h3>{judul}</h3>
	<p class="isi">{isi}</p>

	{#snippet kaki()}
		<div class="aksi">
			{#if langkah > 0}
				<button class="tombol krem kecil" onclick={() => langkah--}>{t('umum.kembali')}</button>
			{/if}
			{#if langkah < JUMLAH - 1}
				<button class="tombol" onclick={() => langkah++}>{t('umum.lanjut')}</button>
			{:else}
				<button class="tombol merah" onclick={selesai}>{t('ob.mulai')}</button>
			{/if}
		</div>
	{/snippet}
</Modal>

<style>
	.peraga {
		min-height: 180px;
		display: grid;
		place-items: center;
		margin-bottom: 10px;
	}
	.gambar {
		width: 100%;
		border: var(--garis);
		border-radius: 8px;
		overflow: hidden;
		line-height: 0;
	}
	.gambar :global(svg) {
		width: 100%;
		height: auto;
	}
	.mini {
		border-collapse: collapse;
	}
	.mini td {
		width: 40px;
		height: 40px;
		text-align: center;
		font-weight: 700;
		font-size: 18px;
		border: 1px solid #c9b48f;
		background: #fbf3df;
	}
	.mini td.x {
		color: var(--merah-bata);
		background: #f1e2c8;
	}
	.mini td.v {
		color: var(--hijau-sukses);
		background: #d9ead3;
	}
	.mini th {
		padding: 2px 6px;
	}
	.dua-kartu {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.punggung,
	.muka {
		width: 170px;
		min-height: 110px;
		border: var(--garis);
		border-radius: 9px;
		padding: 10px;
		box-shadow: var(--bayangan-kecil);
		display: grid;
		gap: 4px;
		align-content: center;
		font-size: 13px;
	}
	.punggung {
		background: var(--biru-malam);
		color: var(--krem);
		justify-items: center;
		text-align: center;
	}
	.muka {
		background: #fffaf0;
		align-content: start;
	}
	.panah {
		font-size: 22px;
		font-weight: 700;
	}
	.tuduh {
		width: 100%;
		display: grid;
		gap: 8px;
	}
	.umpan {
		font-weight: 700;
		color: var(--merah-bata);
		text-align: center;
	}
	.titik {
		display: flex;
		justify-content: center;
		gap: 6px;
		margin: -4px 0 8px;
	}
	.titik span {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		border: 2px solid var(--tinta);
	}
	.titik span.aktif {
		background: var(--tinta);
		width: 20px;
		border-radius: 999px;
	}
	.nomor {
		font-size: 12px;
		font-weight: 700;
		color: var(--coklat-teks);
		text-transform: uppercase;
		letter-spacing: 1px;
	}
	h3 {
		font-size: 20px;
		margin: 4px 0 8px;
	}
	.isi {
		font-size: 15px;
	}
	.aksi {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
	}
</style>
