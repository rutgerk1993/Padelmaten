/* Draait op de achtergrond: toont meldingen en bewaart de app, zodat hij ook zonder internet opent.
   Geen geheimen in dit bestand. */
const VERSIE = "30", KAST = "padelmaten-" + VERSIE;
const FIREBASE = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";

/* ---------- de app bewaren ---------- */
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const kast = await caches.open(KAST);
    const pagina = await fetch("./index.html", { cache: "no-store" });
    if (!pagina.ok) throw Error("pagina");
    const tekst = await pagina.clone().text();
    await kast.put("./index.html", pagina);
    /* alles wat de pagina zelf noemt */
    const lijst = [...new Set([...tekst.matchAll(/(?:href|src)="([^"#]+)"/g)].map(m => m[1]).filter(u => /\.(css|js|png|webp|json)(\?|$)/.test(u)))];
    lijst.push("push-config.js?v=10", "assets/racket28.webp", "assets/ball27.webp",
      "assets/v24-20ccb90498d8ca51.ttf", "assets/v24-3764a2ce62fa9559.ttf", "assets/v24-53550669f93c07de.ttf");
    await Promise.allSettled(lijst.map(async u => {
      const r = await fetch(u, { mode: "cors" });
      if (r.ok) await kast.put(u, r);
    }));
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const naam of await caches.keys()) if (naam.startsWith("padelmaten-") && naam !== KAST) await caches.delete(naam);
    await self.clients.claim();
  })());
});

function metTijd(belofte, ms) {
  return new Promise((ok, no) => { const t = setTimeout(() => no(Error("te traag")), ms); belofte.then(x => { clearTimeout(t); ok(x); }, e => { clearTimeout(t); no(e); }); });
}

self.addEventListener("fetch", event => {
  const vraag = event.request;
  if (vraag.method !== "GET") return;
  const url = new URL(vraag.url), basis = new URL(self.registration.scope);
  const eigen = url.origin === basis.origin && url.pathname.startsWith(basis.pathname), pad = url.pathname.slice(basis.pathname.length);

  /* de pagina: eerst het internet, anders de bewaarde versie. De groepscode wordt niet bewaard. */
  if (vraag.mode === "navigate") {
    if (!eigen || !["", "index.html"].includes(pad)) return;
    event.respondWith((async () => {
      const kast = await caches.open(KAST);
      try {
        const r = await metTijd(fetch(vraag), 6000);
        if (r.ok) event.waitUntil(kast.put("./index.html", r.clone()));
        return r;
      } catch (e) {
        const oud = await kast.match("./index.html");
        if (oud) return oud;
        throw e;
      }
    })());
    return;
  }

  /* bestanden met een versienummer en Firebase veranderen nooit: eerst de telefoon */
  const vast = eigen && url.searchParams.has("v") || eigen && /^(assets\/|pm200)/.test(pad) || vraag.url.startsWith(FIREBASE);
  /* instellingen: eerst het internet, anders de bewaarde versie */
  const instelling = eigen && /-config\.js$/.test(pad);
  if (!vast && !instelling) return;
  event.respondWith((async () => {
    const kast = await caches.open(KAST), sleutel = eigen ? pad + url.search : vraag.url, oud = await kast.match(sleutel);
    if (vast && oud) return oud;
    try {
      const r = await fetch(vraag);
      if (r.ok || r.type === "opaque") event.waitUntil(kast.put(sleutel, r.clone()));
      return r;
    } catch (e) {
      if (oud) return oud;
      throw e;
    }
  })());
});

/* ---------- meldingen ---------- */
function safeTarget(raw) {
  try {
    const target = new URL(raw, self.registration.scope);
    if (target.origin === self.location.origin && target.pathname.startsWith(new URL(self.registration.scope).pathname)) return target.href;
  } catch {}
  return self.registration.scope;
}
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    const target = safeTarget(event.notification.data?.url);
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url === target && "focus" in client) return client.focus();
    }
    return self.clients.openWindow(target);
  })());
});
/* telefoons zonder meldingen moeten de app nog wel kunnen bewaren */
try {
  self.window = self;
  importScripts("./firebase-config.js");
  delete self.window;
  importScripts(FIREBASE + "app-compat.js", FIREBASE + "messaging-compat.js");
  firebase.initializeApp(self.PADEL_CONFIG);
  firebase.messaging().onBackgroundMessage(payload => {
    const d = payload.data || {};
    return self.registration.showNotification(d.title || "PadelMaten", {
      body: d.body || "Er is een update in jullie planning.",
      icon: new URL("padelmaten-icon.png", self.registration.scope).href,
      tag: d.key || "padelmaten",
      data: { url: safeTarget(d.url) }
    });
  });
} catch (e) {
  console.warn("Meldingen zijn hier niet mogelijk.");
}
