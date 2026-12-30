const shellName = "history-civilizations-shell-v22";
const sceneName = "history-civilizations-images-v11";
const base = new URL("./", self.location.href);
const entry = new URL("index.html", base);
const manifest = new URL("data/manifest.json", base);
const staticPaths = new Set([
  "index.html", "museum.css", "../history-links.css", "event-atlas.css", "period-atlas.css",
  "media/civilizations/coin-augustus-catalog.svg", "media/civilizations/xin-huoquan-catalog.svg", "civilizations.css", "museum.js", "ui.js", "exhibits.js", "civilizations.js", "civilization-scenes.js",
  "civilization-nara.js", "civilization-nara-life.js",
  "event-atlas.js", "period-atlas.js", "sky-scene.js", "sky-relics.js", "sky-relic-credits.js",
  "universe-art.js", "universe.js", "data/manifest.json",
  "../assets/icons/gate.svg",
  "../assets/icons/wheel.svg",
  "../assets/relics/terracotta-warrior.svg",
  "../assets/scenes/han.svg",
  "./media/civilizations/schematic/architecture.svg",
  "./media/civilizations/schematic/cash.svg",
  "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/schematic/textile.svg",
  "./media/civilizations/schematic/pile-textile.svg",
  "media/sky-relics/five-dynasties.svg",
  "media/sky-relics/han.svg",
  "media/sky-relics/ming.svg",
  "media/sky-relics/pre-qin.svg",
  "media/sky-relics/qin.svg",
  "media/sky-relics/qing.svg",
  "media/sky-relics/song.svg",
  "media/sky-relics/sui-tang.svg",
  "media/sky-relics/wei-jin.svg",
  "media/sky-relics/yuan.svg",

  ...["small-wild-goose", "yakushiji-east"]
    .map(name => "media/civilizations/nara/" + name + ".webp"),
  "media/civilizations/nara/voyage-departure.svg", "media/civilizations/nara/voyage-arrival.svg"
].map(path => new URL(path, base).pathname));
const scenePaths = new Set([
  "/history/study/media/civilizations/augustan-italy-life.webp",
  "/history/study/media/civilizations/coin-augustus-aureus.webp",
  "/history/study/media/civilizations/coin-qin.webp",
  "/history/study/media/civilizations/coin-quadrigatus.webp",
  "/history/study/media/civilizations/coin-west-han.webp",
  "/history/study/media/civilizations/early-roman-road-cart.webp",
  "/history/study/media/civilizations/eastern-han-luoyang-gate.webp",
  "/history/study/media/civilizations/eastern-han-luoyang-market.webp",
  "/history/study/media/civilizations/han-xin-residential-court.webp",
  "/history/study/media/civilizations/nara/scenes/capital-heijo.webp",
  "/history/study/media/civilizations/nara/scenes/capital-tang.webp",
  "/history/study/media/civilizations/nara/scenes/court-nara.webp",
  "/history/study/media/civilizations/nara/scenes/court-tang.webp",
  "/history/study/media/civilizations/nara/scenes/dress-nara.webp",
  "/history/study/media/civilizations/nara/scenes/dress-tang.webp",
  "/history/study/media/civilizations/nara/scenes/market-nara.webp",
  "/history/study/media/civilizations/nara/scenes/market-tang.webp",
  "/history/study/media/civilizations/nara/scenes/meal-nara.webp",
  "/history/study/media/civilizations/nara/scenes/meal-tang.webp",
  "/history/study/media/civilizations/nara/scenes/textile-nara.webp",
  "/history/study/media/civilizations/nara/scenes/textile-tang.webp",
  "/history/study/media/civilizations/nara/small-wild-goose.webp",
  "/history/study/media/civilizations/nara/yakushiji-east.webp",
  "/history/study/media/civilizations/pompeii-before-eruption-79ce.webp",
  "/history/study/media/civilizations/quadrigatus.webp",
  "/history/study/media/civilizations/roman-republic-life-202bce.webp",
  "/history/study/media/civilizations/rome-augustan-panorama.webp",
  "/history/study/media/civilizations/western-han-changan-panorama.webp"
]);
const packPath = /^\/history\/study\/data\/exhibits-public\.json$/;
const isScene = pathname => scenePaths.has(pathname);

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

