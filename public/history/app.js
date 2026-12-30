const HISTORY_URL = "data/history.json";
const LIFE_URL = "data/life.json";
const COLLECTION_URL = "data/collection.json";
const QUIZ_URL = "data/quiz-bank.json";
const MAP_MANIFEST_URL = "data/maps/manifest.json";
const PORTRAITS_URL = "data/people-portraits.json";
const BADGE_KEY = "museum-badges";

/* ------------------------------------------------------------------
   朝代主题色（东方色板）
   优先读取 styles.css 顶部的 --period-<id> 变量表，便于统一调整；
   变量缺失时回落到下面的兜底表，再回落到 history.json 的 theme.accent。
   ------------------------------------------------------------------ */
const PERIOD_COLOR_FALLBACK = {
  prehistory: "#5f6b4a",
  "xia-shang-zhou": "#a6703b",
  "spring-autumn": "#2f6f6a",
  qin: "#b83a2e",
  han: "#4a7fb5",
  "three-kingdoms": "#7a5c9e",
  "sui-tang": "#c9a227",
  "five-dynasties": "#8d6e3f",
  "song-liao-xia-jin": "#2f8f6f",
  yuan: "#a8546e",
  ming: "#a33a4a",
  qing: "#2f5f9e",
  modern: "#9a8f6a"
};

/* 胶片条上的时期分组标记 */
const PERIOD_GROUPS = [
  { name: "上古", ids: ["prehistory"] },
  { name: "先秦", ids: ["xia-shang-zhou", "spring-autumn"] },
  { name: "秦汉", ids: ["qin", "han"] },
  { name: "魏晋隋唐", ids: ["three-kingdoms", "sui-tang", "five-dynasties"] },
  { name: "宋元", ids: ["song-liao-xia-jin", "yuan"] },
  { name: "明清", ids: ["ming", "qing"] },
  { name: "近现代", ids: ["modern"] }
];

/* 政权族群：同族系同色相、不同明度 */
const FAMILY_DEFS = [
  { id: "central", name: "中原王朝", hue: 42, desc: "夏、商、周、秦汉、隋唐宋元明清等中央王朝" },
  { id: "nomad", name: "北方草原·游牧政权", hue: 205, desc: "匈奴、鲜卑、突厥、契丹、女真、蒙古等" },
  { id: "south", name: "江南·南方政权", hue: 162, desc: "东晋南朝、吴越、南唐、百越等" },
  { id: "west", name: "西北·西南地方政权", hue: 278, desc: "吐蕃、西夏、南诏、大理、渤海等" },
  { id: "local", name: "地方割据与短期政权", hue: 16, desc: "十六国、各地反秦力量、太平天国等" },
  { id: "pre", name: "史前聚落与部落", hue: 88, desc: "文字出现以前的考古聚落" }
];

/* 政权名 → 族群（精确匹配；未列出的用下方正则兜底） */
const REGIME_FAMILY = {
  "无文字记录的氏族与部落": "pre",
  "夏（存疑）": "central", "商": "central", "西周": "central", "东周王室": "central",
  "晋": "central", "齐": "central", "楚": "central", "秦": "central",
  "韩、赵、魏（战国七雄）": "central",
  "吴、越": "south",
  "北方匈奴": "nomad", "匈奴": "nomad", "南方百越": "south", "各地反秦力量": "local",
  "西汉": "central", "新（王莽）": "central", "东汉": "central", "西域诸国": "west",
  "曹魏": "central", "蜀汉": "central", "孙吴": "south", "西晋": "central", "东晋": "south",
  "十六国（前赵·后赵·前燕·前秦等）": "local",
  "刘宋·南齐·南梁·南陈": "south", "北魏": "nomad",
  "隋": "central", "唐": "central",
  "吐蕃（西藏高原政权）": "west", "渤海国（东北）": "west", "回鹘": "nomad",
  "南诏（云南）": "west", "吐谷浑（青海）": "west",
  "后梁": "central", "后唐": "central", "后晋": "central", "后汉": "central", "后周": "central",
  "辽（契丹）": "nomad", "吴越": "south", "南唐": "south", "南汉": "south",
  "闽": "south", "楚": "south", "南平（荆南）": "south", "后蜀": "south", "北汉": "south",
  "北宋": "central", "南宋": "central", "辽": "nomad", "西夏": "nomad", "金": "nomad", "大理": "west",
  "元": "central", "金帐汗国": "nomad", "察合台汗国": "nomad", "伊儿汗国": "nomad",
  "南宋残余（至1279年）": "central",
  "明": "central", "北元 / 蒙古诸部": "nomad", "后金（清的前身）": "nomad",
  "瓦剌": "nomad", "吐鲁番与西域诸部": "west",
  "清": "central", "准噶尔汗国": "nomad", "太平天国": "local",
  "中华民国（1912年）": "central", "中华民国": "central", "中华人民共和国": "central"
};

/* 同名政权在不同阶段的族群归属（例如「楚」在春秋是诸侯国、在五代是南方割据） */
const REGIME_FAMILY_BY_PERIOD = {
  "spring-autumn": { "楚": "central" },
  "five-dynasties": { "楚": "south" }
};

/* ------------------------------------------------------------------
   前端派生规则（只在内存中生效，绝不回写 data/history.json）：
   1) history.json 的 regimes[] 是权威政权条，直接使用；
   2) 「春秋战国」阶段在数据里只有「东周王室」与零散诸侯国，
      读者看不出「春秋诸侯 → 战国七雄」这条主轴，这里按学界通行的
      分期年份（前770—前476 为春秋、前475—前221 为战国）派生两条
      政权条，并标注 derived，图例中注明「前端派生」；
   3) 其余阶段若 regimes[] 缺失，才回退为一条覆盖整段的占位色条。
   ------------------------------------------------------------------ */
const DERIVED_REGIMES = {
  "spring-autumn": [
    { name: "春秋诸侯（东周列国）", startYear: -770, endYear: -476, family: "central", derived: true },
    { name: "战国七雄", startYear: -475, endYear: -221, family: "central", derived: true }
  ]
};
function cinematicAsset(key, svg, width, height) {
  return {
    webp: `assets/scenes/render/${key}.webp`,
    jpg: `assets/scenes/render/${key}.jpg`,
    svg,
    width,
    height
  };
}

const CINEMATIC_ASSETS = {
  home: cinematicAsset("home", "assets/scenes/home.svg", 1920, 960),
  prehistory: cinematicAsset("prehistory", "assets/scenes/prehistory.svg", 1920, 1081),
  "xia-shang-zhou": cinematicAsset("xia-shang-zhou", "assets/scenes/xia-shang-zhou.svg", 1920, 1081),
  "spring-autumn": cinematicAsset("spring-autumn", "assets/scenes/spring-autumn.svg", 1920, 1081),
  qin: cinematicAsset("qin", "assets/scenes/qin.svg", 1920, 1081),
  han: cinematicAsset("han", "assets/scenes/han.svg", 1920, 1066),
  "three-kingdoms": cinematicAsset("three-kingdoms", "assets/scenes/three-kingdoms.svg", 1920, 1081),
  "sui-tang": cinematicAsset("sui-tang", "assets/scenes/sui-tang.svg", 1920, 640),
  "five-dynasties": cinematicAsset("five-dynasties", "assets/scenes/five-dynasties.svg", 1920, 1081),
  song: cinematicAsset("song", "assets/scenes/song-liao-xia-jin.svg", 1920, 640),
  yuan: cinematicAsset("yuan", "assets/scenes/yuan.svg", 1920, 1081),
  ming: cinematicAsset("ming", "assets/scenes/ming.svg", 1920, 1081),
  qing: cinematicAsset("qing", "assets/scenes/qing.svg", 1920, 1081),
  modern: cinematicAsset("modern", "assets/scenes/modern.svg", 1920, 1081),
  "tang-life": cinematicAsset("tang-life", "assets/scenes/tang-life.svg", 1920, 1065),
  "song-market": cinematicAsset("song-market", "assets/scenes/song-market.svg", 1920, 640),
  "map-bg": cinematicAsset("map-bg", "assets/textures/paper.svg", 1920, 1081),
  "people-bg": cinematicAsset("people-bg", "assets/textures/ink-mountain.svg", 1920, 1081),
  "relic-bg": cinematicAsset("relic-bg", "assets/textures/ink-mountain.svg", 1920, 1081),
  "quiz-bg": cinematicAsset("quiz-bg", "assets/textures/ink-mountain.svg", 1920, 1081)
};

const PERIOD_CINEMATIC = {
  prehistory: "prehistory",
  "xia-shang-zhou": "xia-shang-zhou",
  "spring-autumn": "spring-autumn",
  qin: "qin",
  han: "han",
  "three-kingdoms": "three-kingdoms",
  "sui-tang": "sui-tang",
  "five-dynasties": "five-dynasties",
  "song-liao-xia-jin": "song",
  yuan: "yuan",
  ming: "ming",
  qing: "qing",
  modern: "modern"
};
const LIFE_CINEMATIC = {
  "tang-changan": "tang-life",
  "song-market": "song-market"
};

const state = {
  history: null,
  life: null,
  collection: null,
  quizBank: null,
  portraits: null,
  mapManifest: null,
  periodIndex: 0,
  playing: false,
  mapId: "",
  mapMode: "auto",
  lifeId: "",
  lifeSelections: new Map(),
  relicId: "",
  quizRound: "",
  personFilter: "全部",
  relicRotation: 0,
  relicScale: 1,
  relicSpinning: false,
  relicDetailIndex: 0,
  relicDrag: null,
  tourMode: false,
  tourTimer: null,
  timelineScale: 1,
  lanesOpen: false,
  directoryOpen: false,
  cinemaMode: false,
  score: 0,
  quizSolved: new Set(),
  quizTotal: 0
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const renderedViews = new Set();
let viewTransitionToken = 0;

function applyImageFallbacks() {
  $$("img[data-fallback]").forEach((img) => {
    if (img.dataset.fallbackBound === "1") return;
    img.dataset.fallbackBound = "1";
    const recoverImage = () => {
      const source = img.closest("picture")?.querySelector("source");
      if (source) {
        const failedUrl = img.currentSrc && new URL(img.currentSrc, document.baseURI).href;
        source.remove();
        if (!failedUrl || failedUrl !== img.src) return;
      }
      const fallback = img.dataset.fallback;
      if (fallback && img.getAttribute("src") !== fallback) {
        img.dataset.fallback = "";
        img.classList.add("is-fallback");
        img.src = fallback;
        return;
      }
      const lifeImage = img.closest(".life-image-full");
      if (lifeImage) {
        const note = document.createElement("p");
        note.className = "muted life-image-unavailable";
        note.textContent = "图片暂时无法加载，请查阅条目文字与来源。";
        lifeImage.replaceWith(note);
        return;
      }
      img.hidden = true;
    };
    img.addEventListener("error", recoverImage);
    if (img.complete && !img.naturalWidth) recoverImage();
  });
}

function cinematicPicture(asset, alt, { className, id, eager, decorative } = {}) {
  const src = asset?.jpg || asset?.webp || asset?.svg;
  if (!src) return "";
  const attrs = [
    className ? `class="${escapeMarkup(className)}"` : "",
    id ? `id="${escapeMarkup(id)}"` : "",
    decorative ? 'aria-hidden="true"' : "",
    asset.width && asset.height ? `width="${asset.width}" height="${asset.height}"` : "",
    eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'
  ].filter(Boolean).join(" ");
  const img = `<img src="${escapeMarkup(src)}" data-fallback="${escapeMarkup(asset.fallback || asset.svg || "")}" alt="${decorative ? "" : escapeMarkup(alt)}" ${attrs} decoding="async">`;
  if (!asset.webp || asset.webp === src) return img;
  return `<picture class="cinematic-picture"><source type="image/webp" srcset="${escapeMarkup(asset.webp)}">${img}</picture>`;
}

async function loadJson(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`${url} 请求失败（${response.status}）`);
  return response.json();
}

