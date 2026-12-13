// Registri materi per LKP. Setiap file data/mXX.js memanggil reg({...}).
// m: nomor LKP; judul; tujuan: maksud & tujuan LKP; latih: kemampuan yang dilatih;
// soal: [{ q, o: [benar, pengecoh...], e }]  (mini-kasus mandiri, angka baru)
// wawancara: [{ q, poin: [...], lanjut: [...] }]
const MODS = {};
function reg(x) { MODS[x.m] = x; }
