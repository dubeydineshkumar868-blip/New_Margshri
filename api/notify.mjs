// Vercel serverless function: POST /api/notify  { type, id }
// Sends a phone notification to the OTHER person in a booking, offer or chat.
// The caller must be logged in (Firebase ID token) and must really be part of that
// booking/offer/chat; everything is read from Firestore here, never trusted from the app.
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

const SITE = "https://margshri.in";
const clip = (s, n) => (String(s || "").length > n ? String(s).slice(0, n - 1) + "…" : String(s || ""));

function ensureApp() {
  if (getApps().length) return;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
  initializeApp({ credential: cert(JSON.parse(raw)) });
}

// Notification wording, professional English and Hindi. {x} parts are filled in below.
const TEXT = {
  en: {
    newRequest: ["New seat request", "{rider} requested {seats} seat(s) on {route} · ₹{fare} per seat"],
    newBooking: ["New booking confirmed", "{rider} booked {seats} seat(s) on {route} · ₹{fare} per seat"],
    accepted: ["Your request has been accepted", "{owner} confirmed your seat on {route}. You can now see their contact details and chat in the app."],
    rejected: ["Your request was not accepted", "Your seat on {route} could not be confirmed. Please choose another ride or post your own request."],
    ownerCancelled: ["Your ride has been cancelled", "{owner} cancelled the ride on {route}. Please choose another ride."],
    riderCancelled: ["Booking cancelled", "{rider} cancelled their booking on {route}."],
    offer: ["A ride has been offered to you", "{owner} offered a ride on {route} at ₹{price} per seat."],
    message: ["New message from {sender}", "{text}"],
    routeAlert: ["New ride on your route", "{owner} is going {route} on {time}{more} · ₹{price} per seat. Book before the seats fill up."],
  },
  hi: {
    newRequest: ["नई सीट रिक्वेस्ट", "{rider} ने {route} पर {seats} सीट माँगी है · ₹{fare} प्रति सीट"],
    newBooking: ["नई बुकिंग पक्की", "{rider} ने {route} पर {seats} सीट बुक की है · ₹{fare} प्रति सीट"],
    accepted: ["आपकी रिक्वेस्ट स्वीकार हो गई", "{owner} ने {route} पर आपकी सीट पक्की कर दी है। अब ऐप में उनका संपर्क नंबर और चैट देख सकते हैं।"],
    rejected: ["आपकी रिक्वेस्ट स्वीकार नहीं हुई", "{route} पर आपकी सीट पक्की नहीं हो सकी। कृपया दूसरी राइड चुनें या अपनी रिक्वेस्ट पोस्ट करें।"],
    ownerCancelled: ["आपकी राइड रद्द हो गई", "{owner} ने {route} की राइड रद्द कर दी है। कृपया दूसरी राइड चुनें।"],
    riderCancelled: ["बुकिंग रद्द", "{rider} ने {route} की बुकिंग रद्द कर दी है।"],
    offer: ["आपको राइड ऑफ़र मिला है", "{owner} ने {route} के लिए ₹{price} प्रति सीट पर राइड ऑफ़र की है।"],
    message: ["{sender} का नया संदेश", "{text}"],
    routeAlert: ["आपके रूट पर नई राइड", "{owner} {time}{more} को {route} जा रहे हैं · ₹{price} प्रति सीट। सीटें भरने से पहले बुक करें।"],
  },
};
const MORE = { en: " (+{n} more days)", hi: " (+{n} और दिन)" };
const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

