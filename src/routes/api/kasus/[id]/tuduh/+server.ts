import { json } from '@sveltejs/kit';
import { sesiBaru, tuduh } from '$lib/engine/permainan';
import { penyimpanan } from '$lib/server/store';
import { bacaBody, idDariParam, infoSolver, kasusTerbit, statistikPemain, tanganiGalat } from '$lib/server/layanan';
import type { RequestHandler } from './$types';

/** Validasi tuduhan di server. Solusi hanya ikut di respons kalau kasus selesai. */
export const POST: RequestHandler = async ({ params, url, request, locals }) => {
	const kasus = kasusTerbit(idDariParam(params.id), url, locals.bahasa);
	const body = await bacaBody(request);
	// Mesin yang memutuskan bagian mana yang dinilai di kasus ini; field lain dibuang di sana.
	const kombinasi = Object.fromEntries(
		(['siapa', 'pakai', 'dimana', 'kenapa', 'palsu'] as const)
			.filter((k) => body[k] !== undefined)
			.map((k) => [k, String(body[k])])
	);

	const store = penyimpanan();
	const sesi = (await store.ambil(locals.pemainId, kasus.id)) ?? sesiBaru(locals.pemainId, kasus, new Date());
	try {
		const r = tuduh(kasus, sesi, kombinasi, new Date(), infoSolver(kasus.id));
		await store.simpan(r.sesi);
		return json({
			...r.hasil,
			tuduhan: r.sesi.tuduhan,
			statistik: r.hasil.selesai ? await statistikPemain(locals.pemainId, url) : undefined
		});
	} catch (e) {
		return tanganiGalat(e);
	}
};
