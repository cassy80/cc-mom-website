import { seeded, glow, pin } from "./sky-scene.js";

const padding = 56;
const tau = Math.PI * 2;

function plate(width, height, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

function ridge(x, height) {
  return height * (.77 - .46 * x + .12 * Math.sin(5.5 * x + .8));
}

function starfield(width, height, light, hue, weiJin) {
  const w = width + 2 * padding;
  const h = height + 2 * padding;
  const far = plate(w, h, 1);
  const gas = plate(w, h, light ? .47 : .65);
  const grain = plate(w, h, 1);
  const sprite = plate(20, 20, 1);
  if (!far || !gas || !grain || !sprite) return null;
  const random = seeded(481);
  const scatter = () => random() + random() + random() - 1.5;

  // The far plate holds fine, low-contrast starlight. It is displaced as a whole.
  for (let i = 0; i < (light ? 320 : 760); i++) {
    const x = random() * w;
    const y = random() * h;
    const r = random() ** 4;
    if (r > .92) glow(far.ctx, x, y, 5, hue - 9, .24, 70);
    pin(far.ctx, x, y, .35 + r * .71,
      "hsla(" + (hue - 26 + random() * 43) + ",76%,85%," + (.18 + random() * .48) + ")");
  }

  const span = Math.min(width * .34, height * .37);
  // Rasterize the soft gas and the crisp grain separately. Relative drift keeps
  // the dust lane and the bright ridges distinguishable without per-frame gradients.
  gas.ctx.globalCompositeOperation = "screen";
  for (const [u, lift, angle, widthRatio, tone] of [
    [.17, .36, -.19, .22, -11], [.31, -.28, -.36, .20, -3],
    [.53, .27, -.41, .24, 10], [.68, -.37, -.31, .21, -11],
    [.82, .23, -.15, .19, 4]
  ]) {
    gas.ctx.save();
    gas.ctx.translate(u * width + padding, ridge(u, height) + lift * span + padding);
    gas.ctx.rotate(angle);
    gas.ctx.scale(1, .39);
    glow(gas.ctx, 0, 0, width * widthRatio, hue + tone, .32, 66);
    gas.ctx.restore();
  }
  for (let i = 0; i < (light ? 105 : 185); i++) {
    const u = random() * 1.28 - .14;
    const arm = i % 2 ? 1 : -1;
    const x = u * width + padding;
    const y = ridge(u, height) + (arm * (.3 + .17 * Math.sin(u * 15)) + scatter() * .73) * span + padding;
    const knot = .58 + .42 * Math.sin(u * 9 + arm);
    glow(gas.ctx, x, y, (15 + random() ** 2 * 68) * (light ? .78 : 1), hue - 20 + random() * 37,
      (.062 + .106 * knot) * (.52 + random() * .48), 58 + random() * 14);
  }
  gas.ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < 32; i++) {
    const u = i / 28 - .07;
    const y = ridge(u, height) + padding + Math.sin(u * 17) * span * .085;
    glow(gas.ctx, u * width + padding, y, 12 + random() * 12, hue + 5, .30, 8);
  }
  for (let i = 0; i < (light ? 1050 : 2350); i++) {
    const u = random() * 1.25 - .125;
    const arm = i % 2 ? 1 : -1;
    const spread = scatter();
    const y = ridge(u, height) + padding + (arm * (.23 + .15 * Math.sin(u * 16)) + spread * .74) * span;
    const tone = hue + random() * 31 - 27;
    const r = .27 + random() ** 4 * .94;
    const alpha = (.21 + random() * .57) * (1 - Math.min(.7, Math.abs(spread) * .45));
    if (Math.abs(y - ridge(u, height) - padding) < span * .092 && random() < .69) continue;
    pin(grain.ctx, u * width + padding, y, r, "hsla(" + tone + ",86%,83%," + alpha + ")");
  }

  glow(sprite.ctx, 10, 10, 10, hue - 12, .68, 73);
  pin(sprite.ctx, 10, 10, 1.4, weiJin ? "#d9eaff" : "hsl(" + hue + ", 100%, 92%)");
  const particles = Array.from({ length: light ? 24 : 55 }, () => ({
    x: random() * w - padding,
    y: random() * h - padding,
    radius: .7 + random() ** 2 * 1.7,
    phase: random() * tau,
    speed: .26 + random() * .4,
    alpha: .26 + random() * .61
  }));
  return { w, h, far, gas, grain, sprite, particles };
}

