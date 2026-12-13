// 25 generator tambahan. Setiap soal dibuka dengan kasus singkat, angkanya acak.
GENERATORS.push(
  // ---------- LKP 1: partisipasi anggota ----------
  { m: 1, name: "Partisipasi anggota", gen() {
    const n = rnd(150, 400, 10), akt = rnd(Math.round(n * 0.3), Math.round(n * 0.8)), tgt = pick([0.5, 0.6, 0.7]);
    const p = akt / n, need = Math.max(0, Math.ceil(tgt * n) - akt);
    return { q: `Koperasi desa baru punya ${n} anggota terdaftar. Dalam 3 bulan terakhir, ${akt} anggota pernah bertransaksi. Pengurus menargetkan partisipasi ${pct(tgt, 0)}. Berapa tingkat partisipasi sekarang dan berapa anggota lagi yang perlu diaktifkan?`,
      o: opts(`${pct(p)}; perlu ${need} anggota lagi`, [`${pct(p)}; perlu ${Math.ceil(tgt * n)} anggota lagi`, `${pct(akt / (n + akt))}; perlu ${need} anggota lagi`, `${pct(1 - p)}; perlu ${n - akt} anggota lagi`], k => `${pct(p)}; perlu ${need + k} anggota lagi`),
      e: `Partisipasi = anggota aktif ÷ anggota terdaftar = ${akt} ÷ ${n} = ${pct(p)}. Target ${pct(tgt, 0)} × ${n} = ${Math.ceil(tgt * n)} anggota → kurang ${need}. Angka ini dasar program aktivasi anggota.` };
  }},
  // ---------- LKP 1: simpanan terkumpul ----------
  { m: 1, name: "Simpanan terkumpul", gen() {
    const n = rnd(80, 250, 10), sp = rnd(1, 5) * 50000, sw = rnd(1, 5) * 10000, bln = rnd(3, 12);
    const tot = n * sp + n * sw * bln;
    return { q: `Koperasi baru berdiri dengan ${n} anggota. Simpanan pokok ${rp(sp)} (sekali), simpanan wajib ${rp(sw)} per bulan. Semua anggota tertib. Berapa total simpanan pokok + wajib setelah ${bln} bulan?`,
      o: opts(rp(tot), [rp(n * (sp + sw)), rp(n * (sp + sw) * bln), rp(n * sw * bln)], k => rp(tot + k * 100000)),
      e: `Pokok dibayar sekali: ${n} × ${rp(sp)} = ${rp(n * sp)}. Wajib tiap bulan: ${n} × ${rp(sw)} × ${bln} = ${rp(n * sw * bln)}. Total = ${rp(tot)}. Keduanya modal sendiri.` };
  }},
  // ---------- LKP 2: rasio staf terhadap transaksi ----------
  { m: 2, name: "Kebutuhan staf", gen() {
    const trx = rnd(150, 450, 10), menit = pick([2, 3, 4]), jam = pick([7, 8]), eff = 0.8;
    const need = Math.ceil(trx * menit / (jam * 60 * eff));
    return { q: `Gerai koperasi melayani rata-rata ${trx} transaksi per hari. Satu transaksi butuh ${menit} menit. Kasir bekerja ${jam} jam/hari dengan efektivitas 80%. Minimal berapa kasir yang dibutuhkan?`,
      o: opts(`${need} kasir`, [`${Math.ceil(trx * menit / (jam * 60))} kasir`, `${need + 1} kasir`, `${Math.max(1, need - 1)} kasir`].filter((v, i, a) => v !== `${need} kasir`), k => `${need + k + 1} kasir`),
      e: `Beban kerja = ${trx} × ${menit} = ${trx * menit} menit. Kapasitas 1 kasir = ${jam} × 60 × 80% = ${jam * 48} menit. Kebutuhan = ${trx * menit} ÷ ${jam * 48} = ${fmt(trx * menit / (jam * 48), 2)} → dibulatkan ke atas ${need} kasir.` };
  }},
  // ---------- LKP 3: safety stock ----------
  { m: 3, name: "Safety stock", gen() {
    const avg = rnd(8, 25), max = avg + rnd(3, 12), L = rnd(2, 5);
    const ss = (max - avg) * L;
    return { q: `Toko koperasi menjual minyak goreng rata-rata ${avg} liter/hari, pada hari tersibuk bisa ${max} liter/hari. Pemasok butuh ${L} hari untuk mengirim. Dengan rumus (penjualan maksimum − rata-rata) × lead time, berapa safety stock?`,
      o: opts(`${ss} liter`, [`${max * L} liter`, `${avg * L} liter`, `${max - avg} liter`], k => `${ss + k} liter`),
      e: `Safety stock = (${max} − ${avg}) × ${L} = ${ss} liter. Ini cadangan untuk lonjakan permintaan selama menunggu kiriman. ROP = ${avg} × ${L} + ${ss} = ${avg * L + ss} liter.` };
  }},
  // ---------- LKP 3: three-way match ----------
  { m: 3, name: "Three-way match", gen() {
    const po = rnd(40, 100, 5), hrg = rnd(8, 15) * 1000, terima = po - rnd(1, 10), fak = po;
    const bayar = terima * hrg;
    return { q: `Koperasi memesan ${po} sak pakan @${rp(hrg)} (PO). Berita acara penerimaan mencatat ${terima} sak yang layak. Faktur pemasok menagih ${fak} sak. Berapa yang boleh dibayar?`,
      o: opts(rp(bayar), [rp(fak * hrg), rp((po - terima) * hrg), rp(po * hrg * 0.9)]),
      e: `Three-way match: PO, penerimaan, dan faktur dicocokkan. Bayar hanya yang benar-benar diterima layak: ${terima} × ${rp(hrg)} = ${rp(bayar)}. Selisih ${fak - terima} sak diminta nota kredit/kirim susulan.` };
  }},
  // ---------- LKP 3: perputaran stok ----------
  { m: 3, name: "Perputaran stok", gen() {
    const hpp = rnd(20, 60) * 1000000, aw = rnd(3, 10) * 1000000, ak = rnd(3, 10) * 1000000;
    const avg = (aw + ak) / 2, to = hpp / avg, hari = 360 / to;
    return { q: `Dalam setahun HPP toko koperasi ${rp(hpp)}. Persediaan awal tahun ${rp(aw)}, akhir tahun ${rp(ak)}. Berapa perputaran persediaan dan rata-rata hari stok mengendap (1 tahun = 360 hari)?`,
      o: opts(`${fmt(to, 1)} kali; ±${fmt(hari, 0)} hari`, [`${fmt(hpp / ak, 1)} kali; ±${fmt(360 / (hpp / ak), 0)} hari`, `${fmt(avg / hpp * 100, 1)} kali; ±${fmt(hari, 0)} hari`, `${fmt(to, 1)} kali; ±${fmt(360 * to, 0)} hari`]),
      e: `Persediaan rata-rata = (${rp(aw)} + ${rp(ak)}) ÷ 2 = ${rp(avg)}. Perputaran = HPP ÷ rata-rata = ${fmt(to, 1)} kali. Hari stok = 360 ÷ ${fmt(to, 1)} = ±${fmt(hari, 0)} hari. Makin cepat berputar, makin sedikit uang tertahan di gudang.` };
  }},
  // ---------- LKP 4: proyeksi permintaan ----------
  { m: 4, name: "Proyeksi permintaan", gen() {
    const kk = rnd(300, 900, 10), konsumsi = rnd(15, 30), share = pick([0.2, 0.25, 0.3, 0.4]);
    const dem = kk * konsumsi * share;
    return { q: `Survei desa: ada ${kk} KK, masing-masing membeli beras ±${konsumsi} kg/bulan. Koperasi memperkirakan bisa melayani ${pct(share, 0)} kebutuhan itu. Berapa proyeksi penjualan beras koperasi per bulan?`,
      o: opts(`${fmt(dem)} kg`, [`${fmt(kk * konsumsi)} kg`, `${fmt(kk * share)} kg`, `${fmt(dem * 12)} kg`]),
      e: `Pasar total = ${kk} × ${konsumsi} = ${fmt(kk * konsumsi)} kg/bulan. Bagian koperasi = ${pct(share, 0)} → ${fmt(dem)} kg. Proyeksi ini dasar target stok dan modal kerja.` };
  }},
  // ---------- LKP 4: margin kotor unit ----------
  { m: 4, name: "Margin kotor", gen() {
    const beli = rnd(8, 15) * 1000, jual = beli + rnd(1, 4) * 500, vol = rnd(200, 800, 50);
    const m = jual - beli, tot = m * vol;
    return { q: `Koperasi membeli telur dari peternak ${rp(beli)}/kg dan menjual ke warung ${rp(jual)}/kg. Volume ${vol} kg per bulan. Berapa margin kotor per kg (dalam % dari harga jual) dan total per bulan?`,
      o: opts(`${pct(m / jual)}; ${rp(tot)}`, [`${pct(m / beli)}; ${rp(tot)}`, `${pct(m / jual)}; ${rp(jual * vol)}`, `${pct(beli / jual)}; ${rp(tot)}`]),
      e: `Margin per kg = ${rp(jual)} − ${rp(beli)} = ${rp(m)} → ${pct(m / jual)} dari harga jual (bukan dari harga beli, itu markup ${pct(m / beli)}). Total = ${rp(m)} × ${vol} = ${rp(tot)}.` };
  }},
  // ---------- LKP 5: markup vs margin ----------
  { m: 5, name: "Harga dari markup", gen() {
    const hpp = rnd(10, 40) * 1000, mu = pick([0.1, 0.15, 0.2, 0.25]);
    const harga = hpp * (1 + mu), margin = mu / (1 + mu);
    return { q: `Kebijakan toko: harga jual = HPP + markup ${pct(mu, 0)}. HPP sabun cair ${rp(hpp)}. Berapa harga jual dan margin-nya terhadap harga jual?`,
      o: opts(`${rp(harga)}; margin ${pct(margin)}`, [`${rp(harga)}; margin ${pct(mu, 1)}`, `${rp(hpp / (1 - mu))}; margin ${pct(mu, 1)}`, `${rp(hpp * mu)}; margin ${pct(margin)}`]),
      e: `Harga = ${rp(hpp)} × (1 + ${pct(mu, 0)}) = ${rp(harga)}. Margin = laba ÷ harga jual = ${rp(harga - hpp)} ÷ ${rp(harga)} = ${pct(margin)}. Markup dan margin tidak sama: markup dihitung dari HPP.` };
  }},
  // ---------- LKP 5: volume tambahan saat diskon ----------
  { m: 5, name: "Volume impas promo", gen() {
    const p = rnd(12, 30) * 1000, c = Math.round(p * (rnd(60, 80) / 100) / 100) * 100, v = rnd(200, 600, 50), d = pick([0.05, 0.1]);
    const p2 = p * (1 - d), k1 = p - c, k2 = p2 - c;
    if (k2 <= 0) return GENERATORS.find(g => g.name === "Volume impas promo").gen();
    const v2 = Math.ceil(k1 * v / k2);
    return { q: `Toko koperasi menjual kopi saset renteng ${rp(p)}, biaya variabel ${rp(c)}, laku ${v} renteng/bulan. Manajer ingin diskon ${pct(d, 0)}. Minimal berapa renteng harus laku agar total kontribusi tidak turun?`,
      o: opts(`${fmt(v2)} renteng`, [`${fmt(Math.ceil(v * (1 + d)))} renteng`, `${fmt(v)} renteng`, `${fmt(Math.ceil(v / (1 - d)))} renteng`], k => `${fmt(v2 + k * 5)} renteng`),
      e: `Kontribusi awal = (${rp(p)} − ${rp(c)}) × ${v} = ${rp(k1 * v)}. Setelah diskon per unit = ${rp(p2)} − ${rp(c)} = ${rp(k2)}. Volume impas = ${rp(k1 * v)} ÷ ${rp(k2)} = ${fmt(v2)}. Diskon kecil butuh kenaikan volume besar.` };
  }},
  // ---------- LKP 5: konversi pelanggan ----------
  { m: 5, name: "Konversi kampanye", gen() {
    const jangkau = rnd(500, 2000, 100), kunj = Math.round(jangkau * rnd(5, 20) / 100), beli = Math.round(kunj * rnd(20, 50) / 100), biaya = rnd(2, 8) * 100000;
    return { q: `Kampanye WA koperasi menjangkau ${fmt(jangkau)} orang, ${kunj} datang ke toko, dan ${beli} benar-benar membeli. Biaya kampanye ${rp(biaya)}. Berapa tingkat konversi (pembeli ÷ yang datang) dan biaya per pembeli?`,
      o: opts(`${pct(beli / kunj)}; ${rp(biaya / beli)}`, [`${pct(beli / jangkau)}; ${rp(biaya / beli)}`, `${pct(beli / kunj)}; ${rp(biaya / kunj)}`, `${pct(kunj / jangkau)}; ${rp(biaya / jangkau)}`]),
      e: `Konversi = ${beli} ÷ ${kunj} = ${pct(beli / kunj)}. Biaya per pembeli (CAC) = ${rp(biaya)} ÷ ${beli} = ${rp(biaya / beli)}. Bandingkan dengan margin per pembeli untuk menilai kampanye.` };
  }},
  // ---------- LKP 6: BEP unit usaha ----------
  { m: 6, name: "BEP unit", gen() {
    const fc = rnd(3, 12) * 1000000, p = rnd(5, 20) * 1000, c = Math.round(p * rnd(40, 75) / 100 / 100) * 100;
    const bep = Math.ceil(fc / (p - c));
    return { q: `Rencana unit penggilingan: biaya tetap ${rp(fc)}/bulan, tarif jasa ${rp(p)}/karung, biaya variabel ${rp(c)}/karung. Berapa karung per bulan agar impas?`,
      o: opts(`${fmt(bep)} karung`, [`${fmt(Math.ceil(fc / p))} karung`, `${fmt(Math.ceil(fc / c))} karung`, `${fmt(Math.ceil(fc / (p + c)))} karung`], k => `${fmt(bep + k * 10)} karung`),
      e: `Kontribusi per karung = ${rp(p)} − ${rp(c)} = ${rp(p - c)}. BEP = biaya tetap ÷ kontribusi = ${rp(fc)} ÷ ${rp(p - c)} = ${fmt(bep)} karung (bulat ke atas).` };
  }},
  // ---------- LKP 6: payback period ----------
  { m: 6, name: "Payback period", gen() {
    const inv = rnd(5, 20) * 10000000, cf = rnd(2, 8) * 1000000;
    const pb = inv / cf;
    return { q: `Koperasi berinvestasi mesin pengering senilai ${rp(inv)}. Arus kas bersih dari mesin itu stabil ${rp(cf)} per bulan. Berapa lama modal kembali (payback period)?`,
      o: opts(`${fmt(pb, 1)} bulan`, [`${fmt(pb / 12, 1)} bulan`, `${fmt(cf / inv * 100, 1)} bulan`, `${fmt(pb * 1.2, 1)} bulan`]),
      e: `Payback = investasi ÷ arus kas per periode = ${rp(inv)} ÷ ${rp(cf)} = ${fmt(pb, 1)} bulan (±${fmt(pb / 12, 1)} tahun). Kelemahannya: tidak memperhitungkan nilai waktu uang dan arus kas setelah balik modal.` };
  }},
  // ---------- LKP 6: NPV sederhana ----------
  { m: 6, name: "NPV 2 tahun", gen() {
    const inv = rnd(4, 12) * 10000000, c1 = rnd(2, 8) * 10000000, c2 = rnd(2, 8) * 10000000, r = pick([0.1, 0.12, 0.15]);
    const npv = -inv + c1 / (1 + r) + c2 / Math.pow(1 + r, 2);
    const dec = npv >= 0 ? "layak" : "tidak layak";
    return { q: `Proyek kios: investasi awal ${rp(inv)}, arus kas tahun-1 ${rp(c1)}, tahun-2 ${rp(c2)}, tingkat diskonto ${pct(r, 0)}. Berapa NPV (dibulatkan) dan keputusannya?`,
      o: opts(`${rp(npv)} – ${dec}`, [`${rp(c1 + c2 - inv)} – ${c1 + c2 - inv >= 0 ? "layak" : "tidak layak"}`, `${rp(npv)} – ${dec === "layak" ? "tidak layak" : "layak"}`, `${rp(-inv + (c1 + c2) / (1 + r))} – ${dec}`]),
      e: `NPV = −${rp(inv)} + ${rp(c1)}/(1+${r}) + ${rp(c2)}/(1+${r})² = −${rp(inv)} + ${rp(c1 / (1 + r))} + ${rp(c2 / Math.pow(1 + r, 2))} = ${rp(npv)}. NPV ≥ 0 → layak. Menjumlahkan arus kas tanpa diskonto adalah kesalahan umum.` };
  }},
  // ---------- LKP 6: pinjaman maksimal ----------
  { m: 6, name: "Pinjaman maks DSCR", gen() {
    const cfads = rnd(30, 90) * 1000000, dscr = pick([1.2, 1.25, 1.3]), n = pick([2, 3]);
    const ds = cfads / dscr, pok = ds * n;
    return { q: `Unit usaha koperasi menghasilkan kas untuk bayar utang (CFADS) ${rp(cfads)} per tahun. Bank mensyaratkan DSCR minimal ${fmt(dscr, 2)}. Berapa angsuran tahunan maksimal yang aman?`,
      o: opts(rp(ds), [rp(cfads * dscr), rp(cfads), rp(cfads - cfads * (dscr - 1) / 2)]),
      e: `DSCR = CFADS ÷ angsuran → angsuran maks = ${rp(cfads)} ÷ ${fmt(dscr, 2)} = ${rp(ds)} per tahun. Angsuran di atas ini membuat DSCR di bawah syarat bank.` };
  }},
  // ---------- LKP 6: deviasi ----------
  { m: 6, name: "Deviasi realisasi", gen() {
    const ren = rnd(20, 80) * 1000000, real = Math.round(ren * rnd(70, 120) / 100 / 100000) * 100000, tol = pick([0.05, 0.1]);
    const dev = (real - ren) / ren, st = Math.abs(dev) <= tol ? "dalam toleransi" : "perlu analisis & tindakan";
    return { q: `Rencana penjualan unit pupuk bulan ini ${rp(ren)}, realisasinya ${rp(real)}. Toleransi deviasi ±${pct(tol, 0)}. Berapa deviasinya dan apa statusnya?`,
      o: opts(`${dev >= 0 ? "+" : ""}${pct(dev)} – ${st}`, [`${dev >= 0 ? "+" : ""}${pct((real - ren) / real)} – ${st}`, `${dev >= 0 ? "+" : ""}${pct(dev)} – ${st === "dalam toleransi" ? "perlu analisis & tindakan" : "dalam toleransi"}`, `${rp(Math.abs(real - ren))} – dalam toleransi`]),
      e: `Deviasi = (realisasi − rencana) ÷ rencana = (${rp(real)} − ${rp(ren)}) ÷ ${rp(ren)} = ${pct(dev)}. Bandingkan dengan toleransi ±${pct(tol, 0)} → ${st}.` };
  }},
  // ---------- LKP 7: penyusutan ----------
  { m: 7, name: "Penyusutan", gen() {
    const h = rnd(6, 30) * 1000000, res = rnd(0, 3) * 1000000, th = pick([4, 5, 8]);
    const per = (h - res) / th / 12;
    return { q: `Koperasi membeli freezer seharga ${rp(h)}, perkiraan nilai sisa ${rp(res)}, umur ekonomis ${th} tahun (garis lurus). Berapa beban penyusutan per bulan yang dicatat lewat jurnal penyesuaian?`,
      o: opts(rp(per), [rp(h / th / 12), rp((h - res) / th), rp((h + res) / th / 12)]),
      e: `Penyusutan per tahun = (${rp(h)} − ${rp(res)}) ÷ ${th} = ${rp((h - res) / th)}. Per bulan = ÷ 12 = ${rp(per)}. Jurnal: Beban penyusutan (D), Akumulasi penyusutan (K).` };
  }},
  // ---------- LKP 7: SHU ----------
  { m: 7, name: "SHU dan cadangan", gen() {
    const pend = rnd(60, 200) * 1000000, beban = Math.round(pend * rnd(80, 95) / 100 / 100000) * 100000, cad = pick([0.25, 0.3, 0.4]);
    const shu = pend - beban;
    return { q: `Dalam setahun pendapatan koperasi ${rp(pend)} dan total beban ${rp(beban)}. AD/ART menetapkan ${pct(cad, 0)} SHU untuk dana cadangan. Berapa SHU dan dana cadangannya?`,
      o: opts(`SHU ${rp(shu)}; cadangan ${rp(shu * cad)}`, [`SHU ${rp(shu)}; cadangan ${rp(pend * cad)}`, `SHU ${rp(pend)}; cadangan ${rp(pend * cad)}`, `SHU ${rp(shu)}; cadangan ${rp(shu * (1 - cad))}`]),
      e: `SHU = ${rp(pend)} − ${rp(beban)} = ${rp(shu)} (dari PHU). Cadangan = ${pct(cad, 0)} × ${rp(shu)} = ${rp(shu * cad)}. Sisanya dibagi sesuai keputusan RAT.` };
  }},
  // ---------- LKP 7: saldo kas akhir forecast ----------
  { m: 7, name: "Kas akhir forecast", gen() {
    const aw = rnd(5, 20) * 1000000, masuk = rnd(20, 50) * 1000000, keluar = rnd(20, 55) * 1000000, min = rnd(3, 8) * 1000000;
    const ak = aw + masuk - keluar, st = ak >= min ? "aman" : "di bawah saldo minimum → cari pembiayaan/tunda belanja";
    return { q: `Proyeksi kas bulan depan: saldo awal ${rp(aw)}, perkiraan kas masuk ${rp(masuk)}, kas keluar ${rp(keluar)}. Kebijakan saldo kas minimum ${rp(min)}. Berapa saldo akhir dan statusnya?`,
      o: opts(`${rp(ak)} – ${st}`, [`${rp(masuk - keluar)} – ${st}`, `${rp(aw + masuk + keluar)} – aman`, `${rp(ak)} – ${ak >= min ? "di bawah saldo minimum → cari pembiayaan/tunda belanja" : "aman"}`]),
      e: `Saldo akhir = awal + masuk − keluar = ${rp(aw)} + ${rp(masuk)} − ${rp(keluar)} = ${rp(ak)}. Dibandingkan minimum ${rp(min)} → ${st}.` };
  }},
  // ---------- LKP 7: quick ratio ----------
  { m: 7, name: "Quick ratio", gen() {
    const kas = rnd(5, 20) * 1000000, piu = rnd(3, 15) * 1000000, stok = rnd(10, 40) * 1000000, ul = rnd(10, 40) * 1000000;
    const cr = (kas + piu + stok) / ul, qr = (kas + piu) / ul;
    return { q: `Neraca koperasi: kas ${rp(kas)}, piutang ${rp(piu)}, persediaan ${rp(stok)}, utang lancar ${rp(ul)}. Berapa current ratio dan quick ratio?`,
      o: opts(`CR ${fmt(cr, 2)}; QR ${fmt(qr, 2)}`, [`CR ${fmt(qr, 2)}; QR ${fmt(cr, 2)}`, `CR ${fmt(cr, 2)}; QR ${fmt(kas / ul, 2)}`, `CR ${fmt(ul / (kas + piu + stok), 2)}; QR ${fmt(qr, 2)}`]),
      e: `CR = (kas + piutang + persediaan) ÷ utang lancar = ${fmt(cr, 2)}. QR mengeluarkan persediaan karena paling lambat dicairkan: (${rp(kas)} + ${rp(piu)}) ÷ ${rp(ul)} = ${fmt(qr, 2)}.` };
  }},
  // ---------- LKP 8: skor risiko residual ----------
  { m: 8, name: "Risiko residual", gen() {
    const L = rnd(3, 5), I = rnd(3, 5), dl = rnd(1, 2), di = rnd(0, 2);
    const inh = L * I, res = (L - dl) * (I - di);
    const lvl = s => s >= 15 ? "Tinggi" : s >= 8 ? "Sedang" : "Rendah";
    return { q: `Risiko "kas gerai hilang": kemungkinan ${L}, dampak ${I} (skala 1–5). Setelah brankas dan setor harian ke bank, kemungkinan turun ${dl} poin dan dampak turun ${di} poin. Level: ≥15 Tinggi, 8–14 Sedang, <8 Rendah. Skor inheren dan residualnya?`,
      o: opts(`Inheren ${inh} (${lvl(inh)}); residual ${res} (${lvl(res)})`, [`Inheren ${inh} (${lvl(inh)}); residual ${inh - dl - di} (${lvl(inh - dl - di)})`, `Inheren ${L + I} (${lvl(L + I)}); residual ${res} (${lvl(res)})`, `Inheren ${res} (${lvl(res)}); residual ${inh} (${lvl(inh)})`]),
      e: `Inheren = ${L} × ${I} = ${inh}. Residual = (${L}−${dl}) × (${I}−${di}) = ${res}. Kontrol mengurangi kemungkinan dan/atau dampak, lalu skor dihitung ulang (bukan dikurangkan langsung).` };
  }},
  // ---------- LKP 8: KRI ----------
  { m: 8, name: "Status KRI", gen() {
    const piu = rnd(50, 200) * 1000000, mac = Math.round(piu * rnd(1, 9) / 100 / 100000) * 100000, kuning = 0.03, merah = 0.05;
    const r = mac / piu, st = r > merah ? "Merah – eskalasi ke pengurus" : r > kuning ? "Kuning – pantau & tindak lanjut manajer" : "Hijau – normal";
    return { q: `KRI kredit macet: hijau ≤3%, kuning >3–5%, merah >5%. Bulan ini total piutang anggota ${rp(piu)}, yang macet ${rp(mac)}. Berapa rasionya dan statusnya?`,
      o: opts(`${pct(r)} – ${st}`, [`${pct(mac / (piu - mac))} – Hijau – normal`, `${pct(r)} – ${st.startsWith("Merah") ? "Kuning – pantau & tindak lanjut manajer" : "Merah – eskalasi ke pengurus"}`, `${pct(r)} – ${st.startsWith("Hijau") ? "Kuning – pantau & tindak lanjut manajer" : "Hijau – normal"}`]),
      e: `Rasio = macet ÷ total piutang = ${rp(mac)} ÷ ${rp(piu)} = ${pct(r)} → ${st}.` };
  }},
  // ---------- LKP 8: kepatuhan inspeksi K3 ----------
  { m: 8, name: "Kepatuhan K3", gen() {
    const item = rnd(15, 30), ok = rnd(Math.round(item * 0.6), item), tgt = pick([0.9, 0.95]);
    const p = ok / item, met = p >= tgt;
    const A = "sudah memenuhi target, pertahankan dan inspeksi berkala", B = "di bawah target, buat tindakan perbaikan ber-PIC & tenggat";
    return { q: `Inspeksi K3 gudang memakai ${item} butir checklist (APAR, jalur evakuasi, APD, dll). ${ok} butir sesuai. Target kepatuhan ${pct(tgt, 0)}. Berapa tingkat kepatuhan dan apa langkahnya?`,
      o: opts(`${pct(p)} – ${met ? A : B}`, [`${pct(p)} – ${met ? B : A}`, `${pct((item - ok) / item)} – ${met ? A : B}`, `${pct(ok / (item + ok))} – ${met ? B : A}`]),
      e: `Kepatuhan = ${ok} ÷ ${item} = ${pct(p)} ${met ? "≥" : "<"} target ${pct(tgt, 0)}. ` + (met ? "Target tercapai; tetap lakukan inspeksi berkala." : `${item - ok} butir tidak sesuai dicatat sebagai temuan, diberi PIC, tenggat, dan diverifikasi ulang.`) };
  }},
  // ---------- LKP 9: anuitas vs flat total bunga ----------
  { m: 9, name: "Bunga flat vs menurun", gen() {
    const P = rnd(6, 24) * 1000000, n = pick([6, 12]), r = pick([0.12, 0.18, 0.24]);
    const flat = P * r / 12 * n, men = P * r / 12 * (n + 1) / 2;
    return { q: `Koperasi meminjam ${rp(P)} selama ${n} bulan, bunga ${pct(r, 0)} per tahun. Penawaran A: bunga flat (dari pokok awal). Penawaran B: bunga saldo menurun dengan cicilan pokok sama tiap bulan. Total bunga masing-masing?`,
      o: opts(`A ${rp(flat)}; B ${rp(men)}`, [`A ${rp(men)}; B ${rp(flat)}`, `A ${rp(P * r)}; B ${rp(P * r / 2)}`, `A ${rp(flat)}; B ${rp(flat)}`]),
      e: `Flat: ${rp(P)} × ${pct(r, 0)}/12 × ${n} = ${rp(flat)}. Saldo menurun: bunga dari sisa pokok yang terus turun → total = pokok × bunga/bln × (n+1)/2 = ${rp(men)}. Persentase sama, biaya B jauh lebih murah.` };
  }},
  // ---------- LKP 9: CAR ----------
  { m: 9, name: "Rasio kecukupan modal", gen() {
    const mod = rnd(20, 80) * 1000000, atmr = rnd(150, 600) * 1000000, min = pick([0.08, 0.1, 0.12]);
    const car = mod / atmr, kur = Math.max(0, min * atmr - mod);
    return { q: `Koperasi simpan pinjam punya modal ${rp(mod)} dan ATMR ${rp(atmr)}. Batas minimal rasio kecukupan modal ${pct(min, 0)}. Berapa rasionya dan berapa tambahan modal yang dibutuhkan (jika kurang)?`,
      o: opts(`${pct(car)}; tambahan ${rp(kur)}`, [`${pct(atmr / mod / 100)}; tambahan ${rp(kur)}`, `${pct(car)}; tambahan ${rp(min * atmr)}`, `${pct(car)}; tambahan ${rp(kur + mod * min)}`]),
      e: `CAR = ${rp(mod)} ÷ ${rp(atmr)} = ${pct(car)}. Modal minimal = ${pct(min, 0)} × ${rp(atmr)} = ${rp(min * atmr)} → ${kur > 0 ? "kurang " + rp(kur) : "sudah cukup"}.` };
  }},
  // ---------- LKP 10: kelengkapan data ----------
  { m: 10, name: "Kelengkapan data", gen() {
    const n = rnd(200, 600, 10), nik = rnd(5, 40), dok = rnd(10, 60), dobel = rnd(2, 15);
    const valid = n - nik - dok - dobel, p = valid / n;
    return { q: `Sebelum migrasi ke aplikasi, koperasi mengecek ${n} data anggota: ${nik} tanpa NIK, ${dok} dokumen wajib belum diunggah, ${dobel} data ganda (tidak tumpang tindih). Berapa persen data yang siap migrasi?`,
      o: opts(`${pct(p)} (${valid} data)`, [`${pct((n - nik) / n)} (${n - nik} data)`, `${pct((nik + dok + dobel) / n)} (${nik + dok + dobel} data)`, `${pct((n - dok) / n)} (${n - dok} data)`]),
      e: `Data siap = ${n} − ${nik} − ${dok} − ${dobel} = ${valid} → ${pct(p)}. Sisanya dibersihkan dulu (lengkapi NIK, unggah dokumen, gabungkan data ganda) sebelum go-live.` };
  }},
  // ---------- LKP 10: rekonsiliasi kas aplikasi ----------
  { m: 10, name: "Rekonsiliasi kas", gen() {
    const app = rnd(3, 12) * 1000000 + rnd(0, 9) * 50000, qris = rnd(2, 8) * 100000, d = pick([-100000, -50000, 50000]), fis = app - qris + d;
    return { q: `Akhir hari, aplikasi kasir mencatat total penjualan ${rp(app)}, di antaranya ${rp(qris)} dibayar lewat QRIS (masuk rekening). Uang tunai di laci ${rp(fis)}. Berapa selisih kas tunainya?`,
      o: opts(`${d > 0 ? "+" : "−"}${rp(Math.abs(d))} (${d > 0 ? "lebih" : "kurang"})`, [`${rp(fis - app)}`, `${d > 0 ? "−" : "+"}${rp(Math.abs(d))} (${d > 0 ? "kurang" : "lebih"})`, `Tidak ada selisih`]),
      e: `Kas tunai seharusnya = total penjualan − QRIS = ${rp(app)} − ${rp(qris)} = ${rp(app - qris)}. Fisik ${rp(fis)} → selisih ${d > 0 ? "+" : "−"}${rp(Math.abs(d))}. Dicatat di berita acara, ditelusuri, lalu dilaporkan sesuai batas eskalasi.` };
  }}
);
