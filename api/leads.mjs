// Vercel function: /api/leads
// 1) Meta webhook: Meta calls GET once to verify, then POST for every new Lead Ad form.
//    We check Meta's signature, fetch the full lead from the Graph API and save it in
//    Firestore "leads/{leadId}". Only the admin can read that collection (firestore.rules).
// 2) Admin actions (POST with the admin's Firebase ID token, ?action=...):
//      sync      – pull recent leads from all lead forms of the Page (backup if a webhook is missed)
//      subscribe – connect the Page to this app for "leadgen" webhooks
//      status    – show whether the Page is connected
//
// Vercel environment variables (Settings → Environment Variables). NEVER put these in code or chat:
//   FIREBASE_SERVICE_ACCOUNT  (already there)
//   META_APP_SECRET           App secret of the "Margshri Leads" Meta app
//   META_VERIFY_TOKEN         any long random text you choose; same text goes in Meta's webhook form
//   META_ACCESS_TOKEN         system-user token with leads_retrieval + pages permissions
//   META_PAGE_ID              Facebook Page ID of Margshri
//   META_GRAPH_VERSION        optional, default v23.0
import crypto from "node:crypto";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const ADMIN_EMAILS = ["margshri26@gmail.com"];
const GRAPH = `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || "v23.0"}`;
const LEAD_FIELDS_FULL = "id,created_time,field_data,form_id,ad_id,ad_name,adset_name,campaign_name,platform,is_organic";
const LEAD_FIELDS_MIN = "id,created_time,field_data,form_id";

function ensureApp() {
  if (getApps().length) return;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
  initializeApp({ credential: cert(JSON.parse(raw)) });
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// ---------- Graph API helpers ----------
async function graph(path, token, { method = "GET", params = {} } = {}) {
  const url = new URL(GRAPH + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);
  const r = await fetch(url, { method });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) {
    const msg = data?.error?.message || `Graph error ${r.status}`;
    const err = new Error(msg);
    err.code = data?.error?.code;
    throw err;
  }
  return data;
}

let pageTokenCache = null;
// The system-user token can read a Page token for the Page it was given. Lead reads work best with it.
async function pageToken() {
  if (pageTokenCache) return pageTokenCache;
  const base = process.env.META_ACCESS_TOKEN;
  const pageId = process.env.META_PAGE_ID;
  if (!base || !pageId) throw new Error("META_ACCESS_TOKEN / META_PAGE_ID not set in Vercel");
  try {
    const d = await graph(`/${pageId}`, base, { params: { fields: "access_token" } });
    pageTokenCache = d.access_token || base;
  } catch {
    pageTokenCache = base; // token may already be a Page token
  }
  return pageTokenCache;
}

async function fetchLead(leadId) {
  const token = await pageToken();
  try {
    return await graph(`/${leadId}`, token, { params: { fields: LEAD_FIELDS_FULL } });
  } catch {
    // ad/campaign names need extra permission on some setups; the form answers are what matter
    return await graph(`/${leadId}`, token, { params: { fields: LEAD_FIELDS_MIN } });
  }
}

