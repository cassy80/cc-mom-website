import { h, href, link, btn, p, row, card, block, heading, evidence, pointLink, routeStrip, badge } from "./ui.js";

const KP = code => "RJ-HIS-J-G7A-U03-K" + code;
function empty(point, message) {
  return block(badge("配套待补", "pending"), p(point.title + " · " + message),
    link("回到教材定位", href("curriculum", point.lesson, point)));
}

function option(value, label) {
  return h("option", { value }, label);
}

export function cause({ data, lesson, point }) {
  const related = ["013", "016", "021", "073"].map(KP);
  const example = data.points[KP("016")];
  const hasCase = point ? related.includes(point.id) : !lesson || lesson.id === example.lesson;
  if (!hasCase) {
    return [...heading("因果推演"), block(badge("案例待补", "pending"),
      h("h2", {}, point?.title || lesson.title),
      p(point ? "这个知识点尚无独立因果案例。现有关系或目录可以用于定位，完整的原因、经过及证据仍需核对。" :
        "本课尚未整理出可推演的因果案例。还需用教材和史料核对长期背景、触发条件、行动与结果。"),
      row(link("看第10课示例 · 秦末事件链", href("cause", example.lesson, example), "button primary"),
        link("回到教材", href("curriculum", lesson.id, point))))];
  }
  const response = h("div", { class: "feedback", "aria-live": "polite" });
  const options = [
    ["征发压力较低", "模型将长期背景标为较弱。赴戍受阻与组织行动这两条线索依然需要解释。"],
    ["途中行程顺利", "模型移去遇雨受阻这一触发线索。长期压力仍可存在，是否另有契机还需证据。"]
  ];
  const toggles = options.map(([label], index) =>
    h("label", { class: "option" }, h("input", { type: "checkbox", value: index, onchange: update }), label));
  const boxes = toggles.map(label => label.querySelector("input"));

  function update() {
    const notes = boxes.flatMap((box, index) => box.checked ? [options[index][1]] : []);
    response.replaceChildren(p(notes.length ? notes.join(" ") : "目前没有调整假设。"));
  }

  update();
  return [...heading("因果推演", "一次地方起事如何发展为多地反秦？"),
    block(h("h2", {}, "秦末事件链"), p("第10课 · 秦末农民大起义", "eyebrow"),
      point && point.lesson !== example.lesson && p("可从当前知识点查阅这条事件链的史料出处。", "muted"),
      badge("史实依据与解释"),
      h("ol", { class: "factors" }, data.factors.map(factor => h("li", { class: "card" },
        p(factor.type, "eyebrow"), h("h3", {}, factor.statement), p(factor.caveat, "muted"), evidence(data, factor.sourceRefs))))),
    block(badge("假设 · 教学推演", "model"), h("h2", {}, "改变一个条件再想一想"),
      p("切换只影响这一栏的解释。历史记录不会随模型更新。", "muted"),
      h("fieldset", {}, h("legend", {}, "可调整的两个条件"), toggles),
      response, btn("清空假设", () => { boxes.forEach(box => { box.checked = false; }); update(); })),
    row(...related.slice(0, 3).map(id => pointLink(data, id)))];
}

function standards() {
  const feedback = h("div", { class: "feedback", "aria-live": "polite" });
  const names = ["货币", "文字", "度量衡"];
  const details = ["识别付款能否被接收", "辨认双方写下的商品名", "核对双方的计量单位"];
  const controls = names.map((name, index) => h("label", { class: "option" },
    h("input", { type: "checkbox", onchange: update }), "采用共同" + name + "标准 · " + details[index]));
  const checks = controls.map(item => item.querySelector("input"));

  function update() {
    const remaining = names.filter((name, index) => !checks[index].checked);
    feedback.replaceChildren(h("strong", {}, "演示所需的额外核对：" + remaining.length + " 次"),
      p(remaining.length ? "仍需核对 " + remaining.join("、") + "。" : "三项可直接对照，这笔演示交易无需额外核对。"));
  }

  function set(value) {
    checks.forEach(check => { check.checked = value; });
    update();
  }

  update();
  return [h("fieldset", {}, h("legend", {}, "给两地市场逐项采用共同标准"), controls),
    feedback, row(btn("全部采用", () => set(true)), btn("重置实验", () => set(false)))];
}

