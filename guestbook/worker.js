const origin = 'https://ygjangontact.github.io';
export default {
  async fetch(request, env) {
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store'
    };
    const reply = (data, status = 200) => Response.json(data, {headers, status});
    const path = new URL(request.url).pathname;
    const match = path.match(/^\/messages\/([1-9]\d*)$/);
    if (path !== '/messages' && !match) return reply({}, 404);
    if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers});
    if (request.method === 'GET' && !match) {
      const requested = new URL(request.url).searchParams.get('page');
      if (requested !== null) {
        const number = Number(requested);
        if (!Number.isSafeInteger(number) || number < 1) return reply({}, 400);
        const size = Number(new URL(request.url).searchParams.get('size') ?? 5);
        if (!Number.isSafeInteger(size) || size < 1 || size > 12) return reply({}, 400);
        const pageSize = size;
        // "더 보기" sends the last id it shows, so notes added or removed meanwhile never repeat or skip one.
        const cursor = new URL(request.url).searchParams.get('before');
        if (cursor !== null) {
          const before = Number(cursor);
          if (!Number.isSafeInteger(before) || before < 1) return reply({}, 400);
          const {results} = await env.DB.prepare(
            'SELECT id, name, message, avatar FROM messages WHERE id < ? ORDER BY id DESC LIMIT ?'
          ).bind(before, pageSize + 1).all();
          const more = results.length > pageSize;
          return reply({items: results.slice(0, pageSize), page: number, pages: more ? number + 1 : number});
        }
        const {total} = await env.DB.prepare('SELECT COUNT(*) AS total FROM messages').first();
        const pages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(number, pages);
        const {results} = await env.DB.prepare(
          'SELECT id, name, message, avatar FROM messages ORDER BY id DESC LIMIT ? OFFSET ?'
        ).bind(pageSize, (page - 1) * pageSize).all();
        return reply({items: results, page, pages});
      }
      const {results} = await env.DB.prepare('SELECT id, name, message, avatar FROM messages ORDER BY id DESC LIMIT 30').all();
      return reply(results);
    }
    const deleting = match && request.method === 'DELETE';
    if (!(request.method === 'POST' && !match) && !deleting) return reply({}, 405);
    if (request.headers.get('Origin') !== origin) return reply({}, 403);
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({}, 415);
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limiter = deleting ? env.AUTH_LIMIT : env.POST_LIMIT;
    if (!(await limiter.limit({key:ip})).success) return reply({}, 429);
    const raw = await request.text();
    if (raw.length > 4096) return reply({}, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return reply({},400); }
    // Notes are managed with the admin key only. Guests cannot edit or delete, and any password sent is ignored.
    if (deleting) {
      const valid = typeof body?.adminToken === 'string' && Boolean(env.ADMIN_TOKEN) && equal(await digest(body.adminToken), await digest(env.ADMIN_TOKEN));
      if (!valid) return reply({},403);
      // SQLite reuses the id of a deleted last note, so the note on the admin's screen must match too.
      if (typeof body.name !== 'string' || typeof body.message !== 'string') return reply({},400);
      const row = await env.DB.prepare('DELETE FROM messages WHERE id = ? AND name = ? AND message = ? RETURNING id')
        .bind(Number(match[1]),body.name,body.message).first();
      return row ? reply({ok:true}) : reply({},404);
    }
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    // Guest character: six digits (hair, hair colour, skin, clothes, face, prop). Anything else is dropped, never rejected.
    const avatar = typeof body?.avatar === 'string' && /^[0-4][0-3][0-2][0-5][0-2][0-4]$/.test(body.avatar) ? body.avatar : null;
    if (!name || !message || name.length > 20 || message.length > 200) return reply({},400);
    await env.DB.prepare('INSERT INTO messages(name,message,avatar) VALUES (?,?,?)').bind(name,message,avatar).run();
    return reply({ok:true},201);
  }
};
const hex = bytes => Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
async function digest(value) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))); }
function equal(a,b) { if(a.length!==b.length) return false; let diff=0; for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i); return diff===0; }
