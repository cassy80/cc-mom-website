import { h, link, p } from "./ui.js";

const symbols = {
  "pre-qin": "M6 9V5h3v4m6 0V5h3v4M4 9h16l-2 8H6zm3 8v4m5-4v4m5-4v4",
  qin: "M8 10V6h2V3h4v3h2v4l-2 4 5 3 2 4H3l2-4 5-3zm2 0h4",
  han: "M4 8l11-5 5 12-11 5zM3 12v8h6m2-11 4-2m-3 6 4-2",
  "wei-jin": "M2 9h7V5H6V3H4v2H2zm13 5h7v-4h-2V8h-3v2h-2zM3 20q11-1 10-6t7-9",
  "sui-tang": "M3 16h15l1-8 3-2-2-3-3 1-1 5-3-3H9l-2 3H4l-2 4zm2 0 1 5m9-5 1 5M8 7V4m2 0h4",
  "five-dynasties": "M2 21V11h3V8h3v3h3v10zm13 0V9l4-4 4 4v12zm2-10h4m-2 10v-5",
  song: "M2 9q10-3 20 0-1 7-10 7T2 9zm5 6-1 4m6-3v4m5-5 1 4",
  yuan: "M4 5h16v16H4zm3-3v6m10-6v6M7 11h10M8 15h2m4 0h2m-8 3h2",
  ming: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 9c-7-6 5-6 0 0 8-4 8 6 0 2 5 6-7 6 0 0-8 4-8-6 0-2z",
  qing: "M13 3c9 0 10 12 5 16-4 4-14 2-14-4 0-5 6-6 8-3 1 2-2 4-4 2m5-11 3 4-4 2-3-3z"
};

export function civilizationSymbol(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "universe-symbol");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", symbols[id]);
  svg.append(path);
  return svg;
}

const tang = {
  "sui-unifies": {
    people: "杨坚（隋文帝）", portrait: ["st-sui-wendi", "杨坚"],
    interaction: ["人物档案 · 在馆内查找杨坚", "people"],
    colors: ["#f3d69f", "#709c84", "#193129"], pattern: "M-15 3-7-10 0-12 0 10-8 14zM2-12l8 4 5 10-8 11-5-3z"
  },
  canal: {
    people: "隋炀帝", interaction: ["文明发明 · 大运河条目", "invention"],
    colors: ["#dace9f", "#376f8b", "#142039"], pattern: "M-11-13C4-9 4-6-2-3S-7 5 3 7s8 4 5 8m-15-29C9-9 9-4 2 0S0 3 7 5s8 5 6 9"
  },
  exams: {
    people: "隋炀帝", interaction: ["馆内知识问答 · 通用练习入口", "quiz"],
    colors: ["#ffe8b5", "#a5734d", "#432131"], pattern: "M-10-9h20v18h-20zm-3 0h3m20 0h3m-26 18h3m20 0h3M-5-5v10m5-10v10m5-10v10"
  },
  tang: { people: "李渊（唐高祖）", interaction: ["朝代穿越 · 馆内时间轴", "timeline"] },
  zhenguan: {
    people: "李世民（唐太宗）", portrait: ["st-tang-taizong", "李世民"],
    interaction: ["人物档案 · 在馆内查找李世民", "people"],
    colors: ["#fff1b8", "#b37b40", "#4e2b23"], pattern: "M-14 6-4-9 12-4 3 10zm8-4 13 4m-10-8 13 4M-9 11l12 4 11-17"
  },
  "court-exams": {
    people: "武则天", portrait: ["st-wu-zetian", "武则天"],
    interaction: ["人物档案 · 在馆内查找武则天", "people"]
  },
  "an-shi": {
    people: "安禄山、史思明",
    colors: ["#edbfa0", "#655065", "#251b33"], pattern: "M-10-14l5 9-3 4 11 3-3 4 6 9M-15-1l8-3m10 6 10-6M0 7l-10 5"
  },
  "huang-chao-daqi": {
    people: "黄巢、朱温",
    colors: ["#ffdc91", "#ad5745", "#472038"], pattern: "M-15 6h8v-8h5v8H2v4h-17m15-7h7v-8h5v8h4m-28 9h22"
  }
};

const info = id => tang[id.replace("cn-sui-tang-", "")];