function relay(data) {
  const choices = data.route.slice(1).map((place, index) => h("label", { class: "select-field" },
    data.route[index] + " → " + place,
    h("select", { onchange: update }, ["甲队", "乙队", "丙队"].map(name => option(name, name)))));
  const fields = choices.map(label => label.querySelector("select"));
  const feedback = h("div", { class: "feedback", "aria-live": "polite" });

  function update() {
    const crews = fields.map(field => field.value);
    const handoffs = crews.slice(1).filter((crew, index) => crew !== crews[index]).length;
    const counts = [...new Set(crews)].map(team => team + "走 " + crews.filter(crew => crew === team).length + " 段");
    feedback.replaceChildren(h("strong", {}, "共交接 " + handoffs + " 次"), p(counts.join("，") + "。"));
  }

  update();
  return [routeStrip(data), h("fieldset", {}, h("legend", {}, "为每一段选一支商队"), choices),
    feedback, btn("重置实验", () => { fields.forEach(field => { field.selectedIndex = 0; }); update(); })];
}

export function lab({ data, point, lesson }) {
  const experiments = data.experiments;
  const items = point ? experiments.filter(experiment => experiment.points.includes(point.id))
    : lesson ? experiments.filter(experiment => data.points[experiment.point].lesson === lesson.id) : experiments;
  const catalog = row(experiments.map(experiment => link(experiment.title,
    href("lab", data.points[experiment.point].lesson, experiment.point))));
  if (!items.length) return [...heading("制度实验室"),
    point ? empty(point, "暂无对应实验。") : p("本课实验待补。"), catalog];

  return [...heading("制度实验室", "动手调整规则，比较两次结果。"), catalog,
    items.map(experiment => block(badge("教学模拟 · 参数为演示设定", "model"),
      h("h2", {}, experiment.title), p(experiment.instructions),
      experiment.id === "standards" ? standards() : relay(data),
      h("h3", {}, "观察与总结"), p(experiment.conclusion),
      row(experiment.points.map(id => pointLink(data, id))), evidence(data, experiment.sourceRefs)))];
}

export const coordinate = date => date.era === "BCE" ? 1 - date.year : date.year;
const axisDate = value => value <= 0 ? { era: "BCE", year: 1 - value } : { era: "CE", year: value };
const dateText = date => date.era === "BCE" ? "前" + date.year + "年" : "公元" + date.year + "年";

function timelineDate({ start, end, precision }) {
  if (!start) return "时间未定";
  if (precision === "century") return "公元前" + Math.ceil(start.year / 100) + "世纪";
  return dateText(start) + (end ? "–" + dateText(end) : "");
}

export function timeline({ data, point, embedded = false }) {
  const panel = h("div");
  const pairs = [["qin-republic", "秦与罗马共和国"], ["han-rome", "两汉与罗马"]];
  let current = data.timeline.find(event => point && event.point === point.id)?.pair ||
    (point && ["013", "021"].map(KP).includes(point.id) ? pairs[0][0] : pairs[1][0]);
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
        evidence(data, event.sourceRefs), h("small", {}, event.lane === "world" ? "中国侧对照" : "知识点"), " ",
        pointLink(data, event.point));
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
        h("tbody", {}, events.map((event, index) => h("tr", { class: event.point === point?.id ? "timeline-current" : null },
          h("td", {}, timelineDate(event.date), h("br"), h("small", {},
            { year: "年", range: "区间", century: "世纪", unknown: "未标在轴上" }[event.date.precision])),
          h("td", {}, h("small", {}, event.lane === "cn" ? "中国" : "地中海世界"), h("br"),
            index + 1 + ". " + event.title, event.date.qualifier && [h("br"), h("small", {}, event.date.qualifier)]),
          h("td", {}, evidence(data, event.sourceRefs), pointLink(data, event.point, "curriculum", "entry")))))));
    const selectedEvent = events.find(event => event.point === point?.id && event.lane === "cn");
    if (selectedEvent) show(selectedEvent);
  }

  update();
  return [...(embedded ? [] : heading("中外平行轴", "把中国与地中海世界放在同一年代尺上。")), boundary,
    point && !data.timeline.some(event => event.point === point.id) && p("此知识点暂无对应时间卡，可浏览本展厅的其他案例。", "muted"),
    row(buttons, zoomButton), block(panel)];
}

