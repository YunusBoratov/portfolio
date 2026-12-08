const CACHE = "wordwheel-v3";
const FILES = ["ads.js", "privacy.html", "./", "index.html", "style.css", "game.js", "layout.js", "levels.js", "i18n.js", "manifest.json", "icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("fetch", e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
