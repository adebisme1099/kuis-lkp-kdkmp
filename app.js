const $ = id => document.getElementById(id);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = "ABCD";
const KIND = { pg: "Pilihan ganda", istilah: "Istilah", hitung: "Hitung", skkni: "SKKNI" };
const kpName = k => KP[k] ? KP[k].judul : (+k === 0 ? "Semua KP (unit wajib)" : "");

// Soal hitung: hanya jenis yang relevan dengan ujian, dipetakan ke Kelompok Pekerjaan
const CALC_MAP = {
  1: ["Partisipasi anggota", "Simpanan terkumpul", "BEP unit", "Proyeksi permintaan", "Payback period", "Risiko residual", "Kepatuhan K3"],
  2: ["ROP", "Kuantitas pesan", "Safety stock", "Shrinkage", "Three-way match", "Perputaran stok", "Margin kotor", "Harga dari markup", "Harga minimum", "Kebutuhan staf", "Rekonsiliasi stok"],
  3: ["Rekonsiliasi kas", "Kas akhir forecast", "SHU dan cadangan", "Plafon kas kecil", "Quick ratio", "Penyusutan"],
  4: ["Volume impas promo", "Konversi kampanye", "CAC & ROAS", "Evaluasi promo", "Deviasi realisasi", "Eksposur kas mitra"],
};
const CALC = [];
Object.entries(CALC_MAP).forEach(([kp, names]) => names.forEach(n => { const g = GENERATORS.find(x => x.name === n); if (g) CALC.push({ ...g, m: +kp }); }));
function calcQs(kps, n) {
  const gens = shuffle(CALC.filter(g => kps.includes(g.m)));
  if (!gens.length) return [];
  const out = [];
  for (let i = 0; i < n; i++) {
    const g = gens[i % gens.length];
    let r, tries = 0;
    do { r = g.gen(); tries++; } while (tries < 40 && (r.o.length !== 4 || new Set(r.o).size !== 4 || r.o.some(x => /NaN|Infinity|undefined/.test(x))));
    out.push({ m: g.m, kind: "hitung", q: r.q, o: r.o, e: r.e });
  }
  return out;
}

// ---------------- Home ----------------
$("mods").innerHTML = Object.keys(KP).map(k => `<label><input type="checkbox" value="${k}" checked> ${KP[k].judul}</label>`).join("");
const selected = () => [...document.querySelectorAll("#mods input:checked")].map(i => +i.value);
function updAvail() {
  const s = selected();
  const nPg = PG.filter(q => s.includes(q.kp)).length, nPo = PORTO.filter(q => s.includes(q.kp)).length;
  const ts = TERMS.filter(t => s.includes(t.m)), nk = ts.reduce((a, t) => a + t.s.length, 0), ng = CALC.filter(g => s.includes(g.m)).length;
  $("avail").textContent = s.length ? `Untuk KP terpilih: ${nPg} soal PG, ${nPo} pertanyaan portofolio, ${ts.length} flashcard, ${nk} soal istilah, ${ng} jenis soal hitung. Ujian PG asli, esai, dan wawancara selalu memakai semua soal.` : "Pilih minimal satu Kelompok Pekerjaan.";
  document.querySelectorAll(".mode.kpdep").forEach(b => b.disabled = !s.length);
}
$("mods").addEventListener("change", updAvail);
$("all").onclick = () => { document.querySelectorAll("#mods input").forEach(i => i.checked = true); updAvail(); };
$("none").onclick = () => { document.querySelectorAll("#mods input").forEach(i => i.checked = false); updAvail(); };
updAvail();

const SECTIONS = ["home", "quiz", "result", "iv", "rk", "fc"];
function show(id) { SECTIONS.forEach(s => $(s).classList.toggle("hide", s !== id)); window.scrollTo(0, 0); }
document.querySelectorAll("[data-home]").forEach(b => b.onclick = () => { stopTimer(); show("home"); });

const pgItem = q => ({ m: q.kp, kind: "pg", q: q.q, ref: `Soal ${q.n} · ${q.ek}`, o: [q.o[q.k], ...q.o.filter((_, i) => i !== q.k)], orig: q.o.map((t, i) => ({ t, ok: i === q.k })), e: `Kunci: ${L[q.k]}. ${q.e}` });

