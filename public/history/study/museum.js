import { h, href, link, btn, p, row, card, block, heading, evidence, pointLink, routeStrip, badge, MODES } from "./ui.js";
import { cause, lab, quiz } from "./exhibits.js";
import { civilizations, validTimelineQuery } from "./civilizations.js";
import { graph } from "./event-atlas.js";
import { overview, overviewRoute } from "./period-atlas.js";

const main = document.querySelector("main");
const nav = document.querySelector("#navigation");
const renderers = { explore, curriculum, graph: showGraph, cause, lab, timeline: showCivilizations, quiz };
const unitRoute = "#/curriculum/rj-g7a-2024/u03";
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
    if (release.schemaVersion !== 1 || release.channel !== "private-loopback" ||
        !/^data\/qinhan-[a-f0-9]{12}\.json$/.test(release.pack)) throw new Error("发行格式");
    data = await readJSON("./" + release.pack);
    if (data.schemaVersion !== 1 || data.edition?.id !== "rj-g7a-2024" ||
        Object.keys(data.lessons).length !== 7 || Object.keys(data.points).length !== 76) throw new Error("内容格式");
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
  const [mode, edition, lessonId, pointId, detail] = parts;
  if (!mode || mode === "explore") {
    return { mode: mode || (location.hash ? undefined : "curriculum"), invalid: parts.length > 1 || !!query };
  }
  const lesson = data.lessons[lessonId];
  const point = data.points[pointId];
  const unit = mode === "curriculum" && lessonId === "u03" && !pointId;
  const validDetail = mode === "quiz" ? data.questions.some(q => q.id === detail && q.point === pointId)
    : mode === "curriculum" && detail?.startsWith("from-") &&
       data.questions.some(q => q.id === detail.slice(5) && q.point === pointId);
  const timelineParams = new URLSearchParams(query);
  const timelineQuery = mode === "timeline" && validTimelineQuery(timelineParams);
  const invalid = !Object.hasOwn(MODES, mode) || parts.length > 5 || (query && mode !== "graph" && !timelineQuery) ||
    (edition && edition !== data.edition.id) ||
    (lessonId && !unit && !Object.hasOwn(data.lessons, lessonId)) ||
    (pointId && (!Object.hasOwn(data.points, pointId) || point.lesson !== lessonId)) ||
    (detail && !validDetail);
  return { mode, edition, unit, lesson, point, detail, invalid, timelineParams, graphParams: new URLSearchParams(query) };
}

function render() {
  const context = parseRoute();
  const { mode, lesson, point } = context;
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
    link(label, key === "graph" && !lesson ? overviewRoute : href(key, lesson?.id, point),
      "nav-link", { "aria-current": mode === key ? "page" : null })));
  if (context.invalid) {
    main.replaceChildren(...heading("找不到这个展厅位置", "请从课次目录选择有效的课和知识点。"),
      link("返回教材目录", href("curriculum")));
  } else {
    const renderer = mode ? renderers[mode] : home;
    const shared = { data, ...context, signal: viewController.signal };
    const content = renderer(shared);
    main.replaceChildren(...[mode && breadcrumbs(shared), mode && point && contextBar(shared), content].flat(Infinity).filter(Boolean));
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

function breadcrumbs({ mode, edition, lesson, point }) {
  return h("nav", { class: "crumb", "aria-label": "当前位置" }, link("博物馆首页", "../", "crumb-link"), " / ",
    mode === "explore" ? "自由探索" : mode === "timeline" && !lesson ? MODES.timeline : mode === "graph" && !edition ? [
      link("教材同步", href("curriculum"), "crumb-link"), " / ", "时空星图"
    ] : [
      link("七上 · 秦汉", unitRoute, "crumb-link"),
      lesson && [" / ", link("第" + lesson.number + "课", href("curriculum", lesson.id), "crumb-link")],
      point && [" / ", h("span", {}, point.title)]
    ]);
}

function contextBar({ mode, lesson, point }) {
  return h("div", { class: "context" }, h("div", {},
    h("strong", {}, "当前知识点　"), h("span", {}, point.title)),
    row(mode !== "curriculum" && link("回到所学", href("curriculum", lesson.id, point)), copyButton()));
}

function copyButton() {
  const message = h("span", { role: "status" });
  return [btn("复制此页链接", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      message.textContent = "链接已复制";
    } catch {
      message.textContent = "可从地址栏复制本页链接";
    }
  }), message];
}

