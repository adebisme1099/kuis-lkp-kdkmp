// Login, kunci perangkat, lalu memuat isi soal dari server.
const SAWERIA_URL = "https://saweria.co/KDKMP2MAR";
document.querySelectorAll(".sawerlink").forEach(a => a.href = SAWERIA_URL);
const B = id => document.getElementById(id);
function deviceId() {
  let d = localStorage.getItem("kdkmp_device");
  if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join("")); localStorage.setItem("kdkmp_device", d); }
  return d;
}
const authHeaders = () => ({ Authorization: "Bearer " + (localStorage.getItem("kdkmp_token") || ""), "X-Device": deviceId() });
function addScript(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
let loaded = false;
async function loadApp() {
  const r = await fetch("/api/content", { headers: authHeaders(), cache: "no-store" });
  if (!r.ok) return false;
  const js = await r.text();
  const url = URL.createObjectURL(new Blob([js], { type: "text/javascript" }));
  await addScript(url); URL.revokeObjectURL(url);
  await addScript("app.js");
  loaded = true;
  B("login").classList.add("hide"); B("home").classList.remove("hide");
  const nm = localStorage.getItem("kdkmp_name");
  if (nm) { B("who").textContent = "Halo, " + nm; B("who").classList.remove("hide"); }
  B("logout").classList.remove("hide");
  return true;
}
B("lform").onsubmit = async e => {
  e.preventDefault();
  B("lerr").textContent = ""; B("lbtn").disabled = true; B("lbtn").textContent = "Memeriksa…";
  try {
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: B("lu").value, password: B("lp").value, device: deviceId() }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Gagal masuk.");
    localStorage.setItem("kdkmp_token", j.token); localStorage.setItem("kdkmp_name", j.name || j.username);
    if (!(await loadApp())) throw new Error("Gagal memuat soal. Coba lagi.");
  } catch (err) { B("lerr").textContent = err.message; }
  B("lbtn").disabled = false; B("lbtn").textContent = "Masuk";
};
B("logout").onclick = async () => {
  try { await fetch("/api/logout", { method: "POST", headers: authHeaders() }); } catch {}
  localStorage.removeItem("kdkmp_token"); localStorage.removeItem("kdkmp_name");
  location.reload();
};
if (localStorage.getItem("kdkmp_token")) loadApp().catch(() => {});