export function attachPeriodSky(stage, signal) {
  if (signal.aborted) return;
  // The overview camera already publishes the selected cloud's hue.
  const hue = Number(stage.style.getPropertyValue("--period-hue"));
  const weiJin = stage.dataset.focus === "wei-jin";
  const baseColor = weiJin ? "#060b1c" : "hsl(" + hue + ", 48%, 6%)";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const layer = document.createElement("div");
  layer.className = "period-sky";
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;opacity:0";
  canvas.style.cssText = "display:block;width:100%;height:100%";
  layer.append(canvas);
  stage.insertBefore(layer, stage.querySelector(".sky-local"));

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let density;
  let field;
  let signature;
  let visible = false;
  let revealed = false;
  let frame;
  let prior;
  let elapsed = 0;
  const pointer = { x: 0, y: 0 };
  const offset = { x: 0, y: 0 };

  function render(now) {
    frame = undefined;
    if (signal.aborted || !visible || document.hidden || !width || !height) return;
    const light = stage.dataset.quality === "light";
    const key = [width, height, light, devicePixelRatio].join("/");
    if (signature !== key) {
      signature = key;
      field = starfield(width, height, light, hue, weiJin);
      if (!field) {
        layer.remove();
        return;
      }
      density = Math.min(devicePixelRatio || 1, light ? 1 : 1.4, Math.sqrt(960000 / (width * height)));
      canvas.width = Math.ceil(width * density);
      canvas.height = Math.ceil(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
    }
    if (!field) return;
    if (reduced.matches) {
      offset.x = offset.y = 0;
      draw(0);
    } else if (prior === undefined || now - prior >= (light ? 39 : 30)) {
      elapsed += prior === undefined ? 0 : Math.min(100, now - prior) * .001;
      const blend = .19;
      offset.x += ((light ? 0 : pointer.x) - offset.x) * blend;
      offset.y += ((light ? 0 : pointer.y) - offset.y) * blend;
      prior = now;
      draw(elapsed);
    }
    if (!revealed) {
      revealed = true;
      if (reduced.matches) {
        layer.dataset.opaque = "";
      } else {
        layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" })
          .addEventListener("finish", () => { layer.dataset.opaque = ""; }, { once: true, signal });
      }
      layer.style.opacity = "1";
    }
    if (!reduced.matches) frame = requestAnimationFrame(render);
  }

  function draw(time) {
    const { w, h, far, gas, grain, sprite, particles } = field;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width / density, canvas.height / density);
    ctx.drawImage(far.canvas, -padding + offset.x * 3, -padding + offset.y * 2);
    const driftX = Math.sin(time * .17);
    const driftY = Math.sin(time * .21);
    ctx.drawImage(gas.canvas, -padding + offset.x * 10 + driftX * 24,
      -padding + offset.y * 6 + driftY * 11, w, h);
    ctx.drawImage(grain.canvas, -padding + offset.x * 12 + driftX * 9,
      -padding + offset.y * 8 + driftY * 5);
    for (const particle of particles) {
      const { phase, radius, speed, alpha } = particle;
      const px = particle.x + offset.x * 29 + (Math.sin(time * speed + phase) - Math.sin(phase)) * 9;
      const py = particle.y + offset.y * 17 + (Math.cos(time * speed + phase) - Math.cos(phase)) * 7;
      const size = radius * 8;
      ctx.globalAlpha = alpha * (.69 + .29 * Math.sin(time * speed * 2.1 + phase));
      ctx.drawImage(sprite.canvas, px - size / 2, py - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }

  function sync() {
    if (signal.aborted) return;
    if (!visible || document.hidden || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = undefined;
      prior = undefined;
      if (reduced.matches && revealed) {
        layer.getAnimations().forEach(animation => animation.cancel());
        layer.dataset.opaque = "";
      }
    }
    if (visible && !document.hidden && frame === undefined) frame = requestAnimationFrame(render);
  }

  const intersections = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const sizes = new ResizeObserver(([entry]) => {
    width = Math.round(entry.contentRect.width);
    height = Math.round(entry.contentRect.height);
    sync();
  });
  const quality = new MutationObserver(sync);
  sizes.observe(layer);
  intersections.observe(layer);
  quality.observe(stage, { attributes: true, attributeFilter: ["data-quality"] });
  stage.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches || stage.dataset.quality === "light") return;
    const bounds = layer.getBoundingClientRect();
    pointer.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    pointer.y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
  }, { passive: true, signal });
  stage.addEventListener("pointerleave", () => { pointer.x = pointer.y = 0; }, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  reduced.addEventListener("change", sync, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    layer.getAnimations().forEach(animation => animation.cancel());
    sizes.disconnect();
    intersections.disconnect();
    quality.disconnect();
    layer.remove();
  }, { once: true });
}