const answers = new Map();

function questionForm(data, question) {
  const point = data.points[question.point];
  const old = answers.get(question.id);
  const answerPanel = h("div", { class: "feedback", "aria-live": "polite", hidden: true });
  const isOrder = question.type === "事件排序";
  const isMatch = question.type === "人物匹配";
  let inputs;
  let fields;
  if (isOrder || isMatch) {
    const descriptors = isOrder ? question.choices.map((_, index) =>
      ["第 " + (index + 1) + " 件", question.choices]) : question.choices;
    fields = descriptors.map(([label, options], index) => h("label", { class: "select-field" }, label,
      h("select", {}, option("", "请选择"), options.map((title, position) =>
        h("option", { value: position, selected: old?.values[index] === position }, title)))));
    inputs = fields.map(field => field.querySelector("select"));
  } else {
    inputs = question.choices.map((_, index) => h("input", {
      type: "radio", name: "answer-" + question.id, value: index, checked: old?.values[0] === index
    }));
    fields = inputs.map((input, index) => h("label", { class: "option" }, input, question.choices[index]));
  }

  function show(result) {
    answerPanel.hidden = false;
    answerPanel.className = "feedback " + (result.correct ? "good" : "bad");
    answerPanel.replaceChildren(h("strong", {}, result.correct ? "回答正确" : "再想一想"),
      p(question.explanation), !result.correct && link("回到对应知识点", href("curriculum", point.lesson, point, "from-" + question.id)));
  }

  const form = h("form", { onsubmit: event => {
    event.preventDefault();
    const values = isOrder || isMatch ? inputs.map(input => input.value)
      : inputs.filter(input => input.checked).map(input => input.value);
    if (!values.length || values.includes("") || (isOrder && new Set(values).size !== values.length)) {
      answerPanel.hidden = false;
      answerPanel.className = "feedback";
      answerPanel.replaceChildren(p(isOrder ? "请选择三个不同的事件。" : "请完成选择再提交。"));
      return;
    }
    const expected = isMatch ? question.choices.map(choice => choice[2]) : isOrder ? question.answer : [question.answer];
    const parsed = values.map(Number);
    const result = { values: parsed, correct: expected.every((answer, index) => parsed[index] === answer) };
    answers.set(question.id, result);
    show(result);
  } }, h("fieldset", {}, h("legend", {}, question.stem), fields),
  row(h("button", { type: "submit", class: "primary" }, "提交答案"), btn("重做", () => {
    answers.delete(question.id);
    inputs.forEach(input => { if (input.type === "radio") input.checked = false; else input.selectedIndex = 0; });
    answerPanel.hidden = true;
    inputs[0].focus();
  })), answerPanel);

  if (old) show(old);
  return block(p(question.type, "eyebrow"), question.id === "route" && routeStrip(data), form,
    evidence(data, question.sourceRefs), p("学习目标 · " + point.title, "muted"));
}

export function quiz({ data, point, lesson, detail }) {
  const filtered = data.questions.filter(question => detail ? question.id === detail :
    point ? question.point === point.id : lesson ? data.points[question.point].lesson === lesson.id : true);
  return [...heading("历史闯关", "选一道题练习。答错后可回对应知识点，再返回原题。"),
    !filtered.length && (point ? empty(point, "暂无对应题目。") : p("本课专属题目待补。")),
    !filtered.length && link("浏览八道样板题", href("quiz")),
    filtered.length > 1 && !point && h("div", { class: "grid" }, filtered.map(question =>
      card(h("h2", {}, question.type), p(data.points[question.point].title, "muted"),
        link("打开题目", href("quiz", data.points[question.point].lesson, question.point, question.id))))),
    (filtered.length === 1 || point) && filtered.map(question => questionForm(data, question)),
    detail && link("题目目录", href("quiz", lesson?.id))];
}

