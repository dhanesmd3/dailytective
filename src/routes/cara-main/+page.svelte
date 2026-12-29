<script lang="ts">
	import HalamanStatis from '$lib/components/HalamanStatis.svelte';
	import MatriksSkor from '$lib/components/MatriksSkor.svelte';
	import TeksTanda from '$lib/components/TeksTanda.svelte';
	import { pakaiT } from '$lib/i18n';

	const t = pakaiT();
</script>

<HalamanStatis judul={t('nav.cara_main')} deskripsi={t('seo.cara.desk')}>
	{#if t.bahasa === 'en'}
		<p>Every day at <strong>06:00 Jakarta time (UTC+7)</strong> there's a new case at Grandma's house. Every player gets the same case on one page, and only your first attempt counts toward your stats.</p>

		<h2>1. Look at the scene</h2>
		<p>The case opens with an illustration of where it happened and a short story. Below it are the options for <strong>Who</strong>, <strong>With what</strong>, and <strong>Where</strong>. Suspects have fixed traits (height, dominant hand, shoe size, glasses, age) and items and places have properties (metal, sharp, outdoors, high up...). The clues often hinge on these.</p>

		<h2>2. Read the opening clues</h2>
		<p>A few clues are free and always visible. They are never enough on their own to name the full answer.</p>

		<h2>3. Fill in the grid</h2>
		<ul>
			<li>Each suspect had exactly one item and was in exactly one place. No two suspects share an item or a place.</li>
			<li>Tap a cell once for <TeksTanda teks="✗" /> (impossible), twice for <TeksTanda teks="●" /> (certain), a third time to clear it.</li>
			<li>With auto-cross on, a <TeksTanda teks="●" /> crosses out the rest of its row and column for you. You can undo.</li>
			<li>Your grid is saved on this device.</li>
		</ul>

		<h2>4. Flip clue cards if you're stuck</h2>
		<p>There is a row of face-down clue cards. You can open as many as you like, but every card past the minimum the case needs lowers your score. Opening takes two taps so you don't flip one by accident.</p>

		<h2>5. Accuse</h2>
		<ul>
			<li>Pick the culprit and their pairings. The <strong>Fill from grid</strong> button copies what you marked <TeksTanda teks="●" />.</li>
			<li>You get <strong>3 tries</strong>. If you're wrong, you learn how many parts were right, but not which ones. You can't repeat the same accusation.</li>
			<li>Missed all 3? <strong>Retry the case</strong> (your opened cards stay open) or <strong>show the answer</strong>. Retries don't change your stats or streak.</li>
			<li>Once it's over you see the full grid, every card, and the shortest card route the solver found.</li>
		</ul>

		<h2>Score</h2>
		<p>Your rank depends on how many cards you opened and which accusation was right. Here is an example for a case with 7 cards where 2 are enough:</p>
		<MatriksSkor totalKartu={7} kartuMinimum={2} />

		<h2>Weekly schedule</h2>
		<ul>
			<li><strong>Monday–Tuesday ★☆☆</strong>: 3 suspects.</li>
			<li><strong>Wednesday–Friday ★★☆</strong>: 4 suspects.</li>
			<li><strong>Saturday ★★★</strong>: <strong>fake evidence</strong>. One opening clue was planted by the culprit and is false. Your answer must also say which clue it was.</li>
			<li><strong>Sunday ★★★</strong>: a fourth part, <strong>Why</strong> (the motive).</li>
		</ul>

		<h2>Titles</h2>
		<ul>
			<li><strong>Legendary Detective</strong>: right on the first guess with no extra cards.</li>
			<li><strong>Ace</strong>, <strong>Diligent</strong>, and <strong>Lucky Detective</strong>: lower ranks from the score table above.</li>
			<li><strong>Never-Give-Up Detective</strong>: solved after retrying the case.</li>
		</ul>
		<p>Your streak grows every day you solve the case, and resets if you fail or skip a day.</p>
	{:else}
		<p>Setiap hari pukul <strong>06.00 WIB</strong> ada satu kasus baru di rumah Nenek. Semua pemain mendapat kasus yang sama dalam satu halaman, dan hanya percobaan pertamamu yang dihitung di statistik.</p>

		<h2>1. Lihat adegannya</h2>
		<p>Kasus dibuka dengan ilustrasi tempat kejadian dan cerita singkat. Di bawahnya ada pilihan <strong>Siapa</strong>, <strong>Pakai apa</strong>, dan <strong>Di mana</strong>. Tersangka punya ciri tetap (tinggi, tangan dominan, ukuran sepatu, kacamata, usia), sedangkan barang dan tempat punya sifat (logam, tajam, di luar rumah, di tempat tinggi, dan sebagainya). Clue sering bergantung pada ciri dan sifat ini.</p>

		<h2>2. Baca clue awal</h2>
		<p>Beberapa clue gratis dan selalu terlihat. Clue awal saja tidak pernah cukup untuk menjawab semuanya.</p>

		<h2>3. Isi grid</h2>
		<ul>
			<li>Setiap tersangka memegang tepat satu barang dan berada di tepat satu tempat. Tidak ada dua tersangka yang berbagi barang atau tempat.</li>
			<li>Ketuk sel sekali untuk <TeksTanda teks="✗" /> (tidak mungkin), dua kali untuk <TeksTanda teks="●" /> (pasti), tiga kali untuk mengosongkan.</li>
			<li>Kalau coret otomatis aktif, <TeksTanda teks="●" /> langsung mencoret sisa baris dan kolomnya. Ada tombol urungkan.</li>
			<li>Isi grid tersimpan di perangkat ini.</li>
		</ul>

		<h2>4. Buka kartu clue kalau buntu</h2>
		<p>Ada deretan kartu clue tertutup. Kamu boleh membuka sebanyak apa pun, tapi setiap kartu di atas jumlah minimum yang dibutuhkan kasus menurunkan skormu. Membuka kartu perlu dua ketukan supaya tidak terbuka tanpa sengaja.</p>

		<h2>5. Menuduh</h2>
		<ul>
			<li>Pilih pelaku beserta pasangannya. Tombol <strong>Isi dari grid</strong> menyalin yang sudah kamu tandai <TeksTanda teks="●" />.</li>
			<li>Kamu punya <strong>3 kesempatan</strong>. Kalau salah, kamu diberi tahu berapa bagian yang tepat, tapi tidak bagian yang mana. Tuduhan yang sama tidak bisa diulang.</li>
			<li>Meleset tiga kali? <strong>Ulangi kasus</strong> (kartu yang sudah dibuka tetap terbuka) atau <strong>tampilkan jawaban</strong>. Mengulang tidak mengubah statistik maupun streak.</li>
			<li>Setelah selesai, kamu bisa melihat grid lengkap, semua kartu, dan rute kartu tercepat yang ditemukan solver.</li>
		</ul>

		<h2>Skor</h2>
		<p>Peringkatmu ditentukan oleh jumlah kartu yang dibuka dan tuduhan ke berapa yang benar. Contoh untuk kasus dengan 7 kartu yang cukup dipecahkan dengan 2 kartu:</p>
		<MatriksSkor totalKartu={7} kartuMinimum={2} />

		<h2>Jadwal mingguan</h2>
		<ul>
			<li><strong>Senin–Selasa ★☆☆</strong>: 3 tersangka.</li>
			<li><strong>Rabu–Jumat ★★☆</strong>: 4 tersangka.</li>
			<li><strong>Sabtu ★★★</strong>: <strong>bukti palsu</strong>. Satu clue awal ditanam pelaku dan isinya bohong. Jawabanmu juga harus menyebut clue yang mana.</li>
			<li><strong>Minggu ★★★</strong>: ada bagian keempat, <strong>Kenapa</strong> (motif).</li>
		</ul>

		<h2>Gelar</h2>
		<ul>
			<li><strong>Detektif Legendaris</strong>: benar di tebakan pertama tanpa kartu tambahan.</li>
			<li><strong>Detektif Ulung</strong>, <strong>Tekun</strong>, dan <strong>Beruntung</strong>: peringkat di bawahnya sesuai tabel skor di atas.</li>
			<li><strong>Detektif Pantang Menyerah</strong>: terpecahkan setelah mengulang kasus.</li>
		</ul>
		<p>Streak bertambah setiap hari kamu memecahkan kasus, dan terputus kalau gagal atau tidak bermain.</p>
	{/if}
</HalamanStatis>
