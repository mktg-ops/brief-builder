// Brief Builder feedback API. Netlify Functions v2 + Netlify Blobs.
// Adapted from the HRM Build pilot feedback API.
// Notes, votes and screenshots live in Blobs.
// Identity: each browser sends a random token; only its SHA-256 is stored, so a note's
// author can edit it later from the same browser. Admin = header matching the ADMIN_KEY env var.
import { getStore } from "@netlify/blobs";
import { webcrypto as crypto } from "node:crypto";

const KINDS = ["broken", "better", "idea", "question"];
const WHERE = ["write", "dates", "coach", "pdf", "check", "reference", "other"];
const STATUS = ["new", "looking", "needinfo", "fixed", "asintended"];
const IMG_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_IMG = 4.5 * 1024 * 1024;
const MAX_NOTES = 3000;

const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const fail = (code, msg, s) => json({ code, error: msg }, s);
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const sha = async (s) => {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
};
const newId = () => Date.now().toString(36) + "-" + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
const ID_RE = /^[a-z0-9-]{8,40}$/;
const SHOT_RE = /^[A-Za-z0-9_-]{8,64}$/;

async function readJson(req, max = 64 * 1024) {
  const t = await req.text();
  if (t.length > max) throw Object.assign(new Error("too big"), { http: 413 });
  try { return JSON.parse(t); } catch { throw Object.assign(new Error("bad json"), { http: 400 }); }
}
function publicNote(n, me) { const { authorHash, ...rest } = n; return { ...rest, mine: !!me && authorHash === me }; }

