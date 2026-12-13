// Halaman admin: buat akun, daftar akun, reset perangkat/password, hapus.
const crypto = require("crypto");
const L = require("./_lib");
const genPass = () => { const a = "abcdefghjkmnpqrstuvwxyz23456789"; return Array.from(crypto.randomBytes(8), b => a[b % a.length]).join(""); };
module.exports = async (req, res) => {
  if (req.method !== "POST") return L.send(res, 405, { error: "Metode tidak diizinkan." });
  try {
    const b = L.body(req);
    if (!process.env.ADMIN_PASSWORD) return L.send(res, 500, { error: "ADMIN_PASSWORD belum diisi di Environment Variables Vercel." });
    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x", failKey = "adminfail:" + ip, fails = +(await L.redis("GET", failKey)) || 0;
    if (fails >= 10) return L.send(res, 429, { error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." });
    if (!L.safeEq(b.admin, process.env.ADMIN_PASSWORD)) {
      await L.redis("INCR", failKey); await L.redis("EXPIRE", failKey, 900);
      return L.send(res, 401, { error: "Password admin salah." });
    }
    const u = L.cleanUser(b.username);
    switch (b.action) {
      case "list": {
        const names = (await L.redis("SMEMBERS", "users")) || [];
        const out = [];
        for (const n of names.sort()) { const x = await L.getUser(n); if (x) out.push({ username: n, name: x.name || "", note: x.note || "", created: x.created || "", device: !!x.device, bound: x.bound || "", last: x.last || "" }); }
        return L.send(res, 200, { users: out });
      }
      case "create": {
        if (!u || u.length < 3) return L.send(res, 400, { error: "Username minimal 3 huruf/angka (boleh . _ -)." });
        if (await L.getUser(u)) return L.send(res, 409, { error: "Username sudah dipakai." });
        const pw = b.password ? String(b.password) : genPass();
        if (pw.length < 6) return L.send(res, 400, { error: "Password minimal 6 karakter." });
        const h = L.hashPass(pw);
        await L.redis("HSET", "user:" + u, "hash", h.hash, "salt", h.salt, "name", String(b.name || "").slice(0, 60), "note", String(b.note || "").slice(0, 120), "created", new Date().toISOString());
        await L.redis("SADD", "users", u);
        return L.send(res, 200, { username: u, password: pw });
      }
      case "resetDevice": {
        const x = await L.getUser(u); if (!x) return L.send(res, 404, { error: "Akun tidak ditemukan." });
        if (x.session) await L.redis("DEL", "sess:" + x.session);
        await L.redis("HDEL", "user:" + u, "device", "session", "bound");
        return L.send(res, 200, { ok: true });
      }
      case "resetPassword": {
        const x = await L.getUser(u); if (!x) return L.send(res, 404, { error: "Akun tidak ditemukan." });
        const pw = genPass(), h = L.hashPass(pw);
        if (x.session) await L.redis("DEL", "sess:" + x.session);
        await L.redis("HSET", "user:" + u, "hash", h.hash, "salt", h.salt);
        await L.redis("HDEL", "user:" + u, "session");
        return L.send(res, 200, { username: u, password: pw });
      }
      case "delete": {
        const x = await L.getUser(u); if (!x) return L.send(res, 404, { error: "Akun tidak ditemukan." });
        if (x.session) await L.redis("DEL", "sess:" + x.session);
        await L.redis("DEL", "user:" + u); await L.redis("SREM", "users", u);
        return L.send(res, 200, { ok: true });
      }
      default: return L.send(res, 400, { error: "Aksi tidak dikenal." });
    }
  } catch (e) { return L.fail(res, e); }
};
