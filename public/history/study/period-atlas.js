import { h, href, link, btn, p, heading } from "./ui.js";
import { createSky } from "./sky-scene.js";
import { relicSources } from "./sky-relics.js";
import { createUniverse } from "./universe.js";

export const overviewRoute = "#/graph";
const root = new URL("./data/events/", import.meta.url);
const requests = new Map();

function read(name) {
  if (!requests.has(name)) {
    requests.set(name, fetch(new URL(name + ".json", root)).then(response => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    }).catch(error => {
      requests.delete(name);
      throw error;
    }));
  }
  return requests.get(name);
}

export function periodRoute(id, selection) {
  return overviewRoute + "?" + new URLSearchParams({ period: id, ...selection });
}

function cluster(period) {
  return h("li", {}, link([
    h("strong", {}, period.name),
    h("span", { class: "period-dates" }, period.dates),
  ], periodRoute(period.id), "period-tile", {
    "data-period": period.id,
    "data-status": period.id === "qin" ? "atlas" : "period"
  }));
}

function showOverlap({ lanes, overlap }) {
  const start = Math.min(...lanes.map(lane => lane[1]));
  const end = Math.max(...lanes.map(lane => lane[2]));
  const position = year => ((year - start) / (end - start) * 100).toFixed(4) + "%";
  return h("div", { class: "period-overlap" }, h("h3", {}, "并存政权"),
    p(overlap.label, "overlap-caption"),
    h("ul", { class: "period-lanes" }, lanes.map(([name, from, to]) =>
      h("li", {}, h("span", {}, h("strong", {}, name), h("small", {}, from + "–" + to + "年")),
        h("span", { class: "period-track", "aria-hidden": "true" },
          h("i", { class: "overlap-band", style: "left:" + position(overlap.start) + ";right:calc(100% - " + position(overlap.end) + ")" }),
          h("i", { class: "regime-bar", style: "left:" + position(from) + ";right:calc(100% - " + position(to) + ")" }))))),
    p("同一横向尺度表示年代，蓝色区间标出上面所述的共同年代。", "period-note"));
}

function periodNotes(period) {
  return h("section", { class: "period-overview period-detail", "aria-label": "时期说明" },
    h("h2", { tabindex: "-1" }, period.name + " · 时期说明"), p(period.scope), p(period.note, "period-note"),
    period.lanes && showOverlap(period),
    p(["馆内展区「" + period.museum.join("」「") + "」 ", link("打开馆内时间轴", "../#timeline", "period-source")], "period-note"));
}

const routePeriods = new Set(["sui-tang", "five-dynasties", "song"]);