export default async (req) => {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const method = req.method;
  const notes = getStore({ name: "bb-notes", consistency: "strong" });
  const votes = getStore({ name: "bb-votes", consistency: "strong" });
  const shots = getStore({ name: "bb-shots" });

  const token = req.headers.get("x-client-token") || "";
  const me = /^[A-Za-z0-9-]{20,80}$/.test(token) ? await sha("bbfb:" + token) : null;
  const adminKey = Netlify.env.get("ADMIN_KEY") || "";
  const given = req.headers.get("x-admin-key") || "";
  const isAdmin = adminKey.length >= 16 && given.length === adminKey.length && (await sha(given)) === (await sha(adminKey));

  try {
    if (parts[0] === "shots") {
      if (method === "GET" && SHOT_RE.test(parts[1] || "")) {
        const r = await shots.getWithMetadata(parts[1], { type: "arrayBuffer" });
        if (!r) return new Response("Not found", { status: 404 });
        const ct = IMG_TYPES.includes(r.metadata?.type) ? r.metadata.type : "application/octet-stream";
        return new Response(r.data, { headers: { "content-type": ct, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'" } });
      }
      if (method === "POST" && !parts[1]) {
        if (!me) return fail("no_token", "Missing browser token.", 401);
        const type = (req.headers.get("content-type") || "").split(";")[0].trim();
        if (!IMG_TYPES.includes(type)) return fail("unsupported_type", "Use PNG, JPG, GIF or WebP.", 415);
        const buf = await req.arrayBuffer();
        if (!buf.byteLength) return fail("invalid_argument", "Empty image.", 400);
        if (buf.byteLength > MAX_IMG) return fail("too_large", "Image too large.", 413);
        const id = crypto.randomUUID().replace(/-/g, "");
        await shots.set(id, buf, { metadata: { type, by: me, at: new Date().toISOString() } });
        return json({ id });
      }
      return fail("not_found", "Not found.", 404);
    }

    if (parts[0] === "state" && method === "GET") {
      const { blobs } = await notes.list();
      const all = (await Promise.all(blobs.map((b) => notes.get(b.key, { type: "json" })))).filter(Boolean);
      const { blobs: vb } = await votes.list();
      const counts = {}, mine = [];
      for (const v of vb) {
        const [fid, voter] = v.key.split("/");
        counts[fid] = (counts[fid] || 0) + 1;
        if (me && voter === me) mine.push(fid);
      }
      return json({ notes: all.map((n) => publicNote(n, me)), votes: counts, myVotes: mine, isAdmin });
    }

    if (parts[0] === "votes" && ID_RE.test(parts[1] || "") && (method === "PUT" || method === "DELETE")) {
      if (!me) return fail("no_token", "Missing browser token.", 401);
      const n = await notes.get(parts[1], { type: "json" });
      if (!n) return fail("not_found", "That note is gone.", 404);
      if (n.authorHash === me) return fail("invalid_argument", "You can't vote on your own note.", 400);
      const key = parts[1] + "/" + me;
      if (method === "PUT") await votes.set(key, "1"); else await votes.delete(key);
      return json({ ok: true });
    }

    if (parts[0] === "notes") {
      if (method === "POST" && !parts[1]) {
        if (!me) return fail("no_token", "Missing browser token.", 401);
        const b = await readJson(req);
        const kind = KINDS.includes(b.kind) ? b.kind : null;
        const where = WHERE.includes(b.where) ? b.where : null;
        const name = str(b.name, 60), happened = str(b.happened, 4000);
        if (!kind || !where || !name || !happened) return fail("invalid_argument", "Missing a required field.", 400);
        const { blobs } = await notes.list();
        if (blobs.length >= MAX_NOTES) return fail("quota_exceeded", "The list is full.", 507);
        const note = {
          id: newId(), kind, stuck: kind === "broken" && b.stuck === true, where,
          name, role: str(b.role, 60), happened, expected: kind === "broken" ? str(b.expected, 2000) : "",
          shots: Array.isArray(b.shots) ? b.shots.filter((s) => typeof s === "string" && SHOT_RE.test(s)).slice(0, 5) : [],
          page: str(b.page, 200), status: "new", reply: "",
          createdAt: new Date().toISOString(), updatedAt: "", authorHash: me,
        };
        await notes.setJSON(note.id, note);
        return json({ id: note.id });
      }
      if (ID_RE.test(parts[1] || "")) {
        const id = parts[1];
        const n = await notes.get(id, { type: "json" });
        if (!n) return fail("not_found", "That note is gone.", 404);
        if (method === "PATCH") {
          const b = await readJson(req);
          if (isAdmin) {
            if (b.status !== undefined) { if (!STATUS.includes(b.status)) return fail("invalid_argument", "Bad status.", 400); n.status = b.status; }
            if (b.reply !== undefined) n.reply = str(b.reply, 4000);
          }
          const own = me && n.authorHash === me && (n.status === "new" || n.status === "needinfo");
          if (b.happened !== undefined || b.expected !== undefined) {
            if (!own && !isAdmin) return fail("permission_denied", "You can only edit your own note before work starts.", 403);
            if (b.happened !== undefined) { const h = str(b.happened, 4000); if (!h) return fail("invalid_argument", "That box can't be empty.", 400); n.happened = h; }
            if (b.expected !== undefined && n.kind === "broken") n.expected = str(b.expected, 2000);
          } else if (!isAdmin) return fail("permission_denied", "Not allowed.", 403);
          n.updatedAt = new Date().toISOString();
          await notes.setJSON(id, n);
          return json({ ok: true });
        }
        if (method === "DELETE") {
          if (!isAdmin) return fail("permission_denied", "Admin only.", 403);
          await notes.delete(id);
          const { blobs } = await votes.list({ prefix: id + "/" });
          await Promise.all(blobs.map((v) => votes.delete(v.key)));
          return json({ ok: true });
        }
      }
    }
    return fail("not_found", "Not found.", 404);
  } catch (e) {
    if (e && e.http) return fail(e.http === 413 ? "too_large" : "invalid_argument", e.message, e.http);
    console.error(e);
    return fail("unavailable", "Server error.", 500);
  }
};

export const config = { path: "/api/*" };
