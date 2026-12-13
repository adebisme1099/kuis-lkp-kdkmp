const A = id => document.getElementById(id);
let ADM = sessionStorage.getItem("kdkmp_admin") || "";
async function call(action, extra = {}) {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ admin: ADM, action, ...extra }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Gagal.");
  return j;
}
const fmtD = s => s ? new Date(s).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "–";
const loginText = (u, p) => `Akun latihan Manajer KDKMP\nLink: ${location.origin}\nUsername: ${u}\nPassword: ${p}\nCatatan: 1 akun hanya untuk 1 perangkat (perangkat pertama yang dipakai login).`;
function showCred(u, p) {
  const box = A("nres"); box.innerHTML = "";
  const d = document.createElement("div"); d.className = "okbox"; d.textContent = loginText(u, p); box.appendChild(d);
  const c = document.createElement("button"); c.className = "sec"; c.textContent = "Salin untuk dikirim ke WhatsApp";
  c.onclick = () => navigator.clipboard.writeText(loginText(u, p)).then(() => c.textContent = "Tersalin ✓");
  box.appendChild(c);
}
async function list() {
  const { users } = await call("list");
  A("cnt").textContent = `(${users.length})`;
  const t = A("tbl"); t.innerHTML = "<tr><th>Username</th><th>Nama / catatan</th><th>Dibuat</th><th>Perangkat</th><th>Terakhir login</th><th>Aksi</th></tr>";
  users.forEach(u => {
    const tr = document.createElement("tr");
    const td = txt => { const e = document.createElement("td"); e.textContent = txt; tr.appendChild(e); return e; };
    td(u.username); td([u.name, u.note].filter(Boolean).join(" · ")); td(fmtD(u.created));
    td(u.device ? "Terkunci (" + fmtD(u.bound) + ")" : "Belum dipakai"); td(fmtD(u.last));
    const a = td(""); a.className = "acts";
    const btn = (label, fn, cls) => { const b = document.createElement("button"); b.textContent = label; if (cls) b.className = cls; b.onclick = fn; a.appendChild(b); };
    btn("Reset perangkat", async () => { if (confirm(`Lepas kunci perangkat ${u.username}? Ia bisa login di perangkat baru.`)) { await call("resetDevice", { username: u.username }); list(); } }, "sec");
    btn("Password baru", async () => { if (confirm(`Buat password baru untuk ${u.username}?`)) { const r = await call("resetPassword", { username: u.username }); showCred(r.username, r.password); window.scrollTo(0, 0); } }, "sec");
    btn("Hapus", async () => { if (confirm(`Hapus akun ${u.username}?`)) { await call("delete", { username: u.username }); list(); } });
    t.appendChild(tr);
  });
}
async function enter() {
  try { await list(); A("alog").classList.add("hide"); A("apanel").classList.remove("hide"); sessionStorage.setItem("kdkmp_admin", ADM); }
  catch (e) { A("aerr").textContent = e.message; sessionStorage.removeItem("kdkmp_admin"); }
}
A("ain").onclick = () => { ADM = A("apw").value; A("aerr").textContent = ""; enter(); };
A("apw").onkeydown = e => { if (e.key === "Enter") A("ain").click(); };
A("ncreate").onclick = async () => {
  A("nerr").textContent = ""; A("nres").innerHTML = "";
  try {
    const r = await call("create", { username: A("nu").value, name: A("nn").value, note: A("nnote").value, password: A("np").value });
    showCred(r.username, r.password); ["nu", "nn", "nnote", "np"].forEach(i => A(i).value = ""); list();
  } catch (e) { A("nerr").textContent = e.message; }
};
A("refresh").onclick = () => list().catch(e => alert(e.message));
if (ADM) enter();