export function overview(context, graph) {
  const host = h("div", { class: "period-overview", "aria-busy": "true" }, p("正在读取时期清单…", "muted"));
  const header = h("div", { class: "atlas-heading sky-title" }, ...heading("中国古代史星图"));
  const title = header.querySelector("h1");
  const caption = p("", "sky-caption");
  const universeBack = link("返回总览", overviewRoute, "button universe-back");
  const footer = h("div", { class: "sky-footer" });
  const panel = h("div", { class: "sky-panel" });
  let params = context.graphParams;
  let periods;
  let sky;
  let list;
  let active;
  let request;
  let universe;
  let localGraph;
  let notesVisible;
  let first = true;
  let clearLocal;
  let routeFocus;

  function focusAfterLayout(signal, target, scroll) {
    const previous = document.activeElement;
    cancelAnimationFrame(routeFocus);
    routeFocus = requestAnimationFrame(() => {
      routeFocus = requestAnimationFrame(() => {
        if (signal.aborted || (document.activeElement !== previous && document.activeElement !== document.body)) return;
        if (scroll) {
          if (host.classList.contains("universe-immersed")) host.scrollTop = 0;
          else window.scrollTo(0, 0);
        }
        target();
      });
    });
  }

  function mount(stage, mode) {
    clearTimeout(clearLocal);
    sky.local.inert = false;
    sky.local.replaceChildren(stage);
    const sync = () => stage.classList.toggle("atlas-simple", mode.classList.contains("atlas-simple"));
    sync();
    return sync;
  }

  async function show() {
    if (!sky) return;
    const last = active;
    const period = periods.find(entry => entry.id === params.get("period"));
    const showNotes = params.get("view") === "overlap";
    if (period && last === period && localGraph && notesVisible === showNotes) {
      localGraph.update(params);
      return;
    }
    request?.abort();
    request = new AbortController();
    const { signal } = request;
    const scroll = host.classList.contains("universe-immersed") ? host.scrollTop : window.scrollY;
    clearTimeout(clearLocal);
    active = period;
    localGraph = undefined;
    notesVisible = showNotes;
    universe.scope(period?.id);
    sky.focus(period?.id, first && Boolean(period));
    if (period) {
      // The overview camera and the first event paint get the full entrance window.
      const background = setTimeout(() => {
        import("./period-sky.js").then(({ attachPeriodSky }) => attachPeriodSky(sky.stage, signal))
          .catch(error => console.warn("Period background unavailable", error));
      }, 850);
      signal.addEventListener("abort", () => clearTimeout(background), { once: true });
    }
    first = false;
    title.textContent = period ? period.name + "事件星图" : "中国古代史星图";
    caption.textContent = period ? period.dates : "先秦至清末 · 选择星云进入事件星图";
    universeBack.hidden = !period;
    footer.hidden = Boolean(period);
    header.classList.toggle("sky-title-local", Boolean(period));
    if (!period) {
      sky.local.inert = true;
      clearLocal = setTimeout(() => sky.local.replaceChildren(), 155);
      panel.replaceChildren(params.has("period") ? p("这个时期入口未收录。请选择下列时期。", "period-note") : "", list);
      focusAfterLayout(signal, () => last ? sky.focusLink(last.id) : title.focus({ preventScroll: true }), scroll);
      return;
    }

    const lazyNotes = !showNotes;
    const notes = lazyNotes ? btn("查看时期说明", () => revealNotes(true)) : fullNotes();
    function fullNotes() {
      const section = periodNotes(period);
      if (period.id === "qin") section.append(link("打开原秦朝样板", href("graph") + "?atlas=cn-qin", "button"));
      return section;
    }
    let notesObserver;
    function revealNotes(focus) {
      if (signal.aborted || !notes.isConnected) return;
      notesObserver?.disconnect();
      const section = fullNotes();
      notes.replaceWith(section);
      if (focus) section.querySelector("h2").focus();
    }
    const deferredFocus = !showNotes && matchMedia("(max-width: 900px)").matches;
    const focusTitle = () => focusAfterLayout(signal, () => title.focus({ preventScroll: true }), scroll);
    const mountStage = deferredFocus ? (stage, mode) => {
      const sync = mount(stage, mode);
      focusTitle();
      return sync;
    } : mount;
    const local = { ...context, graphParams: params, signal, mount: mountStage, route: undefined, universe };
    const loading = h("p", { role: "status", class: "sky-loading" }, "正在读取事件星图…");
    sky.local.replaceChildren(loading);
    sky.local.inert = false;
    panel.replaceChildren(...(showNotes ? [notes] : []));
    if (!showNotes && !deferredFocus) focusTitle();
    try {
      if (routePeriods.has(period.id)) {
        local.route = await read("tang-song-route");
        if (local.route.schemaVersion !== 1) throw new Error("跨期路径格式");
      }
      if (signal.aborted) return;
      local.graphParams = params;
      const graphs = graph(local, period);
      localGraph = graphs[0];
      panel.replaceChildren(...(showNotes ? [notes, ...graphs] : [...graphs, notes]));
      if (lazyNotes) {
        notesObserver = new IntersectionObserver(entries => {
          if (document.activeElement !== notes && entries.some(entry => entry.isIntersecting)) revealNotes(false);
        });
        notesObserver.observe(notes);
        signal.addEventListener("abort", () => notesObserver.disconnect(), { once: true });
      }
    } catch {
      if (!signal.aborted) {
        loading.textContent = "跨期路径暂时无法读取。";
        panel.append(btn("重试", show));
      }
    }
    if (showNotes && !signal.aborted) {
      notes.scrollIntoView({ block: "start" });
      notes.querySelector("h2").focus({ preventScroll: true });
    }
  }

  host.update = next => {
    params = next;
    show();
  };
  context.signal.addEventListener("abort", () => {
    request?.abort();
    clearTimeout(clearLocal);
    cancelAnimationFrame(routeFocus);
  }, { once: true });

  async function open() {
    host.setAttribute("aria-busy", "true");
    try {
      const index = await read("periods");
      if (index.schemaVersion !== 1 || index.channel !== "private-loopback" ||
          index.publicReleaseAllowed !== false || !Array.isArray(index.periods)) throw new Error("时期清单格式");
      if (context.signal.aborted) return;
      periods = index.periods;
      sky = createSky(periods, periodRoute, context.signal);
      universe = createUniverse(host, sky, periods, context.signal, universeBack);
      header.prepend(universe.brand);
      header.append(caption);
      footer.append(link("探索唐末 → 五代 → 北宋", periodRoute("sui-tang", { event: "cn-sui-tang-huang-chao-daqi" }),
        "sky-route-start"), link("查看宋辽夏金并存年代", periodRoute("song", { view: "overlap" }), "period-source"),
        relicSources(host, periods));
      list = h("section", { class: "period-directory", "aria-label": "时期目录" },
        h("h2", {}, "时期目录"),
        h("ol", { class: "period-grid" }, periods.map(cluster)),
        p("夏代纪年采用教学约年。星图延伸至1912年清帝退位。并存政权见各期说明。", "period-note"));
      host.replaceChildren(header, universe.controls, universe.viewport, footer, panel);
      show();
    } catch {
      if (!context.signal.aborted) host.replaceChildren(p("时期清单暂时无法读取。"), btn("重试", open),
        link("打开秦朝事件星图", href("graph")));
    } finally {
      host.setAttribute("aria-busy", "false");
    }
  }
  open();
  return host;
}

