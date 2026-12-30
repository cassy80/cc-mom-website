import { h, href, link, btn, p, row, heading, pointLink } from "./ui.js";
import { overviewRoute, periodRoute } from "./period-atlas.js";
import { createEventSpace, tangContext } from "./universe-art.js";

const ROOT = new URL("./data/events/", import.meta.url);
const TYPE = {
  "policy-context": "政策背景",
  sequence: "事件先后",
  "reported-trigger": "起事契机（史料所述）",
  development: "事件发展",
  coexistence: "同一时期并存",
  institution: "制度沿革",
  cause: "因果关系"
};
const SIZE = { wide: [760, 382], compact: [360, 313] };
let manifestRequest;
const shardRequests = new Map();

async function json(path) {
  const response = await fetch(new URL(path, ROOT));
  if (!response.ok) throw new Error("星图数据暂时不可用");
  return response.json();
}

async function loadQin(edition, requested, lesson) {
  manifestRequest ??= json("manifest.json").catch(error => {
    manifestRequest = undefined;
    throw error;
  });
  const manifest = await manifestRequest;
  if (manifest.schemaVersion !== 1 || manifest.edition !== edition ||
      manifest.channel !== "private-loopback" || manifest.publicReleaseAllowed !== false) {
    throw new Error("星图发行版本不匹配");
  }
  const entry = requested
    ? manifest.shards.find(item => item.id === requested)
    : manifest.shards.find(item => item.lessons.includes(lesson)) ||
      manifest.shards.find(item => item.id === manifest.defaultShard);
  return loadShard(entry);
}

async function loadShard(entry) {
  if (!entry || !/^[a-z0-9-]+\.json$/.test(entry.file)) throw new Error("找不到这个星图区");
  if (!shardRequests.has(entry.id)) {
    shardRequests.set(entry.id, json(entry.file).catch(error => {
      shardRequests.delete(entry.id);
      throw error;
    }));
  }
  const pack = await shardRequests.get(entry.id);
  if (pack.schemaVersion !== 1 || pack.id !== entry.id) throw new Error("星图区数据版本不匹配");
  return { ...pack, entry };
}

function svg(tag, attrs = {}, value) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, attr] of Object.entries(attrs)) node.setAttribute(key, attr);
  if (value) node.textContent = value;
  return node;
}

function dateText(date) {
  const { start, end, precision } = date;
  const year = value => (value.era === "BCE" ? "公元前 " : "公元 ") + value.year + " 年";
  if (precision === "year") return year(start);
  if (precision === "approximate") return "约" + year(start);
  if (precision === "day") return year(start) + start.month + " 月 " + start.day + " 日";
  return year(start) + "至" + year(end);
}

function stars() {
  const field = svg("svg", { viewBox: "0 0 760 382", preserveAspectRatio: "xMidYMid slice",
    class: "atlas-dust", "aria-hidden": "true", focusable: "false" });
  let seed = 481;
  function next() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (const [depth, count] of [[0, 105], [1, 66], [2, 23]]) {
    const layer = svg("g", { class: "atlas-depth-" + depth });
    for (let index = 0; index < count; index += 1) {
      const x = next() * 760;
      const y = depth === 1 ? 185 + 60 * Math.sin(x / 125) + (next() - .5) * 130 : next() * 382;
      layer.append(svg("circle", { cx: x.toFixed(1), cy: y.toFixed(1),
        r: (.32 + next() * (.76 + depth * .40)).toFixed(2),
        fill: index % 4 ? "#ffdb9d" : "#a4d7ff", opacity: (.24 + next() * .47).toFixed(2) }));
    }
    field.append(layer);
  }
  return field;
}

function jump(label, target) {
  return btn(label, () => {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }, { class: "atlas-jump" });
}

