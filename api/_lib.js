// Utilitas bersama: Redis (Upstash REST), hash password, token.
const crypto = require("crypto");

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  if (!URL_ || !TOKEN) throw new Error("NO_DB");
  const r = await fetch(URL_, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const toObj = arr => { const o = {}; if (Array.isArray(arr)) for (let i = 0; i < arr.length; i += 2) o[arr[i]] = arr[i + 1]; return o; };

async function getUser(u) { const o = toObj(await redis("HGETALL", "user:" + u)); return o.hash ? o : null; }

function hashPass(pw, salt = crypto.randomBytes(16).toString("hex")) {
  return { salt, hash: crypto.scryptSync(String(pw), salt, 32).toString("hex") };
}
function checkPass(pw, user) {
  const h = crypto.scryptSync(String(pw), user.salt, 32);
  const want = Buffer.from(user.hash, "hex");
  return want.length === h.length && crypto.timingSafeEqual(h, want);
}
function safeEq(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}
const randToken = () => crypto.randomBytes(24).toString("hex");
const cleanUser = u => String(u || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 32);
const cleanDev = d => String(d || "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64);

function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch { return {}; }
}
function send(res, code, obj) { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(obj)); }
function fail(res, e) {
  if (e && e.message === "NO_DB") return send(res, 500, { error: "Database belum disambungkan di Vercel (Storage → Upstash Redis)." });
  return send(res, 500, { error: "Terjadi kesalahan server." });
}

const SESSION_TTL = 60 * 60 * 24 * 30; // 30 hari

// Cek token + perangkat. Mengembalikan username atau null.
async function auth(req) {
  const h = req.headers["authorization"] || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7) : "";
  const dev = cleanDev(req.headers["x-device"]);
  if (!/^[a-f0-9]{48}$/.test(tok) || !dev) return null;
  const u = await redis("GET", "sess:" + tok);
  if (!u) return null;
  const user = await getUser(u);
  if (!user || user.session !== tok || user.device !== dev) return null;
  return u;
}

module.exports = { redis, toObj, getUser, hashPass, checkPass, safeEq, randToken, cleanUser, cleanDev, body, send, fail, auth, SESSION_TTL };