document.querySelectorAll(".mode").forEach(b => b.onclick = () => {
  const mode = b.dataset.mode, s = selected(), n = +$("count").value;
  if (mode === "ujian") startQuiz(PG.map(pgItem), true, 30 * 60);
  else if (mode === "pg") startQuiz(PG.filter(q => s.includes(q.kp)).map(pgItem));
  else if (mode === "istilah") startQuiz(termQs(s, n));
  else if (mode === "hitung") startQuiz(calcQs(s, n));
  else if (mode === "esai") startIv(ESAI.map(x => ({ ...x, src: "Esai" })), false);
  else if (mode === "lisan") startIv(LISAN.map(x => ({ ...x, src: "Wawancara" })), false);
  else if (mode === "porto") startIv(PORTO.filter(x => s.includes(x.kp)).map(x => ({ ...x, src: "Portofolio" })), true);
  else if (mode === "ringkas") startRk(s);
  else if (mode === "skkni") startPeta(s);
  else if (mode === "spg") startQuiz(skkniQs(s));
  else if (mode === "slisan") startIv(SLISAN.filter(x => x.kp === 0 || s.includes(x.kp)).map(x => ({ ...x, src: "Wawancara SKKNI" })), true);
  else if (mode === "flash") startFc(s);
});

// ---------------- Latihan topik SKKNI + alur unit ----------------
function skkniQs(kps) {
  const inKp = kp => kp === 0 || kps.includes(kp);
  const fixed = SPG.filter(q => inKp(q.kp)).map(q => ({ m: q.kp, kind: "skkni", ref: "SKKNI " + q.ref, q: q.q, o: [q.o[q.k], ...q.o.filter((_, i) => i !== q.k)], e: q.e }));
  const flow = [];
  SKKNI.filter(u => inKp(u.kp)).forEach(u => {
    for (let i = 0; i < u.alur.length - 1; i++) {
      const others = shuffle(u.alur.filter((_, j) => j !== i && j !== i + 1)).slice(0, 3);
      if (others.length < 3) continue;
      flow.push({ m: u.kp, kind: "skkni", ref: `Alur unit ${u.kode}`, q: `Menurut alur kerja SKKNI unit "${u.judul}", setelah langkah:\n“${u.alur[i]}”\n\nlangkah berikutnya adalah…`, o: [u.alur[i + 1], ...others], e: "Alur lengkap: " + u.alur.map((a, j) => `${j + 1}) ${a}`).join(" → ") });
    }
  });
  return shuffle(fixed).concat(shuffle(flow).slice(0, 10));
}

// ---------------- Istilah (situasi → istilah) ----------------
function termQs(kps, n) {
  const pool = TERMS.filter(t => kps.includes(t.m)).flatMap(t => t.s.map(sc => ({ t, sc })));
  return shuffle(pool).slice(0, n).map(({ t, sc }) => {
    const fine = x => x !== t && !(t.g && x.g === t.g);
    const same = shuffle(TERMS.filter(x => fine(x) && x.m === t.m)), other = shuffle(TERMS.filter(x => fine(x) && x.m !== t.m));
    const wrong = same.slice(0, 2).concat(other).slice(0, 3);
    return { m: t.m, kind: "istilah", q: `Situasi:\n“${sc}”\n\nIstilah yang paling tepat untuk situasi ini adalah…`, o: [t.t, ...wrong.map(w => w.t)], e: `${t.t}: ${t.d} Contoh: ${t.x}` };
  });
}