// 可选数据：data/maps/manifest.json 与 data/people-portraits.json 缺失、
// 解析失败或网络不可用时都静默降级为 null，绝不阻塞站点渲染。
async function loadOptionalJson(url) {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

async function loadAll() {
  try {
    const [history, life, collection, quizBank, portraits, mapManifest] = await Promise.all([
      loadJson(HISTORY_URL),
      loadJson(LIFE_URL),
      loadJson(COLLECTION_URL),
      loadJson(QUIZ_URL),
      loadOptionalJson(PORTRAITS_URL),
      loadOptionalJson(MAP_MANIFEST_URL)
    ]);
    Object.assign(state, { history, life, collection, quizBank, portraits, mapManifest });
    initializeData();
    $("#loading-state").hidden = true;
    $("#global-state").hidden = true;
  } catch (error) {
    $("#global-state").hidden = false;
    $("#loading-state").hidden = true;
    $("#error-state").hidden = false;
    $("#error-message").textContent = `数据加载失败：${error.message}。请通过本机预览服务打开此页。`;
  }
}

function initializeData() {
  state.periodIndex = 0;
  state.mapId = state.history?.periods?.[0]?.id || "";
  state.lifeId = state.life?.scenes?.[0]?.id || "";
  state.relicId = state.collection?.relics?.[0]?.id || "";
  state.quizRound = state.quizBank?.rounds?.[0]?.id || "";
  renderView($(".view.active").id.slice(5));
  applyImageFallbacks();
  initParallax();
  renderHeroDust();
  bindHeroParallax();
  initReveal();
  updateTimelineLayoutHeight();
}

function renderView(view) {
  if (!state.history || renderedViews.has(view)) return;
  renderedViews.add(view);
  switch (view) {
    case "timeline": renderTimeline(); break;
    case "map": renderMap(); break;
    case "people": renderBanners(view); renderPeople(); break;
    case "life": renderLife(); break;
    case "invention": renderBanners(view); renderInventions(); renderRelic(); break;
    case "quiz": renderBanners(view); renderQuiz(); renderBadges(); break;
  }
}

function viewFromLocation() {
  const name = location.hash.slice(1);
  return $$(".nav-btn[data-view]").some((button) => button.dataset.view === name) ? name : "home";
}

function goToView(view, { updateUrl = true, animate = true } = {}) {
  if (updateUrl) {
    const hash = view === "home" ? "" : "#" + view;
    if (location.hash !== hash) history.pushState(null, "", location.pathname + location.search + hash);
  }
  const curtain = $("#view-curtain");
  const token = ++viewTransitionToken;
  const apply = () => {
    $$(".view").forEach((section) => section.classList.toggle("active", section.id === `view-${view}`));
    $$(".nav-btn[data-view]").forEach((button) => {
      const current = button.dataset.view === view;
      button.classList.toggle("active", current);
      if (current) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    renderView(view);
    window.scrollTo({ top: 0, behavior: "instant" });
    initReveal();
    updateTimelineLayoutHeight();
  };
  if (!animate || !curtain || reduceMotionQuery.matches) {
    curtain?.classList.remove("is-sweeping");
    apply();
    return;
  }
  curtain.classList.remove("is-sweeping");
  void curtain.offsetWidth;
  curtain.classList.add("is-sweeping");
  setTimeout(() => { if (token === viewTransitionToken) apply(); }, 230);
  setTimeout(() => { if (token === viewTransitionToken) curtain.classList.remove("is-sweeping"); }, 560);
}

function formatPeriod(p) {
  return `${p.name} · ${p.dateLabel || ""} · 都城：${p.capital || "未定"}`;
}

/* ------------------------------------------------------------------
   朝代穿越：胶片条 / 左目录 / 右舞台 / 并行政权全图
   ------------------------------------------------------------------ */
function periodColor(period) {
  if (!period) return "#c8a34f";
  const fromCss = getComputedStyle(document.documentElement)
    .getPropertyValue(`--period-${period.id}`).trim();
  return fromCss || PERIOD_COLOR_FALLBACK[period.id] || period.theme?.accent || "#c8a34f";
}

function periodGroupName(periodId) {
  const group = PERIOD_GROUPS.find((item) => item.ids.includes(periodId));
  return group?.name || "";
}

function formatYear(year) {
  if (!Number.isFinite(year)) return "";
  return year < 0 ? `前${Math.abs(year)}` : `${year}`;
}

function shortYearLabel(period) {
  return `${formatYear(period.startYear)}—${formatYear(period.endYear)}`;
}

function sceneAssetFor(period) {
  const key = PERIOD_CINEMATIC[period?.id];
  const asset = key ? CINEMATIC_ASSETS[key] : null;
  return {
    ...asset,
    svg: period?.scene || asset?.svg || "assets/scenes/home.svg"
  };
}

function renderFilmstrip() {
  const periods = state.history?.periods || [];
  const strip = $("#filmstrip");
  if (!strip) return;
  const html = [];
  periods.forEach((period, index) => {
    const groupName = periodGroupName(period.id);
    const previousGroup = index > 0 ? periodGroupName(periods[index - 1].id) : "";
    if (groupName && groupName !== previousGroup) {
      html.push(`<span class="film-group" aria-hidden="true">${escapeMarkup(groupName)}</span>`);
    }
    const color = periodColor(period);
    html.push(`<button type="button" class="film-frame" data-period="${escapeMarkup(period.id)}" style="--frame-accent:${color}" aria-current="false" aria-label="${escapeMarkup(period.name)}，${escapeMarkup(period.dateLabel || "")}">
      <span class="film-frame-thumb">${cinematicPicture(sceneAssetFor(period), "")}</span>
      <span class="film-frame-name">${escapeMarkup(period.shortName || period.name)}</span>
      <span class="film-frame-years">${escapeMarkup(shortYearLabel(period))}</span>
    </button>`);
  });
  strip.innerHTML = html.join("");
  strip.style.setProperty("--film-zoom", String(state.timelineScale));
  applyImageFallbacks();
}

function renderDirectory() {
  const periods = state.history?.periods || [];
  const host = $("#period-directory");
  if (!host) return;
  host.innerHTML = periods.map((period) => {
    const color = periodColor(period);
    return `<button type="button" class="directory-item" data-period="${escapeMarkup(period.id)}" style="--dir-color:${color}" aria-current="false">
      <span class="directory-thumb">${cinematicPicture(sceneAssetFor(period), "")}</span>
      <span>
        <span class="directory-name">${escapeMarkup(period.name)}</span>
        <span class="directory-years">${escapeMarkup(period.dateLabel || shortYearLabel(period))}</span>
        <span class="directory-chip">${escapeMarkup(periodGroupName(period.id))}</span>
      </span>
    </button>`;
  }).join("");
  applyImageFallbacks();
}

const RULER_MIN = -7000;
const RULER_MAX = 2026;
const rulerScale = (year) => ((year - RULER_MIN) / (RULER_MAX - RULER_MIN)) * 100;

function renderRuler() {
  const host = $("#filmstrip-ruler");
  if (!host) return;
  const ticks = [-7000, -5000, -3000, -2000, -1000, 1000, 2000];
  host.innerHTML = ticks.map((year, index) => {
    const align = index === 0 ? "translateX(0)" : index === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)";
    const label = year < 0 ? `前${Math.abs(year)}年` : `公元${year}年`;
    return `<span class="ruler-tick" style="left:${rulerScale(year)}%"><span style="transform:${align}">${label}</span></span>`;
  }).join("") + `<span class="ruler-zero" style="left:${rulerScale(0)}%"><span>公元1年</span></span><span class="ruler-span" id="ruler-span"></span>`;
  updateRulerSpan();
}

function updateRulerSpan() {
  const span = $("#ruler-span");
  const period = (state.history?.periods || [])[state.periodIndex];
  if (!span || !period) return;
  const left = rulerScale(period.startYear);
  const width = Math.max(rulerScale(period.endYear) - left, 0.6);
  span.style.left = `${left}%`;
  span.style.width = `${width}%`;
}

function familyOf(name, periodId) {
  const scoped = REGIME_FAMILY_BY_PERIOD[periodId]?.[name];
  if (scoped) return scoped;
  if (REGIME_FAMILY[name]) return REGIME_FAMILY[name];
  if (/匈奴|北魏|鲜卑|突厥|回鹘|契丹|西夏|女真|金帐|察合台|伊儿汗|北元|蒙古|后金|瓦剌|准噶尔|草原/.test(name)) return "nomad";
  if (/吐蕃|吐谷浑|南诏|大理|渤海|西域|吐鲁番/.test(name)) return "west";
  if (/吴越|南唐|南汉|北汉|后蜀|南平|百越|东晋|刘宋|南齐|南梁|南陈|孙吴/.test(name)) return "south";
  if (/夏|商|周|秦|汉|隋|唐|宋|元|明|清|晋|齐|魏|韩|赵|民国|共和国/.test(name)) return "central";
  return "local";
}

function familyColor(familyId, index) {
  const family = FAMILY_DEFS.find((item) => item.id === familyId) || FAMILY_DEFS[0];
  const saturation = 44 + (index % 3) * 9;
  const lightness = 38 + (index % 4) * 8;
  return `hsl(${family.hue}, ${saturation}%, ${lightness}%)`;
}

function buildRegimeRows() {
  const periods = state.history?.periods || [];
  const rows = [];
  periods.forEach((period) => {
    const list = period.regimes?.length
      ? period.regimes
      : [{ name: period.name, startYear: period.startYear, endYear: period.endYear }];
    list.forEach((regime) => rows.push({
      name: regime.name,
      startYear: regime.startYear,
      endYear: regime.endYear,
      periodId: period.id,
      periodName: period.name,
      derived: false
    }));
    (DERIVED_REGIMES[period.id] || []).forEach((regime) => rows.push({
      ...regime,
      periodId: period.id,
      periodName: period.name,
      derived: true
    }));
  });
  return rows
    .filter((row) => Number.isFinite(row.startYear) && Number.isFinite(row.endYear))
    .sort((a, b) => a.startYear - b.startYear || a.endYear - b.endYear);
}

function renderLanes() {
  const host = $("#timeline-lanes");
  if (!host) return;
  const periods = state.history?.periods || [];
  const rows = buildRegimeRows();
  const counters = {};
  rows.forEach((row) => {
    row.family = row.family || familyOf(row.name, row.periodId);
    counters[row.family] = (counters[row.family] || 0) + 1;
    row.color = familyColor(row.family, counters[row.family] - 1);
  });
  const bands = periods.map((period) => {
    const left = rulerScale(period.startYear);
    const width = Math.max(rulerScale(period.endYear) - left, 1.4);
    const label = width >= 4.5 ? escapeMarkup(period.shortName || period.name) : "";
    return `<button type="button" class="lanes-band" data-period="${escapeMarkup(period.id)}" style="left:${left}%;width:${width}%;background:${periodColor(period)}" title="${escapeMarkup(period.name)}：${escapeMarkup(period.dateLabel || "")}">${label}</button>`;
  }).join("");
  const groups = FAMILY_DEFS.map((family) => {
    const familyRows = rows.filter((row) => row.family === family.id);
    if (!familyRows.length) return "";
    const items = familyRows.map((row) => {
      const left = rulerScale(row.startYear);
      const width = Math.max(rulerScale(row.endYear) - left, 0.4);
      const label = row.derived ? `${row.name}（前端派生）` : row.name;
      return `<div class="lane-row">
        <div class="lane-name"><span class="lane-dot" style="background:${row.color}"></span><button type="button" data-period="${escapeMarkup(row.periodId)}" title="${escapeMarkup(label)}">${escapeMarkup(label)}</button><span class="lane-span">${escapeMarkup(formatYear(row.startYear))}—${escapeMarkup(formatYear(row.endYear))}</span></div>
        <div class="lane-track"><button type="button" class="lane-seg" data-period="${escapeMarkup(row.periodId)}" style="left:${left}%;width:${width}%;background:${row.color}" title="${escapeMarkup(label)}：${escapeMarkup(formatYear(row.startYear))}—${escapeMarkup(formatYear(row.endYear))}" aria-label="${escapeMarkup(label)}"></button><span class="lane-zero" style="left:${rulerScale(0)}%"></span></div>
      </div>`;
    }).join("");
    return `<p class="lanes-family">${escapeMarkup(family.name)}</p>${items}`;
  }).join("");
  host.innerHTML = `<div class="lanes-bands">${bands}</div>${groups}`;
  const count = $("#lanes-count");
  if (count) count.textContent = `共 ${rows.length} 个政权条 · ${FAMILY_DEFS.length} 个族群`;
  const legend = $("#lanes-legend");
  if (legend) {
    legend.innerHTML = FAMILY_DEFS.map((family) => `<span class="lanes-legend-item" title="${escapeMarkup(family.desc)}"><span class="lanes-legend-swatch" style="background:hsl(${family.hue}, 52%, 46%)"></span>${escapeMarkup(family.name)}</span>`).join("");
  }
}

function portraitFor(personId) {
  const portraits = state.portraits?.portraits;
  if (!portraits) return null;
  return portraits[personId] || null;
}

function portraitMarkup(portrait, name, className = "", fallback = "", eager = false) {
  if (!portrait) return "";
  const svg = fallback || portrait.fallback || "assets/people/scholar.svg";
  return cinematicPicture({ ...portrait, svg }, `${name}的形象`, { className, eager });
}

function renderStage(options = {}) {
  const host = $("#stage-content");
  if (!host) return;
  const periods = state.history?.periods || [];
  const period = periods[state.periodIndex];
  if (!period) {
    host.innerHTML = '<div class="stage-card"><p class="muted">暂无历史阶段数据。</p></div>';
    return;
  }
  const color = periodColor(period);
  const asset = sceneAssetFor(period);
  const groupName = periodGroupName(period.id);
  const scene = cinematicPicture(asset, `${period.name}场景插画`, { className: "stage-scene", eager: true });
  const facts = (period.facts || []).slice(0, 3).map((fact) => `
    <article class="stage-fact">
      <h5>${escapeMarkup(fact.title)}<span class="evidence-type">${escapeMarkup(fact.evidenceType || "学术讨论")}</span></h5>
      <div class="stage-fact-body"><p>${escapeMarkup(fact.text)}</p></div>
      <button type="button" class="stage-fact-toggle" data-fact-toggle aria-expanded="false">展开更多</button>
    </article>`).join("");
  const people = (period.people || []).slice(0, 3).map((person) => {
    const portrait = portraitFor(person.id);
    const thumb = portrait
      ? portraitMarkup(portrait, person.name, "stage-person-thumb-img", person.portrait || "")
      : "";
    return `<div class="stage-person" data-person="${person.id}" role="button" tabindex="0">
      <span class="stage-person-thumb">${thumb || escapeMarkup(person.name.charAt(0))}</span>
      <span><span class="stage-person-name">${escapeMarkup(person.name)}</span><span class="stage-person-role">${escapeMarkup(person.role || "")}</span></span>
    </div>`;
  }).join("");
  const buildings = (period.buildings || []).slice(0, 3).map((building) => `<p class="stage-building"><b>${escapeMarkup(building.name)}</b> · ${escapeMarkup(building.text)}</p>`).join("");
  const events = [...(period.events || [])]
    .sort((a, b) => String(a.year || "").localeCompare(String(b.year || ""), "zh-Hans-CN", { numeric: true }))
    .map((event) => `<li class="stage-event"><span class="stage-event-year">${escapeMarkup(event.year || "")}</span><span><span class="stage-event-title">${escapeMarkup(event.title || "")}</span><span class="stage-event-text">${escapeMarkup(event.text || "")}</span></span></li>`)
    .join("");
  host.innerHTML = `
    <article class="stage-card${options.transition ? " is-changing" : ""}" style="--stage-accent:${color}">
      <div class="stage-hero" data-kb-container>
        <div class="stage-hero-media">${scene}</div>
        <div class="stage-hero-veil"></div>
        <div class="stage-hero-copy">
          <span class="stage-group">${escapeMarkup(groupName)}</span>
          <h3 class="stage-title">${escapeMarkup(period.name)}</h3>
          <p class="stage-dates">${escapeMarkup(period.dateLabel || "")} · 都城 ${escapeMarkup(period.capital || "未定")}</p>
          <p class="stage-lede">${escapeMarkup(period.summary || "")}</p>
        </div>
        <span class="seal" aria-hidden="true">${escapeMarkup((period.shortName || period.name).slice(0, 1))}</span>
      </div>
      <div class="stage-columns">
        <section class="stage-col"><h4>知识点</h4>${facts}</section>
        <section class="stage-col"><h4>代表人物</h4>${people}</section>
        <section class="stage-col"><h4>文明成就与典型建筑</h4>
          <div class="stage-achievement"><b>${escapeMarkup(period.achievement?.title || "暂无")}</b><span>${escapeMarkup(period.achievement?.text || "")}</span></div>
          ${buildings}
        </section>
      </div>
      <div class="stage-meta">
        <div>
          <p class="stage-years"><b><span data-roll-to="${period.startYear}">${escapeMarkup(formatYear(period.startYear))}</span> — <span data-roll-to="${period.endYear}">${escapeMarkup(formatYear(period.endYear))}</span></b> · ${escapeMarkup(period.dateLabel || "")}</p>
        </div>
        <div class="stage-tags">
          <span class="tag tag-accent">都城：${escapeMarkup(period.capital || "未定")}</span>
          <span class="tag">${escapeMarkup(groupName)}</span>
        </div>
      </div>
      <section class="stage-events" data-reveal><h4>历史事件</h4><ol class="stage-event-list">${events}</ol></section>
      <p class="stage-evidence">史料说明：${escapeMarkup(period.evidenceNote || "")}</p>
    </article>`;
  applyImageFallbacks();
  bindStageInteractions();
  if (options.roll !== false) runNumberRolls($("#period-stage"));
  initReveal();
  bindKenBurns();
}

function bindStageInteractions() {
  $$("#period-stage [data-fact-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".stage-fact");
      if (!card) return;
      const expanded = card.classList.toggle("is-expanded");
      button.textContent = expanded ? "收起" : "展开更多";
      button.setAttribute("aria-expanded", String(expanded));
    });
  });
  $$("#period-stage .stage-person").forEach((card) => {
    card.addEventListener("click", () => showPerson(card.dataset.person));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showPerson(card.dataset.person); }
    });
  });
}

