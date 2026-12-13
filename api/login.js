const L = require("./_lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return L.send(res, 405, { error: "Metode tidak diizinkan." });
  try {
    const b = L.body(req), u = L.cleanUser(b.username), dev = L.cleanDev(b.device), pw = String(b.password || "");
    if (!u || !pw || dev.length < 16) return L.send(res, 400, { error: "Isi username dan password." });
    const failKey = "fail:" + u, fails = +(await L.redis("GET", failKey)) || 0;
    if (fails >= 10) return L.send(res, 429, { error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." });
    const user = await L.getUser(u);
    if (!user || !L.checkPass(pw, user)) {
      await L.redis("INCR", failKey); await L.redis("EXPIRE", failKey, 900);
      return L.send(res, 401, { error: "Username atau password salah." });
    }
    if (user.device && user.device !== dev)
      return L.send(res, 403, { error: "Akun ini sudah terkunci di perangkat lain. Satu akun hanya untuk satu perangkat. Hubungi pemilik situs untuk reset perangkat." });
    if (user.session) await L.redis("DEL", "sess:" + user.session);
    const tok = L.randToken();
    await L.redis("SET", "sess:" + tok, u, "EX", L.SESSION_TTL);
    await L.redis("HSET", "user:" + u, "device", dev, "session", tok, "last", new Date().toISOString());
    if (!user.device) await L.redis("HSET", "user:" + u, "bound", new Date().toISOString());
    await L.redis("DEL", failKey);
    return L.send(res, 200, { token: tok, username: u, name: user.name || u });
  } catch (e) { return L.fail(res, e); }
};
