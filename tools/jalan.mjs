// Menjalankan perintah (vite, vitest) dari folder proyek dengan huruf drive kapital.
// Di Windows, VS Code sering membuka folder sebagai "d:\..."; Vite dan Vitest lalu memuat modul yang sama dua kali
// ("d:/..." dan "D:/..."), sehingga data gagal dimuat (500) dan setiap test gagal. Di luar Windows tidak berpengaruh.
// Pemakaian (di package.json): node tools/jalan.mjs vite dev

import { spawn } from 'node:child_process';

const cwd = process.platform === 'win32' ? process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase()) : process.cwd();
const anak = spawn(process.argv.slice(2).join(' '), { cwd, stdio: 'inherit', shell: true });

for (const sinyal of ['SIGINT', 'SIGTERM']) process.on(sinyal, () => anak.kill(sinyal));
anak.on('exit', (kode, sinyal) => process.exit(kode ?? (sinyal ? 1 : 0)));
