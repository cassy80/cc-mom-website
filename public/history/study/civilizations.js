import { h, btn, link, p, evidence, pointLink } from "./ui.js";
import { timeline as archiveTimeline } from "./exhibits.js";
import { sceneFor, previousScenesFor, themeFor } from "./civilization-scenes.js";
import { naraRoute } from "./civilization-nara.js";
import { naraLife } from "./civilization-nara-life.js";

const naraStops = [
  ...naraRoute.stops,
  ...naraLife.themes.map(stop => ({ ...stop, short: stop.theme, label: "八世纪 · " + stop.theme, life: true }))
];

const stopPattern = /^(?:b\d{1,3}|c\d{1,3}|b2c)$/;
export function validTimelineQuery(params) {
  if (params.get("route") === naraRoute.id) {
    return params.size === 1 || (params.size === 2 &&
      (naraStops.some(stop => stop.id === params.get("at")) ||
        naraLife.themes.some(theme => theme.id === params.get("life"))));
  }
  return params.size === 1 && stopPattern.test(params.get("at") || "");
}

const DEFAULT_STOP = "b202";
const retiredStops = { b206: "b209", c9: "c14" };
const year = date => date.era === "BCE" ? -date.year : date.year;
const yearKey = value => (value < 0 ? "b" : "c") + Math.abs(value);
const shortYear = value => (value < 0 ? "前" : "") + Math.abs(value) + "年";
const fullYear = value => "公元" + shortYear(value);
const region = { cn: "中国", world: "世界 · 地中海" };
const precision = { year: "年份", range: "区间", century: "世纪", unknown: "时间未定" };
const archiveGroups = { "qin-republic": "秦与罗马共和国", "han-rome": "两汉与罗马" };

const xinEvidence = {
  sources: {
    xinPeriod: {
      title: "大都会艺术博物馆图录 · 中国历史年表",
      locator: "西汉止于公元9年，王莽时期为公元9—23年，东汉始于公元25年",
      url: "https://resources.metmuseum.org/resources/metpublications/pdf/When_Silk_Was_Gold_Central_Asian_and_Chinese_Textiles.pdf#page=17"
    },
    xinCoin: {
      title: "国立历史博物馆《货泉》",
      locator: "编号 78-00928，馆方说明货泉币种见于天凤元年（公元14年），此件具体铸年未载",
      url: "https://collections.culture.tw/Object?RNO=NzgtMDA5Mjg%3D&SYSUID=14"
    }
  }
};

function eventLabel({ start, end, precision: kind }) {
  if (!start) return "时间未定";
  if (kind === "century") return "公元前" + Math.ceil(start.year / 100) + "世纪";
  return fullYear(year(start)) + (end ? "—" + fullYear(year(end)) : "");
}

function getStops(events) {
  const stops = new Map();
  function add(start, end, kind) {
    const id = kind === "century" ? "b" + Math.ceil(Math.abs(start) / 100) + "c" : yearKey(start);
    if (Object.hasOwn(retiredStops, id)) return;
    const short = kind === "century" ? "前" + Math.ceil(Math.abs(start) / 100) + "世纪" : shortYear(start);
    stops.set(id, { id, start, end, kind, short, label: "公元" + short });
  }
  for (const event of events) {
    const date = event.date;
    if (!date.start) continue;
    if (date.precision === "century") add(year(date.start), year(date.end), "century");
    else {
      add(year(date.start), year(date.start), "year");
      if (date.end) add(year(date.end), year(date.end), "year");
    }
  }
  add(-1, -1, "year");
  add(1, 1, "year");
  return [...stops.values()].sort((a, b) => a.start - b.start);
}

function contextFor(stop, lane) {
  if (lane === "world") {
    if (stop.end < -27) return { title: "罗马共和国", refs: ["roman"] };
    return { title: "罗马帝国", refs: ["augustus"] };
  }
  if (stop.end < -206) return { title: "秦", refs: ["qin", "age"] };
  if (stop.end <= 9) return { title: "西汉", refs: ["han"] };
  if (stop.start >= 10 && stop.end <= 23) return {
    title: "新朝（新莽）",
    background: "政权背景 · 公元9—23年。王莽建立的新朝处于西汉与东汉之间，展图中的货泉用于了解新莽时期的货币。",
    refs: ["xinPeriod", "xinCoin"]
  };
  if (stop.start >= 25) return { title: "东汉", refs: ["han"] };
  return { title: "中国侧资料缺档", refs: ["han"] };
}

