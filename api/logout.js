const L = require("./_lib");
module.exports = async (req, res) => {
  try {
    const u = await L.auth(req);
    if (u) { const user = await L.getUser(u); await L.redis("DEL", "sess:" + user.session); await L.redis("HDEL", "user:" + u, "session"); }
    return L.send(res, 200, { ok: true });
  } catch (e) { return L.fail(res, e); }
};