function home({ data }) {
  const rooms = [
    ["自由探索", "从一枚半两钱、一件陶俑或一条古道走进秦汉。", href("explore"), "浏览展厅"],
    ["教材同步", "按人民教育出版社七年级上册第 9–15 课学习。", href("curriculum"), "浏览课次"],
    ["双文明时空穿越", "在同一年代并看秦汉与地中海世界。", href("timeline"), "打开时间轴"]
  ];
  return [h("section", { class: "hero" }, h("div", {},
    p("中国古代史 · 秦汉展厅", "eyebrow"),
    h("h1", { id: "view-title", tabindex: "-1" }, "走进秦汉"),
    p("从秦统一到汉代的交通与文化，沿着文物、制度和大事探索。", "lead"),
    row(link("进博物馆", href("explore"), "button primary"), link("按教材学", href("curriculum")))),
  h("figure", { class: "hero-art", "aria-hidden": "true" },
    h("span", { class: "coin-art" }, h("span", {}, "半"), h("i"), h("span", {}, "兩")),
    h("small", {}, "半两钱 · 教学示意"))),
  h("h2", {}, "选择参观路线"),
  h("div", { class: "grid" }, rooms.map(([title, description, url, action]) =>
    card(h("h3", {}, title), p(description, "muted"), link(action, url)))),
  p(data.edition.label + " · 本机私有预览", "muted")];
}

function explore({ data }) {
  const id = code => "RJ-HIS-J-G7A-U03-K" + code;
  return [...heading("自由探索", "选一件文物、一条道路或一段历史，从展签进入互动。"),
    h("div", { class: "grid" },
      card(h("h2", {}, "秦代陶俑"), warrior(data),
        p("秦始皇陵的陶俑群为理解秦代丧葬与制作工艺提供线索。"),
        pointLink(data, id("001")), evidence(data, ["age"])),
      card(h("h2", {}, "市场里的半两钱"),
        p("试着用同一套标准算价，再想一想共同标准能解决哪些问题。"),
        link("进入秦制度实验", href("lab", "l9", id("008")), "button primary"), evidence(data, ["money"])),
      card(h("h2", {}, "丝路接力"), routeStrip(data),
        link("试做商队接力", href("lab", "l14", id("057"))), evidence(data, ["silk"])),
      card(h("h2", {}, "秦末的多条线索"),
        p("把征发压力、赴戍受阻和反秦响应摆在同一张事件链上。"),
        link("进入因果推演", href("cause", "l10", id("016"))), evidence(data, ["qin", "chen"])))];
}

function warrior(data) {
  return h("figure", { class: "warrior" }, h("img", {
    src: "./" + data.assets.warrior.path, width: 160, height: 144, alt: "站立的秦代陶俑教学示意", loading: "lazy"
  }), h("figcaption", {}, badge("教学示意"), p(data.assets.warrior.credit, "muted")));
}