function matchedEvents(events, stop, lane) {
  return events.filter(({ lane: side, date }) => {
    if (side !== lane || !date.start) return false;
    const start = year(date.start);
    const end = year(date.end || date.start);
    if (date.precision === "year") return stop.kind === "year" && start === stop.start;
    if (date.precision === "century") return stop.kind === "century" && start === stop.start && end === stop.end;
    return start <= stop.end && end >= stop.start;
  }).sort((a, b) => (a.date.precision === "range") - (b.date.precision === "range"));
}

function relationship(stop, cn, world) {
  const isYear = event => event.date.precision === "year";
  if (stop.id === "b1" || stop.id === "c1") return "纪年分界 · 公元前1年之后是公元1年，中间没有公元0年。";
  if (cn.some(isYear) && world.some(isYear)) return "两侧均有同年纪事。资料精度为年，并读可比较各地历史进程。";
  if (stop.kind === "century") return "此档按世纪展出。张骞出使的对应年份保留原资料口径。";
  if (stop.id === "c14") return "公元14年处于新朝时期，也是奥古斯都统治区间的末年。此档并读两侧分期背景。";
  if (cn.length && world.length) return "两侧资料在本档重叠，区间记录用来说明时期背景。";
  return "本档并置两地的时期背景。可定位的纪事与资料缺口见各侧展签。";
}

function credits(scene) {
  const attrs = { target: "_blank", rel: "noopener noreferrer" };
  return h("small", { class: "civil-credit" },
    scene.url ? link(scene.credit, scene.url, "civil-source", attrs) : scene.credit,
    scene.license && [" · ", link(scene.license, scene.licenseUrl, "civil-source", attrs)],
    scene.edit && " · " + scene.edit,
    scene.reference && [" · ", link("资料原页", scene.reference, "civil-source", attrs)],
    scene.contextUrl && [" · ", link("背景依据", scene.contextUrl, "civil-source", attrs)]);
}