// ---------------- Quiz engine ----------------
let deck = [], idx = 0, score = 0, answers = [], exam = false, timerId = null, deadline = 0;
function startQuiz(items, isExam = false, seconds = 0) {
  if (!items.length) { alert("Belum ada soal untuk pilihan ini."); return; }
  deck = items.map(q => ({ ...q, opts: q.orig ? q.orig : shuffle(q.o.map((t, i) => ({ t, ok: i === 0 }))) }));
  idx = 0; score = 0; answers = []; exam = isExam;
  $("sc").classList.toggle("hide", exam);
  $("timer").classList.toggle("hide", !exam);
  if (exam) { deadline = Date.now() + seconds * 1000; tick(); timerId = setInterval(tick, 500); }
  show("quiz"); render();
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
function tick() {
  const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
  $("timer").textContent = `⏱ ${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  if (left <= 0) { stopTimer(); finish(true); }
}
function render() {
  const q = deck[idx];
  $("pos").textContent = `Soal ${idx + 1} dari ${deck.length}`;
  $("sc").textContent = `Benar: ${score}`;
  $("prog").style.width = (idx / deck.length * 100) + "%";
  $("mtag").textContent = [kpName(q.m), q.ref || KIND[q.kind]].filter(Boolean).join(" · ");
  $("qtext").textContent = q.q;
  $("fb").innerHTML = ""; $("next").classList.add("hide"); $("opts").innerHTML = "";
  q.opts.forEach((o, i) => {
    const b = document.createElement("button");
    b.className = "opt"; b.innerHTML = `<b>${L[i]}.</b> `;
    b.appendChild(document.createTextNode(o.t));
    b.onclick = () => choose(i);
    $("opts").appendChild(b);
  });
}
function choose(i) {
  const q = deck[idx], ok = q.opts[i].ok;
  const btns = $("opts").querySelectorAll("button");
  btns.forEach(b => b.disabled = true);
  if (ok) score++;
  answers.push({ q, chosen: `${L[i]}. ${q.opts[i].t}`, right: `${L[q.opts.findIndex(o => o.ok)]}. ${q.opts.find(o => o.ok).t}`, ok });
  if (exam) { btns[i].classList.add("sel"); setTimeout(advance, 250); return; }
  btns.forEach((b, k) => { if (q.opts[k].ok) b.classList.add("ok"); });
  if (!ok) btns[i].classList.add("bad");
  const fb = document.createElement("div");
  fb.className = "fb " + (ok ? "ok" : "bad");
  fb.innerHTML = `<strong>${ok ? "Benar!" : "Belum tepat."}</strong> `;
  fb.appendChild(document.createTextNode(q.e));
  $("fb").appendChild(fb);
  $("sc").textContent = `Benar: ${score}`;
  $("next").textContent = idx + 1 < deck.length ? "Lanjut" : "Lihat hasil";
  $("next").classList.remove("hide"); $("next").focus();
}
function advance() { idx++; idx < deck.length ? render() : finish(); }
$("next").onclick = advance;
$("quit").onclick = () => answers.length ? finish() : (stopTimer(), show("home"));
function finish(timeUp = false) {
  stopTimer();
  if (exam) for (let k = answers.length; k < deck.length; k++) { const q = deck[k]; answers.push({ q, chosen: "(tidak dijawab)", right: `${L[q.opts.findIndex(o => o.ok)]}. ${q.opts.find(o => o.ok).t}`, ok: false }); }
  const n = answers.length, p = Math.round(score / n * 100);
  $("rtitle").textContent = exam ? (timeUp ? "Waktu habis! Hasil ujian" : "Hasil ujian") : "Hasil";
  $("pct").textContent = p + "%";
  $("sum").textContent = `${score} benar dari ${n} soal. ` + (p >= 80 ? "Mantap, sudah siap!" : p >= 60 ? "Lumayan, pelajari pembahasan di bawah." : "Ulangi KP yang skornya rendah, lalu coba lagi.");
  const per = {};
  answers.forEach(a => { per[a.q.m] = per[a.q.m] || [0, 0]; per[a.q.m][1]++; if (a.ok) per[a.q.m][0]++; });
  $("permod").innerHTML = "<tr><th>Kelompok Pekerjaan</th><th>Benar</th></tr>" + Object.keys(per).sort((a, b) => a - b).map(m => `<tr><td>${kpName(m)}</td><td>${per[m][0]} / ${per[m][1]}</td></tr>`).join("");
  const wrong = answers.filter(a => !a.ok);
  $("retryWrong").disabled = wrong.length === 0;
  const rv = $("review"); rv.innerHTML = "";
  if (!wrong.length) rv.innerHTML = '<p class="muted">Tidak ada jawaban salah. 🎉</p>';
  wrong.forEach(a => {
    const d = document.createElement("div"); d.className = "rev";
    const add = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; d.appendChild(e); };
    add("span", "tag", [kpName(a.q.m), a.q.ref || KIND[a.q.kind]].filter(Boolean).join(" · "));
    add("p", "", a.q.q);
    add("div", "y", "Jawabanmu: " + a.chosen);
    add("div", "c", "Jawaban benar: " + a.right);
    add("p", "muted", a.q.e);
    rv.appendChild(d);
  });
  show("result");
}
$("retryWrong").onclick = () => { const w = answers.filter(a => !a.ok).map(a => a.q); startQuiz(w.some(q => q.orig) ? w : shuffle(w)); };

// ---------------- Simulasi esai / wawancara / portofolio ----------------
let ivDeck = [], ivIdx = 0, ivGot = 0, ivTot = 0;
function startIv(items, rand) {
  if (!items.length) { alert("Belum ada pertanyaan untuk pilihan ini."); return; }
  ivDeck = rand ? shuffle(items) : items.slice();
  ivIdx = 0; ivGot = 0; ivTot = 0;
  show("iv"); ivRender();
}
function ivRender() {
  const t = ivDeck[ivIdx];
  $("ivpos").textContent = `${t.src} ${ivIdx + 1} dari ${ivDeck.length}`;
  $("ivsc").textContent = ivTot ? `Poin tersebut: ${ivGot}/${ivTot}` : "";
  $("ivprog").style.width = (ivIdx / ivDeck.length * 100) + "%";
  $("ivtag").textContent = `${t.src} · ${kpName(t.kp)}`;
  $("ivq").textContent = t.q;
  $("ivans").value = "";
  $("ivkey").classList.add("hide"); $("ivshow").classList.remove("hide");
  $("ivpoin").innerHTML = ""; $("ivlanjut").innerHTML = "";
  t.poin.forEach(p => {
    const l = document.createElement("label"); l.className = "poin";
    const c = document.createElement("input"); c.type = "checkbox";
    l.appendChild(c); l.appendChild(document.createTextNode(p));
    $("ivpoin").appendChild(l);
  });
  t.lanjut.forEach(p => { const li = document.createElement("li"); li.textContent = p; $("ivlanjut").appendChild(li); });
}
$("ivshow").onclick = () => { $("ivkey").classList.remove("hide"); $("ivshow").classList.add("hide"); };
function ivTally() {
  if ($("ivkey").classList.contains("hide")) return;
  ivGot += $("ivpoin").querySelectorAll("input:checked").length;
  ivTot += ivDeck[ivIdx].poin.length;
}
$("ivnext").onclick = () => { ivTally(); ivIdx++; ivIdx < ivDeck.length ? ivRender() : ivDone(); };
$("ivquit").onclick = () => { ivTally(); ivDone(); };
function ivDone() {
  const p = ivTot ? Math.round(ivGot / ivTot * 100) : 0;
  $("rtitle").textContent = "Hasil simulasi";
  $("pct").textContent = ivTot ? p + "%" : "–";
  $("sum").textContent = ivTot ? `Kamu menyebut ${ivGot} dari ${ivTot} poin kunci. ${p >= 75 ? "Jawabanmu sudah lengkap." : "Latih lagi bagian yang poinnya sering terlewat."}` : "Belum ada pertanyaan yang dinilai.";
  $("permod").innerHTML = ""; $("review").innerHTML = '<p class="muted">Ulangi pertanyaan yang sama sambil mencoba menjawab pertanyaan lanjutan asesor. Untuk portofolio, kaitkan jawaban dengan dokumen produk yang kamu buat.</p>';
  $("retryWrong").disabled = true;
  show("result");
}

// ---------------- Ringkasan per Kelompok Pekerjaan ----------------
function startRk(kps) {
  const box = $("rklist"); box.innerHTML = ""; $("rktitle").textContent = "Ringkasan uji kompetensi";
  const intro = document.createElement("div"); intro.className = "rkmod";
  intro.innerHTML = "<h3>Gambaran ujian</h3>";
  const ul0 = document.createElement("ul");
  ["Tertulis pilihan ganda: 30 soal, 30 menit, dibagi ke 4 Kelompok Pekerjaan (KP 1 soal 1–4, KP 2 soal 5–15, KP 3 soal 16–25, KP 4 soal 26–30).",
   "Esai: 5 kasus manajer gerai (persediaan, prioritas pekerjaan, mesin kasir rusak, anggota vs umum, penjualan online).",
   "Wawancara: 10 pertanyaan (jatidiri, SWOT, harga, selisih kas, proporsi barang, planogram, motivasi tim, media promosi, MoU, kabel listrik/K3).",
   "Portofolio: pertanyaan 'sesuai produk yang dibuat' untuk tiap KP, dijawab dengan merujuk dokumen produk yang kamu susun.",
   "Pola jawaban lisan: data → cara/rumus → hasil → keputusan dan alasan → bukti, PIC, tenggat."].forEach(s => { const li = document.createElement("li"); li.textContent = s; ul0.appendChild(li); });
  intro.appendChild(ul0); box.appendChild(intro);
  kps.forEach(k => {
    const x = KP[k], d = document.createElement("div"); d.className = "rkmod";
    const add = (tag, txt, cls) => { const e = document.createElement(tag); e.textContent = txt; if (cls) e.className = cls; d.appendChild(e); return e; };
    const list = (title, arr) => { add("p", title, "muted"); const ul = document.createElement("ul"); arr.forEach(s => { const li = document.createElement("li"); li.textContent = s; ul.appendChild(li); }); d.appendChild(ul); };
    add("h3", x.judul);
    add("p", x.tujuan);
    list("Unit kompetensi:", x.unit.map(u => `${UNITS[u][0]} – ${UNITS[u][1]}`));
    list("Yang paling sering diuji:", x.fokus);
    list("Produk portofolio yang harus disiapkan:", x.produk);
    box.appendChild(d);
  });
  show("rk");
}

// ---------------- Peta SKKNI & bukti KUK ----------------
function startPeta(kps) {
  const box = $("rklist"); box.innerHTML = ""; $("rktitle").textContent = "Peta SKKNI & bukti KUK";
  const intro = document.createElement("div"); intro.className = "rkmod";
  intro.innerHTML = "<h3>Cara memakai peta ini</h3>";
  const p0 = document.createElement("p");
  p0.textContent = "SKKNI adalah standarnya (unit → elemen → KUK). LKP yang sudah kamu kerjakan adalah bukti bahwa kamu pernah melakukan tugas itu. Saat wawancara, jawab dengan pola: langkah sesuai alur unit → bukti (LKP/dokumen) → alasan. Unit 001.2 (koperasi) dan 019 (K3) selalu ikut di setiap KP.";
  intro.appendChild(p0); box.appendChild(intro);
  SKKNI.filter(u => u.kp === 0 || kps.includes(u.kp)).forEach(u => {
    const d = document.createElement("div"); d.className = "rkmod";
    const add = (tag, txt, cls) => { const e = document.createElement(tag); e.textContent = txt; if (cls) e.className = cls; d.appendChild(e); return e; };
    const list = (title, arr, ol) => { add("p", title, "muted"); const l = document.createElement(ol ? "ol" : "ul"); arr.forEach(s => { const li = document.createElement("li"); li.textContent = s; l.appendChild(li); }); d.appendChild(l); };
    add("h3", `${u.kode} · ${u.judul}`);
    add("p", `${kpName(u.kp)} · ${u.el} elemen, ${u.kuk} KUK`, "muted");
    list("Alur kerja (urutan jawaban):", u.alur, true);
    list("Aspek kritis (paling menentukan kompeten):", u.kritis);
    list("Bukti portofolio yang disiapkan:", u.bukti);
    list("LKP yang bisa dipakai sebagai bukti → KUK:", u.lkp.map(([a, b]) => `${a}: ${b}`));
    list("Contoh pertanyaan asesor:", u.tanya);
    box.appendChild(d);
  });
  show("rk");
}

// ---------------- Flashcard ----------------
let fc = [], fIdx = 0, fBack = false;
function startFc(kps) { fc = TERMS.filter(t => kps.includes(t.m)); fIdx = 0; fBack = false; show("fc"); fRender(); }
function fRender() {
  const t = fc[fIdx], f = $("flash");
  f.classList.toggle("back", fBack); f.innerHTML = "";
  if (!t) return;
  const add = (cls, txt) => { const e = document.createElement("div"); e.className = cls; e.textContent = txt; f.appendChild(e); };
  if (!fBack) { add("term", t.t); add("ctx", kpName(t.m)); }
  else { add("def", t.d); add("ex", "Contoh: " + t.x); add("ctx", t.t); }
  $("fpos").textContent = `${fIdx + 1} / ${fc.length}`;
}
$("flash").onclick = () => { fBack = !fBack; fRender(); };
$("flash").onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); fBack = !fBack; fRender(); } };
$("fnext").onclick = () => { fIdx = (fIdx + 1) % fc.length; fBack = false; fRender(); };
$("fprev").onclick = () => { fIdx = (fIdx - 1 + fc.length) % fc.length; fBack = false; fRender(); };
$("fshuf").onclick = () => { fc = shuffle(fc); fIdx = 0; fBack = false; fRender(); };