// Works out who gets the notification and what happened. Returns null when nothing should be sent.
async function buildNotice(db, caller, type, id) {
  if (type === "request_new" || type === "request_update") {
    const reqSnap = await db.collection("requests").doc(id).get();
    if (!reqSnap.exists) return null;
    const r = reqSnap.data();
    const vSnap = r.vehicleId ? await db.collection("vehicles").doc(r.vehicleId).get() : null;
    const ownerId = vSnap && vSnap.exists ? vSnap.data().ownerId : null;
    const vars = {
      rider: clip(r.riderName, 30),
      owner: clip(r.owner, 30),
      route: `${clip(r.from, 40)} → ${clip(r.to, 40)}`,
      seats: Number(r.seats) || 1,
      fare: r.fare ?? "",
    };

    if (type === "request_new") {
      if (r.riderId !== caller || !ownerId || ownerId === caller) return null;
      if (!r.createdAt || Date.now() - r.createdAt > 10 * 60 * 1000) return null; // only fresh bookings
      return { to: ownerId, key: r.status === "accepted" ? "newBooking" : "newRequest", vars, link: "/drive" };
    }

    // request_update: accepted / rejected / cancelled
    if (caller === ownerId && r.riderId) {
      const key = { accepted: "accepted", rejected: "rejected", cancelled: "ownerCancelled" }[r.status];
      return key ? { to: r.riderId, key, vars, link: "/ride" } : null;
    }
    if (caller === r.riderId && ownerId && r.status === "cancelled") {
      return { to: ownerId, key: "riderCancelled", vars, link: "/drive" };
    }
    return null;
  }

  if (type === "offer") {
    const pSnap = await db.collection("riderPosts").doc(id).get();
    if (!pSnap.exists) return null;
    const p = pSnap.data();
    if (p.status !== "matched" || p.ownerId !== caller || !p.riderId) return null;
    return {
      to: p.riderId,
      key: "offer",
      vars: { owner: clip(p.ownerName, 30), route: `${clip(p.from, 40)} → ${clip(p.to, 40)}`, price: p.offerPrice ?? "" },
      link: "/ride",
    };
  }

  if (type === "message") {
    const mSnap = await db.collection("messages").doc(id).get();
    if (!mSnap.exists) return null;
    const m = mSnap.data();
    if (m.senderId !== caller || !m.requestId) return null;
    if (!m.createdAt || Date.now() - m.createdAt > 5 * 60 * 1000) return null;
    // A chat belongs to a booking (requests) or to a rider's post (riderPosts).
    let parties = null;
    let linkFor = {};
    const rSnap = await db.collection("requests").doc(m.requestId).get();
    if (rSnap.exists) {
      const r = rSnap.data();
      const vSnap = r.vehicleId ? await db.collection("vehicles").doc(r.vehicleId).get() : null;
      const ownerId = vSnap && vSnap.exists ? vSnap.data().ownerId : null;
      parties = [r.riderId, ownerId];
      linkFor = { [r.riderId]: "/ride", [ownerId]: "/drive" };
    } else {
      const pSnap = await db.collection("riderPosts").doc(m.requestId).get();
      if (!pSnap.exists) return null;
      const p = pSnap.data();
      parties = [p.riderId, p.ownerId];
      linkFor = { [p.riderId]: "/ride", [p.ownerId]: "/drive" };
    }
    if (!parties.includes(caller)) return null;
    const to = parties.find((u) => u && u !== caller);
    if (!to) return null;
    return { to, key: "message", vars: { sender: clip(m.senderName, 30), text: clip(m.text, 120) }, link: linkFor[to] || "/" };
  }
  if (type === "vehicle_new") {
    // A driver just posted a ride: alert riders whose saved route matches it.
    const vSnap = await db.collection("vehicles").doc(id).get();
    if (!vSnap.exists) return null;
    const v = vSnap.data();
    if (v.ownerId !== caller) return null;
    if (!v.createdAt || Date.now() - v.createdAt > 10 * 60 * 1000) return null; // only fresh posts
    if (v.timestamp && v.timestamp < Date.now()) return null;
    const norm = (x) => String(x || "").trim().toLowerCase();
    const vFrom = norm(v.from);
    const vTo = [norm(v.to), ...(v.stops || []).map((st) => norm(st && st.name))];
    const now = Date.now();
    const aSnap = await db.collection("routeAlerts").where("type", "==", v.type).get();
    const seen = new Set();
    const alerts = [];
    aSnap.forEach((d) => {
      const a = d.data();
      if (!a.uid || a.uid === caller || seen.has(a.uid)) return;
      if (a.expiresAt && a.expiresAt < now) return;
      if (a.mode && v.mode && a.mode !== v.mode) return;
      if (a.lastNotifiedAt && now - a.lastNotifiedAt < 3 * 60 * 60 * 1000) return; // max one alert per 3 hours
      const aFrom = norm(a.from);
      const aTo = norm(a.to);
      // Same rule as the app's search box: the ride's place name contains what the rider typed.
      if (!aFrom || !aTo || !vFrom.includes(aFrom) || !vTo.some((p) => p && p.includes(aTo))) return;
      seen.add(a.uid);
      alerts.push({ uid: a.uid, ref: d.ref });
    });
    if (!alerts.length) return null;
    let extra = 0;
    if (v.repeatGroup) {
      const g = await db.collection("vehicles").where("repeatGroup", "==", v.repeatGroup).get();
      extra = Math.max(0, g.size - 1);
    }
    return {
      to: alerts.slice(0, 50),
      key: "routeAlert",
      vars: { owner: clip(v.owner, 30), route: `${clip(v.from, 40)} → ${clip(v.to, 40)}`, time: clip(v.time, 40), price: v.price ?? "", extra },
      link: `/ride?v=${id}`,
    };
  }
  return null;
}

