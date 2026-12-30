import { btn, h } from "./ui.js";

export const skyRelics = {
  "pre-qin": { name: "后母戊青铜方鼎", age: "商代晚期" },
  qin: { name: "跪射武士俑", age: "秦代（公元前 3 世纪末）" },
  han: { name: "绿釉陶骑马俑", age: "东汉（公元 1–2 世纪）" },
  "wei-jin": { name: "彩绘陶持盾武士俑", age: "公元 6 世纪中晚期（馆方归为北魏至北齐）" },
  "sui-tang": { name: "三彩釉陶载乐骆驼", age: "唐开元十一年（723 年）" },
  "five-dynasties": { name: "越窑青釉鹦鹉纹执壶", age: "五代（10 世纪）" },
  song: { name: "汝窑天青釉弦纹三足樽", age: "北宋" },
  yuan: { name: "青花菊纹罐", age: "元（14 世纪）" },
  ming: { name: "青花团花纹扁壶", age: "明（15 世纪初）" },
  qing: { name: "玉龙环", age: "清代（原图记录未细分年款）" }
};

export function relicIcon(id, fallback) {
  const node = h("i", { class: "sky-relic-icon", "aria-hidden": "true" }, fallback);
  if (!skyRelics[id]) return { node };
  let started = false;
  return {
    node,
    load() {
      if (started) return;
      started = true;
      const src = "./media/sky-relics/" + id;
      const image = h("img", { width: "40", height: "40", alt: "", decoding: "async" });
      image.addEventListener("load", () => node.classList.add("has-relic"), { once: true });
      image.addEventListener("error", () => image.remove(), { once: true });
      image.srcset = src + "-40.webp 1x, " + src + "-80.webp 2x";
      image.src = src + "-40.webp";
      node.append(image);
    }
  };
}

export function relicSources(host, periods) {
  let dialog;
  return btn("文物图标与来源", async () => {
    try {
      const { buildRelicSources } = await import("./sky-relic-credits.js");
      if (!host.isConnected) return;
      if (!dialog) {
        dialog = buildRelicSources(periods, skyRelics);
        host.append(dialog);
      }
      if (!dialog.open) dialog.showModal();
    } catch {
      if (host.isConnected) location.assign("./media/sky-relics/LICENSES.txt");
    }
  }, { class: "sky-relic-sources-button", "aria-haspopup": "dialog" });
}
