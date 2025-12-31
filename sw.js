const CACHE_NAME = "coffee-v2"; // <-- важливо: зміна версії, щоб кеш точно оновився

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./coffee.jpg",
    "./manifest.json",
    "./offline.html"
];

self.addEventListener("install", (event) => {
    console.log("SW: install");
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    console.log("SW: activate");
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

// Cache First + докешування (тільки 200)
self.addEventListener("fetch", (event) => {
    const req = event.request;

    event.respondWith(
        caches.match(req).then((cached) => {
            if (cached) return cached;

            return fetch(req)
                .then((res) => {
                    // кешуємо ТІЛЬКИ 200 OK
                    if (res && res.status === 200 && res.type === "basic") {
                        const clone = res.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                    }
                    return res;
                })
                .catch(() => {
                    const accept = req.headers.get("accept") || "";
                    if (accept.includes("text/html")) {
                        return caches.match("./offline.html");
                    }
                    return new Response("Офлайн, ресурс не доступний", {
                        headers: { "Content-Type": "text/plain; charset=utf-8" }
                    });
                });
        })
    );
});
