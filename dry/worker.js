var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var origin = "https://ygjangontact.github.io";
var worker_default = {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store"
    };
    const reply = /* @__PURE__ */ __name((data, status = 200) => Response.json(data, { headers, status }), "reply");
    const path = new URL(request.url).pathname;
    const match = path.match(/^\/messages\/([1-9]\d*)$/);
    if (path !== "/messages" && !match) return reply({}, 404);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method === "GET" && !match) {
      const requested = new URL(request.url).searchParams.get("page");
      if (requested !== null) {
        const number = Number(requested);
        if (!Number.isSafeInteger(number) || number < 1) return reply({}, 400);
        const size = Number(new URL(request.url).searchParams.get("size") ?? 5);
        if (!Number.isSafeInteger(size) || size < 1 || size > 12) return reply({}, 400);
        const pageSize = size;
        const { total } = await env.DB.prepare("SELECT COUNT(*) AS total FROM messages").first();
        const pages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(number, pages);
        const { results: results2 } = await env.DB.prepare(
          "SELECT id, name, message, avatar FROM messages ORDER BY id DESC LIMIT ? OFFSET ?"
        ).bind(pageSize, (page - 1) * pageSize).all();
        return reply({ items: results2, page, pages });
      }
      const { results } = await env.DB.prepare("SELECT id, name, message, avatar FROM messages ORDER BY id DESC LIMIT 30").all();
      return reply(results);
    }
    const deleting = match && request.method === "DELETE";
    if (!(request.method === "POST" && !match) && !deleting) return reply({}, 405);
    if (request.headers.get("Origin") !== origin) return reply({}, 403);
    if (!request.headers.get("Content-Type")?.startsWith("application/json")) return reply({}, 415);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const limiter = deleting ? env.AUTH_LIMIT : env.POST_LIMIT;
    if (!(await limiter.limit({ key: ip })).success) return reply({}, 429);
    const raw = await request.text();
    if (raw.length > 4096) return reply({}, 413);
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return reply({}, 400);
    }
    if (deleting) {
      const valid = typeof body?.adminToken === "string" && Boolean(env.ADMIN_TOKEN) && equal(await digest(body.adminToken), await digest(env.ADMIN_TOKEN));
      if (!valid) return reply({}, 403);
      const row = await env.DB.prepare("SELECT id FROM messages WHERE id = ?").bind(Number(match[1])).first();
      if (!row) return reply({}, 404);
      await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(row.id).run();
      return reply({ ok: true });
    }
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const avatar = typeof body?.avatar === "string" && /^[0-4][0-3][0-2][0-5][0-2][0-4]$/.test(body.avatar) ? body.avatar : null;
    if (!name || !message || name.length > 20 || message.length > 200) return reply({}, 400);
    await env.DB.prepare("INSERT INTO messages(name,message,avatar) VALUES (?,?,?)").bind(name, message, avatar).run();
    return reply({ ok: true }, 201);
  }
};
var hex = /* @__PURE__ */ __name((bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(""), "hex");
async function digest(value) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}
__name(digest, "digest");
function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(equal, "equal");
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