function updateSelectionHighlight() {
  const periods = state.history?.periods || [];
  const currentId = periods[state.periodIndex]?.id;
  $$("#filmstrip .film-frame").forEach((frame) => {
    const active = frame.dataset.period === currentId;
    frame.classList.toggle("is-active", active);
    frame.setAttribute("aria-current", String(active));
  });
  $$("#period-directory .directory-item").forEach((item) => {
    const active = item.dataset.period === currentId;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-current", String(active));
  });
  $$("#timeline-lanes [data-period]").forEach((node) => {
    node.classList.toggle("is-current", node.dataset.period === currentId);
  });
  updateRulerSpan();
  const count = $("#timeline-count");
  const position = `${state.periodIndex + 1} / ${periods.length}`;
  if (count) count.textContent = position;
  $("#stage-position").textContent = `${periods[state.periodIndex]?.name || ""} · ${position}`;
  $("#period-prev").disabled = state.periodIndex === 0;
  $("#period-next").disabled = state.periodIndex >= periods.length - 1;
}

function centerFilmFrame(index, behavior = "smooth") {
  const strip = $("#filmstrip");
  const frame = $$("#filmstrip .film-frame")[index];
  if (!strip || !frame) return;
  const target = frame.offsetLeft - (strip.clientWidth - frame.offsetWidth) / 2;
  strip.scrollTo({ left: Math.max(target, 0), behavior: reduceMotionQuery.matches ? "auto" : behavior });
}

function renderTimeline() {
  renderFilmstrip();
  renderDirectory();
  renderRuler();
  renderLanes();
  updateSelectionHighlight();
  renderStage();
  if (state.periodIndex > 0) centerFilmFrame(state.periodIndex, "instant");
}

function moveToPeriod(index) {
  if (!state.history || index < 0 || index >= state.history.periods.length) return;
  stopTimeline();
  const focusedControl = document.activeElement;
  selectPeriod(index, { scrollStage: true });
  if (focusedControl === $("#period-prev") && focusedControl.disabled) $("#period-next").focus({ preventScroll: true });
  if (focusedControl === $("#period-next") && focusedControl.disabled) $("#period-prev").focus({ preventScroll: true });
}

function selectPeriod(index, options = {}) {
  const periods = state.history?.periods || [];
  if (!periods.length) return;
  const clamped = Math.max(0, Math.min(index, periods.length - 1));
  const changed = clamped !== state.periodIndex;
  state.periodIndex = clamped;
  updateSelectionHighlight();
  if (changed || options.force) {
    if (renderedViews.has("timeline") && $("#view-timeline").classList.contains("active")) {
      centerFilmFrame(clamped);
      $("#period-stage").scrollTop = 0;
      renderStage({ transition: changed });
    } else {
      renderedViews.delete("timeline");
    }
  }
  const current = periods[clamped];
  if (current?.map?.title && (state.mapId !== current.id || state.mapMode !== "auto")) {
    state.mapId = current.id;
    state.mapMode = "auto";
    renderedViews.delete("map");
  }
  if (options.scrollStage) scrollStageIntoView();
}

function scrollStageIntoView() {
  const stage = $("#period-stage");
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  const headerHeight = $("#site-header").offsetHeight;
  const fact = stage.querySelector(".stage-fact");
  if (rect.top >= headerHeight && (!fact || fact.getBoundingClientRect().bottom <= Math.min(rect.bottom, window.innerHeight))) return;
  window.scrollTo({
    top: Math.max(0, window.scrollY + rect.top - headerHeight - 8),
    behavior: reduceMotionQuery.matches ? "instant" : "smooth"
  });
}

function renderMapPicker() {
  const periods = state.history?.periods || [];
  $("#map-picker").innerHTML = periods.map((p, i) => `<button class="chip ${p.id === state.mapId ? "active" : ""}" data-map="${p.id}">${p.name}</button>`).join("");
}