function curriculum({ data, edition, unit, lesson, point, detail }) {
  if (!edition) return [...heading("教材同步 · 秦汉", "选择教材版本，再进入册、单元和实际课次。"),
    card(h("h2", {}, "教材版本"), p("人民教育出版社 · 统编历史 · 2024 年审定标记"),
      link("打开中国历史七年级上册", href("curriculum") + "/" + data.edition.id, "button primary"),
      evidence(data, ["textbook"])),
    block(link("自由探索秦汉", href("explore")))];
  if (!unit && !lesson) return [...heading(data.edition.volume, data.edition.label),
    card(p("第三单元 · " + data.edition.pages, "eyebrow"), h("h2", {}, data.edition.unit),
      link("进入秦汉单元", unitRoute, "button primary"), evidence(data, ["textbook"]))];
  if (!lesson) return [...heading(data.edition.unit, data.edition.volume + " · 第三单元 · " + data.edition.pages),
    h("div", { class: "grid" }, Object.values(data.lessons).map(item =>
      card(h("h3", {}, item.title), p(item.headline),
        p(item.pages + " · " + item.points.length + " 个知识点", "muted"),
        link("进入第" + item.number + "课", href("curriculum", item.id))))),
    evidence(data, ["textbook"])];

  const selected = point ? pointView(data, lesson, point, detail) : lessonView(data, lesson);
  return [...heading(lesson.title, data.edition.label + " · " + lesson.pages),
    h("div", { class: "lesson-layout" },
      h("aside", { class: "card", "aria-label": "本课知识点" }, h("h2", {}, "本课知识点"),
        link("课前概览", href("curriculum", lesson.id), "entry", { "aria-current": point ? null : "page" }),
        h("ul", { class: "entries" }, lesson.points.map(id => {
          const item = data.points[id];
          return h("li", {}, link([item.title, item.status === "needsReview" && h("small", {}, "待核")],
            href("curriculum", lesson.id, item), "entry", { "aria-current": id === point?.id ? "page" : null }));
        }))),
      h("div", {}, selected))];
}

function lessonView(data, lesson) {
  const relatedQuestions = data.questions.filter(q => data.points[q.point].lesson === lesson.id);
  const experiments = data.experiments.filter(experiment => data.points[experiment.point].lesson === lesson.id);
  const sources = lesson.featured.flatMap(id => data.points[id].sourceRefs);
  return [card(p("看懂", "eyebrow"), h("h2", {}, lesson.headline), p(lesson.brief),
    p("人物与事件 · " + lesson.context), p("地图与场景 · " + lesson.media, "muted"),
    lesson.number === 9 && warrior(data), lesson.number === 14 && routeStrip(data),
    evidence(data, ["textbook", ...sources], "教材定位 · " + lesson.pages)),
  block(p("深入", "eyebrow"), h("h2", {}, "先看这些知识点"),
    row(lesson.featured.map(id => pointLink(data, id))),
    p(experiments.length ? "动手观察共同规则或路线网络。" : "本课专属实验待补。", "muted"),
    row(experiments.map(experiment => link(experiment.title, href("lab", lesson.id, experiment.point))))),
  block(p("练习", "eyebrow"), h("h2", {}, "课后检测"),
    relatedQuestions.length ? row(relatedQuestions.map(q =>
      link(q.type, href("quiz", lesson.id, q.point, q.id)))) : p("本课专属练习待补。可先查看本课的史料。", "muted"))];
}

function pointView(data, lesson, point, detail) {
  const pending = point.status !== "preview";
  const question = detail && data.questions.find(item => item.id === detail.slice(5));
  return card(p("知识点", "eyebrow"), h("h2", {}, point.title),
    badge(pending ? "待核 · 目录定位" : "样板展签 · 已做来源核查", pending ? "pending" : ""),
    p(point.summary || "此处保留教材定位。说明、史料和互动配套等待审核。", "prose"),
    p(point.id, "muted"),
    evidence(data, ["textbook", ...point.sourceRefs], "教材定位 · " + lesson.pages),
    h("h3", {}, "从这个知识点继续"),
    row(Object.entries(MODES).filter(([key]) => key !== "curriculum").map(([key, title]) =>
      link(title, href(key, lesson.id, point)))),
    question && row(link("返回原题", href("quiz", lesson.id, point, question.id), "button primary")));
}

boot();

