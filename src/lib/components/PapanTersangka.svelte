<!--
	Papan tersangka, pengganti grid deduksi: setiap tersangka punya satu slot per kategori (barang, tempat, motif).
	Ketuk slot untuk membuka pilihannya, lalu pasang satu atau tandai "Bukan". Yang sudah dipasang ke satu orang
	otomatis pudar di orang lain. Isinya hanya catatan pemain (localStorage); server tidak pernah melihatnya.
-->
<script lang="ts">
	import { slide } from 'svelte/transition';
	import { bunyi } from '$lib/client/suara';
	import type { KasusPublik } from '$lib/engine/permainan';
	import type { KunciTeks } from '$lib/i18n';
	import { pakaiT } from '$lib/i18n';
	import { catatanKosong, dicoret, gugur, kosongkan, pasang, pemilik, ubahSilang, type Catatan, type Slot } from '$lib/papan';
	import Ikon from './Ikon.svelte';
	import Potret from './Potret.svelte';

	let { kasus, catatan = $bindable() }: { kasus: KasusPublik; catatan: Catatan } = $props();
	const t = pakaiT();

	const slot = $derived(kasus.bagian.filter((b): b is Slot => b !== 'siapa' && b !== 'palsu'));
	const opsi = (s: Slot) => kasus.pilihan[s] ?? [];
	const nama = (s: Slot, id: string | undefined) => opsi(s).find((o) => o.id === id)?.nama;
	const adaCatatan = $derived(catatan.silang.length > 0 || Object.values(catatan.isi).some((v) => Object.values(v).some(Boolean)));

	let buka = $state<{ siapa: string; slot: Slot } | null>(null);
	let yakinHapus = $state(false);
	let timerHapus: ReturnType<typeof setTimeout>;

	function catat(baru: Catatan) {
		catatan = baru;
		bunyi('periksa');
	}

	function pilih(siapa: string, s: Slot, id: string) {
		catat(catatan.isi[siapa]?.[s] === id ? kosongkan(catatan, siapa, s) : pasang(catatan, siapa, s, id));
		buka = null;
	}

	function hapusSemua() {
		clearTimeout(timerHapus);
		yakinHapus = !yakinHapus;
		if (yakinHapus) timerHapus = setTimeout(() => (yakinHapus = false), 3000);
		else {
			catat(catatanKosong());
			buka = null;
		}
	}
</script>

