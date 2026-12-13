// Mengirim isi soal (JavaScript) hanya untuk pengguna yang sudah login di perangkat yang terdaftar.
const fs = require("fs"), path = require("path");
const L = require("./_lib");
const FILES = ["kp.js", "pg.js", "lisan.js", "porto.js", "istilah.js", "hitung.js", "hitung2.js"];
let cache = null;
module.exports = async (req, res) => {
  try {
    const u = await L.auth(req);
    if (!u) return L.send(res, 401, { error: "Silakan login dulu." });
    if (!cache) cache = FILES.map(f => fs.readFileSync(path.join(process.cwd(), "content", f), "utf8")).join("\n;\n");
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/javascript; charset=utf-8");
    res.setHeader("Cache-Control", "private, no-store");
    res.end(cache);
  } catch (e) { return L.fail(res, e); }
};