export function graph(context, period) {
  const host = h("div", { class: "atlas-host", "aria-busy": "true" },
    p("正在读取事件星图…", "muted"));
  let params = context.graphParams;
  host.update = next => {
    params = next;
    host.firstElementChild?.update?.(next);
  };
  async function open() {
    try {
      const shard = period
        ? await loadShard({ id: period.atlas, file: period.atlas + ".json", title: period.name })
        : await loadQin(context.data.edition.id, params.get("atlas"), context.lesson?.id);
      if (context.signal.aborted) return;
      const additions = context.route?.additions[period.id] || [];
      if (additions.length) {
        shard.events = [...shard.events, ...additions];
        shard.initial = [...shard.initial, ...additions.map(event => event.id)];
      }
      if (context.route) shard.sources = { ...shard.sources, ...context.route.sources };
      host.replaceChildren(buildAtlas({ ...context, graphParams: params }, shard, period));
    } catch {
      if (context.signal.aborted) return;
      const retry = btn("重试", () => {
        host.setAttribute("aria-busy", "true");
        host.replaceChildren(p("正在读取事件星图…", "muted"));
        open();
      });
      context.mount?.(p("事件星图读取失败。", "sky-loading"), host);
      host.replaceChildren(p("此星图区无法载入。可以重试或返回古代史总览。"),
        row(retry, link("返回中国古代史总览", overviewRoute)));
    } finally {
      host.setAttribute("aria-busy", "false");
    }
  }
  open();
  return context.mount ? [host] : [h("div", { class: "atlas-heading" }, ...heading("时空星图")), host];
}