<div class="papan">
	<div class="kepala">
		<p class="ket">{t('slot.ket')}</p>
		<button class="tombol-teks gelap hapus" class:waspada={yakinHapus} disabled={!adaCatatan} onclick={hapusSemua}>
			{yakinHapus ? t('slot.hapus_konfirmasi') : t('slot.hapus')}
		</button>
	</div>
	{#each kasus.pilihan.siapa as o (o.id)}
		<div class="tersangka" role="group" aria-label={o.nama}>
			<p class="orang"><b>{o.nama}</b> <small>{o.kebiasaan}</small></p>
			<div class="baris" style:--slot={slot.length}>
				<Potret id={o.id} ukuran={slot.length > 2 ? 50 : 58} />
				{#each slot as s (s)}
					{@const isi = catatan.isi[o.id]?.[s]}
					{@const aktif = buka?.siapa === o.id && buka.slot === s}
					<button
						class="slot"
						class:terisi={isi}
						class:aktif
						aria-expanded={aktif}
						aria-label="{o.nama}, {t(`slot.${s}` as KunciTeks)} {nama(s, isi) ?? ''}"
						onclick={() => (buka = aktif ? null : { siapa: o.id, slot: s })}
					>
						{#if isi}
							<Ikon id={isi} ukuran={34} />
							<span>{nama(s, isi)}</span>
						{:else}
							<span class="mini">
								{#each opsi(s) as p (p.id)}
									<i class:gugur={gugur(catatan, o.id, s, p.id)}><Ikon id={p.id} ukuran={26} /></i>
								{/each}
							</span>
							<span>{t(`slot.${s}` as KunciTeks)}</span>
						{/if}
					</button>
				{/each}
			</div>
			{#if buka?.siapa === o.id}
				{@const s = buka.slot}
				<div class="opsi" style:--n={opsi(s).length} transition:slide={{ duration: 160 }}>
					{#each opsi(s) as p (p.id)}
						{@const milik = pemilik(catatan, s, p.id)}
						{@const coret = dicoret(catatan, o.id, s, p.id)}
						<div>
							<button class="pilihan" class:dipilih={milik === o.id} class:coret aria-pressed={milik === o.id} onclick={() => pilih(o.id, s, p.id)}>
								<Ikon id={p.id} ukuran={42} />
								<span>{p.nama}</span>
								{#if coret}<span class="silang"><Ikon id="ui_silang" ukuran={42} /></span>{/if}
								{#if milik && milik !== o.id}<span class="milik"><Potret id={milik} ukuran={26} label={kasus.pilihan.siapa.find((x) => x.id === milik)?.nama} /></span>{/if}
							</button>
							<button
								class="tombol-teks gelap bukan"
								aria-pressed={coret}
								aria-label="{t('slot.bukan')}: {p.nama}"
								onclick={() => catat(ubahSilang(catatan, o.id, s, p.id))}
							>
								{coret ? t('slot.batal') : t('slot.bukan')}
							</button>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/each}
</div>

<style>
	.papan {
		display: grid;
		gap: 8px;
	}
	.ket {
		font-size: 13px;
		color: var(--coklat-teks);
	}
	.tersangka {
		background: rgba(255, 253, 246, 0.72);
		border: var(--garis);
		border-image: var(--bingkai-kecil);
		border-radius: var(--sudut-kecil);
		padding: 5px 9px 8px;
	}
	.orang {
		line-height: 1.25;
		margin-bottom: 3px;
	}
	.orang b {
		font-size: 15px;
		margin-right: 3px;
	}
	.orang small {
		font-size: 12px;
		color: var(--coklat-teks);
	}
	.baris {
		display: grid;
		grid-template-columns: auto repeat(var(--slot), minmax(0, 1fr));
		align-items: center;
		gap: 7px;
	}
	.slot {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: 1px;
		align-self: stretch;
		min-height: 58px;
		padding: 2px;
		border: 2.5px dashed #a98a5f;
		border-radius: 12px 9px 13px 8px;
		background: rgba(255, 250, 240, 0.6);
		font-size: 13px;
		font-weight: 650;
		line-height: 1.12;
		color: var(--coklat-teks);
		cursor: pointer;
	}
	.slot:hover {
		background: var(--kertas-terang);
	}
	.slot.terisi {
		grid-template-columns: auto minmax(0, max-content);
		align-items: center;
		justify-content: center;
		gap: 6px;
		text-align: left;
		border: 2.5px solid var(--tinta);
		background: var(--kertas-terang);
		color: var(--tinta);
	}
	.slot.aktif {
		border: 2.5px solid var(--merah-bata);
		background: rgba(236, 174, 48, 0.4);
	}
	.mini {
		display: flex;
		justify-content: center;
		gap: 2px;
	}
	/* Empat ikon di slot sempit (Minggu, HP) mengecil bersama, tidak meluber. */
	.mini i {
		flex: 0 1 26px;
		min-width: 0;
	}
	.mini :global(img) {
		width: 100%;
		height: auto;
	}
	.mini i.gugur {
		opacity: 0.22;
		filter: grayscale(1);
	}

	.opsi {
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		gap: 6px;
		padding-top: 8px;
	}
	.opsi > div {
		display: grid;
		grid-template-rows: 1fr auto;
		gap: 4px;
	}
	.pilihan {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: 2px;
		padding: 5px 2px;
		background: var(--kertas-terang);
		border: 2px solid var(--tinta);
		border-radius: 12px 9px 13px 8px / 9px 13px 8px 12px;
		color: var(--tinta);
		font-size: 12.5px;
		font-weight: 650;
		line-height: 1.12;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.pilihan:hover {
		background: #f8dc94;
	}
	.pilihan.dipilih {
		background: var(--mustard) var(--sapuan);
		background-blend-mode: multiply;
	}
	.pilihan.coret > :global(img) {
		opacity: 0.35;
	}
	.silang {
		position: absolute;
		top: 5px;
	}
	.milik {
		position: absolute;
		top: 1px;
		right: 1px;
	}
	.bukan {
		padding: 3px 4px;
		min-height: 32px;
	}
	.kepala {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.hapus {
		flex: none;
		max-width: 50%;
	}
	.hapus:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.waspada {
		color: var(--merah-bata);
	}

	@media (max-width: 480px) {
		.slot {
			font-size: 12px;
		}
		.pilihan {
			font-size: 11.5px;
			padding-inline: 0;
		}
		.slot.terisi {
			grid-template-columns: minmax(0, 1fr);
			gap: 1px;
			text-align: center;
			justify-items: center;
		}
	}
</style>
