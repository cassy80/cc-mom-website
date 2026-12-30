import { h, href, link, btn, p, row, heading, MODES } from "./ui.js";
import { civilizations, validTimelineQuery } from "./civilizations.js";
import { graph } from "./event-atlas.js";
import { overview, overviewRoute } from "./period-atlas.js";

const main = document.querySelector("main");
const nav = document.querySelector("#navigation");
const renderers = { explore: landing, curriculum: paused, graph: showGraph, cause: paused, lab: paused, timeline: showCivilizations, quiz: paused };
const displayMode = document.querySelector("#display-mode");
let data;
let firstRender = true;
let viewController;
let skyView;
let civilizationView;

displayMode.addEventListener("click", () => {
  const enabled = document.body.classList.toggle("ratio");
  displayMode.setAttribute("aria-pressed", enabled);
  displayMode.textContent = enabled ? "退出展示模式" : "16:9 展示模式";
  nav.hidden = enabled;
  if (enabled) {
    window.scrollTo(0, 0);
    document.querySelector("#view-title")?.focus({ preventScroll: true });
  }
});

document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});

async function readJSON(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

async function boot() {
  try {
    const release = await readJSON("./data/manifest.json");
    if (release.schemaVersion !== 1 || release.releaseId !== "history-public-20261230-1" || release.channel !== "public" ||
        release.publicReleaseAllowed !== true || release.pack !== "data/exhibits-public.json") throw new Error("发行格式");
    data = await readJSON("./" + release.pack);
    if (data.schemaVersion !== 1 || data.edition?.id !== "rj-g7a-2024" ||
        !Array.isArray(data.timeline)) throw new Error("内容格式");
    document.documentElement.style.setProperty("--ink-image", "url(./" + data.assets.ink.path + ")");
    render();
    window.addEventListener("hashchange", render);
  } catch (error) {
    main.replaceChildren(...heading("展厅暂时无法打开", "请确认从本机 HTTP 预览打开，且发行数据已随站点一起复制。"),
      btn("重新加载", () => location.reload()), p(error.message, "muted"));
  } finally {
    main.setAttribute("aria-busy", "false");
  }
}

function parseRoute() {
  let parts;
  let query;
  try {
    if (location.hash && !location.hash.startsWith("#/")) return { invalid: true };
    const hash = location.hash.slice(2);
    const queryStart = hash.indexOf("?");
    query = queryStart < 0 ? "" : hash.slice(queryStart + 1);
    const pathname = queryStart < 0 ? hash : hash.slice(0, queryStart);
    parts = pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return { invalid: true };
  }
  const [mode, edition] = parts;
  const timelineParams = new URLSearchParams(query);
  const timelineQuery = mode === "timeline" && validTimelineQuery(timelineParams);
  const invalid = !Object.hasOwn(MODES, mode) || parts.length > 5 || (query && mode !== "graph" && !timelineQuery) ||
    (edition && edition !== data.edition.id);
  return { mode, edition, invalid, timelineParams, graphParams: new URLSearchParams(query) };
}

function render() {
  const context = parseRoute();
  const { mode } = context;
  if (skyView && isSkyRoute(context)) {
    skyView.update(context.graphParams);
    return;
  }
  if (civilizationView && mode === "timeline" && !context.invalid &&
      civilizationView.path === location.hash.split("?")[0]) {
    civilizationView.restore(context.timelineParams);
    return;
  }
  civilizationView = undefined;
  skyView = undefined;
  viewController?.abort();
  viewController = new AbortController();
  nav.replaceChildren(...Object.entries(MODES).map(([key, label]) =>
    link(label, key === "graph" ? overviewRoute : href(key),
      "nav-link", { "aria-current": mode === key ? "page" : null })));
  if (context.invalid) {
    main.replaceChildren(...heading("找不到这个展厅位置", "可从展厅导航重新选择。"),
      link("返回展厅目录", href("explore")));
  } else {
    const renderer = renderers[mode];
    const shared = { data, ...context, signal: viewController.signal };
    const content = renderer(shared);
    main.replaceChildren(...[breadcrumbs(shared), content].flat(Infinity).filter(Boolean));
  }
  window.scrollTo(0, 0);
  if (!firstRender) document.querySelector("#view-title")?.focus({ preventScroll: true });
  firstRender = false;
}

function showCivilizations(context) {
  civilizationView = { ...civilizations(context), path: location.hash.split("?")[0] };
  return civilizationView.view;
}

function isSkyRoute({ mode, edition, graphParams, invalid }) {
  return !invalid && mode === "graph" && !edition &&
    (graphParams.has("period") || !["atlas", "event", "edge"].some(key => graphParams.has(key)));
}

function showGraph(context) {
  if (!isSkyRoute(context)) return graph(context);
  skyView = overview(context, graph);
  return skyView;
}

function breadcrumbs({ mode }) {
  const title = mode === "explore" ? "展厅目录" : MODES[mode];
  return h("nav", { class: "crumb", "aria-label": "当前位置" }, link("博物馆首页", "../", "crumb-link"), " / ", title);
}

function landing() {
  return [...heading("中国历史时空博物馆", "互动展厅"),
    row(link("十期动态星图", overviewRoute, "button primary"),
      link("秦汉 × 罗马时空轴", href("timeline")),
      link("唐长安 × 奈良", href("timeline") + "?route=tang-nara&at=market"))];
}

function paused({ mode }) {
  return [...heading(MODES[mode], "这部分内容正在进行公开来源审核。"),
    row(link("浏览十期动态星图", overviewRoute), link("浏览双文明时空轴", href("timeline")))];
}

boot();