function buildAtlas({ data, lesson, point, graphParams, signal, route, mount, universe }, shard, period) {
  const events = new Map(shard.events.map(event => [event.id, event]));
  const edges = new Map(shard.edges.map(edge => [edge.id, edge]));
  const cross = new Map((route?.edges || []).filter(edge =>
    edge.from.period === period.id || edge.to.period === period.id).map(edge => [edge.id, edge]));
  const here = edge => edge.from.period === period.id ? edge.from : edge.to;
  const elsewhere = edge => edge.from.period === period.id ? edge.to : edge.from;
  const stopURL = stop => periodRoute(stop.period, { event: stop.event });
  const adjacent = new Map(shard.events.map(event => [event.id, []]));
  for (const edge of edges.values()) {
    adjacent.get(edge.from).push(edge);
    adjacent.get(edge.to).push(edge);
  }
  const linkedPoint = point && shard.events.find(event => event.curriculum.points.includes(point.id));
  const linkedLesson = lesson && shard.events.find(event => event.curriculum.lesson === lesson.id);
  function selection(params) {
    const id = params.get("event") || params.get("edge") || params.get("cross");
    const valid = params.has("event") ? events.has(id) : params.has("edge") ? edges.has(id) : cross.has(id);
    return { id: valid ? id : undefined, missing: Boolean(id) && !valid };
  }
  const requested = selection(graphParams);
  let selected = requested.id || linkedPoint?.id || linkedLesson?.id || shard.initial[0];
  const base = href("graph", lesson?.id, point);
  const visible = new Set(shard.initial);
  const readout = h("span", { role: "status", class: "atlas-count" });
  const live = h("span", { role: "status", class: "atlas-sr" });
  const detail = h("section", { class: "atlas-detail", tabindex: "-1", "aria-label": "星图详情" });
  const nodeLayer = svg("g", { "aria-label": "历史事件" });
  const edgeLayer = svg("g", { "aria-label": "事件关系" });
  const plane = svg("g");
  plane.append(edgeLayer, nodeLayer);
  const map = svg("svg", { class: "atlas-svg", "aria-label": shard.entry.title + "事件星图" });
  map.append(plane);
  const space = universe && createEventSpace(svg, map, period.id);
  const stage = h("div", { class: "atlas-stage", tabindex: "0", "aria-label": "星图画布。方向键平移，加减键缩放，Home 复位" }, !mount && stars(), map);
  const filter = h("input", { type: "search", placeholder: period ? "按事件、年份或知识点 ID 搜索" : "例如「半两」或「前209」", "aria-label": "搜索事件" });
  const results = h("ul", { class: "entries atlas-events", "aria-label": "事件搜索结果" });
  const relationList = h("ul", { class: "entries atlas-relations", "aria-label": "可操作的事件关系" });
  const noResults = p("没有匹配的事件。", "muted");
  const catalogue = h("section", { class: "atlas-catalogue", tabindex: "-1", "aria-label": "事件与关系列表" },
    h("div", {}, h("h2", {}, "事件列表"), filter, noResults, results),
    h("div", {}, h("h2", {}, "关系列表"), relationList));
  const mode = h("div", { class: "atlas-root" });
  if (universe) mode.classList.add("universe-period-atlas");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let simplified = reduced || matchMedia("(prefers-reduced-data: reduce)").matches ||
    navigator.connection?.saveData === true || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 2);
  mode.classList.toggle("atlas-simple", simplified);
  let layout = "wide";
  let panX = 0;
  let panY = 0;
  let scale = 1;
  let drag;
  let learningMode = universe ? "explore" : undefined;
  let showOther = false;
  let renderedDetail;
  let completeDetail;
  let supplementReady = false;
  let supplementObserver;
  const zoomLevel = h("output", { class: "atlas-zoom", "aria-label": "缩放比例" }, "100%");
  let syncMode;
  let idleTexture;
  let spaceReady = false;

  function queueTextures() {
    if (!spaceReady || idleTexture != null || signal.aborted) return;
    const paint = () => {
      idleTexture = undefined;
      if (!signal.aborted && stage.isConnected) {
        space.decorate(stage.closest(".sky-stage").dataset.quality === "light");
      }
    };
    idleTexture = window.requestIdleCallback ? requestIdleCallback(paint, { timeout: 650 }) : setTimeout(paint, 80);
  }

  if (space) {
    const finishReveal = () => { spaceReady = true; queueTextures(); };
    stage.addEventListener("animationend", finishReveal, { once: true, signal });
    stage.addEventListener("animationcancel", finishReveal, { once: true, signal });
    signal.addEventListener("abort", () => {
      if (window.cancelIdleCallback) cancelIdleCallback(idleTexture);
      else clearTimeout(idleTexture);
    }, { once: true });
  }
  const more = btn("展开全部事件", () => {
    events.forEach(event => visible.add(event.id));
    refresh();
    reset.focus();
  });
  const reset = btn("复位视图", () => resetView());
  const effects = btn("简洁显示", () => {
    simplified = !simplified;
    mode.classList.toggle("atlas-simple", simplified);
    effects.setAttribute("aria-pressed", simplified);
    syncMode?.();
  }, { "aria-pressed": String(simplified), class: "atlas-effects" });
  const toolbar = h("div", { class: "atlas-tools" }, btn("−", () => zoom(-.2), { "aria-label": "缩小" }), zoomLevel,
    btn("+", () => zoom(.2), { "aria-label": "放大" }), reset, more, !universe && effects);
  const catalogueLink = btn("事件与关系列表", () => {
    buildSupplement();
    catalogue.focus({ preventScroll: true });
    catalogue.scrollIntoView({ block: "start" });
  }, { class: "atlas-jump" });
  const missingMessage = "链接中的事件或关系未收录，已打开" + shard.entry.title + "星图。";
  const routeNote = p(requested.missing ? missingMessage : "", "atlas-note");
  routeNote.hidden = !requested.missing;
  const caveat = point && !linkedPoint
    ? "「" + point.title + "」暂无对应的秦朝事件。"
    : lesson && !linkedLesson ? "本课暂无事件星图，以下为秦朝样板。" : "";

  function buildSupplement() {
    if (supplementReady || signal.aborted) return;
    supplementReady = true;
    supplementObserver?.disconnect();
    mode.replaceChildren(...[
    h("div", { class: "atlas-intro" },
      h("div", {}, p(period ? "中国古代史 · " + period.dates : "中国古代史  /  " + shard.entry.title, "eyebrow"),
        p(period ? period.scope + "。点星看事件，点线查关系。" : "从秦完成统一到秦廷失去统治，点星点读事件，点连线查关系。", "atlas-lead"),
        routeNote, caveat && p(caveat, "atlas-note")),
      h("div", { class: "atlas-shortcuts" },
        !mount && link("← 返回古代史总览", overviewRoute, "button atlas-jump"),
        period?.lanes && link("并存政权年代", periodRoute(period.id, { view: "overlap" }), "button atlas-jump"),
        !universe && jump("查看详情", detail), !universe && catalogueLink)),
    cross.size > 0 && routeStrip(),
    h("div", { class: "atlas-grid" },
      h("section", { class: "atlas-chart", "aria-label": shard.entry.title + "星图控制" },
        h("div", { class: "atlas-map-header" }, h("strong", {}, period ? period.name : shard.entry.title + " · 第 " +
          shard.entry.lessons.map(id => data.lessons[id].number).join("、") + " 课"), readout),
        !mount && stage, !universe && toolbar,
        h("div", { class: "atlas-legend" },
          h("span", {}, h("i", { class: "legend-event" }), "历史事件"),
          h("span", {}, h("i", { class: "legend-edge" }), "可点查关系"),
          cross.size > 0 && h("span", {}, h("i", { class: "legend-cross" }), "跨期路径"),
          h("span", {}, "可拖动空白处平移。"),
          universe && h("span", {}, "球面纹样为馆内艺术示意。"))),
      !universe && detail),
    catalogue, live].filter(Boolean));
    if (universe) {
      renderList();
      renderRelations();
    }
  }

  function targetURL(id) {
    const selection = { [events.has(id) ? "event" : cross.has(id) ? "cross" : "edge"]: id };
    if (period) return periodRoute(period.id, selection);
    return base + "?" + new URLSearchParams({ atlas: shard.id, ...selection });
  }

  function activate(event, id, fromMap = false) {
    if (event.defaultPrevented || event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== targetURL(id)) history.pushState(null, "", targetURL(id));
    applySelection(id);
    const active = document.activeElement;
    const fromReplacedList = detail.contains(active) || catalogue.contains(active);
    refresh(!universe);
    if (universe) {
      universe.selected(events.has(id) ? id : cross.has(id) ? here(cross.get(id)).event : undefined,
        event.currentTarget, true);
    } else if (fromReplacedList || (fromMap && (mount || matchMedia("(max-width: 860px)").matches))) {
      detail.focus({ preventScroll: true });
      detail.scrollIntoView({ block: "start" });
    }
    live.textContent = events.get(id)?.title || cross.get(id)?.type || "关系 · " + TYPE[edges.get(id).type];
  }

  function applySelection(id) {
    selected = id;
    if (events.has(id)) {
      visible.add(id);
      for (const edge of adjacent.get(id)) visible.add(edge.from === id ? edge.to : edge.from);
    } else if (cross.has(id)) {
      visible.add(here(cross.get(id)).event);
    } else {
      visible.add(edges.get(id).from);
      visible.add(edges.get(id).to);
    }
  }

  function choice(id, label, css) {
    return link(label, targetURL(id), css, { onclick: event => activate(event, id),
      "aria-current": selected === id ? "true" : null });
  }

  function routeStrip() {
    const fiveEvents = ["cn-five-dynasties-later-liang", "cn-five-dynasties-later-zhou", "cn-five-dynasties-song-founded"];
    const first = route.edges[0].from;
    const last = route.edges.at(-1).to;
    const stops = [
      { stop: first, label: "881 黄巢建大齐" },
      ...fiveEvents.map((event, index) => ({
        stop: { period: "five-dynasties", event },
        label: ["907 后梁建立", "954–959 后周改革", "960 陈桥兵变"][index]
      })),
      { stop: last, label: "1005 澶渊之盟" }
    ];
    return h("nav", { class: "atlas-route", "aria-label": "唐末至北宋跨期路径" },
      h("h2", {}, "唐末 → 五代 → 北宋"),
      h("ol", {}, stops.map(({ stop, label }) => h("li", {},
        stop.period === period.id ? choice(stop.event, label, "route-stop") :
          link(label, stopURL(stop), "route-stop")))),
      h("ul", { class: "route-relations" }, [...cross.values()].map(edge =>
        h("li", {}, choice(edge.id, "查看跨期关系 · " + (edge.from === here(edge) ? edge.to.name : edge.from.name), "route-choice")))));
  }

  function sources(keys) {
    return h("div", { class: "atlas-sources" }, h("h3", {}, "出处"),
      h("ul", {}, keys.map(key => {
        const citation = shard.sources[key];
        const source = citation.ref ? data.sources[citation.ref] : citation;
        return h("li", {}, source.url ? link(source.title, source.url, "source-link",
          { target: "_blank", rel: "noopener noreferrer" }) : h("strong", {}, source.title),
          h("span", {}, citation.locator));
      })));
  }

  function renderDetail(progressive = false) {
    if (universe && renderedDetail === selected) return completeDetail;
    renderedDetail = selected;
    const event = events.get(selected);
    const edge = edges.get(selected);
    const bridge = cross.get(selected);
    const top = h("div", { class: "atlas-detail-top" },
      p(event ? "事件" : bridge ? "跨期关系" : TYPE[edge.type], "eyebrow"),
      universe ? btn("回到星图", () => universe.backToMap(stage), { class: "atlas-jump" }) : jump("回到星图", stage));
    if (progressive) {
      const data = event || bridge || edge;
      const restrictions = h("div", { class: "atlas-detail-more" });
      detail.replaceChildren(top, h("h2", {}, event?.title || bridge?.type || "关系详情"),
        ...(event ? eventDate(event) : []), p(data.summary), restrictions);
      completeDetail = bridge ? [
        () => restrictions.append(bridgeEndpoints(bridge)),
        () => restrictions.append(sources(bridge.sourceRefs), bridgeJump(bridge))
      ] : edge ? [
        () => restrictions.append(...edgeEndpoints(edge)),
        () => restrictions.append(sources(edge.sourceRefs))
      ] : [
        () => restrictions.append(sources(event.sourceRefs), tangContext(event)),
        () => restrictions.append(...eventLinks(event))
      ];
      return completeDetail;
    }
    completeDetail = undefined;
    if (bridge) {
      detail.replaceChildren(top, h("h2", {}, bridge.type),
        bridgeEndpoints(bridge), p(bridge.summary), sources(bridge.sourceRefs), bridgeJump(bridge));
      return;
    }
    if (edge) {
      detail.replaceChildren(top, h("h2", {}, "关系详情"),
        ...edgeEndpoints(edge),
        p(edge.summary), sources(edge.sourceRefs));
      return;
    }
    detail.replaceChildren(top, h("h2", {}, event.title),
      ...eventDate(event), p(event.summary), sources(event.sourceRefs), ...(universe ? [tangContext(event)] : []),
      ...eventLinks(event));
  }

  function bridgeEndpoints(bridge) {
    return h("div", { class: "atlas-endpoints" }, [bridge.from, bridge.to].map(stop => {
      const label = stop.name + " · " + stop.date + " · " + stop.title;
      return stop.period === period.id ? choice(stop.event, label, "entry") : link(label, stopURL(stop), "entry");
    }));
  }

  function bridgeJump(bridge) {
    const end = elsewhere(bridge);
    return link("跳到" + end.name + "并定位事件 →", stopURL(end), "button route-choice");
  }

  function edgeEndpoints(edge) {
    return [
      h("div", { class: "atlas-endpoints" }, choice(edge.from, events.get(edge.from).title, "entry"),
        h("span", universe ? {} : { "aria-hidden": "true" }, universe ? TYPE[edge.type] :
          edge.type === "coexistence" ? "↔" : "↓"), choice(edge.to, events.get(edge.to).title, "entry")),
      edge.timing ? p(dateText(edge.timing) + " · " + edge.timing.qualifier, "atlas-note") : ""
    ];
  }

  function eventDate(event) {
    const precision = { year: "年份", day: "日期", approximate: "约年", range: period ? "时段" : "政策范围" };
    return [
      h("p", { class: "atlas-date" }, dateText(event.date), h("small", {}, precision[event.date.precision])),
      ...(event.date.qualifier ? [p(event.date.qualifier, "atlas-note")] : [])
    ];
  }

  function eventLinks(event) {
    const local = adjacent.get(event.id);
    return [
      h("h3", {}, "相关事件"),
      h("ul", { class: "entries" }, local.map(edge => {
        const neighbor = events.get(edge.from === event.id ? edge.to : edge.from);
        return h("li", {}, choice(neighbor.id, neighbor.title, "entry"),
          choice(edge.id, TYPE[edge.type], "atlas-relation-link"));
      })),
      [...cross.values()].filter(bridge => here(bridge).event === event.id).map(bridge =>
        choice(bridge.id, "查看跨期关系 · " + elsewhere(bridge).title, "button route-choice")),
      h("details", { class: "atlas-course", open: universe ? true : null }, h("summary", {}, "教材定位 · " +
        (event.curriculum.caption || "第 " + data.lessons[event.curriculum.lesson].number + " 课")),
        universe && event.sourceRefs.map(key => shard.sources[key].locator)
          .filter(locator => locator.includes("印第")).map(locator => p(locator, "atlas-note")),
        event.curriculum.points.map(id => Object.hasOwn(data.points, id)
          ? pointLink(data, id, "curriculum", "entry") : h("code", { class: "entry" }, id)),
        universe && !event.curriculum.points.some(id => Object.hasOwn(data.points, id)) &&
          p("本地教材展厅提供七上秦汉内容。七下可按这里的课次、印页和知识点编号查阅。", "atlas-note"))
    ];
  }

  function matchedEvents() {
    const query = filter.value.trim().toLowerCase().replace(/\s/g, "");
    return shard.events.filter(event => [event.title, event.label, event.id, dateText(event.date),
      ...event.curriculum.points].join(" ").toLowerCase().replace(/\s/g, "").includes(query));
  }

  function renderList() {
    const matches = matchedEvents();
    results.replaceChildren(...matches.map(event => h("li", {},
      choice(event.id, [h("span", {}, event.title), h("small", {}, dateText(event.date))], "entry"))));
    noResults.hidden = matches.length > 0;
  }

  function syncListSelection() {
    const target = targetURL(selected);
    for (const item of catalogue.querySelectorAll("a")) {
      if (item.hash === target) item.setAttribute("aria-current", "true");
      else if (item.hasAttribute("aria-current")) item.removeAttribute("aria-current");
    }
  }

  function renderRelations() {
    relationList.replaceChildren(...shard.edges.filter(allowed).map(edge => h("li", {},
      choice(edge.id, [h("span", {}, events.get(edge.from).label + (universe ? " · " : edge.type === "coexistence" ? " ↔ " : " → ") + events.get(edge.to).label),
        h("small", {}, TYPE[edge.type])], "entry"))),
      ...[...cross.values()].map(edge => h("li", {}, choice(edge.id,
        [h("span", {}, here(edge).title + " ↔ " + elsewhere(edge).title),
          h("small", {}, "跨期 · " + edge.type)], "entry route-choice"))));
  }

  const nodeItems = new Map();
  for (const event of events.values()) {
    const anchor = svg("a", { href: targetURL(event.id), class: "atlas-node " + event.kind + (event.tone === "cool" ? " cool" : ""),
      "data-event": event.id, "aria-label": event.title + " · " + dateText(event.date) });
    anchor.addEventListener("click", click => activate(click, event.id, true));
    const halo = svg("circle", { class: "atlas-halo", r: 23 });
    const orbit = svg("circle", { class: "atlas-orbit", r: 15 });
    const star = svg("circle", { class: "atlas-star", r: event.kind === "turning-point" ? 6.4 : 5.3 });
    anchor.append(svg("circle", { class: "atlas-hit", r: 22 }), halo, orbit, star,
      svg("text", { x: 0, y: 35, "text-anchor": "middle" }, event.label));
    space?.add(anchor, event, star);
    nodeLayer.append(anchor);
    nodeItems.set(event.id, anchor);
  }

  const edgeItems = new Map();
  for (const edge of edges.values()) {
    const label = events.get(edge.from).label + (universe ? " 与 " : " 到 ") + events.get(edge.to).label + " · " + TYPE[edge.type];
    const anchor = svg("a", { href: targetURL(edge.id), class: "atlas-edge " + edge.type,
      "data-edge": edge.id, "aria-label": label });
    anchor.addEventListener("click", click => activate(click, edge.id, true));
    const line = svg("line", { class: "atlas-line" });
    const hit = svg("line", { class: "atlas-line-hit" });
    const marker = svg("circle", { class: "atlas-marker", r: 2.8 });
    anchor.append(line, hit, marker);
    edgeLayer.append(anchor);
    edgeItems.set(edge.id, { anchor, line, hit, marker });
  }

  const crossItems = new Map();
  for (const edge of cross.values()) {
    const other = elsewhere(edge);
    const anchor = svg("a", { href: targetURL(edge.id), class: "atlas-edge atlas-cross", "data-cross": edge.id,
      "aria-label": "跨期关系，" + here(edge).title + "与" + other.title + "，" + edge.type });
    anchor.addEventListener("click", click => activate(click, edge.id, true));
    const trace = svg("path", { class: "atlas-line" });
    const hit = svg("path", { class: "atlas-line-hit" });
    const badge = svg("g", { class: "cross-badge" });
    badge.append(svg("rect", { x: -26, y: -22, width: 52, height: 44, rx: 8, class: "atlas-hit" }),
      svg("rect", { x: -22, y: -12, width: 44, height: 24, rx: 10 }),
      svg("text", { y: 4, "text-anchor": "middle" }, "跨期"));
    anchor.append(trace, hit, badge);
    edgeLayer.append(anchor);
    crossItems.set(edge.id, { anchor, trace, hit, badge });
  }

  function paintLayout() {
    const size = SIZE[layout];
    map.setAttribute("viewBox", "0 0 " + size.join(" "));
    for (const [id, anchor] of nodeItems) {
      anchor.setAttribute("transform", "translate(" + events.get(id).layout[layout].join(" ") + ")");
    }
    for (const edge of edges.values()) {
      const [x1, y1] = events.get(edge.from).layout[layout];
      const [x2, y2] = events.get(edge.to).layout[layout];
      const { line, hit, marker } = edgeItems.get(edge.id);
      for (const segment of [line, hit]) {
        for (const [key, value] of Object.entries({ x1, y1, x2, y2 })) segment.setAttribute(key, value);
      }
      marker.setAttribute("cx", (x1 + x2) / 2);
      marker.setAttribute("cy", (y1 + y2) / 2);
    }
    for (const edge of cross.values()) {
      const { trace, hit, badge } = crossItems.get(edge.id);
      const [x, y] = events.get(here(edge).event).layout[layout];
      const [width, height] = size;
      const left = edge.to === here(edge);
      const endX = left ? 31 : width - 31;
      const endY = y < height * .53 ? Math.min(height - 29, y + 57) : Math.max(27, y - 49);
      const bendX = (x + endX) / 2;
      const path = "M" + x + " " + y + " C" + bendX + " " + y + ", " + bendX + " " + endY + ", " + endX + " " + endY;
      trace.setAttribute("d", path);
      hit.setAttribute("d", path);
      badge.setAttribute("transform", "translate(" + endX + " " + endY + ")");
    }
    paintCamera();
  }

  function paintCamera() {
    const [width, height] = SIZE[layout];
    panX = Math.max(-width * scale / 2, Math.min(width * scale / 2, panX));
    panY = Math.max(-height * scale / 2, Math.min(height * scale / 2, panY));
    plane.setAttribute("transform", "translate(" + (panX + width / 2) + " " + (panY + height / 2) +
      ") scale(" + scale + ") translate(" + (-width / 2) + " " + (-height / 2) + ")");
    zoomLevel.value = Math.round(scale * 100) + "%";
  }

  function resetView() {
    panX = 0;
    panY = 0;
    scale = 1;
    paintCamera();
  }

  function zoom(delta) {
    scale = Math.max(.6, Math.min(2.6, scale + delta));
    paintCamera();
  }

  const verifiedCause = edge => edge.type === "cause" && edge.sourceRefs.some(key => Object.hasOwn(shard.sources, key));
  function allowed(edge) {
    return learningMode !== "cause" || showOther || verifiedCause(edge);
  }

  function syncEdges() {
    let displayed = 0;
    for (const edge of edges.values()) {
      const shown = visible.has(edge.from) && visible.has(edge.to) && allowed(edge);
      if (shown) displayed += 1;
      edgeItems.get(edge.id).anchor.toggleAttribute("hidden", !shown);
    }
    readout.textContent = visible.size + "/" + events.size + " 个事件 · " + displayed + " 条连线";
  }

  function refresh(updateCatalogue = true) {
    const chosenEdge = edges.get(selected);
    const bridge = cross.get(selected);
    const focusEvent = bridge ? here(bridge).event : selected;
    const linked = new Set(chosenEdge ? [chosenEdge.from, chosenEdge.to] : [focusEvent]);
    const local = chosenEdge ? [chosenEdge] : adjacent.get(focusEvent);
    for (const edge of local) {
      linked.add(edge.from);
      linked.add(edge.to);
    }
    for (const [id, anchor] of nodeItems) {
      anchor.toggleAttribute("hidden", !visible.has(id));
      anchor.classList.toggle("is-current", id === selected);
      anchor.classList.toggle("is-near", linked.has(id));
      id === selected ? anchor.setAttribute("aria-current", "true") : anchor.removeAttribute("aria-current");
    }
    for (const edge of edges.values()) {
      const { anchor } = edgeItems.get(edge.id);
      anchor.classList.toggle("is-current", edge.id === selected);
      anchor.classList.toggle("is-near", local.includes(edge));
      edge.id === selected ? anchor.setAttribute("aria-current", "true") : anchor.removeAttribute("aria-current");
    }
    for (const [id, { anchor }] of crossItems) {
      anchor.classList.toggle("is-current", id === selected);
      anchor.classList.toggle("is-near", here(cross.get(id)).event === focusEvent);
      id === selected ? anchor.setAttribute("aria-current", "true") : anchor.removeAttribute("aria-current");
    }
    syncEdges();
    more.hidden = visible.size === events.size;
    for (const link of mode.querySelectorAll(".atlas-route a")) {
      if (link.hash === targetURL(selected)) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    if (!universe) renderDetail();
    else queueTextures();
    if (updateCatalogue && supplementReady) {
      renderList();
      renderRelations();
    } else if (supplementReady) syncListSelection();
  }

  filter.addEventListener("input", () => {
    renderList();
    universe?.filtered(filter.value);
  });
  filter.addEventListener("keydown", event => {
    if (event.key === "Enter") results.querySelector("a")?.click();
  });
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("a")) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const factor = map.getScreenCTM()?.a || 1;
    panX = drag.panX + (event.clientX - drag.x) / factor;
    panY = drag.panY + (event.clientY - drag.y) / factor;
    paintCamera();
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    stage.addEventListener(name, event => {
      if (drag?.id !== event.pointerId) return;
      drag = undefined;
      stage.classList.remove("dragging");
    });
  }
  stage.addEventListener("keydown", event => {
    if (event.target !== stage) return;
    switch (event.key) {
      case "ArrowLeft": panX -= 26; break;
      case "ArrowRight": panX += 26; break;
      case "ArrowUp": panY -= 26; break;
      case "ArrowDown": panY += 26; break;
      case "+": case "=": zoom(.2); break;
      case "-": zoom(-.2); break;
      case "Home": resetView(); break;
      default: return;
    }
    event.preventDefault();
    paintCamera();
  });

  if (selected !== shard.initial[0] && events.has(selected)) {
    visible.add(selected);
    for (const edge of adjacent.get(selected)) visible.add(edge.from === selected ? edge.to : edge.from);
  }
  if (edges.has(selected)) {
    visible.add(edges.get(selected).from);
    visible.add(edges.get(selected).to);
  }
  layout = matchMedia("(max-width: 620px)").matches ? "compact" : "wide";
  if (universe) {
    const ready = btn("查看事件与关系列表", () => catalogueLink.click(), { class: "atlas-jump" });
    mode.append(ready, live);
    supplementObserver = new IntersectionObserver(entries => {
      if (document.activeElement !== ready && entries.some(entry => entry.isIntersecting)) buildSupplement();
    });
    supplementObserver.observe(ready);
    signal.addEventListener("abort", () => supplementObserver.disconnect(), { once: true });
  } else buildSupplement();
  paintLayout();
  refresh();
  syncMode = mount?.(stage, mode);
  if (space && (reduced || stage.closest(".sky-stage").classList.contains("sky-instant"))) {
    spaceReady = true;
    queueTextures();
  }
  if (universe) {
    const setFilter = value => {
      if (filter.value === value) return;
      filter.value = value;
      if (supplementReady) renderList();
    };
    universe.mount({
      detail, prepareDetail: renderDetail, tools: toolbar, catalogueLink, qualityChanged: queueTextures,
      clearFilter: () => setFilter(""),
      setFilter,
      verified: shard.edges.some(verifiedCause),
      items: () => matchedEvents().sort((a, b) => a.date.start.year - b.date.start.year).map(event =>
        ({ id: event.id, label: event.title, date: dateText(event.date) })),
      present(nextMode, current, other) {
        const changed = nextMode !== learningMode || other !== showOther;
        learningMode = nextMode;
        showOther = other;
        stage.classList.toggle("universe-time-map", nextMode === "time");
        for (const [id, node] of nodeItems) node.classList.toggle("is-time-current", nextMode === "time" && id === current);
        if (changed) {
          syncEdges();
          if (supplementReady) renderRelations();
        }
      }
    }, graphParams);
    if (requested.id) universe.selected(events.has(selected) ? selected : cross.has(selected) ? here(cross.get(selected)).event : undefined,
      nodeItems.get(selected) || edgeItems.get(selected)?.anchor || crossItems.get(selected)?.anchor, false);
    mode.update = params => {
      const requested = selection(params);
      routeNote.hidden = !requested.missing;
      routeNote.textContent = requested.missing ? missingMessage : "";
      applySelection(requested.id || shard.initial[0]);
      refresh(false);
      universe.selected(events.has(selected) ? selected : cross.has(selected) ? here(cross.get(selected)).event : undefined,
        nodeItems.get(selected) || edgeItems.get(selected)?.anchor || crossItems.get(selected)?.anchor, false, Boolean(requested.id));
    };
  }
  const observer = new ResizeObserver(([entry]) => {
    const next = entry.contentRect.width < 530 ? "compact" : "wide";
    if (stage.isConnected && next !== layout) {
      if (space) {
        panX *= SIZE[next][0] / SIZE[layout][0];
        panY *= SIZE[next][1] / SIZE[layout][1];
      } else {
        panX = panY = 0;
        scale = 1;
      }
      layout = next;
      paintLayout();
    }
  });
  observer.observe(stage);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  return mode;
}
