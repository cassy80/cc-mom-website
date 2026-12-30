const shellName = "history-civilizations-shell-v17";
const sceneName = "history-civilizations-images-v6";
const base = new URL("./", self.location.href);
const entry = new URL("index.html", base);
const manifest = new URL("data/manifest.json", base);
const staticPaths = new Set([
  "index.html", "museum.css", "../history-links.css", "event-atlas.css", "period-atlas.css",
  "media/civilizations/coin-augustus-catalog.svg", "civilizations.css", "museum.js", "ui.js", "exhibits.js", "civilizations.js", "civilization-scenes.js",
  "civilization-nara.js", "civilization-nara-life.js",
  "event-atlas.js", "period-atlas.js", "sky-scene.js", "sky-relics.js", "sky-relic-credits.js",
  "universe-art.js", "universe.js", "data/manifest.json",
  ...["changan-plan", "heijo-plan", "small-wild-goose", "yakushiji-east"]
    .map(name => "media/civilizations/nara/" + name + ".webp"),
  "media/civilizations/nara/voyage-departure.svg", "media/civilizations/nara/voyage-arrival.svg"
].map(path => new URL(path, base).pathname));
const scenePaths = /^(?:\/history\/study\/media\/civilizations\/(?:coin-(?:qin|west-han|san-guan|east-han|xin|quadrigatus|republic|sergianus|octavian|augustus-lyon|augustus-aureus|tiberius|titus|trajan|commodus|paula)|quadrigatus|denarius|octavian|augustan-villa|pompeii-forum|colosseum|xin-huoquan-78-00928|roman-republic-life-202bce|augustan-italy-life|western-han-changan-panorama|han-xin-residential-court|eastern-han-luoyang-gate|porta-nigra|han-woven-silk|roman-egypt-wool-linen|rome-augustan-panorama|early-roman-road-cart|eastern-han-luoyang-market|pompeii-before-eruption-79ce)\.webp|\/history\/assets\/(?:relics\/photos\/terracotta-warrior\.jpg|scenes\/render\/(?:han|han-life)\.(?:webp|jpg)|life\/details\/web\/(?:han-house|han-transport|han-work|han-market|han-travel)\.webp|life\/details\/web\/han-travel\.jpg))$/;
const packPath = /^\/history\/study\/data\/qinhan-[a-f0-9]{12}\.json$/;
const naraScenePath = /^\/history\/study\/media\/civilizations\/nara\/scenes\/(?:capital-(?:tang|heijo)|(?:market|meal|dress|court|textile)-(?:tang|nara))\.webp$/;
const isScene = pathname => scenePaths.test(pathname) || naraScenePath.test(pathname);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellName);
    await cache.addAll([...staticPaths].map(path => new Request(path, { cache: "reload" })));
    const release = await (await cache.match(manifest)).json();
    const pack = new URL(release.pack, base);
    if (!packPath.test(pack.pathname)) throw new Error("Unexpected study pack");
    await cache.add(new Request(pack, { cache: "reload" }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const obsolete = (await caches.keys()).filter(key =>
      /^history-civilizations-(shell|images)-v\d+$/.test(key) && key !== shellName && key !== sceneName);
    await Promise.all(obsolete.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function storeImage(request) {
  const cache = await caches.open(sceneName);
  const existing = await cache.match(request);
  if (existing) return existing;
  const response = await fetch(request);
  const format = response.headers.get("content-type")?.split(";")[0];
  // The Windows preview server can serve known WebP paths as octet-stream.
  if (response.ok && (format?.startsWith("image/") || format === "application/octet-stream")) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

self.addEventListener("message", event => {
  if (event.data?.type !== "remember-scenes" || !Array.isArray(event.data.paths)) return;
  const urls = event.data.paths.filter(path => typeof path === "string").map(path => new URL(path, base))
    .filter(url => url.origin === base.origin && isScene(url.pathname));
  event.waitUntil(Promise.allSettled(urls.map(url => storeImage(url.href))));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== base.origin || request.method !== "GET") return;
  if (isScene(url.pathname)) {
    event.respondWith(storeImage(request));
    return;
  }
  const navigation = request.mode === "navigate" && [base.pathname, base.pathname + "index.html"].includes(url.pathname);
  if (!navigation && !staticPaths.has(url.pathname) && !packPath.test(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(shellName);
    try {
      const response = await fetch(request);
      if (response.status >= 500) return (await cache.match(navigation ? entry : request)) || response;
      return response;
    } catch (error) {
      const cached = await cache.match(navigation ? entry : request);
      if (cached) return cached;
      throw error;
    }
  })());
});