function escapeMarkup(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function sourceLink(source) {
  if (!source) return "未提供";
  const title = escapeMarkup(source.title || "资料");
  return /^https?:\/\//i.test(source.url || "")
    ? `<a href="${escapeMarkup(source.url)}" target="_blank" rel="noopener noreferrer">${title}</a>`
    : title;
}

/* ------------------------------------------------------------------
   真实疆域图：来自 data/maps/manifest.json（缺失时静默降级），
   其次回落到 history.json 里已经核验过的 map.image 参考图。
   manifest 里没有的阶段一律不显示真实图。
   ------------------------------------------------------------------ */
function manifestMapIndex() {
  const manifest = state.mapManifest;
  if (!manifest || typeof manifest !== "object") return {};
  let list = [];
  if (Array.isArray(manifest)) list = manifest;
  else if (Array.isArray(manifest.maps)) list = manifest.maps;
  else if (Array.isArray(manifest.items)) list = manifest.items;
  else if (Array.isArray(manifest.periods)) list = manifest.periods;
  else list = Object.entries(manifest)
    .filter(([, value]) => value && typeof value === "object")
    .map(([periodId, value]) => ({ periodId, ...value }));
  const index = {};
  list.forEach((entry) => {
    if (!entry || typeof entry !== "object" || !entry.periodId) return;
    index[entry.periodId] = entry;
  });
  return index;
}

function manifestFilePaths(entry) {
  if (!entry) return [];
  const raw = entry.file || entry.image || entry.src || entry.path || "";
  const files = typeof raw === "string"
    ? [raw]
    : Array.isArray(raw)
      ? raw
      : (raw.webp || raw.jpg ? [raw.webp, raw.jpg].filter(Boolean) : []);
  return files
    .map((file) => String(file).replace(/^\.\//, "").replace(/^\/+/, ""))
    .filter((file) => /^(?:assets|data\/maps)\/[^?#]+\.(?:png|jpe?g|webp|svg)$/i.test(file) && !file.includes("..") && !file.includes("\\"));
}

function resolveRealMap(period) {
  if (!period) return null;
  const entry = manifestMapIndex()[period.id];
  const paths = manifestFilePaths(entry);
  if (entry && paths.length) {
    return {
      origin: "manifest",
      title: entry.title || period.name,
      yearLabel: entry.yearLabel || entry.year || "",
      labels: entry.labels || (entry.chineseLabels === false ? "英文标注" : "中文标注"),
      chineseLabels: entry.chineseLabels !== false,
      alt: entry.alt || entry.title || period.name,
      author: entry.author || entry.institution || "",
      license: entry.license || "",
      licenseUrl: entry.licenseUrl || "",
      sourceTitle: entry.sourceTitle || "打开来源文件页",
      sourceUrl: entry.sourceUrl || "",
      notes: entry.notes || "",
      modified: entry.modified || "未修改内容，仅按比例缩放展示",
      webp: paths.find((path) => path.endsWith(".webp")) || "",
      jpg: paths.find((path) => /\.jpe?g$/i.test(path)) || "",
      image: paths[0]
    };
  }
  const map = period.map;
  const localImage = typeof map?.image === "string"
    && /^(?:\.\/)?(?:assets|data\/maps)\/[^?#]+\.(?:png|jpe?g|webp|svg)$/i.test(map.image)
    && !map.image.includes("..") && !map.image.includes("\\");
  if (!localImage || !map.imageAlt || !map.imageYearLabel
      || !map.imageSource?.title || !/^https?:\/\//i.test(map.imageSource?.url || "") || !map.imageLicense) return null;
  return {
    origin: "history",
    title: map.title || period.name,
    yearLabel: map.imageYearLabel,
    labels: "中文标注",
    chineseLabels: true,
    alt: map.imageAlt,
    author: map.imageCredit || "",
    license: map.imageLicense,
    licenseUrl: "",
    sourceTitle: map.imageSource.title,
    sourceUrl: map.imageSource.url,
    notes: "",
    modified: map.imageModified || map.imageModification || "未修改（前端按原图比例展示）",
    webp: "",
    jpg: map.image,
    image: map.image
  };
}

function realMapMetadataMarkup(realMap) {
  const licenseLink = realMap.licenseUrl && /^https?:\/\//i.test(realMap.licenseUrl)
    ? `（<a href="${escapeMarkup(realMap.licenseUrl)}" target="_blank" rel="noopener noreferrer">许可条款</a>）`
    : "";
  const sourceLinkMarkup = realMap.sourceUrl && /^https?:\/\//i.test(realMap.sourceUrl)
    ? `<a href="${escapeMarkup(realMap.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeMarkup(realMap.sourceTitle)}</a>`
    : escapeMarkup(realMap.sourceTitle || "未提供");
  const labels = realMap.chineseLabels
    ? escapeMarkup(realMap.labels || "中文标注")
    : "本图为英文标注版";
  return `<p class="map-real-title">${escapeMarkup(realMap.title)}</p>
    <p><b>图示年代：</b>${escapeMarkup(realMap.yearLabel || "未标注")}</p>
    <p><b>标注语言：</b>${labels}</p>
    <p><b>作者／机构：</b>${escapeMarkup(realMap.author || "未标注")}</p>
    <p><b>许可：</b>${escapeMarkup(realMap.license || "未标注")}${licenseLink}</p>
    <p><b>来源文件页：</b>${sourceLinkMarkup}</p>
    <p><b>修改说明：</b>${escapeMarkup(realMap.modified || "未修改")}</p>
    ${realMap.notes ? `<p><b>备注：</b>${escapeMarkup(realMap.notes)}</p>` : ""}`;
}

// 「地图类型」切换：真实疆域图 / 地点关系示意
function renderMapModeSwitch(period, mode) {
  const host = $("#map-mode-switch");
  if (!host) return;
  const hasReal = Boolean(resolveRealMap(period));
  const activeMode = mode || (hasReal ? "real" : "schematic");
  host.innerHTML = `
    <button type="button" class="chip${activeMode === "real" ? " active" : ""}" data-map-mode="real"${hasReal ? "" : " disabled aria-disabled=\"true\""}>真实疆域图</button>
    <button type="button" class="chip${activeMode === "schematic" ? " active" : ""}" data-map-mode="schematic">地点关系示意</button>`;
  const note = $("#map-mode-note");
  if (!note) return;
  note.textContent = hasReal
    ? (activeMode === "real"
      ? "当前显示真实疆域图：图示年代、标注语言、作者与许可见图注。切换到「地点关系示意」可查看相对点位。"
      : "当前显示地点关系示意（相对点位，不表示疆域边界）。该时期有开放许可的真实疆域图，点上方「真实疆域图」切换查看。")
    : "当前提供地点关系示意。图中点位用于辅助阅读，不表示疆域边界。";
}

function renderMapReference(realMap) {
  const container = $("#map-reference");
  const dialog = $("#map-image-dialog");
  if (dialog.open) dialog.close();
  container.hidden = true;
  container.replaceChildren();
  $("#map-image-large").style.display = "none";
  $("#map-image-large").removeAttribute("src");
  $("#map-image-metadata").replaceChildren();
  if (!realMap) return;
  const metadata = realMapMetadataMarkup(realMap);
  container.innerHTML = `<h3>真实疆域图 · 来源与许可</h3>
    <div class="map-reference-details"><p>${escapeMarkup(realMap.alt || realMap.title)}</p><div class="map-meta-lines">${metadata}</div>
      <button class="ghost-btn map-reference-open" type="button">放大查看</button>
    </div>`;
  container.hidden = false;
  const openButton = container.querySelector("button");
  openButton.addEventListener("click", () => openMapImageDialog(realMap, metadata));
}

function openMapImageDialog(realMap, metadata) {
  const large = $("#map-image-large");
  large.style.display = "";
  large.alt = realMap.alt || realMap.title;
  large.style.width = "100%";
  large.classList.remove("zoomed");
  $("#map-image-metadata").innerHTML = metadata || "";
  $("#map-image-zoom").textContent = "放大图片";
  $("#map-image-zoom").setAttribute("aria-pressed", "false");
  const note = $("#map-image-unavailable");
  note.hidden = true;
  loadMapImage(large, realMap, () => {
    large.style.display = "none";
    note.hidden = false;
  });
  $("#map-image-dialog").showModal();
}

function loadMapImage(image, realMap, onUnavailable) {
  const candidates = [...new Set([realMap.webp, realMap.jpg, realMap.image].filter(Boolean))];
  let index = 0;
  image.onerror = () => {
    index += 1;
    if (index < candidates.length) image.src = candidates[index];
    else onUnavailable();
  };
  image.src = candidates[0];
}

function mapBackdropMarkup() {
  return `${cinematicPicture(CINEMATIC_ASSETS["map-bg"], "", { className: "map-backdrop-image", decorative: true, eager: true })}<div class="map-veil" aria-hidden="true"></div>`;
}

function labelBlocksOverlap(a, b) {
  return !(
    a.x - a.halfWidth > b.x + b.halfWidth ||
    a.x + a.halfWidth < b.x - b.halfWidth ||
    a.bottom < b.top ||
    a.top > b.bottom
  );
}

// 都城点位：名称与"示意位置"标注做简易避让，避免在密集区域互相压字。
function buildMapCapitalMarkup(capitals) {
  // 先把所有点位圆点登记为障碍，再为标签找不压点、不压字的位置。
  const blocks = capitals.map((capital) => ({
    x: capital.x,
    halfWidth: 11,
    top: capital.y - 11,
    bottom: capital.y + 11
  }));
  const textWidth = (value, size) =>
    [...value].reduce((sum, character) => sum + (/[0-9A-Za-z]/.test(character) ? 0.58 : 1), 0) * size;
  const TAG_TEXT = "示意位置";
  return capitals
    .map((capital) => {
      const name = escapeMarkup(capital.name);
      const size = name.length > 14 ? 14 : 16;
      const tagSize = 13;
      const labelWidth = textWidth(capital.name, size) + 9 + textWidth(TAG_TEXT, tagSize);
      const halfWidth = labelWidth / 2 + 4;
      const cx = capital.x;
      const cy = capital.y;
      const candidates = [
        { anchor: "start", x: cx + 17, baseline: cy + 5 },
        { anchor: "end", x: cx - 17, baseline: cy + 5 },
        { anchor: "start", x: cx + 17, baseline: cy - 21 },
        { anchor: "end", x: cx - 17, baseline: cy - 21 },
        { anchor: "start", x: cx + 17, baseline: cy + 31 },
        { anchor: "end", x: cx - 17, baseline: cy + 31 },
        { anchor: "start", x: cx + 17, baseline: cy - 45 },
        { anchor: "end", x: cx - 17, baseline: cy - 45 },
        { anchor: "start", x: cx + 17, baseline: cy + 55 },
        { anchor: "end", x: cx - 17, baseline: cy + 55 }
      ];
      let block = null;
      let placement = null;
      for (const candidate of candidates) {
        const startX = candidate.anchor === "start" ? candidate.x : candidate.x - labelWidth;
        if (startX < 4 || startX + labelWidth > 996) continue;
        const top = candidate.baseline - size * 0.8;
        const bottom = candidate.baseline + size * 0.26;
        if (top < 6 || bottom > 614) continue;
        const box = { x: startX + labelWidth / 2, halfWidth, top, bottom };
        if (!blocks.some((placed) => labelBlocksOverlap(placed, box))) {
          block = box;
          placement = candidate;
          break;
        }
      }
      if (!block) {
        const fallbackTop = cy - size;
        block = { x: cx, halfWidth, top: fallbackTop, bottom: fallbackTop + size * 1.1 };
        placement = { anchor: "start", x: cx + 17, baseline: cy + 5 };
      }
      blocks.push(block);
      return `<g class="map-capital" data-capital="${name}" tabindex="0" role="button" aria-label="地点：${name}，示意位置">
        <circle cx="${cx}" cy="${cy}" r="9" fill="#b83a2e" stroke="#fbf5e5" stroke-width="3"></circle>
        <text class="map-cap-name" x="${placement.x}" y="${placement.baseline}" font-size="${size}" fill="#241e15" text-anchor="${placement.anchor}">${name}<tspan class="map-cap-tag" font-size="${tagSize}" fill="#6b5b34"> · ${TAG_TEXT}</tspan></text>
        <title>地点：${name} · 示意位置</title>
      </g>`;
    })
    .join("");
}

function renderMap() {
  const periods = state.history?.periods || [];
  const period = periods.find((p) => p.id === state.mapId) || periods[state.periodIndex];
  state.mapId = period?.id || "";
  renderMapPicker();
  const stage = $("#map-stage");
  const info = $("#map-info");
  const realMap = resolveRealMap(period);
  const mode = state.mapMode === "auto" ? (realMap ? "real" : "schematic") : state.mapMode;
  if (mode === "real" && !realMap) state.mapMode = "schematic";
  renderMapModeSwitch(period, mode);
  renderMapReference(realMap);
  if (!period?.map) {
    $("#map-year").textContent = period?.dateLabel || "";
    $("#map-source").textContent = "";
    stage.innerHTML = `${mapBackdropMarkup()}<div class="map-empty"><h3>这个阶段还没有提供地点关系数据</h3><p>底图仍然铺在下面作为氛围参考，但本阶段没有可标注的地点、区域或路线。可以到朝代穿越中继续了解历史。</p></div>`;
    info.innerHTML = "<h4>资料尚未提供</h4><p>当前没有可显示的地点、路线或图像依据。</p>";
    applyImageFallbacks();
    return;
  }
  const map = period.map;
  const note = map.note || "地点关系示意；点位仅为相对位置，非精确坐标。";
  const capitals = map.capitals || [];
  const routes = map.routes || [];
  const regions = map.regions || [];
  const hints = [];
  if (capitals.length) hints.push("点击地点圆点，查看名称和说明。");
  if (routes.length) hints.push("点击虚线，查看所提供的关系或路线说明。");
  if (!routes.length) hints.push("本阶段未提供路线数据。");
  const hasContent = capitals.length || routes.length || regions.length;
  $("#map-year").textContent = `${period.name} · ${realMap?.yearLabel || map.yearLabel || period.dateLabel || ""}`;
  $("#map-source").textContent = note;
  const sources = (map.sources || []).map((source) => `<li>${sourceLink(source)}</li>`).join("");
  const backgroundSources = `<h4 class="map-sources-heading">背景资料</h4>
    <p>这些资料用于了解本阶段的历史背景，不作为边界绘制或精确点位的依据。</p>
    <ul class="source-list">${sources || "<li>本阶段尚未提供背景资料链接。</li>"}</ul>`;
  if (mode === "real" && realMap) {
    const metadata = realMapMetadataMarkup(realMap);
    stage.innerHTML = `<div class="map-real">
        <div class="map-real-media"><img id="map-real-image" alt="${escapeMarkup(realMap.alt || realMap.title)}" fetchpriority="high" decoding="async"></div>
        <div class="map-real-caption">${metadata}
          <p><button type="button" class="ghost-btn" data-map-zoom>放大查看</button></p>
        </div>
      </div>`;
    const primary = stage.querySelector("#map-real-image");
    loadMapImage(primary, realMap, () => {
      if (!primary.isConnected) return;
      state.mapMode = "schematic";
      renderMap();
      const note = $("#map-mode-note");
      if (note) note.textContent = "真实疆域图文件缺失或无法加载，已自动切换为地点关系示意。";
    });
    stage.querySelector("[data-map-zoom]").addEventListener("click", () => openMapImageDialog(realMap, metadata));
    const pointNames = capitals.map((capital) => capital.name).join("、");
    info.innerHTML = `<h4>真实疆域图</h4>
      <p><strong>图示年代：</strong>${escapeMarkup(realMap.yearLabel || "未标注")}</p>
      <p><strong>标注语言：</strong>${realMap.chineseLabels ? escapeMarkup(realMap.labels || "中文标注") : "本图为英文标注版"}</p>
      <p><strong>作者／机构：</strong>${escapeMarkup(realMap.author || "未标注")}</p>
      <p><strong>许可：</strong>${escapeMarkup(realMap.license || "未标注")}</p>
      <p><strong>来源文件页：</strong>${realMap.sourceUrl ? `<a href="${escapeMarkup(realMap.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeMarkup(realMap.sourceTitle)}</a>` : escapeMarkup(realMap.sourceTitle || "未提供")}</p>
      <p class="muted">地图主体为真实疆域图，来源与许可见图注；地点点位不叠加在图上，仅作文字辅助。</p>
      <p class="muted"><strong>辅助点位：</strong>${pointNames ? escapeMarkup(pointNames) : "本阶段未提供辅助点位"}。${capitals.length ? "这些名称仅用于辅助阅读，不表示地图上的精确坐标。" : ""}</p>
      ${backgroundSources}`;
    return;
  }
  const mapSvg = `<svg viewBox="${map.viewBox || "0 0 1000 620"}" aria-label="${escapeMarkup(map.title || period.name)}地点关系示意">
      ${map.regions?.map((region) => `<polygon points="${region.points}" fill="${region.color || "#d8c9a7"}" fill-opacity=".45" stroke="#17130f" stroke-opacity=".4"><title>${escapeMarkup(region.name)}</title></polygon>`).join("") || ""}
      ${map.regions?.map((region) => `<text x="${region.labelX}" y="${region.labelY}" font-size="18" fill="#241e15" text-anchor="middle">${escapeMarkup(region.name)}</text>`).join("") || ""}
      ${map.routes?.map((route) => {
        const points = (route.points || []).map((point) => point.join(",")).join(" ");
        return `<g class="map-route" data-route="${escapeMarkup(route.name)}" data-kind="${escapeMarkup(route.kind || "其他")}" tabindex="0" role="button" aria-label="路线：${escapeMarkup(route.name)}">
          <polyline points="${points}" fill="none" stroke="transparent" stroke-width="24"></polyline>
          <polyline points="${points}" fill="none" stroke="#b83a2e" stroke-width="4" stroke-dasharray="8 5" opacity=".78"></polyline>
          <title>${escapeMarkup(route.name)} · ${escapeMarkup(route.kind || "其他")}</title>
        </g>`;
      }).join("") || ""}
      ${buildMapCapitalMarkup(capitals)}
    </svg>`;
  stage.innerHTML = hasContent
    ? `${mapBackdropMarkup()}<div class="map-layer">${mapSvg}</div><p class="map-legend">底图：古纸淡墨水墨（原创场景）。朱砂圆点为都城与重要地点的<strong>示意位置</strong>，只表示相对关系，不代表精确坐标或疆域边界。<span class="map-pan-hint">← 左右滑动可查看完整地图 →</span></p>`
    : `${mapBackdropMarkup()}<div class="map-empty"><h3>这个时代的地点资料还在整理中</h3><p>本阶段没有提供可显示的地点、区域或路线数据，所以这里不绘制点位与连线。底图仍然保留，你仍可以阅读旁边的年代说明与背景资料。</p></div>`;
  info.innerHTML = `<h4>${map.title || period.name}</h4>
    <p><strong>年份：</strong>${map.yearLabel || period.dateLabel || "待补"}</p>
    <p><strong>性质：</strong>${escapeMarkup(note)}</p>
    ${realMap ? "" : "<p class=\"muted\">图中点位用于辅助阅读，不表示疆域边界。</p>"}
    <p class="muted">${hints.join(" ")}</p>${backgroundSources}`;
  const showCapital = (node) => {
    info.innerHTML = `<h4>地点：${escapeMarkup(node.dataset.capital)}</h4>
      <p><strong>年份：</strong>${escapeMarkup(map.yearLabel || period.dateLabel)}</p>
      <p>${escapeMarkup(note)}</p>${backgroundSources}`;
  };
  const showRoute = (node) => {
    info.innerHTML = `<h4>关系或路线：${escapeMarkup(node.dataset.route)}</h4><p>类型：${escapeMarkup(node.dataset.kind)}</p>
      <p>${escapeMarkup(note)}</p><p>虚线只呈现数据中提供的关系，不表示精确线路。</p>${backgroundSources}`;
  };
  $$("#map-stage [data-capital]").forEach((node) => {
    node.addEventListener("click", () => showCapital(node));
    node.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showCapital(node); } });
  });
  $$("#map-stage [data-route]").forEach((node) => {
    node.addEventListener("click", () => showRoute(node));
    node.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showRoute(node); } });
  });
  applyImageFallbacks();
}

function renderBanner(selector, assetKey, eyebrow, title, lede) {
  const host = $(selector);
  const asset = CINEMATIC_ASSETS[assetKey];
  if (!host || !asset) return;
  host.innerHTML = `${cinematicPicture(asset, "", { className: "banner-image", decorative: true, eager: true })}
    <div class="banner-veil" aria-hidden="true"></div>
    <div class="banner-content">
      <p class="eyebrow">${escapeMarkup(eyebrow)}</p>
      <h2>${escapeMarkup(title)}</h2>
      <p class="banner-lede">${escapeMarkup(lede)}</p>
    </div>`;
  const image = host.querySelector(".banner-image");
  if (image) image.dataset.parallax = "1";
}

function renderBanners(view) {
  if (view === "people") renderBanner(
    "#people-banner",
    "people-bg",
    "跨越五千年的人物群像",
    "历史人物",
    "从造字的仓颉到持节的苏武，从修都江堰的李冰到下西洋的郑和。点开人物卡片，看他们怎样把一个时代推到我们面前。"
  );
  if (view === "quiz") renderBanner(
    "#quiz-banner",
    "quiz-bg",
    "四关试炼 · 集齐徽章",
    "历史闯关",
    "朝代排序、人物匹配、文物识别与知识问答，四种题型逐关推进。全部答对即可点亮徽章，徽章保存在本机，下次打开还在。"
  );
  if (view === "invention") renderBanner(
    "#invention-banner",
    "relic-bg",
    "器物里的中国",
    "文明发明",
    "造纸、活字印刷、指南针、火药、瓷器……每一次发明都是一次生产方式的改变。下面先看十项关键发明，再走进文物馆观察器物细节。"
  );
}

const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let parallaxFrame = 0;

function updateParallax() {
  parallaxFrame = 0;
  const images = $$("[data-parallax]");
  if (reduceMotionQuery.matches) {
    images.forEach((image) => { image.style.transform = ""; });
    return;
  }
  const viewportHeight = window.innerHeight;
  images.forEach((image) => {
    const host = image.closest(".view-banner");
    if (!host) return;
    const rect = host.getBoundingClientRect();
    if (rect.bottom < -160 || rect.top > viewportHeight + 160) return;
    const offset = ((viewportHeight / 2) - (rect.top + rect.height / 2)) * 0.06;
    const clamped = Math.max(-20, Math.min(20, offset));
    image.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
  });
}

function requestParallax() {
  if (parallaxFrame) return;
  parallaxFrame = requestAnimationFrame(updateParallax);
}

function initParallax() {
  window.addEventListener("scroll", requestParallax, { passive: true });
  window.addEventListener("resize", requestParallax);
  reduceMotionQuery.addEventListener?.("change", requestParallax);
  $("#filmstrip")?.addEventListener("scroll", requestFilmParallax, { passive: true });
  window.addEventListener("resize", updateTimelineLayoutHeight);
  requestParallax();
}

/* ------------------------------------------------------------------
   电影感动效系统
   ------------------------------------------------------------------ */
let filmParallaxFrame = 0;

function requestFilmParallax() {
  if (filmParallaxFrame) return;
  filmParallaxFrame = requestAnimationFrame(() => {
    filmParallaxFrame = 0;
    updateFilmParallax();
  });
}

// 胶片条视差：帧图随滚动有轻微位移差；当前帧自动高亮并居中。
function updateFilmParallax() {
  const strip = $("#filmstrip");
  if (!strip) return;
  const frames = $$("#filmstrip .film-frame");
  const center = strip.scrollLeft + strip.clientWidth / 2;
  frames.forEach((frame) => {
    const image = frame.querySelector(".film-frame-thumb img");
    if (!image) return;
    const frameCenter = frame.offsetLeft + frame.offsetWidth / 2;
    const delta = (frameCenter - center) / Math.max(strip.clientWidth, 1);
    const offset = reduceMotionQuery.matches ? 0 : Math.max(-16, Math.min(16, delta * 26));
    image.style.setProperty("--px", `${offset.toFixed(1)}px`);
  });
}

// 舞台大图：鼠标移动时轻微反向位移（配合 Ken Burns 动画）
function bindKenBurns() {
  const hero = document.querySelector("#period-stage .stage-hero");
  if (!hero || hero.dataset.kbBound === "1") return;
  hero.dataset.kbBound = "1";
  hero.addEventListener("pointermove", (event) => {
    if (reduceMotionQuery.matches) return;
    const rect = hero.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * -14;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
    hero.style.setProperty("--kb-x", `${x.toFixed(1)}px`);
    hero.style.setProperty("--kb-y", `${y.toFixed(1)}px`);
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--kb-x", "0px");
    hero.style.setProperty("--kb-y", "0px");
  });
}

function bindHeroParallax() {
  const hero = document.querySelector("#view-home .hero");
  const picture = hero?.querySelector("picture.cinematic-picture");
  if (!hero || !picture || picture.dataset.kbBound === "1") return;
  picture.dataset.kbBound = "1";
  hero.addEventListener("pointermove", (event) => {
    if (reduceMotionQuery.matches) return;
    const rect = hero.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * -12;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
    picture.style.setProperty("--kb-x", `${x.toFixed(1)}px`);
    picture.style.setProperty("--kb-y", `${y.toFixed(1)}px`);
  });
  hero.addEventListener("pointerleave", () => {
    picture.style.setProperty("--kb-x", "0px");
    picture.style.setProperty("--kb-y", "0px");
  });
}

// 数字滚动：年代、文物年代、闯关得分用 rAF 做一次滚动
function runNumberRolls(scope = document) {
  const nodes = scope instanceof Element ? Array.from(scope.querySelectorAll("[data-roll-to]")) : $$("[data-roll-to]");
  nodes.forEach((element) => {
    const to = Number(element.dataset.rollTo);
    if (!Number.isFinite(to)) return;
    if (reduceMotionQuery.matches) {
      element.textContent = formatYear(to);
      return;
    }
    const duration = 620;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = formatYear(Math.round(to * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function rollScore(element, to) {
  if (!element) return;
  if (reduceMotionQuery.matches) { element.textContent = String(to); return; }
  const from = 0;
  const duration = 700;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(from + (to - from) * eased));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// 滚动揭示：IntersectionObserver + stagger
let revealObserver = null;
function initReveal() {
  const nodes = $$("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-revealed"));
    $$(".seal").forEach((seal) => seal.classList.add("is-revealed"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
  }
  const counters = new Map();
  nodes.forEach((node) => {
    const parent = node.parentElement || document.body;
    const index = counters.get(parent) || 0;
    counters.set(parent, index + 1);
    node.style.setProperty("--reveal-delay", `${Math.min(index, 8) * 60}ms`);
    revealObserver.observe(node);
  });
  // 朱砂印章：随滚动落入视野时「落下」
  $$(".seal").forEach((seal) => revealObserver.observe(seal));
}

// 首页浮尘：<=20 个金色微粒，纯 CSS 动画
function renderHeroDust() {
  const host = $("#hero-dust");
  if (!host) return;
  const count = 18;
  let seed = 20261207;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  let markup = "";
  for (let index = 0; index < count; index++) {
    const left = Math.round(random() * 94);
    const size = 2 + Math.round(random() * 3);
    const duration = 12 + Math.round(random() * 12);
    const delay = -Math.round(random() * 20);
    const drift = Math.round(-46 + random() * 92);
    markup += `<i style="left:${left}%;width:${size}px;height:${size}px;--dur:${duration}s;--delay:${delay}s;--dx:${drift}px"></i>`;
  }
  host.innerHTML = markup;
}

// 让左右分屏在桌面首屏内完整可见：舞台区域内部滚动，页面不产生额外滚动
function updateTimelineLayoutHeight() {
  const layout = document.querySelector(".timeline-layout");
  if (!layout) return;
  if (window.matchMedia("(max-width: 1023px)").matches) {
    layout.style.removeProperty("--timeline-layout-h");
    return;
  }
  const headerHeight = document.querySelector("#site-header")?.offsetHeight || 0;
  const shellHeight = document.querySelector(".timeline-shell")?.offsetHeight || 0;
  const headHeight = document.querySelector("#view-timeline .section-head")?.offsetHeight || 0;
  const mainPadding = parseFloat(getComputedStyle(document.querySelector("#main")).paddingTop) || 0;
  const gap = parseFloat(getComputedStyle(layout).marginTop) || 0;
  const available = window.innerHeight - headerHeight - mainPadding - headHeight - shellHeight - gap - 18;
  layout.style.setProperty("--timeline-layout-h", `${Math.max(510, Math.round(available))}px`);
}

// 电影模式（录屏）：自动逐段推进 + 缓动转场 + 字幕式标题
function setCinemaMode(on) {
  state.cinemaMode = Boolean(on);
  document.body.classList.toggle("cinema-mode", state.cinemaMode);
  const button = $("#cinema-mode-btn");
  if (button) {
    button.textContent = state.cinemaMode ? "退出电影模式" : "电影模式 · 适合录屏";
    button.setAttribute("aria-pressed", String(state.cinemaMode));
  }
  if (state.cinemaMode) {
    goToView("timeline");
    startTimeline(6800);
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    stopTimeline();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }
}

function renderPeople() {
  const periods = state.history?.periods || [];
  const filters = ["全部", ...periods.map((p) => p.name)];
  $("#people-filter").innerHTML = filters.map((name) => `<button class="chip ${name === state.personFilter ? "active" : ""}" data-filter="${name}">${name}</button>`).join("");
  const matched = periods.flatMap((period) => (period.people || []).map((person) => ({ ...person, periodName: period.name }))).filter((person) => state.personFilter === "全部" || person.periodName === state.personFilter);
  $("#people-grid").innerHTML = matched.map((person) => {
    const portrait = portraitFor(person.id);
    const avatar = portrait
      ? portraitMarkup(portrait, person.name, "", person.portrait || "")
      : person.portrait
        ? `<img src="${escapeMarkup(person.portrait)}" data-fallback="${escapeMarkup(person.portrait)}" alt="${escapeMarkup(person.name)}剪影" loading="lazy" decoding="async">`
        : escapeMarkup(person.name.charAt(0));
    return `
    <button class="person-card${portrait ? " has-portrait" : ""}" data-person="${person.id}" data-reveal>
      <div class="person-avatar">${avatar}</div>
      <div class="person-meta"><h4>${escapeMarkup(person.name)}</h4><p>${escapeMarkup(person.dates || "")} · ${escapeMarkup(person.periodName)}</p><p>${escapeMarkup(person.role || "")}</p></div>
    </button>`;
  }).join("") || '<p class="muted">暂无人物数据。</p>';
  const note = $("#people-portrait-note");
  if (note) {
    note.textContent = state.portraits?.note
      ? `人物形象说明：${state.portraits.note}${state.portraits.style ? `（${state.portraits.style}）` : ""}`
      : "人物形象说明：尚未载入人物肖像，卡片暂用原创剪影占位。";
  }
  applyImageFallbacks();
  initReveal();
}

function showPerson(id) {
  const person = state.history.periods.flatMap((p) => (p.people || []).map((item) => ({ ...item, periodName: p.name }))).find((item) => item.id === id);
  if (!person) return;
  const portrait = portraitFor(person.id);
  const image = portrait
    ? portraitMarkup(portrait, person.name, "person-modal-portrait", person.portrait || "", true)
    : person.portrait
      ? `<img class="person-modal-portrait" src="${escapeMarkup(person.portrait)}" data-fallback="${escapeMarkup(person.portrait)}" alt="${escapeMarkup(person.name)}剪影">`
      : "";
  const portraitNote = portrait
    ? `<p class="person-modal-note">形象说明：${escapeMarkup(portrait.label || state.portraits?.note || "")}</p>`
    : `<p class="person-modal-note">形象说明：${escapeMarkup(state.portraits?.note || "本卡片使用原创剪影占位。")}</p>`;
  $("#person-detail").innerHTML = `<div class="person-modal-head">${image}<div>
      <h3 style="margin-top:0">${escapeMarkup(person.name)}</h3>
      <p class="muted">${escapeMarkup(person.dates || "")} · ${escapeMarkup(person.periodName)} · ${escapeMarkup(person.role || "")}</p>
      ${portraitNote}
    </div></div>
    <p style="margin-top:16px;line-height:1.8">${escapeMarkup(person.bio || "")}</p>`;
  $("#person-modal").hidden = false;
  applyImageFallbacks();
}

function renderLifePicker() {
  const scenes = state.life?.scenes || [];
  $("#life-picker").innerHTML = scenes.map((scene) => `<button class="chip ${scene.id === state.lifeId ? "active" : ""}" data-life="${scene.id}">${scene.title}</button>`).join("");
}

function lifeImageMarkup(spot) {
  const image = manifestFilePaths({ file: spot.image })[0];
  if (!image || image !== spot.image) {
    return '<p class="life-image-unavailable">该条目暂无可公开使用的图像。</p>';
  }
  const optimized = /^(assets\/life\/details\/web\/[\w-]+)\.jpg$/i.exec(image);
  const asset = optimized ? { webp: `${optimized[1]}.webp`, jpg: image } : { jpg: image };
  const creditMarkup = spot.imageKind === "AI 艺术示意图"
    ? `<p class="life-image-credit">${escapeMarkup(spot.imageCredit)}</p>`
    : `<p class="life-image-credit">${sourceLink({ title: spot.imageCredit, url: spot.imageSource?.url })} · ${sourceLink({ title: spot.imageLicense?.label, url: spot.imageLicense?.url })}</p>`;
  return `<figure class="life-image-block">
    <div class="life-image-full">${cinematicPicture(asset, spot.imageAlt, { eager: true })}</div>
    <figcaption>
      <span class="life-image-caption">${escapeMarkup(spot.imageCaption)}</span>
      ${creditMarkup}
      <p class="life-image-note">${escapeMarkup(spot.imageNote)}</p>
    </figcaption>
  </figure>`;
}

function openLifeSpot(scene, spot) {
  const dialog = $("#life-spot-dialog");
  state.lifeSelections.set(scene.id, spot.id);
  $$("#life-stage [data-spot]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.spot === spot.id));
  });
  $("#life-spot-title").textContent = `${spot.category} · ${spot.title}`;
  const kind = $("#life-spot-kind");
  kind.textContent = spot.imageKind || "";
  kind.hidden = !spot.imageKind;
  $("#life-spot-detail").innerHTML = `${lifeImageMarkup(spot)}
    <div class="life-spot-text">
      <p>${escapeMarkup(spot.text)}</p>
      <p class="life-image-credit">条目来源：${sourceLink(spot.source)}</p>
    </div>`;
  applyImageFallbacks();
  dialog.showModal();
  dialog.scrollTop = 0;
}

function renderLife() {
  const scenes = state.life?.scenes || [];
  const scene = scenes.find((item) => item.id === state.lifeId) || scenes[0];
  state.lifeId = scene?.id || "";
  renderLifePicker();
  const stage = $("#life-stage");
  if (!scene) { stage.innerHTML = '<div style="padding:40px;text-align:center;color:#5c5145">生活场景尚未生成。</div>'; return; }
  const asset = CINEMATIC_ASSETS[LIFE_CINEMATIC[scene.id]];
  const positionNote = asset || scene.imageFallback
    ? '<p class="muted">场景为电影感插画，热点为示意位置，仅用于说明衣食住行，并非画面中的精确坐标。</p>'
    : "";
  const sceneAsset = asset
    ? { ...asset, svg: scene.image || asset.svg }
    : scene.imageFallback
      ? { webp: scene.image, jpg: scene.imageFallback, svg: CINEMATIC_ASSETS[scene.periodId]?.svg }
      : { svg: scene.image };
  const sceneMarkup = cinematicPicture(sceneAsset, `${scene.title}场景示意图`, { className: "life-scene", eager: true });
  stage.innerHTML = `${sceneMarkup}
    ${scene.hotspots?.map((spot) => `<button type="button" class="hotspot" data-spot="${escapeMarkup(spot.id)}" style="left:${spot.x}%;top:${spot.y}%" aria-haspopup="dialog" aria-pressed="${state.lifeSelections.get(scene.id) === spot.id}" aria-label="${escapeMarkup(`${spot.category}：${spot.title}`)}" title="${escapeMarkup(`${spot.category} · ${spot.title}`)}"><span class="hotspot-label" aria-hidden="true">${escapeMarkup(spot.category)}</span></button>`).join("") || ""}`;
  applyImageFallbacks();
  $$("#life-stage [data-spot]").forEach((node) => node.addEventListener("click", () => {
    const spot = scene.hotspots.find((item) => item.id === node.dataset.spot);
    if (spot) openLifeSpot(scene, spot);
  }));
  const sceneSources = (scene.sources || []).map((source) => source.url ? `<a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.title}</a>` : source.title).join("、");
  $("#life-info").innerHTML = `<h4>${scene.title}</h4><p>${scene.intro || ""}</p><p class="muted">点击场景中的 ${scene.hotspots?.length || 0} 个朱砂色热点，查看衣、食、住、行细节。</p>${positionNote}<p class="muted">场景来源：${sceneSources || "待补"}</p>`;
}

function renderInventions() {
  const inventions = state.collection?.inventions || [];
  $("#invention-grid").innerHTML = inventions.map((item) => `
    <article class="invention-card" data-reveal><div class="person-meta"><h4>${escapeMarkup(item.name)}</h4><p>${escapeMarkup(item.period)} · ${escapeMarkup(item.childExplanation || "")}</p><p class="muted">${escapeMarkup(item.whyItMatters || "")}</p></div></article>`).join("") || '<p class="muted">暂无发明数据。</p>';
  renderInventionPhotoNote();
  initReveal();
}

// 顶部说明必须与实际素材一致：有实物照片与仍是示意图，文案不同。
function renderInventionPhotoNote() {
  const relics = state.collection?.relics || [];
  const note = $("#invention-photo-note");
  if (!note) return;
  if (!relics.length) {
    note.textContent = "文物图像说明暂不可用。";
    return;
  }
  const withPhoto = relics.filter((relic) => relic.photo).length;
  if (withPhoto === relics.length) {
    note.textContent = "本页文物均为实物照片（开放许可，来源见下方署名）。实物照片不支持 3D 旋转，可缩放查看细节。";
  } else if (withPhoto > 0) {
    note.textContent = `本页 ${withPhoto} 件文物为实物照片（开放许可，来源见下方署名），其余 ${relics.length - withPhoto} 件暂无开放许可的实物照片，暂用原创示意图。`;
  } else {
    note.textContent = "暂无开放许可的实物照片，暂用原创示意图。";
  }
}

function renderRelicPicker() {
  const relics = state.collection?.relics || [];
  $("#relic-picker").innerHTML = relics.map((item) => `<button class="chip ${item.id === state.relicId ? "active" : ""}" data-relic="${item.id}">${item.name}</button>`).join("");
}

function renderRelicImage(relic, detail = false) {
  const object = $("#relic-object");
  const photo = relic?.photo || "";
  const svg = relic?.image || "";
  const asset = detail
    ? { jpg: relic.photoDetail, fallback: relic.photoJpg || photo }
    : { webp: relic?.photoWebp || (/\.webp$/i.test(photo) ? photo : ""), jpg: relic?.photoJpg || photo, svg };
  const illustrationAlt = relic ? `${relic.name}示意图` : "文物示意图";
  const alt = detail ? (relic.photoDetailAlt || `${relic.name} 细节`) : (relic?.photoAlt || illustrationAlt);
  object.classList.toggle("has-photo", Boolean(photo));
  object.innerHTML = cinematicPicture(asset, alt, { id: "relic-img", eager: true });
  applyImageFallbacks();
}

function renderRelic() {
  const relics = state.collection?.relics || [];
  const relic = relics.find((item) => item.id === state.relicId) || relics[0];
  state.relicId = relic?.id || "";
  state.relicRotation = 0;
  state.relicScale = 1;
  state.relicDetailIndex = 0;
  state.relicSpinning = false;
  renderRelicPicker();
  const backdrop = $("#relic-backdrop");
  if (backdrop) {
    backdrop.innerHTML = `${cinematicPicture(CINEMATIC_ASSETS["relic-bg"], "", { className: "relic-backdrop-image", decorative: true, eager: true })}<div class="relic-spotlight" aria-hidden="true"></div>`;
  }
  const object = $("#relic-object");
  const photo = relic?.photo || "";
  const hasPhoto = Boolean(photo);
  renderRelicImage(relic);
  delete object.dataset.fallback;
  object.style.transform = "";
  object.classList.remove("spin");
  applyImageFallbacks();
  const relicSource = relic?.source?.url ? `<a href="${relic.source.url}" target="_blank" rel="noopener noreferrer">${relic.source.title}</a>` : (relic?.source?.title || "待补");
  const photoSource = relic?.photoSource;
  const photoSourceMarkup = photoSource
    ? `<p class="relic-source-line"><strong>照片来源：</strong>${escapeMarkup(photoSource.title || "来源文件页")}${photoSource.author ? ` · ${escapeMarkup(photoSource.author)}` : ""}${photoSource.license ? ` · ${escapeMarkup(photoSource.license)}` : ""}${photoSource.licenseUrl ? `（<a href="${escapeMarkup(photoSource.licenseUrl)}" target="_blank" rel="noopener noreferrer">许可条款</a>）` : ""}${photoSource.url ? ` · <a href="${escapeMarkup(photoSource.url)}" target="_blank" rel="noopener noreferrer">来源文件页</a>` : ""}</p>`
    : "";
  const photoCaption = hasPhoto && relic.photoAlt ? `<p class="relic-photo-caption">${escapeMarkup(relic.photoAlt)}</p>` : "";
  const yearValue = Number(relic?.year);
  const yearMarkup = Number.isFinite(yearValue) && relic?.year !== "" && relic?.year !== null
    ? `<p class="muted" style="margin-top:8px">年代：<span data-roll-to="${yearValue}">${escapeMarkup(String(relic.year))}</span> 年</p>`
    : "";
  const disclaimer = hasPhoto
    ? `<p class="relic-disclaimer">实物照片（开放许可，来源见下方署名）。${escapeMarkup(relic.photoNote || "")}</p>`
    : `<p class="relic-disclaimer">暂无开放许可的实物照片，暂用原创示意图。${escapeMarkup(relic.photoNote || "")}</p>`;
  $("#relic-info").innerHTML = relic
    ? `<h4>${escapeMarkup(relic.name)}</h4><p class="muted">${escapeMarkup(relic.period)} · ${escapeMarkup(relic.material)} · ${escapeMarkup(relic.evidenceType)}</p>${yearMarkup}<p style="margin-top:12px">${escapeMarkup(relic.summary || "")}</p><p style="margin-top:12px" id="relic-detail-text">${escapeMarkup(relic.detail || "")}</p><p class="muted" style="margin-top:10px">收藏：${escapeMarkup(relic.museum || "待补")}；实际交互：${escapeMarkup(relic.interactive || (hasPhoto ? "缩放查看细节" : "拖动旋转"))}。</p>${photoCaption}${photoSourceMarkup}<p class="muted" style="margin-top:10px">资料来源：${relicSource}</p>${disclaimer}`
    : "";
  runNumberRolls($("#relic-info"));
  const spinButton = $("#relic-spin");
  if (spinButton) {
    spinButton.disabled = hasPhoto;
    spinButton.textContent = hasPhoto ? "实物照片不支持旋转" : (state.relicSpinning ? "停止旋转" : "开始旋转");
  }
  const detailsButton = $("#relic-details");
  if (detailsButton) {
    if (hasPhoto && relic.photoDetail) {
      detailsButton.disabled = false;
      detailsButton.textContent = "查看细节照片";
    } else if (hasPhoto) {
      detailsButton.disabled = true;
      detailsButton.textContent = "暂无细节照片";
    } else {
      detailsButton.disabled = false;
      detailsButton.textContent = "切换细节";
    }
  }
  const hint = $("#relic-rotate-hint");
  if (hint) {
    hint.textContent = hasPhoto
      ? "实物照片不支持旋转，可缩放查看细节。"
      : "原创示意图支持拖动旋转，可缩放查看细节。";
  }
}

function updateRelicTransform() {
  $("#relic-object").style.transform = `rotateY(${state.relicRotation}deg) scale(${state.relicScale})`;
}

function renderQuizPicker() {
  const rounds = state.quizBank?.rounds || [];
  $("#quiz-picker").innerHTML = rounds.map((round) => `<button class="chip ${round.id === state.quizRound ? "active" : ""}" data-round="${round.id}">${round.title}</button>`).join("");
}

function shuffleFor(items, seedText) {
  const shuffled = [...(items || [])];
  let seed = 0;
  for (const char of String(seedText || "")) seed = (seed * 31 + char.charCodeAt(0)) % 2147483647;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.length > 1 && shuffled.every((item, index) => item === items[index])) {
    shuffled.push(shuffled.shift());
  }
  return shuffled;
}

function splitMatchAnswer(value) {
  const separator = value.indexOf("-");
  return separator < 0 ? [value, ""] : [value.slice(0, separator), value.slice(separator + 1)];
}

function renderQuiz() {
  const rounds = state.quizBank?.rounds || [];
  const round = rounds.find((item) => item.id === state.quizRound) || rounds[0];
  state.quizRound = round?.id || "";
  state.score = 0;
  state.quizSolved = new Set();
  state.quizTotal = (round?.questions?.length || 0) * 10;
  renderQuizPicker();
  if (!round) {
    $("#quiz-stage").innerHTML = '<p class="muted">闯关题库尚未生成。</p>';
    return;
  }
  const questionHtml = round.questions.map((question, index) => {
    const questionId = question.id || `${round.id}-q${index}`;
    const explanation = question.explanation || "";
    let interaction = "";
    if (round.type === "order") {
      const pool = shuffleFor(question.items || [], questionId);
      interaction = `
        <div class="order-answer" data-placeholder="按从早到晚的顺序点击下方选项"><span class="order-empty">按从早到晚的顺序点击下方选项</span></div>
        <div class="order-pool">${pool.map((item) => `<button class="quiz-option order-item" data-order-item="${item}">${item}</button>`).join("")}</div>
        <div class="quiz-actions"><button class="primary-btn small" data-quiz-submit>提交排序</button><button class="ghost-btn small" data-quiz-reset>重排</button></div>`;
    } else if (round.type === "match") {
      const pairs = (question.answer || []).map(splitMatchAnswer);
      const achievements = shuffleFor(pairs.map((pair) => pair[1]), questionId);
      interaction = `
        <p class="match-hint">先点人物，再点他/她的成就。</p>
        <div class="match-columns">
          <div class="match-column"><span class="match-heading">人物</span>${(question.items || []).map((person) => `<button class="match-item" data-match-left="${person}">${person}</button>`).join("")}</div>
          <div class="match-column"><span class="match-heading">成就</span>${achievements.map((achievement) => `<button class="match-item" data-match-right="${achievement}">${achievement}</button>`).join("")}</div>
        </div>`;
    } else {
      interaction = `<div class="quiz-options">${(question.items || []).map((item) => `<button class="quiz-option" data-quiz-value="${item}">${item}</button>`).join("")}</div>`;
    }
    return `<article class="quiz-q" data-quiz-card data-qid="${questionId}" data-qtype="${round.type}" data-sequence="[]">
      <div class="question-number">第 ${index + 1} 题</div>
      <h4>${question.prompt}</h4>
      ${interaction}
      <div class="feedback muted" aria-live="polite"></div>
      <div class="answer-explanation" hidden>${explanation}</div>
    </article>`;
  }).join("");
  $("#quiz-stage").innerHTML = `
    <div class="score-row quiz-toolbar"><span>玩法：${escapeMarkup(round.instructions || "")}</span><strong id="quiz-score">得分：<span id="quiz-score-value">0</span> / ${state.quizTotal}</strong></div>
    <div id="quiz-complete" class="quiz-complete" hidden></div>
    ${questionHtml}`;
  bindQuizEvents(round);
}

function bindQuizEvents(round) {
  const cards = $$("#quiz-stage [data-quiz-card]");
  cards.forEach((card, index) => {
    const question = round.questions[index];
    const feedback = card.querySelector(".feedback");
    const explanation = card.querySelector(".answer-explanation");
    const submit = card.querySelector("[data-quiz-submit]");
    const reset = card.querySelector("[data-quiz-reset]");

    const fail = (message) => {
      feedback.innerHTML = `<strong>再试一次。</strong> ${message || ""}`;
      feedback.style.color = "#b83a2e";
    };

    const solve = () => {
      if (card.dataset.solved === "true") return;
      card.dataset.solved = "true";
      state.quizSolved.add(card.dataset.qid);
      state.score += 10;
      feedback.innerHTML = `<strong>回答正确，+10 分！</strong> ${question.explanation || ""}`;
      feedback.style.color = "#3c8c50";
      explanation.hidden = false;
      card.classList.add("solved");
      card.querySelectorAll("button").forEach((button) => { button.disabled = true; });
      const scoreValue = $("#quiz-score-value");
      if (scoreValue) rollScore(scoreValue, state.score);
      else $("#quiz-score").textContent = `得分：${state.score} / ${state.quizTotal}`;
      if (state.quizSolved.size === round.questions.length) {
        const banner = $("#quiz-complete");
        banner.hidden = false;
        banner.innerHTML = `<strong>本关全部答对！</strong><span>得分 ${state.score} / ${state.quizTotal}，徽章已保存到本机。</span><button class="ghost-btn small" data-replay-round>再玩一次</button>`;
        saveRoundBadge(round.id, state.score);
        banner.querySelector("[data-replay-round]").addEventListener("click", renderQuiz);
      }
    };

    if (round.type === "order") {
      const renderOrder = () => {
        const sequence = JSON.parse(card.dataset.sequence || "[]");
        const answerBox = card.querySelector(".order-answer");
        answerBox.innerHTML = sequence.length
          ? sequence.map((item, position) => `<button class="order-chip" data-order-remove="${position}" aria-label="移除${item}">${position + 1}. ${item}</button>`).join("")
          : '<span class="order-empty">按从早到晚的顺序点击下方选项</span>';
        card.querySelectorAll("[data-order-item]").forEach((button) => {
          button.disabled = sequence.includes(button.dataset.orderItem) || card.dataset.solved === "true";
        });
      };
      card.querySelectorAll("[data-order-item]").forEach((button) => button.addEventListener("click", () => {
        if (card.dataset.solved === "true") return;
        const sequence = JSON.parse(card.dataset.sequence || "[]");
        if (!sequence.includes(button.dataset.orderItem)) sequence.push(button.dataset.orderItem);
        card.dataset.sequence = JSON.stringify(sequence);
        feedback.textContent = "继续选择，完成后提交。";
        feedback.style.color = "#7d7368";
        renderOrder();
      }));
      card.querySelector(".order-answer").addEventListener("click", (event) => {
        const chip = event.target.closest("[data-order-remove]");
        if (!chip || card.dataset.solved === "true") return;
        const sequence = JSON.parse(card.dataset.sequence || "[]");
        sequence.splice(Number(chip.dataset.orderRemove), 1);
        card.dataset.sequence = JSON.stringify(sequence);
        renderOrder();
      });
      reset.addEventListener("click", () => {
        if (card.dataset.solved === "true") return;
        card.dataset.sequence = "[]";
        feedback.textContent = "";
        renderOrder();
      });
      submit.addEventListener("click", () => {
        if (card.dataset.solved === "true") return;
        const sequence = JSON.parse(card.dataset.sequence || "[]");
        if (sequence.length !== question.answer.length) {
          fail(`还差 ${question.answer.length - sequence.length} 项。`);
          return;
        }
        if (sequence.every((item, i) => item === question.answer[i])) solve();
        else fail("顺序还不是从早到晚，点选项上方的小标签可以撤回重排。");
      });
      renderOrder();
    }

    if (round.type === "match") {
      let selectedLeft = "";
      const answers = new Set(question.answer || []);
      const leftButtons = Array.from(card.querySelectorAll("[data-match-left]"));
      const rightButtons = Array.from(card.querySelectorAll("[data-match-right]"));
      leftButtons.forEach((button) => button.addEventListener("click", () => {
        if (button.classList.contains("matched")) return;
        leftButtons.forEach((item) => item.classList.remove("selected"));
        button.classList.add("selected");
        selectedLeft = button.dataset.matchLeft;
        feedback.textContent = `已选择「${selectedLeft}」，再选一项成就。`;
        feedback.style.color = "#7d7368";
      }));
      rightButtons.forEach((button) => button.addEventListener("click", () => {
        if (button.classList.contains("matched")) return;
        if (!selectedLeft) {
          fail("先选择左侧人物，再选择成就。");
          return;
        }
        const pair = `${selectedLeft}-${button.dataset.matchRight}`;
        if (answers.has(pair)) {
          const leftButton = leftButtons.find((item) => item.dataset.matchLeft === selectedLeft);
          leftButton.classList.remove("selected");
          leftButton.classList.add("matched");
          button.classList.add("matched");
          leftButton.disabled = true;
          button.disabled = true;
          selectedLeft = "";
          const matched = card.querySelectorAll("[data-match-left].matched").length;
          feedback.innerHTML = `<strong>配对正确！</strong> 已完成 ${matched} / ${leftButtons.length} 对。`;
          feedback.style.color = "#3c8c50";
          if (matched === leftButtons.length) solve();
        } else {
          button.classList.add("mismatch");
          setTimeout(() => button.classList.remove("mismatch"), 650);
          fail(`「${selectedLeft}」与这个成就还配不上，换一个试试。`);
          selectedLeft = "";
          leftButtons.forEach((item) => item.classList.remove("selected"));
        }
      }));
    }

    if (round.type === "identify" || round.type === "quiz") {
      card.querySelectorAll("[data-quiz-value]").forEach((button) => button.addEventListener("click", () => {
        if (card.dataset.solved === "true") return;
        const correct = button.dataset.quizValue === question.answer[0];
        if (correct) {
          button.classList.add("correct");
          solve();
        } else {
          button.classList.add("wrong");
          setTimeout(() => button.classList.remove("wrong"), 700);
          fail("这个答案不对，再看一遍题目提示。");
        }
      }));
    }
  });
}

function readBadgeStore() {
  try {
    const store = JSON.parse(localStorage.getItem(BADGE_KEY)) || {};
    return { version: 2, rounds: store.rounds || {} };
  } catch {
    return { version: 2, rounds: {} };
  }
}

function saveRoundBadge(roundId, score) {
  const store = readBadgeStore();
  store.rounds[roundId] = { score, completedAt: new Date().toISOString() };
  localStorage.setItem(BADGE_KEY, JSON.stringify(store));
  renderBadges();
}

function renderBadges() {
  const store = readBadgeStore();
  const badges = state.quizBank?.badges || [];
  const badgeRoundMap = {
    "badge-timeline": "timeline-order",
    "badge-people": "people-match",
    "badge-relic": "relic-identify",
    "badge-knowledge": "knowledge-quiz"
  };
  const allComplete = Object.values(badgeRoundMap).every((roundId) => store.rounds[roundId]);
  $("#badge-grid").innerHTML = badges.map((badge) => {
    const earned = badge.id === "badge-all" ? allComplete : Boolean(store.rounds[badgeRoundMap[badge.id]]);
    const icon = badge.icon ? `<img src="${badge.icon}" alt="" onerror="this.style.display='none'">` : "";
    return `<div class="badge ${earned ? "earned" : "locked"}">${icon}<strong>${badge.name}</strong><small>${badge.description || ""}</small><span class="badge-state">${earned ? "已获得" : "待解锁"}</span></div>`;
  }).join("") || '<p class="muted">暂无徽章数据。</p>';
}

function setPlay(playing) {
  state.playing = playing;
  $("#timeline-play").textContent = playing ? "⏸" : "▶";
  $("#timeline-play").setAttribute("aria-label", playing ? "暂停时间轴" : "播放时间轴");
}

function startTimeline(interval = 2600) {
  setPlay(true);
  const tick = () => {
    if (!state.playing) return;
    const next = (state.periodIndex + 1) % (state.history?.periods.length || 1);
    selectPeriod(next, { force: true });
    setTimeout(tick, interval);
  };
  setTimeout(tick, 200);
}

function stopTimeline() { setPlay(false); }

function startTour() {
  state.tourMode = true;
  goToView("timeline");
  startTimeline(state.cinemaMode ? 6800 : 2600);
}

function stopTour() {
  state.tourMode = false;
  clearInterval(state.tourTimer);
  stopTimeline();
}

function bindEvents() {
  const lifeDialog = $("#life-spot-dialog");
  $("#life-spot-close").addEventListener("click", () => lifeDialog.close());
  lifeDialog.addEventListener("close", () => {
    $("#life-stage [aria-pressed='true']")?.focus({ preventScroll: true });
    $("#life-spot-detail").replaceChildren();
  });
  $("#map-image-close").addEventListener("click", () => $("#map-image-dialog").close());
  $("#map-image-zoom").addEventListener("click", () => {
    const large = $("#map-image-large");
    const zoomed = large.style.width !== "200%" && large.style.width !== "100%";
    large.style.width = zoomed ? "200%" : "100%";
    large.classList.toggle("zoomed", zoomed);
    $("#map-image-zoom").textContent = zoomed ? "适合窗口" : "放大图片";
    $("#map-image-zoom").setAttribute("aria-pressed", String(zoomed));
  });
  $("#map-image-reset").addEventListener("click", resetMapImageZoom);
  $("#map-image-scroll").addEventListener("wheel", (event) => {
    event.preventDefault();
    const large = $("#map-image-large");
    const current = parseFloat(large.style.width) || 100;
    const next = Math.max(100, Math.min(400, current + (event.deltaY < 0 ? 14 : -14)));
    large.style.width = `${next}%`;
    large.classList.toggle("zoomed", next > 100);
    $("#map-image-zoom").textContent = next > 100 ? "适合窗口" : "放大图片";
    $("#map-image-zoom").setAttribute("aria-pressed", String(next > 100));
  }, { passive: false });
  $("#map-image-scroll").addEventListener("dblclick", resetMapImageZoom);
  $$(".nav-btn[data-view]").forEach((button) => button.addEventListener("click", () => goToView(button.dataset.view)));
  document.addEventListener("click", (event) => {
    const portal = event.target.closest("[data-goto]");
    if (portal) goToView(portal.dataset.goto);
    const chip = event.target.closest("[data-map]");
    if (chip) { state.mapId = chip.dataset.map; state.mapMode = "auto"; renderMap(); }
    const mapMode = event.target.closest("[data-map-mode]");
    if (mapMode) { state.mapMode = mapMode.dataset.mapMode; renderMap(); }
    const life = event.target.closest("[data-life]");
    if (life) { state.lifeId = life.dataset.life; renderLife(); }
    const relic = event.target.closest("[data-relic]");
    if (relic) { state.relicId = relic.dataset.relic; renderRelic(); }
    const round = event.target.closest("[data-round]");
    if (round) { state.quizRound = round.dataset.round; renderQuiz(); }
    const filter = event.target.closest("[data-filter]");
    if (filter) { state.personFilter = filter.dataset.filter; renderPeople(); }
    const person = event.target.closest("[data-person]");
    if (person) showPerson(person.dataset.person);
    const lane = event.target.closest("[data-period]");
    if (lane) {
      const index = state.history.periods.findIndex((period) => period.id === lane.dataset.period);
      if (index >= 0) {
        const fromLanes = Boolean(lane.closest("#timeline-lanes-panel"));
        if (fromLanes) toggleLanes(false);
        if (lane.closest(".directory-wrap") && window.matchMedia("(max-width: 1023px)").matches) toggleDirectory(false);
        moveToPeriod(index);
      }
    }
  });
  $("#home-link").addEventListener("click", () => goToView("home"));
  $("#timeline-play").addEventListener("click", () => state.playing ? stopTimeline() : startTimeline());
  $("#period-prev").addEventListener("click", () => moveToPeriod(state.periodIndex - 1));
  $("#period-next").addEventListener("click", () => moveToPeriod(state.periodIndex + 1));
  $("#timeline-zoom-in").addEventListener("click", () => {
    state.timelineScale = Math.min(2.2, state.timelineScale + .2);
    renderFilmstrip();
    updateSelectionHighlight();
    centerFilmFrame(state.periodIndex);
  });
  $("#timeline-zoom-out").addEventListener("click", () => {
    state.timelineScale = Math.max(.8, state.timelineScale - .2);
    renderFilmstrip();
    updateSelectionHighlight();
    centerFilmFrame(state.periodIndex);
  });
  $("#lanes-toggle").addEventListener("click", () => toggleLanes());
  $("#directory-toggle").addEventListener("click", () => toggleDirectory());
  $("#cinema-mode-btn").addEventListener("click", () => setCinemaMode(!state.cinemaMode));
  $("#auto-tour-btn").addEventListener("click", () => state.tourMode ? stopTour() : startTour());
  $("#fullscreen-btn").addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
  $("#retry-btn").addEventListener("click", () => location.reload());
  $("#person-modal .close-btn").addEventListener("click", () => $("#person-modal").hidden = true);
  $("#person-modal").addEventListener("click", (event) => { if (event.target === $("#person-modal")) $("#person-modal").hidden = true; });
  $("#relic-spin").addEventListener("click", () => {
    if ($("#relic-spin").disabled) return;
    state.relicSpinning = !state.relicSpinning;
    $("#relic-object").classList.toggle("spin", state.relicSpinning);
    $("#relic-spin").textContent = state.relicSpinning ? "停止旋转" : "开始旋转";
  });
  $("#relic-zoom-in").addEventListener("click", () => { state.relicScale = Math.min(2.2, state.relicScale + .2); updateRelicTransform(); });
  $("#relic-zoom-out").addEventListener("click", () => { state.relicScale = Math.max(.6, state.relicScale - .2); updateRelicTransform(); });
  $("#relic-reset").addEventListener("click", () => { state.relicScale = 1; state.relicRotation = 0; updateRelicTransform(); });
  const relicStage = $("#relic-stage");
  relicStage.addEventListener("pointerdown", (event) => {
    state.relicDrag = { x: event.clientX, rotation: state.relicRotation };
    relicStage.classList.add("dragging");
    relicStage.setPointerCapture?.(event.pointerId);
  });
  relicStage.addEventListener("pointermove", (event) => {
    if (!state.relicDrag) return;
    state.relicRotation = state.relicDrag.rotation + (event.clientX - state.relicDrag.x) * .8;
    updateRelicTransform();
  });
  const endRelicDrag = (event) => {
    state.relicDrag = null;
    relicStage.classList.remove("dragging");
    relicStage.releasePointerCapture?.(event.pointerId);
  };
  relicStage.addEventListener("pointerup", endRelicDrag);
  relicStage.addEventListener("pointercancel", endRelicDrag);
  relicStage.addEventListener("wheel", (event) => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    state.relicScale = Math.max(.6, Math.min(2.2, state.relicScale + (event.deltaY < 0 ? .12 : -.12)));
    updateRelicTransform();
  }, { passive: false });
  $("#relic-details").addEventListener("click", () => {
    const relic = state.collection?.relics.find((item) => item.id === state.relicId);
    if (!relic || $("#relic-details").disabled) return;
    if (relic.photo) {
      if (!relic.photoDetail) return;
      state.relicDetailIndex = state.relicDetailIndex === 0 ? 1 : 0;
      renderRelicImage(relic, state.relicDetailIndex === 1);
      $("#relic-details").textContent = state.relicDetailIndex === 0 ? "查看细节照片" : "查看整体照片";
      return;
    }
    const parts = [relic.summary, relic.detail, `收藏单位：${relic.museum || "待补"}。${relic.source?.title ? "来源：" + relic.source.title : ""}`];
    state.relicDetailIndex = (state.relicDetailIndex + 1) % parts.length;
    $("#relic-detail-text").textContent = parts[state.relicDetailIndex];
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { $("#person-modal").hidden = true; return; }
    if (event.target?.matches?.("input, textarea, select")) return;
    if (!$("#view-timeline")?.classList.contains("active")) return;
    if (event.key === "ArrowRight") { event.preventDefault(); moveToPeriod(state.periodIndex + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); moveToPeriod(state.periodIndex - 1); }
  });
}

function resetMapImageZoom() {
  const large = $("#map-image-large");
  if (!large) return;
  large.style.width = "100%";
  large.classList.remove("zoomed");
  $("#map-image-zoom").textContent = "放大图片";
  $("#map-image-zoom").setAttribute("aria-pressed", "false");
}

function toggleLanes(open) {
  const next = typeof open === "boolean" ? open : !state.lanesOpen;
  state.lanesOpen = next;
  const panel = $("#timeline-lanes-panel");
  const button = $("#lanes-toggle");
  if (panel) panel.hidden = !next;
  if (button) button.setAttribute("aria-expanded", String(next));
}

function toggleDirectory(open) {
  const next = typeof open === "boolean" ? open : !state.directoryOpen;
  state.directoryOpen = next;
  const wrap = $("#period-directory-wrap");
  const button = $("#directory-toggle");
  wrap?.classList.toggle("is-open", next);
  button?.setAttribute("aria-expanded", String(next));
}

async function init() {
  bindEvents();
  applyImageFallbacks();
  await loadAll();
  const restoreView = () => goToView(viewFromLocation(), { updateUrl: false, animate: false });
  if (location.hash) restoreView();
  window.addEventListener("hashchange", restoreView);
}

init();
