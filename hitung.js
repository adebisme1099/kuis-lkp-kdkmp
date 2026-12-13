// Generator soal hitung dengan angka acak. Tujuannya melatih CARA, bukan menghafal angka LKP.
// Setiap generator mengembalikan { m, q, o: [benar, pengecoh...], e }.
const rnd = (a, b, step = 1) => a + step * Math.floor(Math.random() * (Math.floor((b - a) / step) + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const fmt = (n, d = 0) => n.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
const rp = n => "Rp" + fmt(Math.round(n));
const pct = (x, d = 1) => fmt(x * 100, d) + "%";

// pastikan 4 opsi berbeda; bila pengecoh bentrok, tambah variasi
function opts(correct, wrongs, mk) {
  const out = [correct];
  for (const w of wrongs) if (!out.includes(w)) out.push(w);
  let k = 1;
  while (out.length < 4 && mk) { const v = mk(k++); if (!out.includes(v)) out.push(v); if (k > 50) break; }
  return out.slice(0, 4);
}

const GENERATORS = [
  // ---------- LKP 3: ROP ----------
  { m: 3, name: "ROP", gen() {
    const w = [rnd(50, 120, 5), rnd(50, 120, 5), rnd(50, 120, 5)];
    const avg = (w[0] + w[1] + w[2]) / 3, daily = avg / 7, L = rnd(1, 4), ss = rnd(5, 20, 5);
    const rop = Math.ceil(daily * L + ss);
    return { q: `Penjualan gula 3 minggu: ${w.join(", ")} kg. Gerai buka 7 hari/minggu, lead time ${L} hari, safety stock ${ss} kg. Berapa ROP (bulat ke atas)?`,
      o: opts(`${rop} kg`, [`${Math.ceil(daily * L)} kg`, `${Math.ceil(avg * L + ss)} kg`, `${Math.ceil((daily + ss) * L)} kg`], k => `${rop + k} kg`),
      e: `Rata-rata = (${w.join(" + ")}) ÷ 3 = ${fmt(avg, 2)} kg/minggu → harian ${fmt(avg, 2)} ÷ 7 = ${fmt(daily, 2)} kg. ROP = (${fmt(daily, 2)} × ${L}) + ${ss} = ${fmt(daily * L + ss, 2)} → ${rop} kg. Kesalahan umum: lupa safety stock, atau memakai angka mingguan bukan harian.` };
  }},
  // ---------- LKP 3: kuantitas pesanan ----------
  { m: 3, name: "Kuantitas pesan", gen() {
    const rop = rnd(25, 45), pos = rnd(10, rop - 1), target = rnd(70, 120, 5), open = pick([0, 10, 15, 20]);
    const q = target - pos - open;
    return { q: `ROP ${rop} kg, posisi stok ${pos} kg, target pengisian ${target} kg, order terbuka ${open} kg. Keputusan dan jumlah pesanan?`,
      o: opts(`Pesan ${q} kg`, [`Pesan ${target - pos} kg`, `Pesan ${target} kg`, `Belum perlu pesan`, `Pesan ${rop - pos} kg`]),
      e: `Posisi ${pos} < ROP ${rop} → pesan. Jumlah = target − posisi − order terbuka = ${target} − ${pos} − ${open} = ${q} kg. Order terbuka dikurangkan agar tidak dobel.` };
  }},
  // ---------- LKP 3: shrinkage ----------
  { m: 3, name: "Shrinkage", gen() {
    const a = rnd(60, 300, 10), t = rnd(20, 120, 10), j = rnd(30, a + t - 40), sys = a + t - j, d = rnd(1, 4), fis = sys - d;
    const s = d / sys, st = s <= 0.01 ? "dalam batas" : "di atas batas", st2 = st === "dalam batas" ? "di atas batas" : "dalam batas";
    return { q: `Stok awal ${a}, diterima ${t}, terjual ${j}, hitung fisik ${fis}. Berapa shrinkage dan statusnya (batas ≤1%)?`,
      o: opts(`${pct(s, 2)} – ${st}`, [`${pct(s, 2)} – ${st2}`, `${pct(d / fis, 2)} – ${st}`, `${pct(d / a, 2)} – ${st}`, `${pct(d / (a + t), 2)} – ${st}`], k => `${pct(s * (1 + k / 3), 2)} – ${st}`),
      e: `Stok sistem = ${a} + ${t} − ${j} = ${sys}. Selisih = ${fis} − ${sys} = −${d}. Shrinkage = ${d} ÷ ${sys} = ${pct(s, 2)} → ${st} (batas 1%). Pembaginya stok SISTEM, bukan fisik atau stok awal.` };
  }},
  // ---------- LKP 3 / 10: ketersediaan ----------
  { m: 3, name: "Ketersediaan aset", gen() {
    const T = pick([168, 480, 720]), down = rnd(5, 30), tgt = pick([0.95, 0.98, 0.99]);
    const av = (T - down) / T, unit = T === 480 ? "menit" : "jam";
    return { q: `Waktu operasi terjadwal ${T} ${unit}, gangguan ${down} ${unit}. Target ${pct(tgt, 0)}. Ketersediaan dan statusnya?`,
      o: opts(`${pct(av)} – ${av >= tgt ? "tercapai" : "di bawah target"}`, [`${pct(down / T)} – di bawah target`, `${pct(av)} – ${av >= tgt ? "di bawah target" : "tercapai"}`, `${pct(T / (T + down))} – tercapai`]),
      e: `Ketersediaan = (${T} − ${down}) ÷ ${T} = ${pct(av)}; dibandingkan target ${pct(tgt, 0)}.` };
  }},
  // ---------- LKP 3: servis vs ganti ----------
  { m: 3, name: "Servis vs ganti", gen() {
    const sv = rnd(5, 15) * 100000, sm = pick([6, 12, 18]), gv = rnd(4, 10) * 1000000, gm = pick([48, 60, 72]);
    const a = sv / sm, b = gv / gm, ch = a < b ? "servis" : "ganti";
    return { q: `Aset rusak: servis ${rp(sv)} (aman ${sm} bulan) atau ganti baru ${rp(gv)} (umur ${gm} bulan). Mana yang lebih murah per bulan?`,
      o: opts(`${ch === "servis" ? "Servis" : "Ganti"}: ${rp(a)}/bln vs ${rp(b)}/bln`, [`${ch === "servis" ? "Ganti" : "Servis"}: ${rp(a)}/bln vs ${rp(b)}/bln`, `Servis, karena total biayanya lebih kecil`, `Ganti, karena aset baru selalu lebih hemat`]),
      e: `Bandingkan biaya per bulan: servis ${rp(sv)} ÷ ${sm} = ${rp(a)}; ganti ${rp(gv)} ÷ ${gm} = ${rp(b)}. Lalu pertimbangkan risiko gangguan berulang dan ketersediaan.` };
  }},
  // ---------- LKP 2: skor tertimbang ----------
  { m: 2, name: "Skor tertimbang", gen() {
    const W = pick([[50, 30, 20], [40, 40, 20], [60, 20, 20], [50, 25, 25]]);
    const A = [rnd(60, 95, 5), rnd(60, 95, 5), rnd(60, 95, 5)], B = [rnd(60, 95, 5), rnd(60, 95, 5), rnd(60, 95, 5)];
    const s = x => x.reduce((t, v, i) => t + v * W[i] / 100, 0);
    const sa = s(A), sb = s(B);
    if (sa === sb) B[2] += 5;
    const sb2 = s(B), win = sa > sb2 ? "A" : "B";
    const avgA = (A[0] + A[1] + A[2]) / 3;
    return { q: `Seleksi kasir dengan bobot praktik ${W[0]}%, wawancara ${W[1]}%, administrasi ${W[2]}%. Calon A: ${A.join("/")}, calon B: ${B.join("/")}. Skor dan pilihan?`,
      o: opts(`A ${fmt(sa, 1)}, B ${fmt(sb2, 1)} → pilih ${win}`, [`A ${fmt(avgA, 1)}, B ${fmt((B[0] + B[1] + B[2]) / 3, 1)} → pilih ${win}`, `A ${fmt(sa, 1)}, B ${fmt(sb2, 1)} → pilih ${win === "A" ? "B" : "A"}`, `A ${fmt(A[0], 1)}, B ${fmt(B[0], 1)} → pilih ${A[0] >= B[0] ? "A" : "B"} (praktik saja)`]),
      e: `Skor = Σ skor × bobot. A = ${A.map((v, i) => `${v}×${W[i]}%`).join(" + ")} = ${fmt(sa, 1)}. B = ${B.map((v, i) => `${v}×${W[i]}%`).join(" + ")} = ${fmt(sb2, 1)}. Rata-rata biasa salah karena mengabaikan bobot.` };
  }},
  // ---------- LKP 4: BEP pelanggan ----------
  { m: 4, name: "BEP pelanggan", gen() {
    const ft = rnd(3, 8) * 1000000, hpp = pick([0.8, 0.82, 0.85]), v = pick([0.02, 0.03]), bel = pick([200000, 250000, 300000]);
    const mc = 1 - hpp - v, bep = ft / mc, n = Math.ceil(bep / bel);
    return { q: `Biaya tetap gerai ${rp(ft)}/bulan, HPP ${pct(hpp, 0)} dan biaya variabel ${pct(v, 0)} dari omzet, belanja ${rp(bel)}/rumah tangga. BEP pelanggan?`,
      o: opts(`${n} RT`, [`${Math.ceil(ft / (1 - hpp) / bel)} RT`, `${Math.ceil(ft / bel)} RT`, `${Math.floor(bep / bel)} RT`], k => `${n + 10 * k} RT`),
      e: `Margin kontribusi = 100% − ${pct(hpp, 0)} − ${pct(v, 0)} = ${pct(mc, 0)}. BEP omzet = ${rp(ft)} ÷ ${pct(mc, 0)} = ${rp(bep)}. BEP pelanggan = ${rp(bep)} ÷ ${rp(bel)} = ${fmt(bep / bel, 1)} → ${n} RT (bulat ke atas).` };
  }},
  // ---------- LKP 4: kontribusi offtaker & gap kas ----------
  { m: 4, name: "Offtaker", gen() {
    const kg = pick([500, 800, 1000, 1500]), beli = rnd(10, 13) * 1000, ops = pick([500, 800, 1000]), jual = beli + ops + pick([500, 700, 900, 1200]);
    const k = kg * (jual - beli - ops), gap = kg * (beli + ops);
    return { q: `Serapan ${fmt(kg)} kg/bulan: beli tunai ${rp(beli)}/kg, sortasi+angkut ${rp(ops)}/kg, jual ${rp(jual)}/kg, buyer bayar 14 hari. Kontribusi per bulan dan modal kerja yang dibutuhkan per siklus?`,
      o: opts(`Kontribusi ${rp(k)}; modal kerja ±${rp(gap)}`, [`Kontribusi ${rp(kg * (jual - beli))}; modal kerja ±${rp(kg * beli)}`, `Kontribusi ${rp(k)}; tidak perlu modal kerja`, `Kontribusi ${rp(kg * jual)}; modal kerja ±${rp(k)}`]),
      e: `Kontribusi = ${fmt(kg)} × (${fmt(jual)} − ${fmt(beli)} − ${fmt(ops)}) = ${rp(k)}. Karena koperasi bayar di depan dan buyer bayar belakangan, perlu dana ±${fmt(kg)} × (${fmt(beli)} + ${fmt(ops)}) = ${rp(gap)}, terpisah dari kas gerai.` };
  }},
  // ---------- LKP 4: skor potensi ----------
  { m: 4, name: "Skor potensi", gen() {
    const W = [0.30, 0.25, 0.20, 0.15, 0.10], S = W.map(() => rnd(2, 5));
    const t = S.reduce((a, v, i) => a + v * W[i], 0), avg = S.reduce((a, v) => a + v, 0) / 5;
    return { q: `Potensi “gula aren” diberi skor pasar/manfaat/kesiapan/modal/risiko = ${S.join("/")} dengan bobot 30/25/20/15/10%. Skor totalnya?`,
      o: opts(fmt(t, 2), [fmt(avg, 2), fmt(S.reduce((a, v) => a + v, 0), 2), fmt(t * 1.1, 2)]),
      e: `Total = ${S.map((v, i) => `${v}×${fmt(W[i], 2)}`).join(" + ")} = ${fmt(t, 2)}. Ingat: potensi tanpa izin jelas tidak diskor dan ditunda.` };
  }},
  // ---------- LKP 5: harga minimum ----------
  { m: 5, name: "Harga minimum", gen() {
    const c = rnd(10, 30) * 1000, m = pick([0.2, 0.25, 0.3]);
    const p = Math.ceil(c / (1 - m));
    return { q: `Biaya variabel ${rp(c)}/unit, target margin harga ${pct(m, 0)}. Harga minimum (bulat ke atas)?`,
      o: opts(rp(p), [rp(c * (1 + m)), rp(c / m), rp(c + m * 10000)]),
      e: `Margin dihitung dari harga → harga = biaya ÷ (1 − margin) = ${fmt(c)} ÷ ${fmt(1 - m, 2)} = ${rp(p)}. Biaya × (1 + m) adalah markup, hasilnya terlalu rendah.` };
  }},
  // ---------- LKP 5: promo vs baseline ----------
  { m: 5, name: "Evaluasi promo", gen() {
    const c = 16000, p = pick([24000, 25000, 26000]), pp = p - pick([1000, 2000, 3000]), vb = pick([80, 100, 120]), vp = Math.round(vb * pick([1.3, 1.5, 1.7])), bp = pick([150000, 200000, 250000]);
    const kb = vb * (p - c), kp = vp * (pp - c) - bp, need = Math.ceil((kb + bp) / (pp - c)), diff = kp - kb;
    return { q: `Harga normal ${rp(p)}, biaya ${rp(c)}/unit, baseline ${vb} unit. Promo: harga ${rp(pp)}, terjual ${vp} unit, biaya promo ${rp(bp)}. Selisih kontribusi promo vs baseline?`,
      o: opts(`${diff >= 0 ? "+" : "−"}${rp(Math.abs(diff))} (impas di ${need} unit)`, [`+${rp(vp * pp - vb * p)} (selisih omzet)`, `${diff + bp >= 0 ? "+" : "−"}${rp(Math.abs(diff + bp))} (lupa biaya promo)`, `${diff >= 0 ? "−" : "+"}${rp(Math.abs(diff))} (impas di ${vp} unit)`]),
      e: `Baseline = ${vb} × (${fmt(p)} − ${fmt(c)}) = ${rp(kb)}. Promo neto = ${vp} × (${fmt(pp)} − ${fmt(c)}) − ${fmt(bp)} = ${rp(kp)}. Selisih ${rp(diff)}. Volume impas = (${fmt(kb)} + ${fmt(bp)}) ÷ ${fmt(pp - c)} = ${need} unit. Yang dinilai kontribusi, bukan omzet.` };
  }},
  // ---------- LKP 5: CAC & ROAS ----------
  { m: 5, name: "CAC & ROAS", gen() {
    const ad = pick([100000, 150000, 200000, 300000]), nb = rnd(15, 60), u = rnd(30, 120), pr = pick([20000, 23000, 25000]);
    const cac = ad / nb, roas = u * pr / ad;
    return { q: `Biaya iklan ${rp(ad)}, pelanggan baru ${nb} orang, unit teratribusi ${u} × harga ${rp(pr)}. CAC dan ROAS?`,
      o: opts(`CAC ${rp(cac)}; ROAS ${fmt(roas, 1)}x`, [`CAC ${rp(ad / u)}; ROAS ${fmt(roas, 1)}x`, `CAC ${rp(cac)}; ROAS ${fmt(ad / (u * pr), 2)}x`, `CAC ${rp(nb * 1000)}; ROAS ${fmt(u / nb, 1)}x`]),
      e: `CAC = biaya iklan ÷ pelanggan baru = ${rp(cac)}. ROAS = omzet teratribusi ÷ biaya iklan = ${rp(u * pr)} ÷ ${rp(ad)} = ${fmt(roas, 1)}x. ROAS adalah omzet, bukan laba, dan belum membuktikan incrementality.` };
  }},
  // ---------- LKP 5: eksposur kas ----------
  { m: 5, name: "Eksposur kas mitra", gen() {
    const c = 16000, v = rnd(80, 160, 10), ch = pick([500, 1000]), ft = pick([50000, 100000]), lim = 2000000;
    const ex = v * (c + ch) + ft;
    return { q: `Penawaran mitra: ${v} unit, biaya produk ${rp(c)}/unit, biaya kanal ${rp(ch)}/unit, biaya tetap ${rp(ft)}, dibayar setelah tempo. Batas kas ${rp(lim)}. Eksposur kas dan statusnya?`,
      o: opts(`${rp(ex)} – ${ex <= lim ? "dalam batas" : "melebihi batas"}`, [`${rp(v * c)} – dalam batas`, `${rp(ex)} – ${ex <= lim ? "melebihi batas" : "dalam batas"}`, `${rp(v * (c + ch))} – dalam batas`]),
      e: `Eksposur = biaya yang dikeluarkan dulu sebelum mitra membayar = ${v} × (${fmt(c)} + ${fmt(ch)}) + ${fmt(ft)} = ${rp(ex)}; bandingkan dengan batas ${rp(lim)}.` };
  }},
  // ---------- LKP 6: DSCR ----------
  { m: 6, name: "DSCR", gen() {
    const vol = rnd(30, 70) * 100, k = 9000, ft = rnd(15, 30) * 1000000, P = rnd(3, 6) * 10000000, n = 3, r = pick([0.08, 0.1, 0.12]);
    const cf = vol * k - ft, ds = P / n + P * r, d = cf / ds;
    if (cf <= 0) return this.gen();
    return { q: `Tahun 1: tambahan ${fmt(vol)} kemasan × kontribusi ${rp(k)}, biaya tetap proyek ${rp(ft)}. Pinjaman ${rp(P)}, tenor ${n} tahun pokok tetap, bunga ${pct(r, 0)} saldo menurun. DSCR tahun 1 (ambang 1,2)?`,
      o: opts(`${fmt(d, 2)} – ${d >= 1.2 ? "memenuhi" : "di bawah ambang"}`, [`${fmt(cf / (P * r), 2)} – memenuhi`, `${fmt(cf / (P / n), 2)} – ${cf / (P / n) >= 1.2 ? "memenuhi" : "di bawah ambang"}`, `${fmt(d, 2)} – ${d >= 1.2 ? "di bawah ambang" : "memenuhi"}`]),
      e: `CFADS = ${fmt(vol)} × ${fmt(k)} − ${fmt(ft)} = ${rp(cf)}. Debt service = pokok ${rp(P / n)} + bunga ${rp(P * r)} = ${rp(ds)}. DSCR = ${fmt(d, 2)}. Pembagi harus pokok + bunga, bukan salah satunya.` };
  }},
  // ---------- LKP 6: pinjaman ----------
  { m: 6, name: "Struktur dana", gen() {
    const inv = rnd(3, 8) * 10000000, mk = rnd(1, 3) * 5000000, own = rnd(1, 4) * 5000000;
    const need = inv + mk, loan = need - own;
    return { q: `Investasi peralatan ${rp(inv)}, modal kerja ${rp(mk)}, modal sendiri tersedia ${rp(own)}. Kebutuhan dan pinjaman?`,
      o: opts(`Kebutuhan ${rp(need)}; pinjaman ${rp(loan)}`, [`Kebutuhan ${rp(inv)}; pinjaman ${rp(inv - own)}`, `Kebutuhan ${rp(need)}; pinjaman ${rp(need)}`, `Kebutuhan ${rp(need + own)}; pinjaman ${rp(need)}`]),
      e: `Kebutuhan = investasi + modal kerja = ${rp(need)}. Pinjaman = kebutuhan − modal sendiri = ${rp(loan)}. Sumber harus sama dengan penggunaan (selisih 0).` };
  }},
  // ---------- LKP 7: PPh potong ----------
  { m: 7, name: "PPh dipotong", gen() {
    const t = pick([{ n: "jasa pemeliharaan", r: 0.02, p: "PPh 23" }, { n: "sewa bangunan", r: 0.1, p: "PPh 4(2)" }]);
    const b = rnd(1, 12) * 1000000, tax = b * t.r;
    return { q: `Koperasi membayar ${t.n} bruto ${rp(b)} dan wajib memotong ${t.p} (${pct(t.r, 0)}). Berapa yang ditransfer ke vendor dan utang pajaknya?`,
      o: opts(`Transfer ${rp(b - tax)}; utang ${t.p} ${rp(tax)}`, [`Transfer ${rp(b)}; utang ${t.p} ${rp(tax)}`, `Transfer ${rp(b + tax)}; utang ${t.p} ${rp(tax)}`, `Transfer ${rp(b - tax)}; tidak ada utang pajak`]),
      e: `Beban diakui bruto ${rp(b)}. Pajak dipotong ${pct(t.r, 0)} × ${fmt(b)} = ${rp(tax)} (utang pajak, disetor koperasi). Vendor menerima bersih ${rp(b - tax)}.` };
  }},
  // ---------- LKP 7: PPh final ----------
  { m: 7, name: "PPh final", gen() {
    const om = rnd(20, 80) * 1000000, t = om * 0.005;
    return { q: `Omzet koperasi bulan ini ${rp(om)} dan memenuhi syarat PPh final 0,5%. Berapa PPh final yang ditanggung?`,
      o: opts(rp(t), [rp(om * 0.05), rp(om * 0.005 * 12), rp(om * 0.11)]),
      e: `PPh final = 0,5% × omzet = 0,005 × ${fmt(om)} = ${rp(t)}; dicatat lewat jurnal penyesuaian dan disetor paling lambat tanggal 15 bulan berikutnya.` };
  }},
  // ---------- LKP 7: kas kecil ----------
  { m: 7, name: "Plafon kas kecil", gen() {
    const a = rnd(5, 20) * 10000, d = rnd(3, 7), b = rnd(5, 20) * 10000;
    return { q: `Rata-rata pemakaian kas kecil ${rp(a)}/hari, pengisian kembali tiap ${d} hari, buffer ${rp(b)}. Plafon imprest?`,
      o: opts(rp(a * d + b), [rp(a * d), rp(a + b), rp((a + b) * d)]),
      e: `Plafon = rata-rata harian × hari pengisian + buffer = ${fmt(a)} × ${d} + ${fmt(b)} = ${rp(a * d + b)}.` };
  }},
  // ---------- LKP 7: current ratio ----------
  { m: 7, name: "Rasio likuiditas", gen() {
    const kas = rnd(10, 40) * 1000000, pi = rnd(1, 5) * 1000000, pe = rnd(10, 30) * 1000000, kl = rnd(8, 25) * 1000000;
    const cr = (kas + pi + pe) / kl, qr = (kas + pi) / kl;
    return { q: `Kas & bank ${rp(kas)}, piutang ${rp(pi)}, persediaan ${rp(pe)}, kewajiban lancar ${rp(kl)}. Current ratio dan quick ratio?`,
      o: opts(`Current ${fmt(cr, 2)}x; quick ${fmt(qr, 2)}x`, [`Current ${fmt(qr, 2)}x; quick ${fmt(cr, 2)}x`, `Current ${fmt(cr, 2)}x; quick ${fmt(kas / kl, 2)}x`, `Current ${fmt(kl / (kas + pi + pe), 2)}x; quick ${fmt(qr, 2)}x`]),
      e: `Current = aset lancar ÷ kewajiban lancar = ${fmt(kas + pi + pe)} ÷ ${fmt(kl)} = ${fmt(cr, 2)}x. Quick = (aset lancar − persediaan) ÷ kewajiban lancar = ${fmt(qr, 2)}x.` };
  }},
  // ---------- LKP 8: skor risiko ----------
  { m: 8, name: "Level risiko", gen() {
    const L = rnd(1, 5), I = rnd(1, 5), s = L * I, lim = 9;
    const lvl = s <= 4 ? "Rendah" : s <= 9 ? "Sedang" : s <= 16 ? "Tinggi" : "Ekstrem";
    const others = ["Rendah", "Sedang", "Tinggi", "Ekstrem"].filter(x => x !== lvl);
    return { q: `Risiko residual dengan likelihood ${L} dan impact ${I}. Skor, level, dan status terhadap limit ${lim}?`,
      o: opts(`${s} – ${lvl} – ${s > lim ? "eskalasi" : "dalam limit"}`, [`${L + I} – ${L + I <= 4 ? "Rendah" : L + I <= 9 ? "Sedang" : "Tinggi"} – dalam limit`, `${s} – ${others[0]} – ${s > lim ? "eskalasi" : "dalam limit"}`, `${s} – ${lvl} – ${s > lim ? "dalam limit" : "eskalasi"}`]),
      e: `Skor = L × I = ${L} × ${I} = ${s}. Kategori: 1–4 rendah, 5–9 sedang, 10–16 tinggi, 17–25 ekstrem. ${s > lim ? "Di atas limit 9 → eskalasi." : "Tidak melebihi limit 9."}${I === 5 ? " Catatan K3: impact 5 tetap wajib eskalasi." : ""}` };
  }},
  // ---------- LKP 8: uji kontrol ----------
  { m: 8, name: "Uji kontrol", gen() {
    const n = rnd(3, 10), g = rnd(0, Math.min(3, n - 1));
    const eff = g === 0;
    return { q: `Kontrol diuji dengan ${n} sampel, ${g} gagal. Limit pengecualian 0%. Persentase gagal dan simpulan pelaksanaan?`,
      o: opts(`${pct(g / n)} – ${eff ? "efektif" : "tidak efektif"}`, [`${pct(g / n)} – ${eff ? "tidak efektif" : "efektif"}`, `${pct((n - g) / n)} – efektif`, `${pct(g / (n - g || 1))} – ${eff ? "efektif" : "tidak efektif"}`]),
      e: `% gagal = gagal ÷ sampel = ${g} ÷ ${n} = ${pct(g / n)}. Dengan limit 0%, ${eff ? "tidak ada pengecualian → efektif" : "satu pengecualian saja sudah membuat kontrol tidak efektif"}. Hasil sampel nonstatistik tidak diproyeksikan ke populasi.` };
  }},
  // ---------- LKP 9: modal sendiri ----------
  { m: 9, name: "Modal sendiri", gen() {
    const sp = rnd(2, 6) * 10000000, sw = rnd(2, 8) * 5000000, cd = rnd(1, 6) * 5000000, hb = rnd(0, 3) * 5000000, ss = rnd(1, 5) * 5000000, mp = rnd(1, 5) * 5000000, ta = rnd(20, 40) * 10000000;
    const ms = sp + sw + cd + hb;
    return { q: `SP ${rp(sp)}, SW ${rp(sw)}, cadangan ${rp(cd)}, hibah ${rp(hb)}, simpanan sukarela ${rp(ss)}, modal penyertaan ${rp(mp)}, total aset ${rp(ta)}. Modal sendiri dan rasionya terhadap aset?`,
      o: opts(`${rp(ms)}; ${pct(ms / ta)}`, [`${rp(ms + ss)}; ${pct((ms + ss) / ta)}`, `${rp(ms + ss + mp)}; ${pct((ms + ss + mp) / ta)}`, `${rp(ms + mp)}; ${pct((ms + mp) / ta)}`]),
      e: `Modal sendiri = SP + SW + cadangan + hibah = ${rp(ms)}. Simpanan sukarela (bisa ditarik) dan modal penyertaan dicatat terpisah. Rasio = ${fmt(ms)} ÷ ${fmt(ta)} = ${pct(ms / ta)} (deskriptif).` };
  }},
  // ---------- LKP 9: gap pendanaan ----------
  { m: 9, name: "Gap pendanaan", gen() {
    const need = rnd(15, 40) * 10000000, kas = rnd(1, 5) * 10000000, ang = rnd(1, 3) * 10000000, eq = rnd(8, 15) * 10000000;
    const gap = need - kas - ang;
    return { q: `Kebutuhan proyek ${rp(need)}. Kas internal tersedia ${rp(kas)}, kontribusi anggota tambahan ${rp(ang)}, total ekuitas di neraca ${rp(eq)}. Kebutuhan eksternal?`,
      o: opts(rp(gap), [rp(need - eq), rp(need), rp(need - kas)]),
      e: `Yang dikurangkan hanya dana internal yang benar-benar tersedia: ${rp(kas)} + ${rp(ang)}. Ekuitas sudah tertanam di aset lain. Gap = ${rp(gap)}.` };
  }},
  // ---------- LKP 10: prioritas kebutuhan ----------
  { m: 10, name: "Prioritas kebutuhan", gen() {
    const rows = [["Validasi NIK unik"], ["Unggah dokumen wajib"], ["Maker-checker"]].map(r => [r[0], rnd(2, 5), rnd(2, 5)]);
    rows.forEach(r => r.push(r[1] * 0.6 + r[2] * 0.4));
    const best = rows.slice().sort((a, b) => b[3] - a[3])[0];
    if (rows.filter(r => r[3] === best[3]).length > 1) return GENERATORS.find(g => g.name === "Prioritas kebutuhan").gen();
    const desc = rows.map(r => `${r[0]} (dampak ${r[1]}, urgensi ${r[2]})`).join("; ");
    return { q: `Skor prioritas = dampak × 60% + urgensi × 40%. ${desc}. Mana prioritas tertinggi?`,
      o: opts(`${best[0]} (${fmt(best[3], 1)})`, rows.filter(r => r !== best).map(r => `${r[0]} (${fmt(r[3], 1)})`).concat([`${best[0]} (${fmt(best[1] + best[2], 1)})`])),
      e: rows.map(r => `${r[0]}: ${r[1]}×0,6 + ${r[2]}×0,4 = ${fmt(r[3], 1)}`).join("; ") + ". Lalu tetapkan uji penerimaan dan PIC." };
  }},
  // ---------- LKP 10: rekonsiliasi stok ----------
  { m: 10, name: "Rekonsiliasi stok", gen() {
    const a = rnd(20, 60), t = rnd(10, 40), j = rnd(10, a + t - 10), r = rnd(0, 3), app = a + t - j - r, d = pick([-2, -1, 1, 2]), f = app + d;
    return { q: `Produk X: awal ${a}, terima layak ${t}, terjual ${j}, retur dari stok ${r}, hitung fisik ${f}. Stok aplikasi dan selisihnya?`,
      o: opts(`Aplikasi ${app}; selisih ${d > 0 ? "+" : ""}${d}`, [`Aplikasi ${a + t - j}; selisih ${f - (a + t - j) > 0 ? "+" : ""}${f - (a + t - j)}`, `Aplikasi ${app}; selisih ${-d > 0 ? "+" : ""}${-d}`, `Aplikasi ${a + t + r - j}; selisih ${f - (a + t + r - j)}`]),
      e: `Stok aplikasi = ${a} + ${t} − ${j} − ${r} = ${app}. Selisih = fisik − aplikasi = ${f} − ${app} = ${d}. Hitung ulang, telusuri dokumen, berita acara, koreksi setelah disetujui.` };
  }},
];

function shuffleArr(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const GENERATORS_OK = true;
function makeCalc(mods, n) {
  const gens = shuffleArr(GENERATORS.filter(g => mods.includes(g.m)));
  if (!gens.length) return [];
  const out = [];
  for (let i = 0; i < n; i++) {
    const g = gens[i % gens.length];
    let r, tries = 0;
    do { r = g.gen(); tries++; } while (tries < 40 && (r.o.length !== 4 || new Set(r.o).size !== 4 || r.o.some(x => /NaN|Infinity|undefined/.test(x))));
    out.push({ m: g.m, q: r.q, o: r.o, e: r.e, calc: true });
  }
  return out;
}