const sceneArt = {
  "pre-qin": { colors: ["#fff0bb", "#98653c", "#27162b"], motifs: {
    shang: "M-13 2h26l-3 6h-20zm3-1v-5m20 5v-5M-8 8v7m8-7v8m8-8v7M-5-11h10" } },
  qin: { colors: ["#fff2b8", "#a88541", "#2c1c19"], motifs: {
    "coin-standard": "M-5-5h10v10H-5zM-10 0a10 10 0 1 0 20 0 10 10 0 0 0-20 0z",
    "script-standard": "M-9-9h18M0-13v26m-8-17h16m-16 5h16m-13 6 10 4" } },
  han: { colors: ["#d3fff5", "#398d87", "#10263c"], motifs: {
    "zhang-qian": "M-15 9-7 3-2 5l5-11 9 2 5-6m-29-1 3 2m10 10 3 1m5 9 4-1" } },
  "wei-jin": { colors: ["#e1e8ff", "#596ab1", "#181b3b"], motifs: {
    "three-kingdoms": "M-13 5-6-8 1 5zm11 2 5-13 7 10zm7 6 6-10 4 8zM-15 10q6 4 12 1" } },
  "sui-tang": { colors: ["#ffecc3", "#b2784d", "#371924"] },
  "five-dynasties": { colors: ["#fcd8ef", "#9c5981", "#341836"], motifs: {
    "later-liang": "M-15 8h30M-12 7V-4h4v4h4v-8h5v4h5v-3h4V8M-3 8V2h6v6" } },
  song: { colors: ["#f3dfff", "#8661ad", "#2b1847"], motifs: {
    chanyuan: "M-13 5q8-5 12 2t14-1M-12 10q7-5 12 0t12-1M-12-3h24m-19-4h14M-8-2v6m16-6v6" } },
  yuan: { colors: ["#e3f3ff", "#466ab0", "#121e41"], motifs: {
    founded: "M-13 9h26M-10 8V-1L0-8l10 7v9M-5 8V0h10v8M-14 0 0-11l14 11",
    provinces: "M-16-8q16 6 32 0m-32 8q16 6 32 0m-32 8q16 6 32 0M-5-15q-5 15 0 30m10-30q5 15 0 30",
    canal: "M-14-7C-3-14 8-9 4-4S-8 2-5 6s8 5 16 2M-13-3C-3-10 4-8 1-5S-12 1-9 7s10 8 17 5" } },
  ming: { colors: ["#ffe2c8", "#b26451", "#361828"], motifs: {
    "zheng-he": "M-13 7h26l-5 5H-7zm12-19v18m1-17 7 4-7 3m-2-2-6 4 6 1m4-1 7 3-7 2" } },
  qing: { colors: ["#d8f8e6", "#468d78", "#142735"], motifs: {
    abdication: "M-11 8h22v4h-22zm2-3 2-10 6 5 4-7 6 12m-15 0h12M0-7v-5" } }
};

export function createEventSpace(svg, map, period) {
  const art = sceneArt[period];
  const defs = svg("defs");
  const prefix = "planet-" + period;
  const lighting = new Map();
  const textures = [];
  const clip = svg("clipPath", { id: prefix + "-clip" });
  clip.append(svg("circle", { r: 14.6 }));
  const glow = svg("radialGradient", { id: prefix + "-glow" });
  glow.append(svg("stop", { "stop-color": art.colors[1], "stop-opacity": .52 }),
    svg("stop", { offset: ".47", "stop-color": art.colors[1], "stop-opacity": .22 }),
    svg("stop", { offset: "1", "stop-color": art.colors[1], "stop-opacity": 0 }));
  defs.append(clip, glow);
  map.prepend(defs);

  function sphere(key, colors) {
    if (lighting.has(key)) return lighting.get(key);
    const id = prefix + "-" + key;
    const [light, middle, dark] = colors;
    const gradient = svg("radialGradient", { id, cx: "34%", cy: "26%", r: "76%", fx: "30%", fy: "23%" });
    for (const [offset, color] of [["0",light], [".17",light], [".55",middle], [".88",dark], ["1",dark]]) {
      gradient.append(svg("stop", { offset, "stop-color": color }));
    }
    defs.append(gradient);
    lighting.set(key, id);
    return id;
  }

  return {
    add(anchor, event, star) {
      const key = event.id.slice(("cn-" + period + "-").length);
      const entry = period === "sui-tang" ? tang[key] : undefined;
      const pattern = entry?.pattern || art.motifs?.[key];
      const foreground = Boolean(pattern);
      const middle = event.kind === "turning-point";
      const radius = foreground ? (period === "sui-tang" ? 16.5 : 18) : middle ? 11.2 : 8;
      const colors = entry?.colors || (event.tone === "cool" ? ["#e3fbff","#507f9d","#101f39"] : art.colors);
      const fill = sphere(entry?.colors ? "art-" + key : event.tone === "cool" ? "cool" : "theme", colors);
      const planet = svg("g", { class: "universe-planet", "aria-hidden": "true" });
      const surface = svg("g", { transform: "scale(" + radius / 15 + ")" });
      surface.append(svg("circle", { class: "planet-light", r: foreground ? 30 : 25, fill: "url(#" + prefix + "-glow)" }),
        svg("circle", { class: "planet-disc", r: 15, fill: "url(#" + fill + ")" }));
      planet.append(surface);
      if (pattern) textures.push({ anchor, surface, pattern });
      anchor.classList.add("universe-planet-node");
      anchor.dataset.depth = foreground ? "near" : middle ? "middle" : "far";
      anchor.querySelector(".atlas-orbit").setAttribute("r", radius + 4);
      star.replaceWith(planet);
    },
    decorate(light) {
      const featured = textures.find(({ anchor }) => anchor.classList.contains("is-current")) || textures[0];
      for (const texture of textures) {
        const { surface, pattern } = texture;
        if (surface.lastElementChild.classList.contains("planet-mark")) continue;
        if (light && texture !== featured) continue;
        surface.append(svg("path", { class: "planet-mark", d: pattern, "clip-path": "url(#" + prefix + "-clip)" }));
      }
    }
  };
}


export function tangContext(event) {
  const entry = info(event.id);
  if (!entry) return [];
  const illustration = entry.portrait;
  return h("section", { class: "universe-event-context" },
    h("h3", {}, "关联人物"), p(entry.people),
    illustration && h("figure", { class: "universe-portrait" },
      h("img", { "data-portrait": "../assets/people/portraits/" + illustration[0] + ".webp", alt: illustration[1] + "的艺术形象", decoding: "async" }),
      h("figcaption", {}, illustration[1] + " · 馆内 AI 艺术形象")),
    h("h3", {}, "馆内互动"),
    entry.interaction ? link(entry.interaction[0], "../#" + entry.interaction[1], "period-source") :
      p("暂无对应的馆内互动入口。可查看相关事件与出处。", "atlas-note"));
}
