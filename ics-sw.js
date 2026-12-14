// Service worker for «Добавить в календарь» on iPhone.
// iPhone Safari ignores calendar files made inside the page (data: or blob:),
// but opens a real address that answers with text/calendar. This worker
// answers /ics/<name>.ics?d=<event> with the event itself, on the phone,
// without sending anything to the internet. All other requests are untouched.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/ics/")) return;
  const data = url.searchParams.get("d") || "";
  let ics = "";
  try {
    const b64 = data.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    ics = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    ics = "";
  }
  if (!ics.startsWith("BEGIN:VCALENDAR")) {
    event.respondWith(new Response("Bad calendar data", { status: 400 }));
    return;
  }
  event.respondWith(
    new Response(ics, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": "inline; filename=priem.ics",
        "Cache-Control": "no-store",
      },
    }),
  );
});