// ---------- Turning a Meta lead into our Firestore record ----------
const pretty = (s) => String(s || "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
const digits10 = (p) => String(p || "").replace(/\D/g, "").slice(-10);

function toRecord(lead) {
  const answers = {};
  let name = "", first = "", last = "", phone = "", email = "";
  for (const f of lead.field_data || []) {
    const key = String(f.name || "");
    const val = (f.values || []).join(", ");
    const k = key.toLowerCase();
    if (k === "full_name" || k === "name") name = val;
    else if (k === "first_name") first = val;
    else if (k === "last_name") last = val;
    else if (k === "phone_number" || k === "phone") phone = val;
    else if (k === "email") email = val;
    else answers[pretty(key).slice(0, 120)] = pretty(val).slice(0, 300);
  }
  if (!name) name = `${first} ${last}`.trim();
  const all = Object.values(answers).join(" ").toLowerCase();
  let type = "unknown";
  if (/ride chahiye|gadi nahi|gaadi nahi|no vehicle/.test(all)) type = "rider";
  else if (/\bcar\b|\bbike\b|गाड़ी/.test(all)) type = "driver";
  const created = Date.parse(lead.created_time || "") || Date.now();
  return {
    name: name.slice(0, 80),
    phone: phone.slice(0, 20),
    phone10: digits10(phone),
    email: email.slice(0, 120),
    answers,
    type,
    createdAt: created,
    formId: lead.form_id || "",
    adName: lead.ad_name || "",
    adsetName: lead.adset_name || "",
    campaignName: lead.campaign_name || "",
    platform: lead.platform || "",
    isOrganic: !!lead.is_organic,
  };
}

// Saves a lead. Never overwrites the status or note the admin has already set.
async function saveLead(db, lead, source) {
  const rec = toRecord(lead);
  const ref = db.collection("leads").doc(String(lead.id));
  const snap = await ref.get();
  if (snap.exists) {
    await ref.set(rec, { merge: true });
    return false;
  }
  await ref.set({ ...rec, status: "new", note: "", contactCount: 0, lastContactAt: null, receivedAt: Date.now(), updatedAt: Date.now(), source });
  return true;
}

// ---------- Admin actions ----------
async function isAdminRequest(request) {
  const m = (request.headers.get("authorization") || "").match(/^Bearer (.+)$/);
  if (!m) return false;
  try {
    const decoded = await getAuth().verifyIdToken(m[1]);
    return !!decoded.email && decoded.email_verified !== false && ADMIN_EMAILS.includes(decoded.email);
  } catch {
    return false;
  }
}

async function syncAll(db) {
  const token = await pageToken();
  const pageId = process.env.META_PAGE_ID;
  const forms = await graph(`/${pageId}/leadgen_forms`, token, { params: { fields: "id,name,status", limit: "50" } });
  let found = 0, added = 0;
  const since = Math.floor(Date.now() / 1000) - 90 * 24 * 3600; // last 90 days (Meta keeps leads 90 days)
  for (const form of forms.data || []) {
    let next = null, pages = 0;
    do {
      let data;
      const filtering = JSON.stringify([{ field: "time_created", operator: "GREATER_THAN", value: since }]);
      if (next) {
        data = await (await fetch(next)).json();
      } else {
        try {
          data = await graph(`/${form.id}/leads`, token, { params: { fields: LEAD_FIELDS_FULL, limit: "100", filtering } });
        } catch {
          data = await graph(`/${form.id}/leads`, token, { params: { fields: LEAD_FIELDS_MIN, limit: "100", filtering } });
        }
      }
      if (data.error) throw new Error(data.error.message);
      for (const lead of data.data || []) {
        found++;
        if (await saveLead(db, lead, "sync")) added++;
      }
      next = data.paging?.next || null;
      pages++;
    } while (next && pages < 10);
  }
  await db.collection("leadsMeta").doc("sync").set({ lastSyncAt: Date.now(), forms: (forms.data || []).length, found, added }, { merge: true });
  return { forms: (forms.data || []).length, found, added };
}

async function subscribePage() {
  const token = await pageToken();
  const pageId = process.env.META_PAGE_ID;
  await graph(`/${pageId}/subscribed_apps`, token, { method: "POST", params: { subscribed_fields: "leadgen" } });
  return pageStatus();
}

async function pageStatus() {
  const token = await pageToken();
  const pageId = process.env.META_PAGE_ID;
  const d = await graph(`/${pageId}/subscribed_apps`, token);
  const apps = (d.data || []).map((a) => ({ name: a.name, fields: a.subscribed_fields || [] }));
  return { connected: apps.some((a) => a.fields.includes("leadgen")), apps };
}

// ---------- Webhook ----------
function validSignature(raw, header) {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !header || !header.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", secret).update(raw, "utf8").digest("hex");
  const a = Buffer.from(header.slice(7), "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.META_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(request) {
  const url = new URL(request.url);
  const action = url.searchParams.get("action");

  try {
    ensureApp();
  } catch (e) {
    return json({ error: e.message }, 500);
  }
  const db = getFirestore();

  // Admin buttons in the app
  if (action) {
    if (!(await isAdminRequest(request))) return json({ error: "Not allowed" }, 403);
    try {
      if (action === "sync") return json({ ok: true, ...(await syncAll(db)) });
      if (action === "subscribe") return json({ ok: true, ...(await subscribePage()) });
      if (action === "status") return json({ ok: true, ...(await pageStatus()) });
      return json({ error: "Unknown action" }, 400);
    } catch (e) {
      return json({ error: e.message || "Failed" }, 502);
    }
  }

  // Meta webhook
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-hub-signature-256"))) {
    return new Response("Bad signature", { status: 401 });
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  if (body.object !== "page") return new Response("OK", { status: 200 });

  const pageId = process.env.META_PAGE_ID;
  const ids = [];
  for (const entry of body.entry || []) {
    if (pageId && String(entry.id) !== String(pageId)) continue;
    for (const ch of entry.changes || []) {
      if (ch.field === "leadgen" && ch.value?.leadgen_id) ids.push(String(ch.value.leadgen_id));
    }
  }
  for (const id of ids.slice(0, 50)) {
    try {
      await saveLead(db, await fetchLead(id), "webhook");
    } catch (e) {
      console.error("lead save failed", id, e.message);
    }
  }
  // Always 200 so Meta doesn't keep retrying; a missed lead is picked up by "Sync".
  return new Response("OK", { status: 200 });
}