function makeWing(lane) {
  const label = p(region[lane], "civil-region");
  const period = h("h2", { id: "civil-" + lane + "-period" });
  const caption = h("figcaption", { class: "civil-caption" });
  const media = h("div", { class: "civil-media" });
  const details = h("div", { class: "civil-records" });
  const root = h("article", {
    class: "civil-wing civil-" + lane, "aria-labelledby": period.id, "data-lane": lane
  }, h("header", { class: "civil-wing-header" }, label, period),
  h("figure", {}, media, caption), details);
  let currentScene;
  let currentStop;
  let painted = false;

  function display(scene, stop, previous = [], onError) {
    if (painted && currentScene === scene && currentStop === stop) return;
    painted = true;
    currentScene = scene;
    currentStop = stop;
    root.dataset.scene = scene?.path || "";
    if (!scene) {
      media.replaceChildren(p("暂无可核实画面", "civil-missing"));
      caption.replaceChildren(p("现有秦汉资料包未收录这一档的中国侧对应场景。"));
      return;
    }

    const note = p("正在加载画面…", "civil-missing");
    const img = h("img", { decoding: "async", hidden: true });
    media.replaceChildren(note, img);

    function show(candidate) {
      root.dataset.scene = candidate.path;
      img.alt = candidate.title;
      img.className = candidate.fit === "contain" ? "civil-object" : "civil-landscape";
      caption.replaceChildren(...[
        h("strong", {}, candidate.title),
        p(candidate.date + " · " + (candidate.kind || "文物实拍")),
        candidate.note && p(candidate.note, "civil-scene-note"),
        credits(candidate),
        candidate.path.startsWith("./media/civilizations/nara/") &&
          link("放大展图", candidate.path, "civil-enlarge civil-source",
            { target: "_blank", rel: "noopener noreferrer", "aria-label": "放大展图 · " + candidate.title }),
        candidate.plan && h("details", { class: "civil-related civil-plan" },
          h("summary", {}, "查看同尺度平面图"),
          link(h("img", { src: candidate.plan.path, alt: candidate.plan.title, loading: "lazy", decoding: "async" }),
            candidate.plan.path, "civil-plan-link", { target: "_blank", rel: "noopener noreferrer" }),
          p(candidate.plan.note, "civil-scene-note"), credits(candidate.plan)),
        previous.length > 0 && h("details", { class: "civil-related" },
          h("summary", {}, "早先展图与出处"),
          h("ul", {}, previous.map(earlier => h("li", {},
            link(earlier.title, earlier.path, "civil-source", { target: "_blank", rel: "noopener noreferrer" }),
            p(earlier.date + " · " + (earlier.kind || "文物实拍")),
            earlier.note && p(earlier.note), credits(earlier)))))
      ].filter(Boolean));
      img.src = candidate.path;
    }
    let triedFallback = false;
    img.addEventListener("load", () => {
      img.hidden = false;
      note.hidden = true;
    });
    img.addEventListener("error", () => {
      if (img.parentNode !== media) return;
      if (onError) {
        onError();
        return;
      }
      if (!triedFallback && scene.fallback) {
        triedFallback = true;
        img.src = scene.fallback;
        return;
      }
      note.textContent = scene.path.startsWith("./media/civilizations/nara/scenes/") ?
        "画面暂未载入。展签与来源仍可查阅。" : "画面暂不可用，可联网后重新加载。";
    });
    show(scene);
  }

  function update(data, stop, events) {
    label.textContent = region[lane];
    const context = contextFor(stop, lane);
    period.textContent = context.title;
    display(sceneFor(stop.id, lane), stop.id, previousScenesFor(stop.id, lane));
    const onlyContext = events.length && events.every(event => event.date.precision === "range");
    const eventList = events.length ? h("ul", { class: "civil-events" }, events.map(event =>
      h("li", { "data-event": event.id },
        h("strong", {}, event.title),
        h("small", {}, eventLabel(event.date) + " · " + precision[event.date.precision]
          + (event.date.qualifier ? " · " + event.date.qualifier : ""))))) : null;
    const refs = [...context.refs, ...events.flatMap(event => event.sourceRefs)];
    const pointIds = [...new Set(events.map(event => event.point).filter(Boolean))];
    const gap = stop.kind === "century" ? "本世纪档暂无收录的对应纪事。" :
      "现有资料包未收录可定位到本年的纪事。";
    details.replaceChildren(...[context.background && p(context.background, "civil-background"), eventList,
      (!events.length || onlyContext) && p(context.background ?
        "原时间轴资料包未收录该年中国侧单点纪事。" : gap, "civil-gap"),
      evidence(context.background ? { sources: { ...data.sources, ...xinEvidence.sources } } : data, refs, context.background ?
        "分期与文物来源。货泉的币种始见年份与此件铸年分别标注。" : "资料包按各条记录原有精度展示。"),
      lane === "cn" && pointIds.length ? h("div", { class: "civil-links" },
        pointIds.map(id => pointLink(data, id, "curriculum", "civil-source"))) : null].filter(Boolean));
  }

  function showNara(stop, { plans = false, onError } = {}) {
    const panel = stop[lane];
    label.textContent = panel.region;
    period.textContent = panel.title;
    display(plans ? panel.scene.plan : panel.scene, stop.id, [], onError);
    const events = panel.records ? h("ul", { class: "civil-events" }, panel.records.map(([title, date]) =>
      h("li", {}, h("strong", {}, title), h("small", {}, date)))) : null;
    details.replaceChildren(...[
      plans && p("全景图暂不可用，此处显示同尺度平面图。", "civil-background"),
      events, evidence(stop.life ? naraLife : naraRoute, panel.refs)
    ].filter(Boolean));
  }

  return { root, update, showNara };
}

function initialIndex(stops, data, point, params) {
  const requestedId = params.get("at");
  const requested = stops.findIndex(stop => stop.id === (retiredStops[requestedId] || requestedId));
  if (requested >= 0) return requested;
  const linked = data.timeline.filter(event => event.lane === "cn" && event.point === point?.id && event.date.start);
  const preferred = linked.find(event => event.date.precision === "year") || linked[0];
  const id = preferred?.date.precision === "century" ? "b2c" :
    preferred ? yearKey(year(preferred.date.start)) :
    /K(?:013|021)$/.test(point?.id || "") ? "b221" : DEFAULT_STOP;
  const preferredIndex = stops.findIndex(stop => stop.id === (retiredStops[id] || id));
  return preferredIndex >= 0 ? preferredIndex : stops.findIndex(stop => stop.id === DEFAULT_STOP);
}

