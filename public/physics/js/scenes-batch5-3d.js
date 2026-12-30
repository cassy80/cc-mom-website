/* ==================== BATCH 5: 6 PRECISION OPTICS 3D SCENES ==================== */
/* Registers #17 Pinhole, #19 Reflection, #21 Plane Mirror, #22 Refraction, #25 Color Mix, #27 Optical Instruments */
(function () {
  if (!window.Physics3DEngine || !window.LabKit3D) return;

  function makeBeam(a, b, color, radius = 0.032, opacity = 0.92, additive = false) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.01) return null;
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: !additive
    });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return m;
  }

  function makeDashedLine(a, b, color, dashSize = 0.14, gapSize = 0.09) {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const mat = new THREE.LineDashedMaterial({ color, dashSize, gapSize, transparent: true, opacity: 0.85 });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    return line;
  }

  // Reusable turned-brass candlestick + flickering 3D flame (used in #17 & #21)
  function createCandle3D(opts = {}) {
    const { lit = true, ghost = false, height = 1.25 } = opts;
    const grp = new THREE.Group();

    // LatheGeometry turned brass saucer + pedestal
    const basePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.44, 0.06),
      new THREE.Vector2(0.32, 0.12),
      new THREE.Vector2(0.16, 0.18),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.24, 0.40),
      new THREE.Vector2(0.20, 0.44),
      new THREE.Vector2(0.0, 0.44)
    ];
    const brassMat = ghost
      ? new THREE.MeshPhysicalMaterial({ color: 0xe2be76, transparent: true, opacity: 0.35, roughness: 0.25, metalness: 0.5 })
      : LabKit3D.matBrass();
    const holder = new THREE.Mesh(new THREE.LatheGeometry(basePts, 28), brassMat);
    holder.castShadow = !ghost;
    grp.add(holder);

    // Ivory wax cylinder
    const waxMat = ghost
      ? new THREE.MeshPhysicalMaterial({ color: 0xfff5e4, transparent: true, opacity: 0.36, roughness: 0.5 })
      : new THREE.MeshPhysicalMaterial({ color: 0xf7efe0, roughness: 0.55, clearcoat: 0.25 });
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, height, 22), waxMat);
    wax.position.y = 0.44 + height / 2;
    wax.castShadow = !ghost;
    grp.add(wax);

    // Wick
    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.014, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.9, transparent: ghost, opacity: ghost ? 0.45 : 1 })
    );
    wick.position.y = 0.44 + height + 0.06;
    grp.add(wick);

    let flameGrp = null;
    if (lit) {
      flameGrp = new THREE.Group();
      flameGrp.position.y = 0.44 + height + 0.10;
      const flamePts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.085, 0.08),
        new THREE.Vector2(0.105, 0.20),
        new THREE.Vector2(0.072, 0.36),
        new THREE.Vector2(0.025, 0.49),
        new THREE.Vector2(0.0, 0.56)
      ];
      const outerFlame = new THREE.Mesh(
        new THREE.LatheGeometry(flamePts, 18),
        new THREE.MeshBasicMaterial({
          color: 0xff9d2e,
          transparent: true,
          opacity: ghost ? 0.52 : 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      flameGrp.add(outerFlame);

      const innerFlame = new THREE.Mesh(
        new THREE.LatheGeometry(flamePts, 14),
        new THREE.MeshBasicMaterial({
          color: 0xfff8d6,
          transparent: true,
          opacity: ghost ? 0.55 : 0.96,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      innerFlame.scale.set(0.55, 0.62, 0.55);
      innerFlame.position.y = 0.03;
      flameGrp.add(innerFlame);

      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: LabKit3D.getGlowSpriteTexture(),
        color: 0xffb347,
        transparent: true,
        opacity: ghost ? 0.45 : 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      glow.position.y = 0.24;
      glow.scale.set(1.05, 1.25, 1);
      flameGrp.add(glow);

      if (!ghost) {
        const pt = new THREE.PointLight(0xffa94d, 1.35, 5.2);
        pt.position.y = 0.30;
        flameGrp.add(pt);
      }
      grp.add(flameGrp);
    }

    return { group: grp, wax, wick, flameGrp };
  }

  // Reusable optical bench twin-rail track with engraved cm scale
  function createOpticalTrack(length = 9.2, maxCm = 80) {
    const grp = new THREE.Group();
    const railMat = LabKit3D.matChrome();
    [-0.32, 0.32].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, length, 16), railMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 0.24, rz);
      rail.castShadow = true;
      grp.add(rail);
    });

    // Machined anodized base beam with engraved cm ruler texture
    const rulerTex = LabKit3D.makeCanvasTex(`opt_ruler_${maxCm}`, 1024, 128, (c, w, h) => {
      c.fillStyle = '#1d2633';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#d4af63';
      c.fillRect(0, 0, w, 6);
      c.fillRect(0, h - 6, w, 6);
      c.strokeStyle = '#e2c278';
      c.fillStyle = '#f4e3b8';
      c.font = 'bold 24px monospace';
      c.textAlign = 'center';
      for (let cm = 0; cm <= maxCm; cm++) {
        const x = 32 + (cm / maxCm) * (w - 64);
        const major = cm % 10 === 0;
        const mid = cm % 5 === 0;
        const tickH = major ? 34 : (mid ? 22 : 13);
        c.lineWidth = major ? 2.5 : 1.3;
        c.beginPath();
        c.moveTo(x, 8);
        c.lineTo(x, 8 + tickH);
        c.stroke();
        if (major) c.fillText(`${cm}`, x, 72);
      }
      c.fillStyle = '#94a3b8';
      c.font = 'bold 18px sans-serif';
      c.fillText('PRECISION OPTICAL BENCH · cm', w / 2, 108);
    }).tex;

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.16, 0.86),
      [
        LabKit3D.matDarkAnodized(), LabKit3D.matDarkAnodized(),
        new THREE.MeshStandardMaterial({ map: rulerTex, metalness: 0.35, roughness: 0.4 }),
        LabKit3D.matDarkAnodized(), LabKit3D.matDarkAnodized(), LabKit3D.matDarkAnodized()
      ]
    );
    beam.position.y = 0.08;
    beam.receiveShadow = true;
    grp.add(beam);

    // Brass end caps with leveling feet
    [-length / 2 - 0.12, length / 2 + 0.12].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 1.02), LabKit3D.matBrass());
      cap.position.set(ex, 0.17, 0);
      cap.castShadow = true;
      grp.add(cap);
    });

    return grp;
  }

  /* ==================== 1. #17 小孔成像 (PINHOLE CAMERA & OPTICAL BENCH) ==================== */
  Physics3DEngine.registerScene('pinhole', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.4, 6.2, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const CY = Y + 2.02;

      const track = createOpticalTrack(9.4, 80);
      track.position.set(0, Y, 0);
      ctx.rootGroup.add(track);

      // 1. Draggable Candle Carriage (left)
      const candleCarriage = new THREE.Group();
      candleCarriage.position.set(-2.6, Y + 0.24, 0);
      candleCarriage.userData = { action: 'drag-candle' };
      const cSlider = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 1.06), LabKit3D.matGunmetal());
      cSlider.position.y = 0.11;
      cSlider.castShadow = true;
      candleCarriage.add(cSlider);
      const cKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), LabKit3D.matBrass());
      cKnob.rotation.x = Math.PI / 2;
      cKnob.position.set(0, 0.11, 0.62);
      candleCarriage.add(cKnob);

      const candle = createCandle3D({ lit: true, height: 1.02 });
      candle.group.position.y = 0.22;
      candleCarriage.add(candle.group);

      const cHit = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.3, 1.25), new THREE.MeshBasicMaterial({ visible: false }));
      cHit.position.y = 1.15;
      candleCarriage.add(cHit);
      ctx.clickables.push(candleCarriage);
      ctx.rootGroup.add(candleCarriage);

      // 2. Center Pinhole Aperture Stand (clickable to cycle hole shape!)
      const apGrp = new THREE.Group();
      apGrp.position.set(0, Y + 0.24, 0);
      apGrp.userData = { action: 'cycle-shape' };

      const apSlider = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 1.06), LabKit3D.matDarkAnodized());
      apSlider.position.y = 0.11;
      apGrp.add(apSlider);
      const apPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.62, 16), LabKit3D.matChrome());
      apPole.position.y = 0.45;
      apGrp.add(apPole);

      // Dark matte baffle plate with brass iris bezel & interchangeable center aperture disc
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.28, 2.36), LabKit3D.matDarkAnodized());
      baffle.position.y = 1.78;
      baffle.castShadow = true;
      apGrp.add(baffle);

      const irisRim = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.065, 16, 36), LabKit3D.matBrass());
      irisRim.rotation.y = Math.PI / 2;
      irisRim.position.set(0, 1.78, 0);
      apGrp.add(irisRim);

      // Dynamic aperture cutout canvas on both faces of enlarged center disc
      const holeTex = LabKit3D.makeCanvasTex(null, 256, 256, () => {});
      const holeDiscL = new THREE.Mesh(new THREE.CircleGeometry(0.58, 36), new THREE.MeshBasicMaterial({ map: holeTex.tex }));
      holeDiscL.rotation.y = -Math.PI / 2;
      holeDiscL.position.set(-0.072, 1.78, 0);
      apGrp.add(holeDiscL);
      const holeDiscR = new THREE.Mesh(new THREE.CircleGeometry(0.58, 36), new THREE.MeshBasicMaterial({ map: holeTex.tex }));
      holeDiscR.rotation.y = Math.PI / 2;
      holeDiscR.position.set(0.072, 1.78, 0);
      apGrp.add(holeDiscR);

      // Front-facing magnified aperture indicator plaque mounted on top of baffle (visible from default front/side view!)
      const plaqueTex = LabKit3D.makeCanvasTex(null, 256, 128, () => {});
      const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.62, 0.08), LabKit3D.matBrass());
      plaqueFrame.position.set(0, 3.24, 0.02);
      apGrp.add(plaqueFrame);
      const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.52), new THREE.MeshBasicMaterial({ map: plaqueTex.tex }));
      plaqueFace.position.set(0, 3.24, 0.066);
      apGrp.add(plaqueFace);

      const apHit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.3, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
      apHit.position.y = 1.95;
      apGrp.add(apHit);
      ctx.clickables.push(apGrp);
      ctx.rootGroup.add(apGrp);

      // 3. Draggable Frosted Ground-Glass Screen Carriage (right)
      const screenCarriage = new THREE.Group();
      screenCarriage.position.set(2.6, Y + 0.24, 0);
      screenCarriage.userData = { action: 'drag-screen' };

      const sSlider = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.06), LabKit3D.matGunmetal());
      sSlider.position.y = 0.11;
      screenCarriage.add(sSlider);
      const sKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), LabKit3D.matBrass());
      sKnob.rotation.x = Math.PI / 2;
      sKnob.position.set(0, 0.11, 0.62);
      screenCarriage.add(sKnob);
      const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.56, 16), LabKit3D.matChrome());
      sPole.position.y = 0.44;
      screenCarriage.add(sPole);

      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.44, 2.66), LabKit3D.matGunmetal());
      sFrame.position.y = 1.78;
      sFrame.castShadow = true;
      screenCarriage.add(sFrame);

      const screenTex = LabKit3D.makeCanvasTex(null, 384, 384, () => {});
      const sGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.44, 2.22),
        new THREE.MeshBasicMaterial({ map: screenTex.tex })
      );
      sGlass.rotation.y = -Math.PI / 2;
      sGlass.position.set(-0.08, 1.78, 0);
      screenCarriage.add(sGlass);

      // Back translucent view of screen so student sees image from both sides
      const sGlassBack = new THREE.Mesh(
        new THREE.PlaneGeometry(2.44, 2.22),
        new THREE.MeshBasicMaterial({ map: screenTex.tex, transparent: true, opacity: 0.72 })
      );
      sGlassBack.rotation.y = Math.PI / 2;
      sGlassBack.position.set(0.08, 1.78, 0);
      screenCarriage.add(sGlassBack);

      const sHit = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.6, 2.7), new THREE.MeshBasicMaterial({ visible: false }));
      sHit.position.y = 1.65;
      screenCarriage.add(sHit);
      ctx.clickables.push(screenCarriage);
      ctx.rootGroup.add(screenCarriage);

      const raysGroup = new THREE.Group();
      ctx.rootGroup.add(raysGroup);

      ctx.addLabel(1, '燃烧蜡烛（左右拖动改物距 u）', new THREE.Vector3(-2.6, Y + 2.55, 0));
      ctx.addLabel(2, '小孔光阑（点击切换圆/三角/方孔）', new THREE.Vector3(0, Y + 3.92, 0));
      ctx.addLabel(3, '磨砂光屏（左右拖动改像距 v）', new THREE.Vector3(2.6, Y + 3.35, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, CY, candleCarriage, candle, apGrp, screenCarriage, holeTex, plaqueTex, screenTex, raysGroup,
        state: { ...initState },
        dragInit: (act) => {
          const st = ctx.getExpObjects().state;
          if (act === 'drag-candle') return st.objDistCm;
          if (act === 'drag-screen') return st.screenDistCm;
          return null;
        }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.raysGroup) return;
      const s = PhysicsCore.solvePinhole(st);
      o.state = { ...st, solved: s };

      // Map 10..40 cm -> 1.1..4.25 world units
      const uX = -(s.objDistCm / 40) * 4.25;
      const vX = (s.screenDistCm / 40) * 4.25;
      o.candleCarriage.position.x = uX;
      o.screenCarriage.position.x = vX;

      if (ctx.labelAnchors[0]) ctx.labelAnchors[0].pos.set(uX, o.Y + 2.55, 0);
      if (ctx.labelAnchors[2]) ctx.labelAnchors[2].pos.set(vX, o.Y + 3.35, 0);

      // Draw enlarged high-contrast pinhole aperture plate texture
      const hc = o.holeTex.ctx;
      hc.fillStyle = '#141b24';
      hc.fillRect(0, 0, 256, 256);
      hc.strokeStyle = '#d4af63';
      hc.lineWidth = 8;
      hc.beginPath();
      hc.arc(128, 128, 118, 0, Math.PI * 2);
      hc.stroke();
      // Subtle alignment crosshair
      hc.strokeStyle = 'rgba(212, 175, 99, 0.25)';
      hc.lineWidth = 2;
      hc.beginPath();
      hc.moveTo(18, 128); hc.lineTo(238, 128);
      hc.moveTo(128, 18); hc.lineTo(128, 238);
      hc.stroke();

      const holePx = 14 + (s.holeMm / 16) * 76;
      const drawHolePath = (ctx2d, cx, cy, r) => {
        ctx2d.beginPath();
        if (s.holeShape === 'round') {
          ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
        } else if (s.holeShape === 'square') {
          ctx2d.rect(cx - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8);
        } else {
          for (let i = 0; i < 3; i++) {
            const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
            const px = cx + Math.cos(a) * r * 1.22;
            const py = cy + Math.sin(a) * r * 1.22;
            if (i === 0) ctx2d.moveTo(px, py); else ctx2d.lineTo(px, py);
          }
          ctx2d.closePath();
        }
      };
      hc.fillStyle = '#fff8d6';
      hc.shadowColor = '#ffaa22';
      hc.shadowBlur = 18;
      drawHolePath(hc, 128, 128, holePx);
      hc.fill();
      hc.shadowBlur = 0;
      hc.strokeStyle = '#fbbf24';
      hc.lineWidth = 4;
      drawHolePath(hc, 128, 128, holePx);
      hc.stroke();
      o.holeTex.tex.needsUpdate = true;

      // Draw front-facing magnified shape plaque on top of baffle
      if (o.plaqueTex) {
        const pc = o.plaqueTex.ctx;
        pc.fillStyle = '#131b26';
        pc.fillRect(0, 0, 256, 128);
        pc.strokeStyle = '#d4af63';
        pc.lineWidth = 4;
        pc.strokeRect(4, 4, 248, 120);
        // Magnified hole icon on left
        const iconR = 14 + (s.holeMm / 16) * 26;
        pc.fillStyle = '#fef08a';
        pc.shadowColor = '#f59e0b';
        pc.shadowBlur = 10;
        drawHolePath(pc, 56, 64, iconR);
        pc.fill();
        pc.shadowBlur = 0;
        pc.strokeStyle = '#f59e0b';
        pc.lineWidth = 2.5;
        drawHolePath(pc, 56, 64, iconR);
        pc.stroke();
        // Text label on right
        pc.fillStyle = '#f8fafc';
        pc.font = 'bold 24px sans-serif';
        pc.textAlign = 'left';
        pc.fillText(s.shapeName, 108, 52);
        pc.fillStyle = s.isLightSpot ? '#fb923c' : '#38bdf8';
        pc.font = 'bold 20px monospace';
        pc.fillText(`d = ${s.holeMm} mm`, 108, 86);
        pc.fillStyle = '#94a3b8';
        pc.font = 'bold 14px sans-serif';
        pc.fillText(s.isLightSpot ? '大孔→孔形光斑' : '小孔→像与孔形无关', 108, 110);
        o.plaqueTex.tex.needsUpdate = true;
      }

      // Draw real-time inverted candle image (or hole-shaped spot if holeMm >= 11) on ground glass screen
      const sc = o.screenTex.ctx;
      sc.fillStyle = '#0e141d';
      sc.fillRect(0, 0, 384, 384);
      // Subtle grid crosshair
      sc.strokeStyle = 'rgba(148,163,184,0.16)';
      sc.lineWidth = 1;
      sc.beginPath();
      sc.moveTo(192, 0); sc.lineTo(192, 384);
      sc.moveTo(0, 192); sc.lineTo(384, 192);
      sc.stroke();

      const scaleH = Math.min(2.1, Math.max(0.32, s.magnification));
      const blurPx = Math.max(0, (s.blurMm - 2.5) * 1.65);

      sc.save();
      sc.translate(192, 192);
      sc.filter = `blur(${blurPx.toFixed(1)}px)`;

      if (s.isLightSpot) {
        // Too-large hole: light spot takes the shape of the hole!
        const spotR = 45 + (s.holeMm - 10) * 11 * Math.min(1.5, scaleH);
        const grad = sc.createRadialGradient(0, 0, 4, 0, 0, spotR);
        grad.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
        grad.addColorStop(0.7, 'rgba(255, 175, 75, 0.72)');
        grad.addColorStop(1, 'rgba(255, 130, 35, 0.0)');
        sc.fillStyle = grad;
        sc.beginPath();
        if (s.holeShape === 'round') {
          sc.arc(0, 0, spotR, 0, Math.PI * 2);
        } else if (s.holeShape === 'square') {
          sc.rect(-spotR * 0.85, -spotR * 0.85, spotR * 1.7, spotR * 1.7);
        } else {
          for (let i = 0; i < 3; i++) {
            const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
            const px = Math.cos(a) * spotR * 1.1;
            const py = Math.sin(a) * spotR * 1.1;
            if (i === 0) sc.moveTo(px, py); else sc.lineTo(px, py);
          }
          sc.closePath();
        }
        sc.fill();
      } else {
        // Inverted real candle flame! (Upside down: tip points DOWN)
        sc.globalAlpha = Math.min(1, 0.55 + s.brightness * 0.45);
        const fH = 74 * scaleH;
        const fW = 24 * scaleH;
        // Inverted wax stub above flame
        sc.fillStyle = 'rgba(240, 224, 196, 0.42)';
        sc.fillRect(-fW * 0.55, -fH * 0.95, fW * 1.1, fH * 0.75);
        // Outer inverted teardrop flame
        const gOut = sc.createRadialGradient(0, fH * 0.25, 2, 0, fH * 0.35, fH * 0.85);
        gOut.addColorStop(0, '#fff7cc');
        gOut.addColorStop(0.45, '#ffaa33');
        gOut.addColorStop(1, 'rgba(255, 90, 20, 0.0)');
        sc.fillStyle = gOut;
        sc.beginPath();
        sc.moveTo(0, fH * 0.95);
        sc.bezierCurveTo(fW * 1.35, fH * 0.45, fW * 1.1, -fH * 0.2, 0, -fH * 0.22);
        sc.bezierCurveTo(-fW * 1.1, -fH * 0.2, -fW * 1.35, fH * 0.45, 0, fH * 0.95);
        sc.fill();
        // Inner bright core
        sc.fillStyle = '#fffef0';
        sc.beginPath();
        sc.ellipse(0, fH * 0.22, fW * 0.36, fH * 0.36, 0, 0, Math.PI * 2);
        sc.fill();
      }
      sc.restore();

      // Label at bottom of screen
      sc.fillStyle = '#cbd5e1';
      sc.font = 'bold 18px sans-serif';
      sc.textAlign = 'center';
      sc.fillText(s.isLightSpot ? `大孔光斑（${s.shapeName}）` : `倒立实像 · 放大率 ${s.magnification.toFixed(2)}×`, 192, 362);
      o.screenTex.tex.needsUpdate = true;

      // Rebuild straight-line crossing rays through pinhole (beam width & cone spread linked directly to holeMm!)
      while (o.raysGroup.children.length) o.raysGroup.remove(o.raysGroup.children[0]);
      const pHole = new THREE.Vector3(0, o.CY, 0);
      const flameTopY = o.Y + 0.24 + 0.22 + 0.44 + 1.02 + 0.62;
      const flameBotY = o.Y + 0.24 + 0.22 + 0.44 + 1.02 + 0.12;
      const pTop = new THREE.Vector3(uX, flameTopY, 0);
      const pBot = new THREE.Vector3(uX, flameBotY, 0);

      // Compute exact intersection with screen plane x = vX
      const imgTopY = o.CY - (flameTopY - o.CY) * s.magnification;
      const imgBotY = o.CY - (flameBotY - o.CY) * s.magnification;
      const clampY = (y) => Math.max(o.Y + 0.95, Math.min(o.Y + 3.1, y));
      const pScreenBot = new THREE.Vector3(vX - 0.08, clampY(imgTopY), 0);
      const pScreenTop = new THREE.Vector3(vX - 0.08, clampY(imgBotY), 0);

      // Core & halo thickness scale visibly with hole diameter d!
      const holeNorm = (s.holeMm - 1) / 15; // 0..1
      const rCore = 0.016 + holeNorm * 0.052;
      const rHalo = 0.045 + holeNorm * 0.145;
      const haloOp = 0.18 + holeNorm * 0.16;

      [
        [pTop, pHole, 0xffbe3b],
        [pHole, pScreenBot, 0xffbe3b],
        [pBot, pHole, 0x38bdf8],
        [pHole, pScreenTop, 0x38bdf8]
      ].forEach(([a, b, col]) => {
        const core = makeBeam(a, b, col, rCore, 0.90, true);
        const halo = makeBeam(a, b, col, rHalo, haloOp, true);
        if (core) o.raysGroup.add(core);
        if (halo) o.raysGroup.add(halo);
      });

      // When hole enlarges (d >= 5 mm), add upper/lower aperture-edge rays to visually demonstrate blur circle expansion!
      if (s.holeMm >= 5) {
        const halfAperture = (s.holeMm / 16) * 0.34;
        const pHoleHi = new THREE.Vector3(0, o.CY + halfAperture, 0);
        const pHoleLo = new THREE.Vector3(0, o.CY - halfAperture, 0);
        const spreadOnScreen = halfAperture * (1 + s.magnification);
        const pBotHi = new THREE.Vector3(vX - 0.08, clampY(imgTopY + spreadOnScreen), 0);
        const pBotLo = new THREE.Vector3(vX - 0.08, clampY(imgTopY - spreadOnScreen), 0);
        const edgeOp = 0.25 + holeNorm * 0.38;
        [
          [pTop, pHoleHi, 0xfde047],
          [pHoleHi, pBotHi, 0xfde047],
          [pTop, pHoleLo, 0xfde047],
          [pHoleLo, pBotLo, 0xfde047]
        ].forEach(([a, b, col]) => {
          const edgeRay = makeBeam(a, b, col, 0.014, edgeOp, true);
          if (edgeRay) o.raysGroup.add(edgeRay);
        });
      }
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.candle || !o.candle.flameGrp) return;
      const f = o.candle.flameGrp;
      f.scale.set(1 + Math.sin(now * 0.015) * 0.06, 1 + Math.cos(now * 0.021) * 0.09, 1);
      f.rotation.z = Math.sin(now * 0.012) * 0.07;
    }
  });

  /* ==================== 2. #19 光的反射定律 (LAW OF REFLECTION & FOLDING PROTRACTOR) ==================== */
  Physics3DEngine.registerScene('reflection', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.6, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const mirrorY = Y + 0.24;

      // 1. Horizontal Silvered Mirror Assembly with Chamfered Brass Frame
      const mirrorGrp = new THREE.Group();
      mirrorGrp.position.set(0, Y, 0);
      LabKit3D.addContactShadow(mirrorGrp, 4.8, 2.2);

      const mBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.20, 1.85), LabKit3D.matDarkAnodized());
      mBase.position.y = 0.10;
      mBase.castShadow = true;
      mirrorGrp.add(mBase);

      const mGlass = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 0.05, 1.48),
        new THREE.MeshPhysicalMaterial({
          color: 0xdbeafe,
          metalness: 0.92,
          roughness: 0.04,
          clearcoat: 1.0,
          reflectivity: 1.0
        })
      );
      mGlass.position.y = 0.225;
      mirrorGrp.add(mGlass);

      // 4 Brass Corner Clamps
      [[-2.02, -0.74], [2.02, -0.74], [-2.02, 0.74], [2.02, 0.74]].forEach(([cx, cz]) => {
        const cl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.18), LabKit3D.matBrass());
        cl.position.set(cx, 0.24, cz);
        mirrorGrp.add(cl);
      });
      ctx.rootGroup.add(mirrorGrp);

      // 2. Twin Hinged White Graduated Protractor Boards (Left fixed, Right folds back!)
      function makeHalfProtractorTex(isRight) {
        return LabKit3D.makeCanvasTex(`refl_board_${isRight ? 'R' : 'L'}`, 512, 512, (c, w, h) => {
          c.fillStyle = '#f8f5ee';
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#cbd5e1';
          c.lineWidth = 6;
          c.strokeRect(4, 4, w - 8, h - 8);

          const ox = isRight ? 0 : w;
          const oy = h;
          const R = 410;
          // Concentric arcs
          c.strokeStyle = '#94a3b8';
          c.lineWidth = 2;
          [R, R * 0.72, R * 0.45].forEach((r) => {
            c.beginPath();
            c.arc(ox, oy, r, isRight ? -Math.PI / 2 : -Math.PI, isRight ? 0 : -Math.PI / 2);
            c.stroke();
          });

          // Degree ticks 0..90 from vertical normal
          c.fillStyle = '#334155';
          c.font = 'bold 24px monospace';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          for (let deg = 0; deg <= 85; deg += 5) {
            const rad = isRight ? (-Math.PI / 2 + (deg * Math.PI) / 180) : (-Math.PI / 2 - (deg * Math.PI) / 180);
            const major = deg % 10 === 0;
            const r1 = major ? R - 26 : R - 14;
            c.strokeStyle = major ? '#1e293b' : '#94a3b8';
            c.lineWidth = major ? 2.5 : 1.4;
            c.beginPath();
            c.moveTo(ox + Math.cos(rad) * r1, oy + Math.sin(rad) * r1);
            c.lineTo(ox + Math.cos(rad) * R, oy + Math.sin(rad) * R);
            c.stroke();
            if (major && deg > 0 && deg <= 80) {
              c.fillText(`${deg}°`, ox + Math.cos(rad) * (R - 54), oy + Math.sin(rad) * (R - 54));
            }
          }
          c.fillStyle = isRight ? '#0284c7' : '#dc2626';
          c.font = 'bold 28px sans-serif';
          c.fillText(isRight ? '纸板 F（点击翻折）' : '纸板 E（入射面）', w / 2, 54);
        }).tex;
      }

      const boardW = 3.15;
      const boardH = 3.15;
      const leftBoard = new THREE.Mesh(
        new THREE.BoxGeometry(boardW, boardH, 0.08),
        [
          LabKit3D.matGunmetal(), LabKit3D.matGunmetal(), LabKit3D.matGunmetal(), LabKit3D.matGunmetal(),
          new THREE.MeshStandardMaterial({ map: makeHalfProtractorTex(false), roughness: 0.72 }),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
        ]
      );
      leftBoard.position.set(-boardW / 2, mirrorY + boardH / 2 + 0.02, -0.10);
      leftBoard.castShadow = true;
      ctx.rootGroup.add(leftBoard);

      // Chrome hinge rod along normal O-N
      const hingeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, boardH + 0.14, 16), LabKit3D.matChrome());
      hingeRod.position.set(0, mirrorY + boardH / 2 + 0.02, -0.10);
      ctx.rootGroup.add(hingeRod);

      // Right folding board pivoted at x=0, z=-0.10 (clickable!)
      const rightPivot = new THREE.Group();
      rightPivot.position.set(0, mirrorY + 0.02, -0.10);
      rightPivot.userData = { action: 'toggle-fold' };
      const rightBoard = new THREE.Mesh(
        new THREE.BoxGeometry(boardW, boardH, 0.08),
        [
          LabKit3D.matGunmetal(), LabKit3D.matGunmetal(), LabKit3D.matGunmetal(), LabKit3D.matGunmetal(),
          new THREE.MeshStandardMaterial({ map: makeHalfProtractorTex(true), roughness: 0.72 }),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
        ]
      );
      rightBoard.position.set(boardW / 2, boardH / 2, 0);
      rightBoard.castShadow = true;
      rightPivot.add(rightBoard);
      ctx.clickables.push(rightPivot);
      ctx.rootGroup.add(rightPivot);

      // 3. Draggable Precision Laser Pointer mounted on curved rail arc
      const laserArm = new THREE.Group();
      laserArm.position.set(0, mirrorY + 0.02, 0.06);
      laserArm.userData = { action: 'drag-laser' };

      const laserBarrel = new THREE.Group();
      laserBarrel.position.set(0, 3.35, 0);
      const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.95, 22), LabKit3D.matDarkAnodized());
      lBody.castShadow = true;
      laserBarrel.add(lBody);
      for (let k = 0; k < 4; k++) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.04, 22), LabKit3D.matBrass());
        ring.position.y = -0.25 + k * 0.16;
        laserBarrel.add(ring);
      }
      const lTip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.22, 18), LabKit3D.matBrass());
      lTip.position.y = -0.56;
      laserBarrel.add(lTip);
      const lGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
      lGlow.position.y = -0.68;
      laserBarrel.add(lGlow);

      const lHit = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
      laserBarrel.add(lHit);
      laserArm.add(laserBarrel);
      ctx.clickables.push(laserArm);
      ctx.rootGroup.add(laserArm);

      // Dynamic beams & angle sectors group
      const raysGroup = new THREE.Group();
      ctx.rootGroup.add(raysGroup);

      ctx.addLabel(1, '激光器（左右拖动调入射角 i）', new THREE.Vector3(-2.1, mirrorY + 3.0, 0.1));
      ctx.addLabel(2, '法线 ON（垂直于镜面）', new THREE.Vector3(0, mirrorY + 3.4, -0.05));
      ctx.addLabel(3, '可折纸板 F（点击验证三线共面）', new THREE.Vector3(1.9, mirrorY + 2.8, -0.1));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, mirrorY, rightPivot, laserArm, raysGroup,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-laser' ? ctx.getExpObjects().state.incDeg : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.raysGroup) return;
      const s = PhysicsCore.solveReflection(st);
      o.state = { ...st, solved: s };

      const incRad = (s.incDeg * Math.PI) / 180;
      o.laserArm.rotation.z = incRad;
      o.rightPivot.rotation.y = (s.foldDeg * Math.PI) / 180;

      // Update laser label anchor
      const rLbl = 3.55;
      if (ctx.labelAnchors[0]) {
        ctx.labelAnchors[0].pos.set(-Math.sin(incRad) * rLbl, o.mirrorY + Math.cos(incRad) * rLbl + 0.35, 0.15);
      }

      while (o.raysGroup.children.length) o.raysGroup.remove(o.raysGroup.children[0]);

      const pO = new THREE.Vector3(0, o.mirrorY + 0.02, 0.06);
      const R = 2.75;
      const pIn = new THREE.Vector3(-Math.sin(incRad) * R, o.mirrorY + 0.02 + Math.cos(incRad) * R, 0.06);
      const pRef = new THREE.Vector3(Math.sin(incRad) * R, o.mirrorY + 0.02 + Math.cos(incRad) * R, 0.06);

      // Normal line
      if (s.showNormal) {
        o.raysGroup.add(makeDashedLine(pO, new THREE.Vector3(0, o.mirrorY + 3.15, 0.06), 0x38bdf8, 0.14, 0.09));
      }

      // Incident red laser beam
      [makeBeam(pIn, pO, 0xff3b3b, 0.028, 0.96, true), makeBeam(pIn, pO, 0xff6b6b, 0.075, 0.25, true)].forEach((m) => m && o.raysGroup.add(m));

      // Reflected laser beam (ALWAYS exists in true 3D plane of incidence! Brighter on board, translucent floating beam when board folds away)
      const refOp = s.visibleOnBoard ? 0.96 : 0.42;
      [makeBeam(pO, pRef, 0x22d3ee, 0.028, refOp, true), makeBeam(pO, pRef, 0x38bdf8, 0.075, refOp * 0.28, true)].forEach((m) => m && o.raysGroup.add(m));

      // Glowing spot at incidence point O
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff0c2 }));
      spot.position.copy(pO);
      o.raysGroup.add(spot);

      // Angle sector arcs for i and r
      if (s.incDeg > 2) {
        const arcIn = new THREE.Mesh(
          new THREE.CircleGeometry(1.15, 24, Math.PI / 2, incRad),
          new THREE.MeshBasicMaterial({ color: 0xff4d4f, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
        );
        arcIn.position.set(0, o.mirrorY + 0.02, 0.05);
        o.raysGroup.add(arcIn);

        const arcRef = new THREE.Mesh(
          new THREE.CircleGeometry(1.15, 24, Math.PI / 2 - incRad, incRad),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: s.visibleOnBoard ? 0.24 : 0.10, side: THREE.DoubleSide })
        );
        arcRef.position.set(0, o.mirrorY + 0.02, 0.05);
        o.raysGroup.add(arcRef);
      }
    },

    animate() {}
  });

  /* ==================== 3. #21 平面镜成像 (SEMI-TRANSPARENT GLASS PLATE & VIRTUAL IMAGE) ==================== */
  Physics3DEngine.registerScene('plane_mirror', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.8, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // 1. Engraved Symmetry Grid & cm Scale Mat on Bench
      const gridTex = LabKit3D.makeCanvasTex('plane_mirror_scale_mat', 1024, 512, (c, w, h) => {
        c.fillStyle = '#1f2937';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(226,190,118,0.18)';
        c.lineWidth = 1.5;
        for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        // Mirror center line
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 5;
        c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
        // Horizontal cm ruler along center
        c.strokeStyle = '#facc15';
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(40, h / 2); c.lineTo(w - 40, h / 2); c.stroke();
        c.fillStyle = '#fef08a';
        c.font = 'bold 20px monospace';
        c.textAlign = 'center';
        for (let cm = -20; cm <= 20; cm += 5) {
          const px = w / 2 + (cm / 20) * (w / 2 - 64);
          c.beginPath(); c.moveTo(px, h / 2 - 16); c.lineTo(px, h / 2 + 16); c.stroke();
          if (cm !== 0) c.fillText(`${Math.abs(cm)}cm`, px, h / 2 + 40);
        }
        c.fillStyle = '#93c5fd';
        c.font = 'bold 22px sans-serif';
        c.fillText('物侧（实蜡烛 A）', w * 0.25, 42);
        c.fillText('像侧（虚像 A\' 与验证蜡烛 B）', w * 0.75, 42);
      }).tex;

      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 0.04, 4.4),
        [
          LabKit3D.matDarkAnodized(), LabKit3D.matDarkAnodized(),
          new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.55 }),
          LabKit3D.matDarkAnodized(), LabKit3D.matDarkAnodized(), LabKit3D.matDarkAnodized()
        ]
      );
      matMesh.position.set(0, Y + 0.02, 0);
      matMesh.receiveShadow = true;
      ctx.rootGroup.add(matMesh);

      // 2. Vertical Semi-Transparent Tinted Tea-Glass Plate + Heavy Brass Stand Clamps
      const glassPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 2.75, 4.15),
        new THREE.MeshPhysicalMaterial({
          color: 0xa5f3fc,
          transparent: true,
          opacity: 0.30,
          roughness: 0.03,
          metalness: 0.12,
          clearcoat: 1.0,
          reflectivity: 0.95
        })
      );
      glassPlate.position.set(0, Y + 1.42, 0);
      ctx.rootGroup.add(glassPlate);

      const glassEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.085, 2.75, 4.15)),
        new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 })
      );
      glassEdges.position.copy(glassPlate.position);
      ctx.rootGroup.add(glassEdges);

      [-1.95, 1.95].forEach((cz) => {
        const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.36), LabKit3D.matBrass());
        clamp.position.set(0, Y + 0.24, cz);
        clamp.castShadow = true;
        ctx.rootGroup.add(clamp);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 14), LabKit3D.matChrome());
        screw.rotation.z = Math.PI / 2;
        screw.position.set(0.32, Y + 0.28, cz);
        ctx.rootGroup.add(screw);
      });

      // 3. Draggable Lit Candle A (left, real object)
      const candleA = createCandle3D({ lit: true, ghost: false, height: 1.15 });
      candleA.group.position.set(-2.1, Y + 0.04, 0);
      candleA.group.userData = { action: 'drag-candleA' };
      const hitA = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.4, 12), new THREE.MeshBasicMaterial({ visible: false }));
      hitA.position.y = 1.2;
      candleA.group.add(hitA);
      ctx.clickables.push(candleA.group);
      ctx.rootGroup.add(candleA.group);

      // 4. Symmetric Translucent Virtual Image A' (right, ghost candle)
      const candleImg = createCandle3D({ lit: true, ghost: true, height: 1.15 });
      candleImg.group.position.set(2.1, Y + 0.04, 0);
      ctx.rootGroup.add(candleImg.group);

      // 5. Draggable Unlit Probe Candle B (right, student drags to match A'!)
      const candleB = createCandle3D({ lit: false, ghost: false, height: 1.15 });
      candleB.group.position.set(3.0, Y + 0.04, 0);
      candleB.group.userData = { action: 'drag-candleB' };
      const hitB = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.4, 12), new THREE.MeshBasicMaterial({ visible: false }));
      hitB.position.y = 1.2;
      candleB.group.add(hitB);
      ctx.clickables.push(candleB.group);
      ctx.rootGroup.add(candleB.group);

      // Golden coincidence ring on the floor when B overlaps A'
      const matchRing = new THREE.Mesh(
        new THREE.RingGeometry(0.48, 0.62, 32),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      matchRing.rotation.x = -Math.PI / 2;
      matchRing.position.set(2.1, Y + 0.06, 0);
      matchRing.visible = false;
      ctx.rootGroup.add(matchRing);

      const auxGroup = new THREE.Group();
      ctx.rootGroup.add(auxGroup);

      ctx.addLabel(1, '点燃蜡烛 A（左右拖动改物距 u）', new THREE.Vector3(-2.1, Y + 2.45, 0));
      ctx.addLabel(2, '半透茶色玻璃板（代替平面镜）', new THREE.Vector3(0, Y + 3.05, 0));
      ctx.addLabel(3, '未点燃蜡烛 B（拖动与虚像重合）', new THREE.Vector3(3.0, Y + 2.45, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, candleA, candleImg, candleB, matchRing, auxGroup,
        state: { ...initState },
        dragInit: (act) => {
          const st = ctx.getExpObjects().state;
          if (act === 'drag-candleA') return st.objDistCm;
          if (act === 'drag-candleB') return st.probeDistCm;
          return null;
        }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.auxGroup) return;
      const s = PhysicsCore.solvePlaneMirror(st);
      o.state = { ...st, solved: s };

      const xA = -(s.objDistCm / 20) * 3.95;
      const xImg = (s.imgDistCm / 20) * 3.95;
      const xB = (s.probeDistCm / 20) * 3.95;
      const scY = s.candleHeightCm / 7.0;

      o.candleA.group.position.x = xA;
      o.candleImg.group.position.x = xImg;
      o.candleB.group.position.x = xB;
      o.candleA.group.scale.set(1, scY, 1);
      o.candleImg.group.scale.set(1, scY, 1);
      o.candleB.group.scale.set(1, scY, 1);

      o.matchRing.visible = s.isCoincident;
      o.matchRing.position.x = xImg;

      if (ctx.labelAnchors[0]) ctx.labelAnchors[0].pos.set(xA, o.Y + 2.35 * scY, 0);
      if (ctx.labelAnchors[2]) ctx.labelAnchors[2].pos.set(xB, o.Y + 2.35 * scY, 0);

      while (o.auxGroup.children.length) o.auxGroup.remove(o.auxGroup.children[0]);
      if (s.showAux) {
        const fY = o.Y + 0.04 + (0.44 + 1.15 + 0.32) * scY;
        const pA = new THREE.Vector3(xA, fY, 0);
        const pImg = new THREE.Vector3(xImg, fY, 0);
        // Perpendicular symmetry dashed line A -- A'
        o.auxGroup.add(makeDashedLine(pA, pImg, 0xfacc15, 0.14, 0.09));
        // Two sample reflected rays & virtual extensions to A'
        [-0.95, 0.95].forEach((mz) => {
          const pM = new THREE.Vector3(0, fY, mz);
          const dir = new THREE.Vector3().subVectors(pM, pImg).normalize();
          const pEye = pM.clone().addScaledVector(dir, 2.2);
          const b1 = makeBeam(pA, pM, 0xffbe3b, 0.02, 0.78, true);
          const b2 = makeBeam(pM, pEye, 0x38bdf8, 0.02, 0.78, true);
          if (b1) o.auxGroup.add(b1);
          if (b2) o.auxGroup.add(b2);
          o.auxGroup.add(makeDashedLine(pM, pImg, 0x38bdf8, 0.10, 0.08));
        });
      }
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.candleA || !o.candleA.flameGrp) return;
      const sx = 1 + Math.sin(now * 0.015) * 0.06;
      const sy = 1 + Math.cos(now * 0.021) * 0.09;
      const rz = Math.sin(now * 0.012) * 0.07;
      o.candleA.flameGrp.scale.set(sx, sy, 1);
      o.candleA.flameGrp.rotation.z = rz;
      if (o.candleImg && o.candleImg.flameGrp) {
        o.candleImg.flameGrp.scale.set(sx, sy, 1);
        o.candleImg.flameGrp.rotation.z = -rz;
      }
    }
  });

  /* ==================== 4. #22 光的折射 (OPTICAL GONIOMETER & HALF-CYLINDER MEDIUM) ==================== */
  Physics3DEngine.registerScene('refraction', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.4, 6.2, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const CY = Y + 2.45;

      // 1. Heavy Pedestal & Vertical 360-Degree Graduated Goniometer Disc
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.26, 36), LabKit3D.matDarkAnodized());
      base.position.set(0, Y + 0.13, -0.35);
      base.castShadow = true;
      ctx.rootGroup.add(base);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.2, 20), LabKit3D.matChrome());
      post.position.set(0, Y + 1.25, -0.35);
      ctx.rootGroup.add(post);

      const dialTex = LabKit3D.makeCanvasTex('refraction_disc_360', 768, 768, (c, w, h) => {
        const cx = w / 2, cy = h / 2, R = 356;
        c.fillStyle = '#151e2b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d4af63';
        c.lineWidth = 8;
        c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();

        // Crosshairs: horizontal interface & vertical normal
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.stroke();
        c.strokeStyle = 'rgba(250,204,21,0.75)';
        c.setLineDash([12, 8]);
        c.beginPath(); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke();
        c.setLineDash([]);

        c.font = 'bold 22px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        for (let deg = 0; deg < 360; deg += 5) {
          const rad = (deg * Math.PI) / 180;
          const major = deg % 10 === 0;
          const r1 = major ? R - 26 : R - 13;
          c.strokeStyle = major ? '#f1f5f9' : '#64748b';
          c.lineWidth = major ? 2.4 : 1.2;
          c.beginPath();
          c.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
          c.lineTo(cx + Math.cos(rad) * R, cy + Math.sin(rad) * R);
          c.stroke();
          // Display angle relative to vertical normal (0° at top & bottom, 90° at left & right)
          if (deg % 20 === 0) {
            const normDeg = Math.abs(((deg + 90) % 180) - 90);
            c.fillStyle = '#cbd5e1';
            c.fillText(`${normDeg}°`, cx + Math.cos(rad) * (R - 52), cy + Math.sin(rad) * (R - 52));
          }
        }
        c.fillStyle = '#7dd3fc';
        c.font = 'bold 24px sans-serif';
        c.fillText('空气（n = 1.00）', cx, cy - 195);
        c.fillText('折射介质（点击切换）', cx, cy + 205);
      }).tex;

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.35, 0.14, 48),
        [LabKit3D.matBrass(), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.45 }), LabKit3D.matDarkAnodized()]
      );
      disc.rotation.x = Math.PI / 2;
      disc.position.set(0, CY, -0.18);
      ctx.rootGroup.add(disc);

      // 2. Half-Cylinder Optical Medium Block (bottom half, clickable to cycle water/glass/diamond!)
      const medGrp = new THREE.Group();
      medGrp.position.set(0, CY, 0.22);
      medGrp.userData = { action: 'cycle-medium' };

      const medMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.44,
        roughness: 0.03,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        side: THREE.DoubleSide
      });
      // Semicircle in bottom half (y <= 0): ExtrudeGeometry for crisp flat top interface!
      const semiShape = new THREE.Shape();
      semiShape.moveTo(-1.55, 0);
      semiShape.lineTo(1.55, 0);
      semiShape.absarc(0, 0, 1.55, 0, -Math.PI, true);
      semiShape.closePath();
      const medGeo = new THREE.ExtrudeGeometry(semiShape, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
      medGeo.translate(0, 0, -0.31);
      const medMesh = new THREE.Mesh(medGeo, medMat);
      medGrp.add(medMesh);

      const medEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(medGeo),
        new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
      );
      medGrp.add(medEdges);
      ctx.clickables.push(medGrp);
      ctx.rootGroup.add(medGrp);

      // 3. Draggable Orbiting Laser Emitter Arm
      const laserArm = new THREE.Group();
      laserArm.position.set(0, CY, 0.22);
      laserArm.userData = { action: 'drag-laser' };

      const laserUnit = new THREE.Group();
      laserUnit.position.set(0, 2.55, 0);
      const lHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.82, 20), LabKit3D.matDarkAnodized());
      laserUnit.add(lHousing);
      const lRing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20), LabKit3D.matBrass());
      lRing.position.y = -0.22;
      laserUnit.add(lRing);
      const lNose = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.2, 16), LabKit3D.matChrome());
      lNose.position.y = -0.50;
      laserUnit.add(lNose);
      const lHit = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
      laserUnit.add(lHit);
      laserArm.add(laserUnit);
      ctx.clickables.push(laserArm);
      ctx.rootGroup.add(laserArm);

      const raysGroup = new THREE.Group();
      ctx.rootGroup.add(raysGroup);

      ctx.addLabel(1, '激光器（拖动改变入射角 i）', new THREE.Vector3(-1.8, CY + 2.3, 0.3));
      ctx.addLabel(2, '半圆折射介质（点击切换水/玻璃/金刚石）', new THREE.Vector3(0, CY - 1.45, 0.45));
      ctx.addLabel(3, '折射与反射光路', new THREE.Vector3(1.6, CY - 1.2, 0.3));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        CY, medMat, laserArm, raysGroup,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-laser' ? ctx.getExpObjects().state.incDeg : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.raysGroup) return;
      const s = PhysicsCore.solveRefraction(st);
      o.state = { ...st, solved: s };

      o.medMat.color.setHex(s.medColor);
      o.medMat.opacity = s.medium === 'diamond' ? 0.56 : (s.medium === 'glass' ? 0.48 : 0.40);

      const incRad = (s.incDeg * Math.PI) / 180;
      // If air2med: laser is in upper-left quadrant; if med2air: laser is in lower-left quadrant
      if (s.direction === 'air2med') {
        o.laserArm.rotation.z = incRad;
      } else {
        o.laserArm.rotation.z = Math.PI - incRad;
      }

      const rLbl = 2.75;
      const lx = -Math.sin(incRad) * rLbl;
      const ly = s.direction === 'air2med' ? (o.CY + Math.cos(incRad) * rLbl) : (o.CY - Math.cos(incRad) * rLbl);
      if (ctx.labelAnchors[0]) ctx.labelAnchors[0].pos.set(lx, ly + 0.32, 0.3);

      while (o.raysGroup.children.length) o.raysGroup.remove(o.raysGroup.children[0]);

      const pO = new THREE.Vector3(0, o.CY, 0.22);
      const R = 2.18;
      const ySignIn = s.direction === 'air2med' ? 1 : -1;
      const pIn = new THREE.Vector3(-Math.sin(incRad) * R, o.CY + ySignIn * Math.cos(incRad) * R, 0.22);
      const pRefl = new THREE.Vector3(Math.sin(incRad) * R, o.CY + ySignIn * Math.cos(incRad) * R, 0.22);

      // Incident beam (bright emerald-green laser)
      [makeBeam(pIn, pO, 0x22c55e, 0.032, 0.96, true), makeBeam(pIn, pO, 0x4ade80, 0.08, 0.28, true)].forEach((m) => m && o.raysGroup.add(m));

      // Reflected beam (subtle partial reflection, or blazing bright on TIR!)
      const reflCol = s.isTIR ? 0xfacc15 : 0x4ade80;
      const reflRad = s.isTIR ? 0.036 : 0.022;
      [makeBeam(pO, pRefl, reflCol, reflRad, s.reflIntensity, true), makeBeam(pO, pRefl, reflCol, 0.078, s.reflIntensity * 0.3, true)].forEach((m) => m && o.raysGroup.add(m));

      // Refracted beam (if not TIR)
      if (!s.isTIR && s.refDeg !== null) {
        const refRad = (s.refDeg * Math.PI) / 180;
        const pRefr = new THREE.Vector3(Math.sin(refRad) * R, o.CY - ySignIn * Math.cos(refRad) * R, 0.22);
        [makeBeam(pO, pRefr, 0x38bdf8, 0.032, s.refrIntensity, true), makeBeam(pO, pRefr, 0x7dd3fc, 0.08, s.refrIntensity * 0.28, true)].forEach((m) => m && o.raysGroup.add(m));
      }

      // Incidence center glow dot
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      dot.position.copy(pO);
      o.raysGroup.add(dot);
    },

    animate() {}
  });

  /* ==================== 5. #25 色光的混合 (RGB ADDITIVE STUDIO SPOTLIGHTS) ==================== */
  Physics3DEngine.registerScene('color_mix', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.0, 6.6, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // 1. Large Framed Matte-White Optical Projection Screen (back)
      const scrGrp = new THREE.Group();
      scrGrp.position.set(0, Y, -2.05);
      const sBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 0.72), LabKit3D.matDarkAnodized());
      sBase.position.y = 0.11;
      scrGrp.add(sBase);
      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.65, 0.16), LabKit3D.matGunmetal());
      sFrame.position.y = 2.02;
      sFrame.castShadow = true;
      scrGrp.add(sFrame);

      // Brass trim bezel
      const trimTop = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.08, 0.20), LabKit3D.matBrass());
      trimTop.position.y = 3.85;
      scrGrp.add(trimTop);

      // Live RGB Additive Mixing Canvas!
      const mixTex = LabKit3D.makeCanvasTex(null, 512, 340, () => {});
      const sCanvas = new THREE.Mesh(
        new THREE.PlaneGeometry(5.32, 3.38),
        new THREE.MeshBasicMaterial({ map: mixTex.tex })
      );
      sCanvas.position.set(0, 2.02, 0.09);
      scrGrp.add(sCanvas);

      // Draggable Brass Convergence Slider Bar on top of screen frame
      const convHandle = new THREE.Group();
      convHandle.position.set(0, 3.92, 0.12);
      convHandle.userData = { action: 'drag-overlap' };
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 20), LabKit3D.matBrass());
      knob.rotation.x = Math.PI / 2;
      convHandle.add(knob);
      const kHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), new THREE.MeshBasicMaterial({ visible: false }));
      convHandle.add(kHit);
      ctx.clickables.push(convHandle);
      scrGrp.add(convHandle);
      ctx.rootGroup.add(scrGrp);

      // 2. Three Studio RGB Spotlights (Clickable to toggle ON/OFF!)
      function createSpotlight(x, yBase, z, hexColor, actionName) {
        const grp = new THREE.Group();
        grp.position.set(x, Y, z);
        grp.userData = { action: actionName };
        LabKit3D.addContactShadow(grp, 1.35, 1.35);

        const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.16, 24), LabKit3D.matDarkAnodized());
        standBase.position.y = 0.08;
        grp.add(standBase);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, yBase, 14), LabKit3D.matChrome());
        pole.position.y = 0.16 + yBase / 2;
        grp.add(pole);

        // Aiming head housing (local +Z points toward the target screen when using lookAt!)
        const head = new THREE.Group();
        head.position.y = 0.16 + yBase;
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.82, 22), LabKit3D.matGunmetal());
        barrel.rotation.x = Math.PI / 2;
        barrel.castShadow = true;
        head.add(barrel);
        // Cooling fins along the rear (-Z) of the housing
        for (let f = 0; f < 4; f++) {
          const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.035, 22), LabKit3D.matDarkAnodized());
          fin.rotation.x = Math.PI / 2;
          fin.position.z = -0.26 + f * 0.14;
          head.add(fin);
        }
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 12, 24), LabKit3D.matBrass());
        bezel.position.z = 0.41;
        head.add(bezel);
        const lensMat = new THREE.MeshBasicMaterial({ color: hexColor });
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.26, 22), lensMat);
        lens.position.z = 0.42;
        head.add(lens);

        // Volumetric additive light cone projecting forward (+Z) from lens to screen
        const coneMat = new THREE.MeshBasicMaterial({
          color: hexColor,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        // Unit-height cone: rotation.x = -PI/2 puts apex (+Y) at -Z (lens) and wide base (-Y) at +Z (screen)
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.10, 1.0, 28, 1, true), coneMat);
        cone.rotation.x = -Math.PI / 2;
        cone.position.z = 2.4;
        head.add(cone);

        grp.add(head);

        const hit = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.y = 0.16 + yBase;
        grp.add(hit);
        ctx.clickables.push(grp);
        ctx.rootGroup.add(grp);
        return { grp, head, headPos: new THREE.Vector3(x, Y + 0.16 + yBase, z), lensMat, coneMat, cone };
      }

      const spotR = createSpotlight(-2.55, 1.35, 1.95, 0xff2222, 'toggle-r');
      const spotG = createSpotlight(0.0, 2.05, 2.25, 0x22ff44, 'toggle-g');
      const spotB = createSpotlight(2.55, 1.35, 1.95, 0x2266ff, 'toggle-b');

      ctx.addLabel(1, '红光 R（点击开关）', new THREE.Vector3(-2.55, Y + 2.2, 1.95));
      ctx.addLabel(2, '绿光 G（点击开关）', new THREE.Vector3(0, Y + 2.95, 2.25));
      ctx.addLabel(3, '蓝光 B（点击开关）', new THREE.Vector3(2.55, Y + 2.2, 1.95));
      ctx.addLabel(4, 'RGB 加色混合屏（拖顶部旋钮调重合度）', new THREE.Vector3(0, Y + 4.25, -2.0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, mixTex, convHandle, spotR, spotG, spotB,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-overlap' ? ctx.getExpObjects().state.overlapPct : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.mixTex) return;
      const s = PhysicsCore.solveColorMix(st);
      o.state = { ...st, solved: s };

      // Move top handle horizontally to indicate overlap
      o.convHandle.position.x = ((s.overlapPct - 50) / 50) * 1.9;

      // Exact screen canvas spot centers mapped to 3D world coordinates on the screen plane (z = -1.96)
      const spread = (1 - s.overlapPct / 100) * 112 + 22;
      const canvasToWorld = (cx, cy) => new THREE.Vector3(
        ((cx - 256) / 512) * 5.32,
        o.Y + 2.02 + ((170 - cy) / 340) * 3.38,
        -1.96
      );
      const tR = canvasToWorld(256 - spread * 0.88, 178 + spread * 0.42);
      const tG = canvasToWorld(256, 162 - spread * 0.62);
      const tB = canvasToWorld(256 + spread * 0.88, 178 + spread * 0.42);

      // Aim spotlight heads directly at their matching canvas spot & size each cone to terminate cleanly on screen
      const aimAndLight = (sp, target, pct, r, g, b) => {
        sp.grp.updateMatrixWorld(true);
        sp.head.lookAt(target);
        const dist = sp.headPos.distanceTo(target);
        const coneLen = Math.max(0.5, dist - 0.42);
        sp.cone.scale.set(1, coneLen, 1);
        sp.cone.position.z = 0.42 + coneLen / 2;

        const k = pct / 100;
        sp.lensMat.color.setRGB(Math.max(0.08, r * k), Math.max(0.08, g * k), Math.max(0.08, b * k));
        sp.cone.visible = pct > 2;
        sp.coneMat.opacity = 0.04 + k * 0.22;
      };
      aimAndLight(o.spotR, tR, s.rPct, 1, 0.12, 0.12);
      aimAndLight(o.spotG, tG, s.gPct, 0.12, 1, 0.22);
      aimAndLight(o.spotB, tB, s.bPct, 0.16, 0.42, 1);

      // Draw authentic additive RGB mixing on Canvas using globalCompositeOperation = 'lighter'!
      const c = o.mixTex.ctx;
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#090d14';
      c.fillRect(0, 0, 512, 340);

      c.globalCompositeOperation = 'lighter';
      const rad = 112;
      const drawSpot = (cx, cy, r, g, b, pct) => {
        if (pct <= 1) return;
        const a = pct / 100;
        const grad = c.createRadialGradient(cx, cy, rad * 0.52, cx, cy, rad);
        grad.addColorStop(0, `rgba(${r},${g},${b},${a.toFixed(2)})`);
        grad.addColorStop(0.84, `rgba(${r},${g},${b},${(a * 0.92).toFixed(2)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        c.fillStyle = grad;
        c.beginPath();
        c.arc(cx, cy, rad, 0, Math.PI * 2);
        c.fill();
      };

      drawSpot(256 - spread * 0.88, 178 + spread * 0.42, 255, 0, 0, s.rPct);
      drawSpot(256, 162 - spread * 0.62, 0, 255, 0, s.gPct);
      drawSpot(256 + spread * 0.88, 178 + spread * 0.42, 0, 0, 255, s.bPct);

      c.globalCompositeOperation = 'source-over';
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.font = 'bold 18px sans-serif';
      c.textAlign = 'center';
      c.fillText(`${s.mixName} · RGB(${s.R}, ${s.G}, ${s.B})`, 256, 322);
      o.mixTex.tex.needsUpdate = true;
    },

    animate() {}
  });

  /* ==================== 6. #27 光学仪器原理 (MUSEUM-GRADE CUTAWAY CAMERA / PROJECTOR / MAGNIFIER) ==================== */
  Physics3DEngine.registerScene('optical_instruments', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.8, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const CY = Y + 2.08;

      const track = createOpticalTrack(9.8, 60);
      track.position.set(0, Y, 0);
      ctx.rootGroup.add(track);

      // Shared artwork drawer for scenic photo (camera), letter F slide (projector), and butterfly stamp (magnifier)
      function drawSubjectArt(c, w, h, inst, inverted, isVirtual) {
        c.clearRect(0, 0, w, h);
        c.save();
        c.fillStyle = inst === 'projector' ? '#0b1120' : (inst === 'magnifier' ? '#fdf6e3' : '#10243e');
        c.fillRect(0, 0, w, h);

        if (inverted) {
          c.translate(w / 2, h / 2);
          c.rotate(Math.PI);
          c.translate(-w / 2, -h / 2);
        }

        if (inst === 'camera') {
          // Scenic lighthouse + golden sun + pine tree (super clear upright vs inverted!)
          const sky = c.createLinearGradient(0, 0, 0, h * 0.72);
          sky.addColorStop(0, '#0ea5e9');
          sky.addColorStop(1, '#bae6fd');
          c.fillStyle = sky;
          c.fillRect(10, 10, w - 20, h * 0.68);
          // Sea & green hill
          c.fillStyle = '#0369a1';
          c.fillRect(10, h * 0.72, w - 20, h * 0.22);
          c.fillStyle = '#15803d';
          c.beginPath();
          c.arc(w * 0.35, h * 0.85, w * 0.35, Math.PI, 0);
          c.fill();
          // Golden sun top-right
          c.fillStyle = '#facc15';
          c.beginPath();
          c.arc(w * 0.76, h * 0.24, w * 0.10, 0, Math.PI * 2);
          c.fill();
          // Red & white striped lighthouse
          c.fillStyle = '#f8fafc';
          c.beginPath();
          c.moveTo(w * 0.38, h * 0.74);
          c.lineTo(w * 0.43, h * 0.24);
          c.lineTo(w * 0.55, h * 0.24);
          c.lineTo(w * 0.60, h * 0.74);
          c.closePath();
          c.fill();
          c.fillStyle = '#ef4444';
          c.fillRect(w * 0.42, h * 0.36, w * 0.14, h * 0.09);
          c.fillRect(w * 0.40, h * 0.54, w * 0.18, h * 0.09);
          // Lighthouse lantern cap
          c.fillStyle = '#1e293b';
          c.beginPath();
          c.moveTo(w * 0.41, h * 0.24);
          c.lineTo(w * 0.49, h * 0.13);
          c.lineTo(w * 0.57, h * 0.24);
          c.closePath();
          c.fill();
          // Glowing beacon
          c.fillStyle = '#fef08a';
          c.beginPath();
          c.arc(w * 0.49, h * 0.24, w * 0.04, 0, Math.PI * 2);
          c.fill();
        } else if (inst === 'projector') {
          // Bright illuminated slide with asymmetric bold letter "F" + top star
          c.strokeStyle = '#38bdf8';
          c.lineWidth = 8;
          c.strokeRect(14, 14, w - 28, h - 28);
          c.fillStyle = '#f8fafc';
          c.font = `bold ${Math.round(h * 0.62)}px sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('F', w * 0.48, h * 0.54);
          // Top-right amber star to show both vertical & horizontal inversion!
          c.fillStyle = '#facc15';
          c.beginPath();
          c.arc(w * 0.76, h * 0.26, w * 0.08, 0, Math.PI * 2);
          c.fill();
        } else {
          // Vintage botanical butterfly postage stamp
          c.strokeStyle = '#b45309';
          c.lineWidth = 6;
          c.setLineDash([10, 6]);
          c.strokeRect(14, 14, w - 28, h - 28);
          c.setLineDash([]);
          c.fillStyle = '#0f766e';
          c.font = `bold ${Math.round(h * 0.11)}px monospace`;
          c.textAlign = 'center';
          c.fillText('POST · 80分', w / 2, h * 0.18);
          // Butterfly wings
          c.fillStyle = '#f59e0b';
          c.beginPath(); c.ellipse(w * 0.36, h * 0.46, w * 0.18, h * 0.14, -0.35, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.ellipse(w * 0.64, h * 0.46, w * 0.18, h * 0.14, 0.35, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ea580c';
          c.beginPath(); c.ellipse(w * 0.39, h * 0.64, w * 0.13, h * 0.11, 0.3, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.ellipse(w * 0.61, h * 0.64, w * 0.13, h * 0.11, -0.3, 0, Math.PI * 2); c.fill();
          // Body & antennae
          c.fillStyle = '#1e293b';
          c.fillRect(w * 0.48, h * 0.36, w * 0.04, h * 0.36);
          c.fillStyle = '#fef08a';
          c.beginPath(); c.arc(w * 0.34, h * 0.44, w * 0.05, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(w * 0.66, h * 0.44, w * 0.05, 0, Math.PI * 2); c.fill();
        }
        if (isVirtual) {
          c.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          c.lineWidth = 10;
          c.strokeRect(5, 5, w - 10, h - 10);
        }
        c.restore();
      }

      // 1. Center Biconvex Crystal Lens Assembly (shared optical center O at x=0, y=CY)
      const lensGrp = new THREE.Group();
      lensGrp.position.set(0, CY, 0);
      const glassLens = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 32, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0xdff8ff,
          transparent: true,
          opacity: 0.46,
          roughness: 0.02,
          metalness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          reflectivity: 1.0
        })
      );
      glassLens.scale.set(0.24, 1.0, 1.0);
      lensGrp.add(glassLens);

      const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.072, 16, 44), LabKit3D.matBrass());
      lensRim.rotation.y = Math.PI / 2;
      lensGrp.add(lensRim);

      // Stepped chrome & anodized optical mount collar around lens
      const mountRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.24, 36, 1, true), LabKit3D.matDarkAnodized());
      mountRing.rotation.z = Math.PI / 2;
      lensGrp.add(mountRing);

      const lensStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 1.02, 16), LabKit3D.matChrome());
      lensStem.position.y = -1.35;
      lensGrp.add(lensStem);
      const lensFoot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 1.02), LabKit3D.matGunmetal());
      lensFoot.position.y = -1.84;
      lensGrp.add(lensFoot);
      ctx.rootGroup.add(lensGrp);

      // 2A. VINTAGE CUTAWAY SLR CAMERA RIG (visible in 'camera' mode)
      const cameraRig = new THREE.Group();
      cameraRig.position.set(0, CY, 0);
      cameraRig.userData = { action: 'toggle-cutaway' };

      // Telescoping multi-ring lens barrel (extends forward to -x and connects to body at +x)
      const camBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.72, 32, 1, true), LabKit3D.matDarkAnodized());
      camBarrel.rotation.z = Math.PI / 2;
      camBarrel.position.x = 0.05;
      cameraRig.add(camBarrel);
      // Knurled brass focus ring
      const focusRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.055, 12, 36), LabKit3D.matBrass());
      focusRing.rotation.y = Math.PI / 2;
      focusRing.position.x = -0.18;
      cameraRig.add(focusRing);

      // Camera cutaway shell (back wall + top chrome deck + pentaprism hump + shutter dials)
      const camShellMat = new THREE.MeshPhysicalMaterial({
        color: 0x1a222d,
        metalness: 0.42,
        roughness: 0.48,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide
      });
      const camBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.72, 2.35), camShellMat);
      camBody.position.set(1.22, 0, 0);
      cameraRig.add(camBody);
      const camEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.75, 1.72, 2.35)),
        new THREE.LineBasicMaterial({ color: 0xe2be76, transparent: true, opacity: 0.75 })
      );
      camEdges.position.copy(camBody.position);
      cameraRig.add(camEdges);

      // Brushed silver chrome top plate + pentaprism viewfinder hump
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 2.38), LabKit3D.matChrome());
      topPlate.position.set(1.22, 0.96, 0);
      topPlate.castShadow = true;
      cameraRig.add(topPlate);
      const prismHump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 0.48, 4), LabKit3D.matDarkAnodized());
      prismHump.rotation.y = Math.PI / 4;
      prismHump.position.set(1.18, 1.28, 0);
      cameraRig.add(prismHump);
      // Brass shutter release button & speed dial
      const shutterDial = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 20), LabKit3D.matBrass());
      shutterDial.position.set(1.20, 1.15, 0.78);
      cameraRig.add(shutterDial);
      const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16), LabKit3D.matChrome());
      shutterBtn.position.set(1.20, 1.24, 0.78);
      cameraRig.add(shutterBtn);
      const rewindCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.14, 20), LabKit3D.matChrome());
      rewindCrank.position.set(1.20, 1.14, -0.82);
      cameraRig.add(rewindCrank);
      // Glowing red tally LED
      const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      camLed.position.set(0.36, 0.68, 0.92);
      cameraRig.add(camLed);

      const camHit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 2.5), new THREE.MeshBasicMaterial({ visible: false }));
      camHit.position.set(1.22, 0.15, 0);
      cameraRig.add(camHit);
      ctx.clickables.push(cameraRig);
      ctx.rootGroup.add(cameraRig);

      // 2B. PRECISION VINTAGE SLIDE PROJECTOR RIG (visible in 'projector' mode)
      const projectorRig = new THREE.Group();
      projectorRig.position.set(0, CY, 0);
      projectorRig.userData = { action: 'toggle-cutaway' };

      const projShellMat = new THREE.MeshPhysicalMaterial({
        color: 0x263240,
        metalness: 0.55,
        roughness: 0.38,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      });
      const projBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.75, 2.05), projShellMat);
      projBody.position.set(-1.45, 0, 0);
      projectorRig.add(projBody);
      const projEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.35, 1.75, 2.05)),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
      );
      projEdges.position.copy(projBody.position);
      projectorRig.add(projEdges);

      // Top cooling louvers + chrome carrying handle
      for (let f = 0; f < 6; f++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.72), LabKit3D.matDarkAnodized());
        louver.position.set(-2.2 + f * 0.28, 0.90, 0);
        projectorRig.add(louver);
      }
      const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 12), LabKit3D.matChrome());
      handleBar.rotation.z = Math.PI / 2;
      handleBar.position.set(-1.45, 1.22, 0);
      projectorRig.add(handleBar);
      [-0.52, 0.52].forEach((hx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 10), LabKit3D.matBrass());
        post.position.set(-1.45 + hx, 1.05, 0);
        projectorRig.add(post);
      });

      // Rear parabolic halogen condenser lamp + glowing bulb
      const reflPts = [
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(0.28, 0.08),
        new THREE.Vector2(0.48, 0.25),
        new THREE.Vector2(0.58, 0.48)
      ];
      const reflector = new THREE.Mesh(new THREE.LatheGeometry(reflPts, 24), LabKit3D.matChrome());
      reflector.rotation.z = -Math.PI / 2;
      reflector.position.set(-2.52, 0, 0);
      projectorRig.add(reflector);
      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      lampBulb.position.set(-2.22, 0, 0);
      projectorRig.add(lampBulb);
      const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: LabKit3D.getGlowSpriteTexture(),
        color: 0xffd166,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      lampGlow.position.set(-2.22, 0, 0);
      lampGlow.scale.set(1.35, 1.35, 1);
      projectorRig.add(lampGlow);

      // Animated spinning cooling fan on side of projector
      const projFan = new THREE.Group();
      projFan.position.set(-1.85, -0.15, 1.04);
      const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.06, 14), LabKit3D.matBrass());
      fanHub.rotation.x = Math.PI / 2;
      projFan.add(fanHub);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.02), LabKit3D.matChrome());
        const ang = (b * Math.PI * 2) / 5;
        blade.position.set(Math.cos(ang) * 0.18, Math.sin(ang) * 0.18, 0);
        blade.rotation.z = ang;
        projFan.add(blade);
      }
      projectorRig.add(projFan);

      // Brass projection lens barrel extending right (+x)
      const projLensTube = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.76, 0.65, 28, 1, true), LabKit3D.matBrass());
      projLensTube.rotation.z = Math.PI / 2;
      projLensTube.position.x = 0.08;
      projectorRig.add(projLensTube);

      const projHit = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.0, 2.2), new THREE.MeshBasicMaterial({ visible: false }));
      projHit.position.set(-1.45, 0, 0);
      projectorRig.add(projHit);
      ctx.clickables.push(projectorRig);
      ctx.rootGroup.add(projectorRig);

      // 2C. ARTISAN BRASS & WALNUT HAND MAGNIFIER RIG + OBSERVER EYE (visible in 'magnifier' mode)
      const magnifierRig = new THREE.Group();
      magnifierRig.position.set(0, CY, 0);

      // Turned walnut wood ergonomic handle (LatheGeometry!)
      const hPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.11, 0.04),
        new THREE.Vector2(0.15, 0.25),
        new THREE.Vector2(0.13, 0.75),
        new THREE.Vector2(0.10, 1.25),
        new THREE.Vector2(0.12, 1.48),
        new THREE.Vector2(0.0, 1.48)
      ];
      const walnutMat = new THREE.MeshStandardMaterial({ color: 0x5c3618, roughness: 0.42, metalness: 0.08 });
      const handleMesh = new THREE.Mesh(new THREE.LatheGeometry(hPts, 24), walnutMat);
      handleMesh.position.set(0, -2.42, 0.15);
      handleMesh.rotation.x = -0.14;
      handleMesh.castShadow = true;
      magnifierRig.add(handleMesh);

      // Brass ferrule collar + pommel cap
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 20), LabKit3D.matBrass());
      ferrule.position.set(0, -0.96, 0.02);
      magnifierRig.add(ferrule);
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), LabKit3D.matBrass());
      pommel.position.set(0, -2.44, 0.17);
      magnifierRig.add(pommel);

      // Stylized 3D Observer Eye on the right side (x = +2.65) looking left through the magnifier!
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(2.75, 0, 0);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.12, clearcoat: 0.8 }));
      eyeGrp.add(sclera);
      const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2 }));
      iris.rotation.z = Math.PI / 2;
      iris.position.x = -0.33;
      eyeGrp.add(iris);
      const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 16), new THREE.MeshBasicMaterial({ color: 0x090d14 }));
      pupil.rotation.z = Math.PI / 2;
      pupil.position.x = -0.34;
      eyeGrp.add(pupil);
      magnifierRig.add(eyeGrp);
      ctx.rootGroup.add(magnifierRig);

      // 3. Draggable Target Object Carriage (Left: Framed Art Card / Slide / Stamp!)
      const objGrp = new THREE.Group();
      objGrp.position.set(-2.8, Y + 0.24, 0);
      objGrp.userData = { action: 'drag-focus' };

      const objCarriage = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 1.02), LabKit3D.matGunmetal());
      objCarriage.position.y = 0.11;
      objCarriage.castShadow = true;
      objGrp.add(objCarriage);
      const objKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.20, 14), LabKit3D.matBrass());
      objKnob.rotation.x = Math.PI / 2;
      objKnob.position.set(0, 0.11, 0.58);
      objGrp.add(objKnob);
      const objPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.15, 14), LabKit3D.matChrome());
      objPole.position.y = 0.72;
      objGrp.add(objPole);

      // Framed subject card (centered vertically above optical axis CY so base sits on optical axis!)
      const objTex = LabKit3D.makeCanvasTex(null, 256, 256, () => {});
      const objCardPivot = new THREE.Group();
      objCardPivot.position.y = CY - (Y + 0.24);
      const objFrame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.0, 1.0), LabKit3D.matBrass());
      objFrame.position.y = 0.50;
      objCardPivot.add(objFrame);
      const objFaceR = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshBasicMaterial({ map: objTex.tex }));
      objFaceR.rotation.y = Math.PI / 2;
      objFaceR.position.set(0.052, 0.50, 0);
      objCardPivot.add(objFaceR);
      const objFaceL = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), new THREE.MeshBasicMaterial({ map: objTex.tex }));
      objFaceL.rotation.y = -Math.PI / 2;
      objFaceL.position.set(-0.052, 0.50, 0);
      objCardPivot.add(objFaceL);
      objGrp.add(objCardPivot);

      const objHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.5, 1.25), new THREE.MeshBasicMaterial({ visible: false }));
      objHit.position.y = 1.35;
      objGrp.add(objHit);
      ctx.clickables.push(objGrp);
      ctx.rootGroup.add(objGrp);

      // 4. Live Image Plane / Sensor / Cinema Screen / Floating Virtual Stamp (positioned at exact v!)
      const imgTex = LabKit3D.makeCanvasTex(null, 256, 256, () => {});
      const imgGrp = new THREE.Group();
      imgGrp.position.set(1.5, CY, 0);

      const imgMat = new THREE.MeshBasicMaterial({ map: imgTex.tex, transparent: true, opacity: 0.96, side: THREE.DoubleSide });
      const imgFace = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), imgMat);
      imgFace.rotation.y = -Math.PI / 2;
      imgFace.position.set(-0.04, 0.50, 0);
      imgGrp.add(imgFace);

      // Golden CMOS / Cinema Screen Frame (shown for real images; hidden for virtual image)
      const screenBacking = new THREE.Group();
      const scrOuter = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.35, 2.45), LabKit3D.matDarkAnodized());
      const scrTrim = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.12, 2.35, 2.45)),
        new THREE.LineBasicMaterial({ color: 0x38bdf8 })
      );
      const scrMatte = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 2.16), new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide }));
      scrMatte.rotation.y = -Math.PI / 2;
      scrMatte.position.x = -0.06;
      const scrPole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.92, 14), LabKit3D.matChrome());
      scrPole.position.y = -1.48;
      screenBacking.add(scrOuter, scrTrim, scrMatte, scrPole);
      ctx.rootGroup.add(screenBacking);
      ctx.rootGroup.add(imgGrp);

      // Focal markers F and 2F + Principal Optical Axis
      const axisLine = makeDashedLine(new THREE.Vector3(-4.65, CY, 0), new THREE.Vector3(4.65, CY, 0), 0x94a3b8, 0.14, 0.10);
      ctx.rootGroup.add(axisLine);

      const focalGroup = new THREE.Group();
      ctx.rootGroup.add(focalGroup);
      const raysGroup = new THREE.Group();
      ctx.rootGroup.add(raysGroup);

      ctx.addLabel(1, '被摄物体 / 投影片（左右拖动调物距 u）', new THREE.Vector3(-2.8, CY + 1.35, 0));
      ctx.addLabel(2, '凸透镜光学仪器（点击外壳切剖面）', new THREE.Vector3(0, CY + 1.55, 0));
      ctx.addLabel(3, '实像 / 虚像成像面', new THREE.Vector3(1.5, CY + 1.35, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, CY, cameraRig, camShellMat, projectorRig, projShellMat, projFan, magnifierRig,
        objGrp, objCardPivot, objTex, imgGrp, imgMat, imgTex, screenBacking,
        focalGroup, raysGroup, drawSubjectArt,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-focus' ? ctx.getExpObjects().state.objDistCm : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.raysGroup) return;
      const s = PhysicsCore.solveOpticalInstruments(st);
      o.state = { ...st, solved: s };

      // Exact uniform scaleCm per instrument so u, v, F, 2F NEVER clamp or break ray geometry!
      const scaleCm = s.inst === 'magnifier' ? 0.095 : 0.084;
      const objH = s.inst === 'camera' ? 0.90 : (s.inst === 'projector' ? 0.44 : 0.42);
      const uX = -s.objDistCm * scaleCm;
      const vX = s.imgDistCm * scaleCm;
      const fX = s.focalCm * scaleCm;

      // Toggle instrument-specific museum-grade 3D rigs
      o.cameraRig.visible = s.inst === 'camera';
      o.projectorRig.visible = s.inst === 'projector';
      o.magnifierRig.visible = s.inst === 'magnifier';
      o.camShellMat.opacity = s.cutaway ? 0.18 : 0.92;
      o.projShellMat.opacity = s.cutaway ? 0.18 : 0.92;

      // Position & scale object card cleanly
      o.objGrp.position.x = uX;
      o.objCardPivot.scale.set(1, objH, objH);
      // In projector mode, insert the slide UPSIDE DOWN so the projected image on screen is UPRIGHT!
      const objDrawInverted = s.inst === 'projector';
      o.drawSubjectArt(o.objTex.ctx, 256, 256, s.inst, objDrawInverted, false);
      o.objTex.tex.needsUpdate = true;

      // Render live image texture (inverted relative to object when real, upright when virtual!)
      const imgDrawInverted = s.isInverted ? !objDrawInverted : objDrawInverted;
      o.drawSubjectArt(o.imgTex.ctx, 256, 256, s.inst, imgDrawInverted, s.isVirtual);
      o.imgTex.tex.needsUpdate = true;

      // Position & scale image plane strictly by thin-lens magnification M = |v| / u
      const imgH = objH * s.mag;
      o.imgGrp.position.set(vX, o.CY, 0);
      o.imgGrp.scale.set(1, s.isInverted ? -imgH : imgH, imgH);
      o.imgMat.opacity = s.isVirtual ? 0.62 : 0.98;

      // Position CMOS sensor / cinema projection screen at exact vX for real images
      o.screenBacking.visible = !s.isVirtual;
      if (!s.isVirtual) {
        const scrScale = s.inst === 'camera' ? 0.62 : 1.08;
        o.screenBacking.position.set(vX + 0.08, o.CY, 0);
        o.screenBacking.scale.set(1, scrScale, scrScale);
      }

      // Dynamic 3D labels
      if (ctx.labelAnchors[0]) {
        ctx.labelAnchors[0].pos.set(uX, o.CY + objH + 0.42, 0);
      }
      if (ctx.labelAnchors[2]) {
        ctx.labelAnchors[2].pos.set(vX, o.CY + (s.isVirtual ? imgH + 0.35 : 1.38), 0);
      }

      // Glowing F and 2F markers along optical axis
      while (o.focalGroup.children.length) o.focalGroup.remove(o.focalGroup.children[0]);
      [-2 * fX, -fX, fX, 2 * fX].forEach((px, idx) => {
        if (Math.abs(px) > 4.6) return;
        const isF = idx === 1 || idx === 2;
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(isF ? 0.09 : 0.068, 14, 14),
          new THREE.MeshBasicMaterial({ color: isF ? 0xfacc15 : 0x38bdf8 })
        );
        bead.position.set(px, o.CY, 0);
        o.focalGroup.add(bead);
      });

      // Draw 3 mathematically exact principal optical rays (ZERO clamping distortion!)
      while (o.raysGroup.children.length) o.raysGroup.remove(o.raysGroup.children[0]);
      const pObjTip = new THREE.Vector3(uX, o.CY + objH, 0);
      const pLensTop = new THREE.Vector3(0, o.CY + objH, 0);
      const pLensCenter = new THREE.Vector3(0, o.CY, 0);
      const pImgTip = new THREE.Vector3(vX, o.CY + (s.isInverted ? -imgH : imgH), 0);

      // Ray 1 (Amber): Parallel to principal axis -> refracts through right focus +F
      [makeBeam(pObjTip, pLensTop, 0xfbbf24, 0.022, 0.92, true), makeBeam(pObjTip, pLensTop, 0xfbbf24, 0.055, 0.22, true)].forEach((m) => m && o.raysGroup.add(m));

      if (!s.isVirtual) {
        // Real image: Ray 1 goes from pLensTop -> pImgTip (passes strictly through +F!)
        [makeBeam(pLensTop, pImgTip, 0xfbbf24, 0.022, 0.92, true), makeBeam(pLensTop, pImgTip, 0xfbbf24, 0.055, 0.22, true)].forEach((m) => m && o.raysGroup.add(m));
        // Ray 2 (Cyan): Straight through optical center O -> pImgTip
        [makeBeam(pObjTip, pImgTip, 0x38bdf8, 0.022, 0.92, true), makeBeam(pObjTip, pImgTip, 0x38bdf8, 0.055, 0.22, true)].forEach((m) => m && o.raysGroup.add(m));
        // Ray 3 (Rose): Through left focus -F -> hits lens at y = CY - imgH -> exits parallel to axis -> pImgTip!
        const pLensBot = new THREE.Vector3(0, o.CY - imgH, 0);
        [makeBeam(pObjTip, pLensBot, 0xf472b6, 0.018, 0.78, true), makeBeam(pLensBot, pImgTip, 0xf472b6, 0.018, 0.78, true)].forEach((m) => m && o.raysGroup.add(m));
      } else {
        // Magnifier virtual image: real rays diverge toward observer eye on right; dashed backward extensions meet at pImgTip!
        const pRightF = new THREE.Vector3(fX, o.CY, 0);
        const dir1 = new THREE.Vector3().subVectors(pRightF, pLensTop).normalize();
        const dir2 = new THREE.Vector3().subVectors(pLensCenter, pObjTip).normalize();
        const r1End = pLensTop.clone().addScaledVector(dir1, 2.7);
        const r2End = pLensCenter.clone().addScaledVector(dir2, 2.7);
        [makeBeam(pLensTop, r1End, 0xfbbf24, 0.022, 0.88, true), makeBeam(pObjTip, r2End, 0x38bdf8, 0.022, 0.88, true)].forEach((m) => m && o.raysGroup.add(m));
        o.raysGroup.add(makeDashedLine(pLensTop, pImgTip, 0xfbbf24, 0.12, 0.08));
        o.raysGroup.add(makeDashedLine(pLensCenter, pImgTip, 0x38bdf8, 0.12, 0.08));
      }
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (o.projFan && o.projectorRig && o.projectorRig.visible) {
        o.projFan.rotation.z -= dt * 7.5;
      }
    }
  });
})();
