/* Geen geheimen in dit bestand. */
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
self.window = self;
importScripts("./firebase-config.js");
delete self.window;
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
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
