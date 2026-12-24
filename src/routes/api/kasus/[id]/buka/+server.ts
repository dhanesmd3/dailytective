import { error, json } from '@sveltejs/kit';
import { bukaKartu, sesiBaru } from '$lib/engine/permainan';
import { penyimpanan } from '$lib/server/store';
import { bacaBody, idDariParam, kasusTerbit, tanganiGalat } from '$lib/server/layanan';
import type { RequestHandler } from './$types';

/** Membuka isi SATU kartu clue. Isi kartu lain tidak pernah dikirim. */
export const POST: RequestHandler = async ({ params, url, request, locals }) => {
	const kasus = kasusTerbit(idDariParam(params.id), url, locals.bahasa);
	const { kartu } = await bacaBody(request);
	if (typeof kartu !== 'string') error(400, 'kartu wajib diisi');

	const store = penyimpanan();
	const sesi = (await store.ambil(locals.pemainId, kasus.id)) ?? sesiBaru(locals.pemainId, kasus, new Date());
	try {
		const r = bukaKartu(kasus, sesi, kartu);
		if (r.sesi !== sesi) await store.simpan(r.sesi);
		return json({ kartu: r.kartu, jumlah_dibuka: r.sesi.kartu.length });
	} catch (e) {
		return tanganiGalat(e);
	}
};
