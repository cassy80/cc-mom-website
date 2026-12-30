export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child !== null && child !== undefined && child !== false) node.append(child);
  }
  return node;
}

export const MODES = {
  curriculum: "教材同步", graph: "时空星图", cause: "因果推演",
  lab: "制度实验室", timeline: "双文明时空穿越", quiz: "历史闯关"
};

export function href(mode, lesson, point, detail) {
  if (!mode) return "#/";
  if (mode === "explore") return "#/explore";
  if (mode === "curriculum" && !lesson) return "#/curriculum";
  return "#/" + [mode, "rj-g7a-2024", lesson, point?.id || point, detail]
    .filter(Boolean).map(encodeURIComponent).join("/");
}

export function link(title, to, css = "button", attrs = {}) {
  return h("a", { ...attrs, href: to, class: css }, title);
}

export const btn = (title, click, attrs = {}) => h("button", { type: "button", ...attrs, onclick: click }, title);
export const badge = (title, extra = "") => h("span", { class: "badge " + extra }, title);
export const p = (text, css) => h("p", { class: css }, text);
export const row = (...children) => h("div", { class: "actions" }, children);
export const card = (...children) => h("section", { class: "card" }, children);
export const block = (...children) => h("section", { class: "section" }, children);
export const heading = (title, lead) => [h("h1", { tabindex: "-1", id: "view-title" }, title), lead && p(lead, "lead")];

export function evidence(data, keys, note) {
  return h("details", { class: "sources" }, h("summary", {}, "查看来源"),
    note && p(note, "muted"),
    h("ul", {}, [...new Set(keys)].map(key => {
      const source = data.sources[key];
      return h("li", {}, source.url ? link(source.title, source.url, "source-link",
        { target: "_blank", rel: "noopener noreferrer" }) : h("strong", {}, source.title),
      " · " + source.locator);
    })));
}

export function pointLink(data, id, mode = "curriculum", css = "button", detail) {
  const target = data.points[id];
  return target ? link(target.title, href(mode, target.lesson, target, detail), css) : null;
}

export function routeStrip(data) {
  return h("div", {}, p("丝路联系方向 · 教学示意", "eyebrow"),
    h("ol", { class: "route-strip" }, data.route.map(stage => h("li", {}, stage))),
    p("只表示由东向西的一组联系方向。", "muted"));
}