// Title and body in the person's own app language (saved with their phone token).
function wording(notice, lang) {
  const l = lang === "hi" ? "hi" : "en";
  const set = TEXT[l][notice.key];
  const vars = { ...notice.vars, more: notice.vars.extra ? MORE[l].replace("{n}", notice.vars.extra) : "" };
  return { title: fill(set[0], vars), body: fill(set[1], vars) };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  try {
    ensureApp();
  } catch (e) {
    return res.status(500).json({ error: "config" });
  }
  const m = String(req.headers.authorization || "").match(/^Bearer (.+)$/);
  if (!m) return res.status(401).json({ error: "auth" });
  let caller;
  try {
    caller = (await getAuth().verifyIdToken(m[1])).uid;
  } catch {
    return res.status(401).json({ error: "auth" });
  }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const { type, id } = body;
  if (!["request_new", "request_update", "offer", "message", "vehicle_new"].includes(type) || typeof id !== "string" || !id || id.length > 128 || id.includes("/")) {
    return res.status(400).json({ error: "bad request" });
  }

  const db = getFirestore();
  let notice;
  try {
    notice = await buildNotice(db, caller, type, id);
  } catch {
    return res.status(500).json({ error: "lookup" });
  }
  if (!notice) return res.status(200).json({ sent: 0 });

  // One person (booking, offer, chat) or several riders (route alert)
  const recipients = Array.isArray(notice.to) ? notice.to : [{ uid: notice.to }];
  let sent = 0;
  for (const r of recipients) {
    try {
      const n = await sendTo(db, r.uid, notice, type, id);
      sent += n;
      if (n && r.ref) await r.ref.update({ lastNotifiedAt: Date.now() }).catch(() => {});
    } catch {}
  }
  return res.status(200).json({ sent });
}

async function sendTo(db, uid, notice, type, id) {
  const tokRef = db.collection("fcmTokens").doc(uid);
  const tokSnap = await tokRef.get();
  const tokData = tokSnap.exists ? tokSnap.data() : {};
  const tokens = (Array.isArray(tokData.tokens) ? tokData.tokens : []).slice(-10);
  if (!tokens.length) return 0;
  const { title, body: text } = wording(notice, tokData.lang);

  const result = await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title, body: text },
    webpush: {
      notification: { icon: `${SITE}/icon-192.png`, badge: `${SITE}/icon-192.png`, tag: `${type}-${id}`, data: { link: notice.link } },
      fcmOptions: { link: `${SITE}${notice.link}` },
    },
  });

  // Forget phones that no longer accept notifications.
  const dead = [];
  result.responses.forEach((r, i) => {
    const code = r.error && r.error.code;
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") dead.push(tokens[i]);
  });
  if (dead.length) await tokRef.update({ tokens: FieldValue.arrayRemove(...dead) }).catch(() => {});
  return result.successCount;
}
