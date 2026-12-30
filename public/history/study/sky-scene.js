import { h, link } from "./ui.js";
import { civilizationSymbol } from "./universe-art.js";
import { relicIcon, skyRelics } from "./sky-relics.js";

// Label, hue, saturation, flattening, tilt, cloud shape, wide/compact centres and outline.
const forms = {
  "pre-qin": ["先秦", 32, 135, .72, -.48, "sweep", [[.13,.23],[.16,.13]], [[-.88,.25],[-.5,-.25],[-.08,-.17],[.46,.32],[.81,.07]]],
  qin: ["秦", 52, 52, .84, .42, "ring", [[.33,.37],[.49,.11]], [[-.8,.08],[-.17,-.6],[.68,-.28],[.56,.51],[-.27,.6]]],
  han: ["汉", 183, 110, .58, -.31, "spiral", [[.51,.18],[.82,.18]], [[-.85,.26],[-.48,-.4],[.17,-.38],[.7,-.03],[.38,.51]]],
  "wei-jin": ["魏晋南北朝", 230, 107, .57, .22, "split", [[.72,.35],[.23,.36]], [[-.7,-.38],[-.1,-.42],[.77,-.29],[-.37,.54],[.54,.52]]],
  "sui-tang": ["隋唐", 382, 91, .68, -.41, "sweep", [[.88,.16],[.76,.39]], [[-.74,.43],[-.5,-.27],[-.07,-.58],[.31,-.56],[.84,.13],[.53,.56]]],
  "five-dynasties": ["五代", 319, 100, .63, .2, "split", [[.86,.56],[.82,.62]], [[-.67,-.52],[-.29,-.29],[.23,-.44],[.67,.12],[.44,.62]]],
  song: ["宋", 277, 112, .68, -.46, "ring", [[.65,.65],[.32,.60]], [[-.76,-.06],[-.48,-.48],[.23,-.53],[.72,-.25],[.63,.36],[-.17,.51]]],
  yuan: ["元", 218, 101, .65, .42, "sweep", [[.43,.54],[.17,.80]], [[-.84,-.29],[-.44,.2],[-.08,-.12],[.4,-.12],[.86,.33]]],
  ming: ["明", 15, 107, .58, -.28, "spiral", [[.26,.72],[.50,.79]], [[-.78,.37],[-.43,-.41],[.32,-.42],[.61,.03],[.31,.4]]],
  qing: ["清", 154, 83, .59, -.52, "sweep", [[.12,.57],[.82,.87]], [[-.83,.26],[-.41,-.14],[.07,.25],[.43,-.38],[.83,-.53]]]
};

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function glow(ctx, x, y, radius, hue, alpha, light = 63) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, "hsla(" + hue + ", 84%, " + light + "%, " + alpha + ")");
  gradient.addColorStop(.32, "hsla(" + hue + ", 82%, 51%, " + alpha * .43 + ")");
  gradient.addColorStop(1, "hsla(" + hue + ", 76%, 40%, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function pin(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function paintCloud(ctx, x, y, radius, form, seed, light) {
  const [, hue, saturation, flatten, tilt, shape, , outline] = form;
  const next = seeded(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(radius, radius * flatten);
  ctx.globalCompositeOperation = "screen";
  glow(ctx, -.23, .13, 1.15, hue - 15, .24, 52);
  glow(ctx, .28, -.18, .70, hue + 17, .30, 68);
  const count = light ? 290 : 620;
  const mist = light ? 27 : 62;
  for (let i = 0; i < count; i++) {
    const t = next() * 2 * Math.PI;
    const spread = next();
    const arm = i % 2 ? 1 : -1;
    let px, py;
    if (shape === "spiral") {
      const angle = t * .65 + arm * Math.PI / 2;
      px = Math.cos(angle) * t / 6.6 + (next() - .5) * .36;
      py = Math.sin(angle) * t / 6.6 + (next() - .5) * .39;
    } else if (shape === "split") {
      px = (next() - .5) * 1.8;
      py = arm * (.30 + .17 * Math.cos(px * 3)) + (next() - .5) * .44;
    } else if (shape === "ring") {
      const r = .62 + (spread - .44) * .48;
      px = r * Math.cos(t);
      py = r * Math.sin(t) + .19 * Math.cos(t * 3);
    } else {
      px = (next() - .5) * 1.8;
      py = .37 * Math.sin(px * 3.3 + seed) + (next() - .5) * (.94 - Math.abs(px) * .4);
    }
    const envelope = Math.max(.04, 1 - Math.hypot(px, py) * .83);
    const color = hue + (next() - .47) * 64;
    if (i < mist) glow(ctx, px, py, .13 + spread * .2, color, .15 * envelope);
    else pin(ctx, px, py, .0025 + next() ** 4 * .013,
      "hsla(" + color + "," + saturation + "%, 76%, " + (.16 + next() * .62) * envelope + ")");
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.save();
  ctx.rotate(.24);
  glow(ctx, .02, .09, .52, hue, .44, 10);
  ctx.restore();
  const foreground = seeded(seed * 67);
  for (let i = 0; i < (light ? 34 : 74); i++) {
    const px = foreground() * 1.62 - .81;
    const py = .38 + .19 * Math.sin(px * 4 + seed) + (foreground() - .5) * .33;
    pin(ctx, px, py, .003 + foreground() * .008, "hsla(" + hue + ",76%,85%," + (.17 + foreground() * .64) + ")");
  }
  ctx.strokeStyle = "hsla(" + hue + ",74%,80%,.42)";
  ctx.lineWidth = .011;
  ctx.beginPath();
  outline.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
  ctx.stroke();
  for (const [px, py] of outline) {
    glow(ctx, px, py, .096, hue, .87, 82);
    pin(ctx, px, py, .021, "#fff1e0");
  }
  ctx.restore();
}

function paintField(canvas, width, height, compact, light) {
  const density = Math.min(devicePixelRatio || 1, light ? 1.25 : 1.75,
    Math.sqrt((light ? 1380000 : 3980000) / (width * height)));
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(density, density);
  ctx.fillStyle = "#060917";
  ctx.fillRect(0, 0, width, height);
  const next = seeded(481);
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < (light ? 400 : 700); i++) {
    const tx = next();
    const y = height * (.64 - tx * .31 + Math.sin(tx * 6.6) * .21 + (next() - .5) * .28);
    const hue = 218 + next() * 66;
    if (i < (light ? 75 : 132)) glow(ctx, tx * width, y,
      (22 + next() * 99) * (compact ? .64 : 1), hue, .058);
    else pin(ctx, tx * width, y, .13 + next() ** 3 * .9, "hsla(" + hue + ",71%,78%," + next() * .30 + ")");
  }
  ctx.globalCompositeOperation = "source-over";
  // A soft dust lane follows the same galactic ridge.
  for (let i = 0; i <= 52; i++) {
    const x = i / 52;
    const y = (.64 - x * .31 + Math.sin(x * 6.6) * .21) * height;
    const radius = Math.min(height * .09, 48);
    const dust = ctx.createRadialGradient(x * width, y, 0, x * width, y, radius);
    dust.addColorStop(0, "#070c1d35");
    dust.addColorStop(1, "#070c1d00");
    ctx.fillStyle = dust;
    ctx.fillRect(x * width - radius, y - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < (light ? 220 : 540); i++) {
    const x = next() * width;
    const y = next() * height;
    const r = next() ** 5;
    const hue = next() > .7 ? 34 : 211;
    if (r > .89) glow(ctx, x, y, 4 + r * 6, hue, .53);
    pin(ctx, x, y, .23 + r * 1.25, "hsla(" + hue + ",75%,88%," + (.12 + next() * .58) + ")");
  }

  let seed = 32;
  for (const form of Object.values(forms)) {
    const [x, y] = form[6][Number(compact)];
    const radius = compact ? width * .188 : Math.min(width * .108, height * .26);
    paintCloud(ctx, x * width, y * height, radius, form, seed++, light);
  }
}

export function createSky(periods, periodRoute, signal) {
  const canvas = h("canvas", { "aria-hidden": "true" });
  const names = h("div", { class: "sky-names" });
  const world = h("div", { class: "sky-world" }, canvas, names);
  const local = h("div", { class: "sky-local" });
  const dust = h("div", { class: "universe-dust", "aria-hidden": "true" });
  const near = h("div", { class: "universe-near", "aria-hidden": "true" });
  const stage = h("div", { class: "sky-stage", "aria-label": "中国古代史星空" }, world, dust, near, local);
  const next = seeded(807);
  for (let i = 0; i < 88; i++) {
    const x = next();
    const y = i < 68 ? .64 - x * .31 + Math.sin(x * 6.6) * .21 + (next() - .5) * .23 : next();
    const size = i < 68 ? .6 + next() * .9 : 1.4 + next() * 1.9;
    const star = h("i", { style: "left:" + x * 100 + "%;top:" + y * 100 +
      "%;--star-size:" + size + "px;opacity:" + (.25 + next() * .65) });
    if (i >= 68 && i % 2 === 0) {
      const index = (i - 68) / 2;
      star.classList.add("sky-spark");
      star.classList.toggle("sky-spark-extra", index % 2 === 1);
      star.style.setProperty("--spark-period", (3.6 + index * .49 % 2.4).toFixed(2) + "s");
      star.style.setProperty("--spark-phase", (-.2 - index * 1.23).toFixed(2) + "s");
    }
    (i < 68 ? dust : near).append(star);
  }
  const anchors = new Map();
  const icons = [];
  const coarse = matchMedia("(pointer: coarse)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let manual;
  let qualityChanged;
  let painted;
  let size;
  let paintFrame;
  let selected;
  let twinkleDelay;
  let compact = false;

  for (const period of periods) {
    const icon = relicIcon(period.id, civilizationSymbol(period.id));
    const relic = skyRelics[period.id];
    icons.push(icon);
    const anchor = link([
      icon.node,
      h("strong", {}, forms[period.id][0]),
      h("span", {}, period.dates)
    ], periodRoute(period.id), "sky-name", {
      "data-nebula": period.id,
      "aria-label": period.name + "，" + period.dates,
      title: relic ? relic.name + " · " + relic.age : "文明符号 · 艺术示意"
    });
    anchors.set(period.id, anchor);
    names.append(anchor);
  }

  function place() {
    for (const [id, anchor] of anchors) {
      const [x, y] = forms[id][6][Number(compact)];
      anchor.style.left = x * 100 + "%";
      anchor.style.top = y * 100 + "%";
    }
    aim();
  }

  function aim() {
    if (selected) {
      const [x, y] = forms[selected][6][Number(compact)];
      const scale = compact ? 4.4 : 3.75;
      world.style.transform = "translate(" + (50 - x * 100 * scale) + "%," +
        (50 - y * 100 * scale) + "%) scale(" + scale + ")";
    } else {
      world.style.transform = "translate(0%,0%) scale(1)";
    }
    // Keep the field mounted. The local layer reveals the selected event shard over it.
    stage.dataset.focus = selected || "";
    if (selected) stage.style.setProperty("--period-hue", forms[selected][1]);
    else stage.style.removeProperty("--period-hue");
    names.inert = Boolean(selected);
    if (!selected) icons.forEach(icon => icon.load?.());
  }

  function light() {
    return manual ?? (compact || coarse.matches || Boolean(navigator.connection?.saveData) ||
      (navigator.deviceMemory > 0 && navigator.deviceMemory <= 2));
  }

  function redraw() {
    if (!size) return;
    const { width, height } = size;
    const tier = light();
    const quality = tier ? "light" : "standard";
    const signature = [width, height, quality, devicePixelRatio].join("/");
    if (painted === signature) return;
    const qualityChangedNow = stage.dataset.quality !== quality;
    stage.dataset.quality = quality;
    painted = signature;
    paintField(canvas, width, height, compact, tier);
    if (qualityChangedNow) qualityChanged?.();
  }

  function schedulePaint() {
    if (paintFrame || !size) return;
    paintFrame = requestAnimationFrame(() => {
      paintFrame = undefined;
      redraw();
    });
  }
  const resize = new ResizeObserver(([entry]) => {
    const width = Math.round(entry.contentRect.width);
    const height = Math.round(entry.contentRect.height);
    if (!width || !height) return;
    size = { width, height };
    const nextCompact = width < 610;
    if (!painted || compact !== nextCompact) {
      compact = nextCompact;
      stage.classList.toggle("sky-compact", compact);
      place();
    }
    // This plate spans the whole viewport even when the event map shares a row with the dock.
    // Raster updates never toggle transform transitions or read back a dirty layout.
    schedulePaint();
  });
  resize.observe(world);
  coarse.addEventListener("change", schedulePaint, { signal });
  const visibility = new IntersectionObserver(([entry]) => {
    stage.classList.toggle("sky-offscreen", !entry.isIntersecting);
  });
  visibility.observe(stage);
  const syncVisibility = () => stage.classList.toggle("sky-tab-hidden", document.hidden);
  document.addEventListener("visibilitychange", syncVisibility, { signal });
  syncVisibility();
  function center() {
    stage.style.removeProperty("--sky-x");
    stage.style.removeProperty("--sky-y");
  }
  stage.addEventListener("pointermove", event => {
    if (light() || reduced.matches || event.pointerType !== "mouse") return;
    const box = stage.getBoundingClientRect();
    stage.style.setProperty("--sky-x", ((event.clientX - box.left) / box.width - .5) * 20 + "px");
    stage.style.setProperty("--sky-y", ((event.clientY - box.top) / box.height - .5) * 20 + "px");
  }, { passive: true });
  stage.addEventListener("pointerleave", center);
  reduced.addEventListener("change", center, { signal });
  signal.addEventListener("abort", () => {
    resize.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(paintFrame);
    clearTimeout(twinkleDelay);
    stage.classList.remove("sky-twinkle");
  }, { once: true });

  return {
    stage, local, light,
    setQuality(value) { manual = value; center(); schedulePaint(); },
    onQuality(listener) { qualityChanged = listener; },
    highlight(id) {
      stage.classList.toggle("sky-timed", Boolean(id));
      for (const [key, anchor] of anchors) anchor.classList.toggle("is-time-current", key === id);
    },
    focus(id, immediate = false) {
      clearTimeout(twinkleDelay);
      stage.classList.remove("sky-twinkle");
      selected = id;
      center();
      stage.classList.toggle("sky-instant", immediate);
      aim();
      // Leave the entrance camera and the first foreground paint free of twinkle layers.
      if (id) twinkleDelay = setTimeout(() => stage.classList.add("sky-twinkle"), 780);
    },
    focusLink(id) {
      anchors.get(id)?.focus({ preventScroll: true });
    }
  };
}

