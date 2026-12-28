/*
 * On December 28, 2026, before 0.11 was online, this address showed the app of 0.10 for a few hours. It left a worker
 * with this name. This one takes its place and removes it, with the copies it kept. Libraries aren't in there.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(caches.keys().then((names) => Promise.all(names.map((name) => caches.delete(name)))).then(() => self.registration.unregister())));