function prepareOffline(status, signal, getScenes) {
  if (!("serviceWorker" in navigator)) {
    status.textContent = "当前浏览器无法缓存展厅。";
    return;
  }
  const workers = navigator.serviceWorker;
  const workerUrl = new URL("./civilization-sw.js", import.meta.url);
  function remember(active) {
    if (signal.aborted || !active) return;
    status.textContent = "展厅支持离线 · 已看场景按需保留";
    // The first pair can start loading before the worker claims the page.
    active.postMessage({ type: "remember-scenes", paths: getScenes() });
  }
  workers.addEventListener("controllerchange", () => remember(workers.controller), { signal });
  workers.register(workerUrl).then(async registration => {
    remember(registration.active || (await workers.ready).active);
  }).catch(() => {
    if (!signal.aborted) status.textContent = "离线缓存暂不可用。";
  });
}

export function civilizations({ data, point, timelineParams, signal }) {
  const originalTitle = document.title;
  signal.addEventListener("abort", () => { document.title = originalTitle; }, { once: true });
  const qinStops = getStops(data.timeline);
  const left = makeWing("cn");
  const right = makeWing("world");
  const date = h("output", { id: "civil-current", for: "civil-slider" });
  const comparison = p("", "civil-comparison");
  // Keep the slider in place when a comparison wraps onto more lines mid-drag.
  const naraComparisonSize = h("div", { class: "civil-comparison-size", "aria-hidden": "true" },
    naraStops.map(stop => p(stop.comparison, "civil-comparison")));
  const theme = p("", "civil-theme");
  const offline = p("", "civil-offline");
  const slider = h("input", { id: "civil-slider", type: "range", min: 0, step: 1,
    "aria-label": "双文明时间档位", "aria-describedby": "civil-help" });
  const mobile = matchMedia("(max-width: 760px)");
  const setOrientation = () => slider.setAttribute("aria-orientation", mobile.matches ? "horizontal" : "vertical");
  setOrientation();
  mobile.addEventListener("change", setOrientation, { signal });
  let stops;
  let isNara;
  let ticks;
  let selected = -1;
  const tickList = h("div", { class: "civil-ticks" });
  const qinLink = link("秦汉 × 罗马", "", "civil-route");
  const naraLink = link(naraRoute.title, "", "civil-route");
  const last = { qin: null, nara: naraStops[0].id };
  const prev = btn("上一档", () => choose(selected - 1), { class: "civil-step" });
  const next = btn("下一档", () => choose(selected + 1), { class: "civil-step" });
  slider.addEventListener("input", () => update(Number(slider.value)));
  slider.addEventListener("change", commit);

  function update(index) {
    if (index === selected || !stops[index]) return;
    selected = index;
    const stop = stops[index];
    last[isNara ? "nara" : "qin"] = stop.id;
    updateLinks();
    date.textContent = stop.label;
    slider.value = index;
    slider.setAttribute("aria-valuetext", stop.label);
    prev.disabled = index === 0;
    next.disabled = index === stops.length - 1;
    ticks.forEach((tick, i) => {
      if (i === index) tick.setAttribute("aria-current", stop.life ? "true" : "date");
      else tick.removeAttribute("aria-current");
      const distance = Math.abs(i - index);
      tick.classList.toggle("near", distance <= 2);
      tick.classList.toggle("civil-distant", distance > 4);
    });
    if (isNara) {
      theme.textContent = "同看" + stop.theme;
      comparison.textContent = stop.comparison;
      showNaraPair(stop);
      return;
    }
    const cn = matchedEvents(data.timeline, stop, "cn");
    const world = matchedEvents(data.timeline, stop, "world");
    theme.textContent = "同看" + themeFor(stop.id);
    comparison.textContent = relationship(stop, cn, world);
    left.update(data, stop, cn);
    right.update(data, stop, world);
  }

  function timelineLink(nara, id) {
    const path = location.hash.split("?")[0];
    const params = new URLSearchParams();
    if (nara) params.set("route", naraRoute.id);
    if (id) params.set("at", id);
    return params.size ? path + "?" + params : path;
  }

  function updateLinks() {
    qinLink.setAttribute("href", timelineLink(false, last.qin));
    naraLink.setAttribute("href", timelineLink(true, last.nara));
  }

  function showNaraPair(stop) {
    let plans = false;
    const onError = stop.cn.scene.plan ? () => {
      if (signal.aborted || !isNara || stops[selected] !== stop || plans) return;
      plans = true;
      left.showNara(stop, { plans });
      right.showNara(stop, { plans });
    } : undefined;
    left.showNara(stop, { onError });
    right.showNara(stop, { onError });
  }

  function commit() {
    const updated = timelineLink(isNara, stops[selected].id);
    if (updated !== location.hash) history.pushState(history.state, "", updated);
  }

  function choose(index) {
    update(index);
    commit();
  }

  function restore(params) {
    const nextRoute = params.get("route") === naraRoute.id;
    if (isNara !== nextRoute) {
      isNara = nextRoute;
      document.title = isNara ? naraRoute.title + " · 中国历史时空博物馆" : originalTitle;
      stops = isNara ? naraStops : qinStops;
      selected = -1;
      view.dataset.route = isNara ? naraRoute.id : "qin-rome";
      slider.max = stops.length - 1;
      ticks = stops.map((stop, index) => btn(stop.short, () => choose(index), {
        class: "civil-tick", "data-stop": stop.id, "aria-label": stop.label
      }));
      tickList.replaceChildren(...ticks);
      (isNara ? qinLink : naraLink).removeAttribute("aria-current");
      (isNara ? naraLink : qinLink).setAttribute("aria-current", "page");
      archive.hidden = isNara;
      if (unknown) unknown.hidden = isNara;
      if (pointGap) pointGap.hidden = isNara;
      naraComparisonSize.hidden = !isNara;
      dateFootnote.hidden = isNara;
      naraFootnote.hidden = !isNara;
    }
    const legacyLife = isNara && params.get("life");
    const index = isNara ? Math.max(0, stops.findIndex(stop => stop.id === (legacyLife || params.get("at")))) :
      initialIndex(stops, data, point, params);
    update(index);
    if (legacyLife || (!isNara && Object.hasOwn(retiredStops, params.get("at")))) {
      history.replaceState(history.state, "", timelineLink(isNara, stops[selected].id));
    }
  }

  const archive = h("details", { class: "civil-archive" },
    h("summary", {}, "打开原时间轴与完整出处（" + data.timeline.length + " 条）"));
  archive.addEventListener("toggle", () => {
    if (archive.open && archive.children.length === 1) archive.append(...archiveTimeline({ data, point, embedded: true }));
  });
  const undated = data.timeline.filter(event => !event.date.start);
  const unknown = undated.length && h("details", { class: "civil-archive civil-undated" },
    h("summary", {}, "未定位的记录（" + undated.length + " 条）"),
    undated.map(event => h("div", { class: "civil-unknown" },
      h("strong", {}, event.title), p(region[event.lane] + " · " + archiveGroups[event.pair] + " · 时间未定"),
      evidence(data, event.sourceRefs), pointLink(data, event.point))));
  const pointGap = point && !data.timeline.some(event => event.point === point.id) &&
    p("这个知识点暂无单独时间卡，可继续浏览相关年代。", "civil-gap");
  const controls = h("div", { class: "civil-controls", role: "group", "aria-label": "展厅时间轴" },
    h("p", { id: "civil-help" }, "拖动或点刻度。键盘可用方向键和 Home / End。"),
    h("div", { class: "civil-rail" }, slider,
      h("span", { class: "civil-particles", "aria-hidden": "true" }, h("i"), h("i"), h("i")),
      tickList),
    h("div", { class: "civil-steps" }, prev, next));
  const dateFootnote = p("刻度按年代排序，间距等分。展签分别注明纪事日期和图像年代。");
  const naraFootnote = p("前三档是纪事，后五档按主题对照八世纪生活。轨道刻度等分。");

  const view = h("section", { class: "civil-exhibit" },
    h("header", { class: "civil-mast" },
      h("div", {}, h("h1", { id: "view-title", tabindex: "-1" }, "双文明时空穿越"),
        h("nav", { class: "civil-routes", "aria-label": "展厅路线" }, qinLink, naraLink)),
      h("div", { class: "civil-date" }, date, theme,
        h("div", { class: "civil-comparison-stack" }, comparison, naraComparisonSize))),
    pointGap,
    h("div", { class: "civil-stage" }, controls, left.root, right.root),
    h("footer", { class: "civil-foot" }, dateFootnote, naraFootnote, offline), archive, unknown);
  restore(timelineParams);
  prepareOffline(offline, signal, () => [left.root.dataset.scene, right.root.dataset.scene].filter(Boolean));
  return { view, restore };
}
