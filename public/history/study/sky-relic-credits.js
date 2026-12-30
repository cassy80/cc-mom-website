import { btn, h, link, p } from "./ui.js";

const records = {
  "pre-qin": "https://www.chnmuseum.cn/zp/zpml/kgfjp/202008/t20200824_247255.shtml",
  "qin": "https://www.bmy.com.cn/impor_collections/438.html",
  "han": "https://www.metmuseum.org/art/collection/search/62843",
  "wei-jin": "https://www.metmuseum.org/art/collection/search/44796",
  "sui-tang": "https://www.chnmuseum.cn/zx/gbxw/202605/t20260525_279062.shtml",
  "five-dynasties": "https://www.metmuseum.org/art/collection/search/42434",
  "song": "https://www.dpm.org.cn/collection/ceramic/226752.html",
  "yuan": "https://www.metmuseum.org/art/collection/search/50655",
  "ming": "https://www.metmuseum.org/art/collection/search/42505",
  "qing": "https://commons.wikimedia.org/wiki/File:Qing_Jade_Dragon_01.jpg"
};

export function buildRelicSources(periods, names) {
  const title = h("h2", { id: "sky-relic-sources-title" }, "文物图标与来源");
  const entries = periods.filter(period => records[period.id]).map(period => {
    const { name, age } = names[period.id];
    return h("li", {},
      h("h3", {}, period.name + " · " + name),
      p(age),
      p(link("文物参考资料", records[period.id], "period-source")));
  });
  const dialog = h("dialog", { class: "sky-relic-sources", "aria-labelledby": title.id },
    h("header", {}, title, btn("关闭", () => dialog.close(), { autofocus: true })),
    p("十枚图标由中国历史时空博物馆原创绘制，以线条概括器型。各条链接供查阅文物资料。"),
    h("ul", {}, entries));
  return dialog;
}
