import { h, btn, p, row, block, heading, evidence } from "./ui.js";

export const coordinate = date => date.era === "BCE" ? 1 - date.year : date.year;
const axisDate = value => value <= 0 ? { era: "BCE", year: 1 - value } : { era: "CE", year: value };
const dateText = date => date.era === "BCE" ? "前" + date.year + "年" : "公元" + date.year + "年";

function timelineDate({ start, end, precision }) {
  if (!start) return "时间未定";
  if (precision === "century") return "公元前" + Math.ceil(start.year / 100) + "世纪";
  return dateText(start) + (end ? "–" + dateText(end) : "");
}

export function timeline({ data, embedded = false }) {
  const panel = h("div");
  const pairs = [["qin-republic", "秦与罗马共和国"], ["han-rome", "两汉与罗马"]];
  let current = pairs[1][0];
  let zoomed = false;
  const buttons = pairs.map(([id, title]) => btn(title, () => {
    current = id; zoomed = false; update();
  }, { "aria-pressed": id === current }));
  const zoomButton = btn("放大公元前后", () => { zoomed = !zoomed; update(); });
  const boundary = p("轴上公元前1年之后紧接公元1年。并排仅表示年代可比较。", "muted");

  function update() {
    buttons.forEach((button, index) => button.setAttribute("aria-pressed", pairs[index][0] === current));
    const isQin = current === pairs[0][0];
    zoomButton.disabled = isQin;
    zoomButton.textContent = zoomed ? "回到全段" : "放大公元前后";
    zoomButton.setAttribute("aria-pressed", zoomed);
    const tickYears = isQin ? [-224, -217, -209, -202] : zoomed ? [-29, 0, 1, 30] : [-219, -119, 0, 100, 220];
    const min = tickYears[0];
    const max = tickYears.at(-1);
    const position = value => 100 * (value - min) / (max - min);
    const events = data.timeline.filter(event => event.pair === current)
      .sort((a, b) => (a.date.start ? coordinate(a.date.start) : Infinity) -
        (b.date.start ? coordinate(b.date.start) : Infinity));
    const axis = h("div", { class: "axis", "aria-hidden": "true" },
      tickYears.map(value => h("span", { class: "tick", style: "left:" +
        (zoomed && (value === 0 || value === 1) ? position(value) + (value === 0 ? -13 : 13) : position(value)) + "%" },
      dateText(axisDate(value)))));
    const descriptions = {
      "qin-republic": "前221年秦完成统一。三年后，汉尼拔率军进入意大利，罗马仍处共和国时期。",
      "han-rome": "前202年，刘邦称帝，罗马方面在扎马战胜迦太基。西汉与奥古斯都时期有重叠。东汉期间，维苏威火山喷发掩埋了庞贝等城镇。"
    };
    const selection = h("div", { class: "feedback", "aria-live": "polite", hidden: true });
    function show(event) {
      selection.hidden = false;
      selection.replaceChildren(h("strong", {}, event.title),
        p(timelineDate(event.date) + (event.date.qualifier ? " · " + event.date.qualifier : "")),
        evidence(data, event.sourceRefs));
    }
    const lane = (id, title) => h("div", {},
      p(title, "lane-label"), h("div", { class: "lane" }, events.map((event, index) => {
        if (event.lane !== id || !event.date.start) return null;
        const rawStart = coordinate(event.date.start);
        const rawEnd = coordinate(event.date.end || event.date.start);
        if (rawEnd < min || rawStart > max) return null;
        const left = position(Math.max(min, rawStart));
        const width = position(Math.min(max, rawEnd)) - left;
        const style = "left:" + left + "%;top:" + (index % 4 * 29 + 3) + "px;" + (width ? "width:" + width + "%;" : "");
        return btn(String(index + 1), () => show(event), {
          class: "marker " + (event.date.end ? "" : "dot ") + (id === "world" ? "world" : ""),
          "aria-label": event.title + " " + timelineDate(event.date), style
        });
      })));
    panel.replaceChildren(p(descriptions[current]),
      h("div", { class: "timeline" }, axis, lane("cn", "中国"), lane("world", "地中海世界")), selection,
      h("table", { class: "timeline-table" },
        h("thead", {}, h("tr", {}, ["日期与精度", "区域 / 事件", "依据"].map(label => h("th", { scope: "col" }, label)))),
        h("tbody", {}, events.map((event, index) => h("tr", {},
          h("td", {}, timelineDate(event.date), h("br"), h("small", {},
            { year: "年", range: "区间", century: "世纪", unknown: "未标在轴上" }[event.date.precision])),
          h("td", {}, h("small", {}, event.lane === "cn" ? "中国" : "地中海世界"), h("br"),
            index + 1 + ". " + event.title, event.date.qualifier && [h("br"), h("small", {}, event.date.qualifier)]),
          h("td", {}, evidence(data, event.sourceRefs)))))));
  }

  update();
  return [...(embedded ? [] : heading("中外平行轴", "把中国与地中海世界放在同一年代尺上。")), boundary,
    row(buttons, zoomButton), block(panel)];
}
