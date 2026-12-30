import { btn, h, link, p } from "./ui.js";

const modes = [["explore", "自由探索"], ["time", "历史时间"], ["cause", "因果关系"]];
const relationships = [
  ["development", "事件发展"], ["coexistence", "同一时期并存"],
  ["institution", "制度沿革"], ["sequence", "事件先后"], ["cross", "跨期路径"]
];

export function createUniverse(host, sky, periods, signal, back) {
  const preferences = new Map();
  let period;
  let state;
  let atlas;
  let immersive = false;
  let timer;
  let scroll;
  let detail;
  let opener;
  let fullscreenRequest;
  let dockFocus;
  let detailFrame;
  const compactDock = matchMedia("(max-width: 900px)");

  const selectedMode = new Map(modes.map(([id, label]) => [id, btn(label, () => {
    pause();
    state.mode = id;
    render();
  })]));
  const previous = btn("上一项", () => step(-1));
  const next = btn("下一项", () => step(1));
  const play = btn("播放", () => timer ? pause() : start());
  const reset = btn("清除筛选并复位", () => {
    pause();
    atlas?.clearFilter();
    state.query = "";
    state.current = items()[0]?.id;
    render();
  });
  const progress = h("output", { class: "universe-progress", "aria-label": "历史时间进度" });
  const overlaps = h("details", { class: "universe-overlaps" }, h("summary", {}, "时期起点重叠"),
    p("581–589、960–979、1271–1279、1636–1644。进度按时期起点排序。"),
    link("查看宋辽夏金并存年代", "#/graph?period=song&view=overlap", "period-source"));
  const range = h("p", { class: "universe-range" });
  const timeFilter = h("input", { type: "search", "aria-label": "筛选历史时间事件", placeholder: "按事件、年份或知识点筛选",
    oninput: () => {
      pause();
      state.query = timeFilter.value;
      atlas.setFilter(state.query);
      render();
    } });
  const time = h("section", { class: "universe-mode-panel", "aria-label": "历史时间播放控制", hidden: true },
    range, progress, h("div", { class: "universe-actions" }, previous, play, next, reset, timeFilter), overlaps);
  const causeText = p("");
  const other = btn("显示其他关系", () => {
    state.other = !state.other;
    render();
  });
  const key = h("ul", { class: "universe-legend" }, relationships.map(([id, label]) =>
    h("li", {}, h("i", { class: id, "aria-hidden": "true" }), label)));
  const path = link("查看唐末至北宋关系路径", "#/graph?period=sui-tang&cross=late-tang-to-later-liang", "period-source");
  const cause = h("section", { class: "universe-mode-panel", "aria-label": "因果关系覆盖范围", hidden: true },
    causeText, h("div", { class: "universe-actions" }, other, path), key);
  const fullscreen = btn("进入沉浸", () => immersive ? leave() : enter(), { class: "universe-immersive" });
  const simple = btn("简洁显示", () => { sky.setQuality(!sky.light()); render(); });
  const showDetail = btn("查看详情", () => {
    revealDetail();
    render();
  });
  const close = btn("收起详情", () => closeDetail(true));
  const extras = h("div", { class: "universe-extra" });
  const menu = h("details", { class: "universe-menu" }, h("summary", {}, "更多"), simple, extras);
  const learning = h("div", { role: "group", "aria-label": "学习模式", class: "universe-actions" }, [...selectedMode.values()]);
  const bar = h("div", { class: "universe-toolbar" },
    learning,
    h("div", { class: "universe-actions" }, showDetail, back, fullscreen, menu));
  const controls = h("div", { class: "universe-controls" }, bar, time, cause);
  const dock = h("aside", { class: "universe-dock", hidden: true, inert: true, "aria-label": "事件与关系展签" }, close);
  const viewport = h("div", { class: "universe-viewport" }, sky.stage, dock);
  const brand = p("中华文明宇宙", "universe-brand");
  host.classList.add("universe-enabled");

  function items() {
    if (period) return atlas?.items() || [];
    return periods.map(entry => ({ id: entry.id, label: entry.name, date: entry.dates }));
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = "播放";
    play.setAttribute("aria-pressed", "false");
  }

  function step(delta, manual = true) {
    if (manual) pause();
    const entries = items();
    const index = entries.findIndex(entry => entry.id === state.current);
    state.current = entries[Math.min(entries.length - 1, Math.max(0, index + delta))]?.id;
    render();
    if (state.current === entries.at(-1)?.id) pause();
  }

  function start() {
    const entries = items();
    if (entries.length < 2) return;
    if (state.current === entries.at(-1)?.id) state.current = entries[0].id;
    timer = setInterval(() => step(1, false), 1600);
    play.textContent = "暂停";
    play.setAttribute("aria-pressed", "true");
    render();
  }

  function render() {
    if (!state) return;
    const { mode } = state;
    for (const [id, button] of selectedMode) button.setAttribute("aria-pressed", String(mode === id));
    simple.setAttribute("aria-pressed", String(sky.light()));
    fullscreen.textContent = immersive ? "退出沉浸" : "进入沉浸";
    fullscreen.setAttribute("aria-pressed", String(immersive));
    showDetail.hidden = !atlas || !dock.hidden;
    time.hidden = mode !== "time";
    cause.hidden = mode !== "cause";
    sky.stage.classList.toggle("universe-cause-sky", Boolean(period) && mode === "cause" && !state.other);
    if (mode === "time") {
      const entries = items();
      if (!entries.some(entry => entry.id === state.current)) state.current = entries[0]?.id;
      const index = entries.findIndex(entry => entry.id === state.current);
      const entry = entries[index];
      range.textContent = period ? "581–907 · 8 个已收录事件 · 时段按起年排序，605 年与 604–618 年重叠。" :
        "先秦至清末 · 按时期起点";
      if (period && atlas) range.textContent += " 搜索命中 " + entries.length + " 项。";
      overlaps.hidden = Boolean(period);
      timeFilter.hidden = !atlas;
      if (atlas && timeFilter.value !== state.query) timeFilter.value = state.query;
      progress.value = entry ? "第 " + (index + 1) + " / " + entries.length + " 项 · " + entry.date + " · " + entry.label :
        atlas ? "没有匹配的事件" : "正在读取事件";
      previous.disabled = index <= 0;
      next.disabled = index < 0 || index === entries.length - 1;
      play.disabled = entries.length < 2;
      if (play.disabled) pause();
    }
    if (mode === "cause") {
      causeText.textContent = period ? (atlas?.verified ?
        "仅显示有出处的已标注因果关系。" : "当前隋唐星图暂无标注为因果且有出处的连线。紫色点划线仍可查看跨期路径。") :
        "当前总览按时期导航。进入隋唐可查看已核验的因果覆盖范围，也可沿唐末至北宋的原有关系路径查阅出处。";
      other.hidden = !atlas;
      other.textContent = state.other ? "收起其他关系" : "显示其他关系";
      other.setAttribute("aria-pressed", String(state.other));
    }
    sky.highlight(!period && mode === "time" ? state.current : undefined);
    atlas?.present(mode, state.current, state.other);
  }

  function revealDetail(source, focus = true) {
    if (!detail) return;
    cancelAnimationFrame(dockFocus);
    cancelAnimationFrame(detailFrame);
    if (source || dock.hidden) opener = source || showDetail;
    const compact = compactDock.matches;
    if (compact && source && !dock.hidden) dock.scrollTop = 0;
    const remaining = atlas.prepareDetail(compact);
    dock.hidden = false;
    dock.inert = false;
    if (compact) {
      detail.focus({ preventScroll: true });
      if (remaining?.length) {
        // Allow the heading to paint before starting the longer exhibit text.
        detailFrame = requestAnimationFrame(() => {
          detailFrame = requestAnimationFrame(function fillDetail() {
            if (dock.hidden) return;
            remaining.shift()();
            loadPortrait();
            if (remaining.length) detailFrame = requestAnimationFrame(fillDetail);
          });
        });
      }
    } else {
      // Finish any pending mobile sections when the viewport widens before reopening.
      while (remaining?.length) remaining.shift()();
      loadPortrait();
      if (focus) {
        const previous = document.activeElement;
        dockFocus = requestAnimationFrame(() => {
          dockFocus = requestAnimationFrame(() => {
            if (dock.hidden || !detail || (document.activeElement !== previous && document.activeElement !== document.body)) return;
            detail.focus({ preventScroll: true });
          });
        });
      }
    }
  }

  function loadPortrait() {
    const portrait = detail.querySelector("[data-portrait]");
    if (portrait && !portrait.hasAttribute("src")) portrait.src = portrait.dataset.portrait;
  }

  function closeDetail(restore) {
    cancelAnimationFrame(dockFocus);
    cancelAnimationFrame(detailFrame);
    dock.hidden = true;
    dock.inert = true;
    render();
    if (restore) (opener?.isConnected && !opener.hidden ? opener : showDetail).focus();
    opener = undefined;
  }

  function syncImmersion() {
    host.classList.toggle("universe-immersed", immersive);
    document.body.classList.toggle("universe-lock", immersive);
    render();
  }

  async function enter() {
    scroll = window.scrollY;
    immersive = true;
    const request = {};
    fullscreenRequest = request;
    host.dataset.immersion = "pending";
    syncImmersion();
    try {
      await host.requestFullscreen?.();
      if (!immersive && document.fullscreenElement === host) await document.exitFullscreen();
    } catch {
      // The same controls remain in the CSS viewport when native fullscreen is unavailable.
    } finally {
      if (fullscreenRequest === request && immersive) {
        host.dataset.immersion = document.fullscreenElement === host ? "native" : "css";
      }
    }
  }

  let native = false;
  function leave(restore = true) {
    if (!immersive) return;
    const exit = document.fullscreenElement === host ? document.exitFullscreen().catch(() => {}) : null;
    native = false;
    immersive = false;
    fullscreenRequest = undefined;
    delete host.dataset.immersion;
    pause();
    syncImmersion();
    if (restore) {
      const returnFocus = () => {
        if (immersive || !fullscreen.isConnected) return;
        window.scrollTo(0, scroll);
        fullscreen.focus({ preventScroll: true });
      };
      returnFocus();
      exit?.then(returnFocus);
    }
  }

  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement === host) native = true;
    else if (native) leave();
  }, { signal });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && compactDock.matches && !dock.hidden) {
      closeDetail(true);
      event.preventDefault();
      return;
    }
    if (event.key !== "Escape" || !immersive || document.fullscreenElement === host) return;
    event.preventDefault();
    leave();
  }, { signal });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(dockFocus);
    cancelAnimationFrame(detailFrame);
    pause();
    leave(false);
  }, { once: true });
  sky.onQuality(() => {
    render();
    atlas?.qualityChanged();
  });

  return {
    brand, controls, viewport,
    scope(id) {
      cancelAnimationFrame(dockFocus);
      cancelAnimationFrame(detailFrame);
      pause();
      period = id;
      atlas = undefined;
      detail = undefined;
      dock.replaceChildren(close);
      dock.hidden = true;
      dock.inert = true;
      extras.replaceChildren();
      menu.open = false;
      learning.hidden = Boolean(id && id !== "sui-tang");
      state = preferences.get(id) || { mode: "explore", other: false, query: "" };
      preferences.set(id, state);
      render();
    },
    mount(api, params) {
      atlas = api;
      detail = api.detail;
      extras.replaceChildren(api.tools, api.catalogueLink);
      api.setFilter(state.query);
      dock.append(detail);
      if (params.has("event") || params.has("edge") || params.has("cross")) revealDetail(undefined, false);
      render();
    },
    selected(id, source, focus, open = true) {
      pause();
      if (id) state.current = id;
      if (open) revealDetail(source, focus);
      else closeDetail(false);
      render();
    },
    backToMap(stage) {
      if (compactDock.matches) closeDetail(false);
      stage.focus({ preventScroll: true });
      stage.scrollIntoView({ block: "nearest" });
    },
    filtered(query) {
      pause();
      state.query = query;
      render();
    }
  };
}
