/* ==================== BATCH 4: 6 CORE MECHANICS & THERMAL 3D SCENES (V2.0 MUSEUM EDITION) ==================== */
/* Registers #35 Molecules, #53 Gravity, #57 Inertia, #77 Rollercoaster, #78 Lever, #79 Pulley */
(function () {
  if (!window.Physics3DEngine || !window.LabKit3D) return;

  function makeArrow3D(len, color, radius = 0.05) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color });
    const shaftLen = Math.max(0.14, len - 0.3);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 10), mat);
    shaft.position.y = shaftLen / 2;
    g.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.5, 0.3, 12), mat);
    head.position.y = shaftLen + 0.15;
    g.add(head);
    return g;
  }

  function makeHelixSpring(turns, radius, height, tubeR, color) {
    const pts = [];
    const steps = turns * 14;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, -t * height, Math.sin(a) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.Mesh(
      new THREE.TubeGeometry(curve, steps, tubeR, 8, false),
      new THREE.MeshStandardMaterial({ color: color || 0xdde4ec, metalness: 0.9, roughness: 0.18 })
    );
  }

  function makeSlottedWeightMesh(color, radius = 0.28, height = 0.22) {
    const pts = [
      new THREE.Vector2(0.02, 0),
      new THREE.Vector2(radius, 0),
      new THREE.Vector2(radius, height * 0.88),
      new THREE.Vector2(radius * 0.88, height),
      new THREE.Vector2(0.05, height)
    ];
    const geo = new THREE.LatheGeometry(pts, 24);
    const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.84, roughness: 0.24 });
    return new THREE.Mesh(geo, mat);
  }

  function createCanvasDisplay(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    return { canvas, c, tex };
  }

  /* ==================== 1. #35 分子热运动 (THERMAL MOTION & DIFFUSION LAB) ==================== */
  Physics3DEngine.registerScene('molecules', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.6, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      LabKit3D.addContactShadow(ctx.rootGroup, 5.2, 4.4, Y + 0.01);

      // 1. Precision Cast-Iron & Brass Heating Base with Cooling Fins & LED Screen
      const heaterGrp = new THREE.Group();
      heaterGrp.position.set(-0.4, Y, 0);
      const baseBody = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.62, 36), LabKit3D.matDarkAnodized());
      baseBody.position.y = 0.31;
      baseBody.castShadow = true;
      baseBody.receiveShadow = true;
      heaterGrp.add(baseBody);

      // Brass trim flange & 8 cooling fins
      const baseFlange = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.055, 12, 40), LabKit3D.matBrass());
      baseFlange.rotation.x = Math.PI / 2;
      baseFlange.position.y = 0.08;
      heaterGrp.add(baseFlange);

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.24), LabKit3D.matGunmetal());
        fin.position.set(Math.cos(a) * 1.84, 0.32, Math.sin(a) * 1.84);
        fin.rotation.y = -a;
        heaterGrp.add(fin);
      }

      // Glowing ceramic hotplate top ring
      const plateMat = new THREE.MeshStandardMaterial({
        color: 0x3b2722, emissive: 0xff4500, emissiveIntensity: 0.12, roughness: 0.38, metalness: 0.35
      });
      const hotplate = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.12, 32), plateMat);
      hotplate.position.y = 0.68;
      heaterGrp.add(hotplate);

      const coilGlowMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.2 });
      const coilRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.055, 10, 36), coilGlowMat);
      coilRing.rotation.x = Math.PI / 2;
      coilRing.position.y = 0.745;
      heaterGrp.add(coilRing);

      // Front Digital LED Temperature Console
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.56, 0.58), LabKit3D.matGunmetal());
      consoleBox.position.set(0, 0.3, 1.82);
      consoleBox.rotation.x = -0.22;
      heaterGrp.add(consoleBox);

      const ledDisp = createCanvasDisplay(256, 96);
      const ledScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.38, 0.44),
        new THREE.MeshBasicMaterial({ map: ledDisp.tex })
      );
      ledScreen.position.set(0, 0.33, 2.12);
      ledScreen.rotation.x = -0.22;
      heaterGrp.add(ledScreen);

      // Draggable 3D Brass Temperature Rotary Knob
      const knobGrp = new THREE.Group();
      knobGrp.position.set(1.35, 0.34, 1.45);
      knobGrp.rotation.x = Math.PI / 2 - 0.25;
      knobGrp.userData = { action: 'drag-temp' };
      const knobCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.28, 24), LabKit3D.matBrass());
      knobGrp.add(knobCyl);
      const knobPtr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.14), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      knobPtr.position.set(0, 0.02, -0.18);
      knobGrp.add(knobPtr);
      const knobHit = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      knobGrp.add(knobHit);
      ctx.clickables.push(knobGrp);
      heaterGrp.add(knobGrp);
      ctx.rootGroup.add(heaterGrp);

      // 2. LatheGeometry Borosilicate Glass Beaker (High-clarity MeshPhysicalMaterial)
      const beakerY = Y + 0.75;
      const beakerPts = [
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(1.26, 0),
        new THREE.Vector2(1.30, 0.14),
        new THREE.Vector2(1.30, 2.78),
        new THREE.Vector2(1.42, 2.95),
        new THREE.Vector2(1.36, 2.98),
        new THREE.Vector2(1.24, 2.80),
        new THREE.Vector2(1.24, 0.10),
        new THREE.Vector2(0.02, 0.10)
      ];
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f7ff, transparent: true, opacity: 0.24,
        roughness: 0.04, metalness: 0.05, clearcoat: 1.0, side: THREE.DoubleSide
      });
      const beaker = new THREE.Mesh(new THREE.LatheGeometry(beakerPts, 40), glassMat);
      beaker.position.set(-0.4, beakerY, 0);
      ctx.rootGroup.add(beaker);

      // Graduated ml scale markings on beaker front
      const scaleDisp = createCanvasDisplay(128, 256);
      scaleDisp.c.clearRect(0, 0, 128, 256);
      scaleDisp.c.strokeStyle = 'rgba(255,255,255,0.85)';
      scaleDisp.c.fillStyle = 'rgba(255,255,255,0.9)';
      scaleDisp.c.font = 'bold 18px monospace';
      for (let i = 1; i <= 5; i++) {
        const yy = 235 - i * 40;
        scaleDisp.c.lineWidth = 3;
        scaleDisp.c.beginPath();
        scaleDisp.c.moveTo(18, yy);
        scaleDisp.c.lineTo(54, yy);
        scaleDisp.c.stroke();
        scaleDisp.c.fillText(`${i * 100}mL`, 60, yy + 6);
      }
      scaleDisp.tex.needsUpdate = true;
      const scaleLabel = new THREE.Mesh(
        new THREE.CylinderGeometry(1.315, 1.315, 2.2, 24, 1, true, -0.45, 0.9),
        new THREE.MeshBasicMaterial({ map: scaleDisp.tex, transparent: true, side: THREE.DoubleSide })
      );
      scaleLabel.position.set(-0.4, beakerY + 1.35, 0);
      ctx.rootGroup.add(scaleLabel);

      // Liquid medium inside beaker
      const liqMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.22, roughness: 0.1, clearcoat: 0.6
      });
      const liqMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 2.35, 32), liqMat);
      liqMesh.position.set(-0.4, beakerY + 1.28, 0);
      ctx.rootGroup.add(liqMesh);

      // 3. Clickable LatheGeometry Glass Pipette Dropper on Brass Stand
      const standPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 14), LabKit3D.matChrome());
      standPost.position.set(1.9, Y + 2.3, -0.5);
      ctx.rootGroup.add(standPost);
      const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 1.0), LabKit3D.matDarkAnodized());
      standBase.position.set(1.9, Y + 0.08, -0.5);
      ctx.rootGroup.add(standBase);
      const clampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 10), LabKit3D.matBrass());
      clampArm.rotation.z = Math.PI / 2;
      clampArm.position.set(0.75, beakerY + 3.55, -0.25);
      ctx.rootGroup.add(clampArm);

      const dropperGrp = new THREE.Group();
      dropperGrp.position.set(-0.4, beakerY + 3.55, 0);
      dropperGrp.userData = { action: 'drop-ink' };
      const pipPts = [
        new THREE.Vector2(0.015, -0.68),
        new THREE.Vector2(0.035, -0.45),
        new THREE.Vector2(0.095, -0.15),
        new THREE.Vector2(0.095, 0.35),
        new THREE.Vector2(0.13, 0.38)
      ];
      const pipGlass = new THREE.Mesh(new THREE.LatheGeometry(pipPts, 18), glassMat);
      dropperGrp.add(pipGlass);
      const pipBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 14),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 })
      );
      pipBulb.scale.set(0.9, 1.35, 0.9);
      pipBulb.position.y = 0.56;
      dropperGrp.add(pipBulb);
      const pipHit = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      dropperGrp.add(pipHit);
      ctx.clickables.push(dropperGrp);
      ctx.rootGroup.add(dropperGrp);

      // 4. 96 Real-Time 3D Brownian Molecules (60 solvent + 36 glowing magenta dye molecules)
      const particles = [];
      const solvGeo = new THREE.SphereGeometry(0.055, 10, 10);
      const solvMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.2 });
      const dyeGeo = new THREE.SphereGeometry(0.072, 12, 12);
      const dyeMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.72, roughness: 0.15 });

      for (let i = 0; i < 96; i++) {
        const isDye = i >= 60;
        const m = new THREE.Mesh(isDye ? dyeGeo : solvGeo, isDye ? dyeMat : solvMat);
        const r = isDye ? Math.random() * 0.28 : Math.sqrt(Math.random()) * 1.08;
        const a = Math.random() * Math.PI * 2;
        const py = isDye ? (beakerY + 2.0 + (Math.random() - 0.5) * 0.25) : (beakerY + 0.25 + Math.random() * 2.05);
        m.position.set(-0.4 + Math.cos(a) * r, py, Math.sin(a) * r);
        ctx.rootGroup.add(m);
        particles.push({
          mesh: m,
          isDye,
          vx: (Math.random() - 0.5) * 2.0,
          vy: (Math.random() - 0.5) * 2.0,
          vz: (Math.random() - 0.5) * 2.0
        });
      }

      // 5. Floating Translucent 3D Ice Cubes (visible when water & tempC <= 12°C!)
      const iceCubes = [];
      const iceGeo = new THREE.BoxGeometry(0.36, 0.28, 0.36);
      const iceMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f7ff, emissive: 0x38bdf8, emissiveIntensity: 0.18,
        transparent: true, opacity: 0.72, roughness: 0.08, clearcoat: 1.0
      });
      [
        [-0.75, 0.35, 0.25], [-0.15, -0.42, -0.35], [0.18, 0.28, 0.55], [-0.62, -0.32, 0.12]
      ].forEach(([ix, iz, rot], idx) => {
        const cube = new THREE.Mesh(iceGeo, iceMat);
        cube.position.set(ix, beakerY + 2.34, iz);
        cube.rotation.set(rot, idx * 0.9, -rot * 0.6);
        cube.visible = false;
        ctx.rootGroup.add(cube);
        iceCubes.push({ mesh: cube, baseY: beakerY + 2.34, phase: idx * 1.5 });
      });

      // 6. Rising Steam Wisps (visible at high temperature)
      const steam = [];
      const steamGeo = new THREE.SphereGeometry(0.14, 10, 10);
      const steamMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.28 });
      for (let i = 0; i < 14; i++) {
        const s = new THREE.Mesh(steamGeo, steamMat);
        s.visible = false;
        ctx.rootGroup.add(s);
        steam.push({ mesh: s, phase: i / 14, ox: (Math.random() - 0.5) * 1.1, oz: (Math.random() - 0.5) * 1.1 });
      }

      // Thermometer mounted into beaker
      const thermStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.1, 12), glassMat);
      thermStem.position.set(-1.15, beakerY + 1.85, 0.35);
      ctx.rootGroup.add(thermStem);
      const mercMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.4 });
      const mercCol = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.0, 10), mercMat);
      mercCol.position.set(-1.15, beakerY + 0.9, 0.35);
      ctx.rootGroup.add(mercCol);
      const mercBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), mercMat);
      mercBulb.position.set(-1.15, beakerY + 0.34, 0.35);
      ctx.rootGroup.add(mercBulb);

      ctx.addLabel(1, '点击红色滴管滴入品红/墨水', new THREE.Vector3(-0.4, beakerY + 4.35, 0));
      ctx.addLabel(2, '微观分子热运动与扩散', new THREE.Vector3(-0.4, beakerY + 1.65, 1.25));
      ctx.addLabel(3, '拖转黄铜温控旋钮调节温度', new THREE.Vector3(1.1, Y + 0.72, 1.55));
      ctx.rebuildLabelDOM();

      function resetInkCluster() {
        particles.forEach((p) => {
          if (!p.isDye) return;
          const r = Math.random() * 0.24;
          const a = Math.random() * Math.PI * 2;
          p.mesh.position.set(-0.4 + Math.cos(a) * r, beakerY + 2.15 + (Math.random() - 0.5) * 0.2, Math.sin(a) * r);
        });
      }

      ctx.setExpObjects({
        beakerY, plateMat, coilGlowMat, ledDisp, knobGrp, liqMesh, liqMat,
        particles, iceCubes, steam, mercCol, dropperGrp, resetInkCluster,
        lastResetNonce: 0,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-temp' ? (ctx.getExpObjects().state.tempC ?? 25) : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.ledDisp) return;
      const s = PhysicsCore.solveMolecules(st);
      o.state = { ...st, solved: s };

      if (st.resetNonce && st.resetNonce !== o.lastResetNonce) {
        o.lastResetNonce = st.resetNonce;
        o.resetInkCluster();
      }

      const tNorm = s.tempC / 100;
      const isIcy = s.tempC <= 12;
      o.plateMat.emissive.setHex(isIcy ? 0x0ea5e9 : 0xff4500);
      o.plateMat.emissiveIntensity = isIcy ? 0.45 : (0.08 + tNorm * 1.35);
      o.coilGlowMat.color.setHex(isIcy ? 0x38bdf8 : 0xff5a1f);
      o.coilGlowMat.opacity = isIcy ? 0.55 : (0.12 + tNorm * 0.78);
      o.knobGrp.rotation.y = -((tNorm - 0.5) * 2.4);

      o.liqMesh.visible = s.medium === 'water';
      o.liqMat.color.setHex(isIcy ? 0x7dd3fc : (s.tempC > 65 ? 0x67e8f9 : 0x38bdf8));
      const showIce = s.medium === 'water' && isIcy;
      if (o.iceCubes) o.iceCubes.forEach((ic) => { ic.mesh.visible = showIce; });

      const mH = 0.4 + tNorm * 2.1;
      o.mercCol.scale.y = mH;
      o.mercCol.position.y = o.beakerY + 0.36 + mH / 2;

      const { c, canvas, tex } = o.ledDisp;
      c.fillStyle = '#09111b';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.strokeStyle = tNorm > 0.65 ? '#f97316' : '#38bdf8';
      c.lineWidth = 4;
      c.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
      c.fillStyle = tNorm > 0.65 ? '#fb923c' : '#38e8ff';
      c.font = 'bold 38px monospace';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`${s.tempC.toFixed(0)} °C`, canvas.width / 2, 34);
      c.fillStyle = '#94a3b8';
      c.font = 'bold 20px monospace';
      c.fillText(`${s.tempK.toFixed(1)} K · 速率×${s.speedFactor.toFixed(2)}`, canvas.width / 2, 72);
      tex.needsUpdate = true;
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.particles || !o.state.solved) return;
      const s = o.state.solved;
      const stepScale = dt * s.speedFactor * 0.95;
      const minY = o.beakerY + 0.18;
      const maxY = o.beakerY + 2.38;
      const cx = -0.4;
      const maxR = 1.12;

      o.particles.forEach((p) => {
        // Brownian thermal kicks
        p.vx += (Math.random() - 0.5) * 4.5 * dt * s.speedFactor;
        p.vy += (Math.random() - 0.5) * 4.5 * dt * s.speedFactor;
        p.vz += (Math.random() - 0.5) * 4.5 * dt * s.speedFactor;
        const spd = Math.hypot(p.vx, p.vy, p.vz) || 1;
        const targetSpd = p.isDye ? 1.35 : 1.75;
        p.vx = (p.vx / spd) * targetSpd;
        p.vy = (p.vy / spd) * targetSpd;
        p.vz = (p.vz / spd) * targetSpd;

        const pos = p.mesh.position;
        pos.x += p.vx * stepScale;
        pos.y += p.vy * stepScale;
        pos.z += p.vz * stepScale;

        if (pos.y < minY) { pos.y = minY; p.vy = Math.abs(p.vy); }
        if (pos.y > maxY) { pos.y = maxY; p.vy = -Math.abs(p.vy); }
        const dx = pos.x - cx, dz = pos.z;
        const r = Math.hypot(dx, dz);
        if (r > maxR) {
          pos.x = cx + (dx / r) * maxR;
          pos.z = (dz / r) * maxR;
          p.vx = -p.vx;
          p.vz = -p.vz;
        }
      });

      if (o.iceCubes && s.medium === 'water' && s.tempC <= 12) {
        const tSec = performance.now() * 0.0018;
        o.iceCubes.forEach((ic) => {
          ic.mesh.position.y = ic.baseY + Math.sin(tSec + ic.phase) * 0.035;
          ic.mesh.rotation.y += dt * 0.18;
        });
      }

      const showSteam = s.medium === 'water' && s.tempC >= 55;
      o.steam.forEach((stItem) => {
        stItem.mesh.visible = showSteam;
        if (!showSteam) return;
        stItem.phase = (stItem.phase + dt * (0.35 + (s.tempC - 55) * 0.012)) % 1;
        stItem.mesh.position.set(
          -0.4 + stItem.ox * (0.7 + stItem.phase * 0.6),
          o.beakerY + 2.55 + stItem.phase * 1.9,
          stItem.oz * (0.7 + stItem.phase * 0.6)
        );
        stItem.mesh.scale.setScalar(0.6 + stItem.phase * 1.3);
      });
    }
  });

  /* ==================== 2. #53 重力 (PLANETARY GRAVITY & SPRING DYNAMOMETER) ==================== */
  Physics3DEngine.registerScene('gravity', {
    build(ctx, initState) {
      ctx.clearScene();
      // Full-bleed planetary surface environment (switches with planet!)
      if (ctx.scene) {
        ctx.scene.background = new THREE.Color(0x6ec3f4);
        ctx.scene.fog = new THREE.FogExp2(0x6ec3f4, 0.018);
      }

      // 1. Sculpted Planetary Terrain Surface
      const groundGeo = new THREE.PlaneGeometry(46, 46, 48, 48);
      groundGeo.rotateX(-Math.PI / 2);
      const gp = groundGeo.attributes.position;
      for (let i = 0; i < gp.count; i++) {
        const vx = gp.getX(i), vz = gp.getZ(i);
        const dist = Math.hypot(vx, vz);
        const flatMask = Math.min(1, Math.max(0, (dist - 4.2) / 5.0));
        const h = (Math.sin(vx * 0.25) * Math.cos(vz * 0.25) * 0.9 + Math.sin(vx * 0.7 + vz * 0.5) * 0.25) * flatMask;
        gp.setY(i, h);
      }
      groundGeo.computeVertexNormals();
      const groundMat = new THREE.MeshStandardMaterial({ color: 0x4b7f52, roughness: 0.92, metalness: 0.04 });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.receiveShadow = true;
      ctx.rootGroup.add(ground);

      // Starfield dome (visible on Moon / Space)
      const starPos = new Float32Array(320 * 3);
      for (let i = 0; i < 320; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.48;
        const r = 24;
        starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = r * Math.cos(phi) + 1.5;
        starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16 }));
      stars.visible = false;
      ctx.rootGroup.add(stars);

      // Distant Earth orb in sky (visible on Moon / Space)
      const earthOrb = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.4, roughness: 0.4 })
      );
      earthOrb.position.set(11, 10, -14);
      earthOrb.visible = false;
      ctx.rootGroup.add(earthOrb);

      // 2. Precision Anodized & Brass Planetary Gravity Gantry Rig
      const platform = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 3.6), LabKit3D.matDarkAnodized());
      platform.position.set(0, 0.13, 0);
      platform.receiveShadow = true;
      ctx.rootGroup.add(platform);

      [-2.8, 2.8].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 5.2, 18), LabKit3D.matGunmetal());
        post.position.set(px, 2.75, 0);
        post.castShadow = true;
        ctx.rootGroup.add(post);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 18), LabKit3D.matBrass());
        foot.position.set(px, 0.32, 0);
        ctx.rootGroup.add(foot);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.22, 0.34), LabKit3D.matBrass());
      beam.position.set(0, 5.32, 0);
      beam.castShadow = true;
      ctx.rootGroup.add(beam);

      // 3. Left Instrument: Precision Spring Dynamometer + Draggable Brass Slotted Weight Stack
      const dynX = -1.25;
      const dynBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 0.32), LabKit3D.matChrome());
      dynBody.position.set(dynX, 4.15, 0);
      ctx.rootGroup.add(dynBody);

      const scaleDisp = createCanvasDisplay(192, 420);
      const scalePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.82, 2.0),
        new THREE.MeshBasicMaterial({ map: scaleDisp.tex })
      );
      scalePlane.position.set(dynX, 4.15, 0.17);
      ctx.rootGroup.add(scalePlane);

      // Real helical spring inside glass slot
      const springMesh = makeHelixSpring(12, 0.14, 1.0, 0.025, 0xe2e8f0);
      springMesh.position.set(dynX, 4.95, 0.22);
      ctx.rootGroup.add(springMesh);

      const pointerBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.06, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      pointerBar.position.set(dynX, 4.4, 0.24);
      ctx.rootGroup.add(pointerBar);

      // Pull rod + Draggable Weight Stack
      const pullRod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 12), LabKit3D.matChrome());
      ctx.rootGroup.add(pullRod);

      const weightGrp = new THREE.Group();
      weightGrp.userData = { action: 'drag-mass' };
      const weightDiscs = [];
      for (let i = 0; i < 10; i++) {
        const disc = makeSlottedWeightMesh(i % 2 === 0 ? 0xdcb25a : 0xc49a45, 0.42, 0.16);
        disc.position.y = -0.18 - i * 0.165;
        disc.castShadow = true;
        weightGrp.add(disc);
        weightDiscs.push(disc);
      }
      const hookRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 20), LabKit3D.matChrome());
      hookRing.position.y = 0.06;
      weightGrp.add(hookRing);
      const wHit = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.9, 12), new THREE.MeshBasicMaterial({ visible: false }));
      wHit.position.y = -0.8;
      weightGrp.add(wHit);
      ctx.clickables.push(weightGrp);
      ctx.rootGroup.add(weightGrp);

      // Force Arrows: G (red down) & F拉 (green up)
      const arrowG = makeArrow3D(1.5, 0xef4444, 0.06);
      arrowG.rotation.z = Math.PI;
      ctx.rootGroup.add(arrowG);
      const arrowF = makeArrow3D(1.5, 0x22c55e, 0.06);
      ctx.rootGroup.add(arrowF);

      // 4. Right Instrument: Inclinable Plumb Line Frame (Proving Gravity is Always Vertically Downward)
      const plumbBase = new THREE.Group();
      plumbBase.position.set(1.55, 0.28, 0);
      const inclinableBoard = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 1.2), LabKit3D.matBrass());
      inclinableBoard.position.y = 0.08;
      plumbBase.add(inclinableBoard);
      const plumbMast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 3.2, 14), LabKit3D.matChrome());
      plumbMast.position.set(0.7, 1.65, 0);
      plumbBase.add(plumbMast);
      const plumbArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 12), LabKit3D.matBrass());
      plumbArm.rotation.z = Math.PI / 2;
      plumbArm.position.set(0.2, 3.2, 0);
      plumbBase.add(plumbArm);

      // Plumb string + LatheGeometry Brass Plumb Bob (counter-rotates so it ALWAYS hangs vertically!)
      const plumbPivot = new THREE.Group();
      plumbPivot.position.set(-0.25, 3.16, 0);
      const plumbLine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.0, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      plumbLine.position.y = -1.0;
      plumbPivot.add(plumbLine);
      const bobPts = [
        new THREE.Vector2(0.005, -0.45),
        new THREE.Vector2(0.18, -0.05),
        new THREE.Vector2(0.16, 0.08),
        new THREE.Vector2(0.04, 0.14)
      ];
      const plumbBob = new THREE.Mesh(new THREE.LatheGeometry(bobPts, 20), LabKit3D.matBrass());
      plumbBob.position.y = -2.08;
      plumbPivot.add(plumbBob);
      plumbBase.add(plumbPivot);
      ctx.rootGroup.add(plumbBase);

      ctx.addLabel(1, '上下拖动黄铜砝码改变质量 m', new THREE.Vector3(dynX, 1.8, 0.6));
      ctx.addLabel(2, '高精度弹簧测力计 G = mg', new THREE.Vector3(dynX, 5.45, 0.25));
      ctx.addLabel(3, '重垂线：重力方向始终竖直向下', new THREE.Vector3(1.55, 3.8, 0.25));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        groundMat, stars, earthOrb, scaleDisp, springMesh, pointerBar,
        pullRod, weightGrp, weightDiscs, arrowG, arrowF, plumbBase, plumbPivot,
        dynX, bobPhase: 0, state: { ...initState },
        dragInit: (act) => (act === 'drag-mass' ? (ctx.getExpObjects().state.massKg ?? 2.0) : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.scaleDisp) return;
      const s = PhysicsCore.solveGravity(st);
      o.state = { ...st, solved: s };

      if (ctx.scene) {
        const skyCol = new THREE.Color(s.sky);
        ctx.scene.background = skyCol;
        if (ctx.scene.fog) ctx.scene.fog.color.copy(skyCol);
      }
      o.groundMat.color.setHex(s.ground);
      o.stars.visible = s.planet === 'moon' || s.planet === 'space';
      o.earthOrb.visible = s.planet === 'moon' || s.planet === 'space';

      // Spring stretch strictly proportional to G = mg
      const stretchLen = 0.45 + s.springStretchNorm * 1.45;
      o.springMesh.scale.y = stretchLen;
      const ptrY = 4.95 - stretchLen;
      o.pointerBar.position.y = ptrY;

      const weightTopY = ptrY - 0.85;
      o.pullRod.position.set(o.dynX, ptrY - 0.42, 0);
      o.weightGrp.position.set(o.dynX, weightTopY, 0);

      // Show 1..10 discs (0.5 kg per disc)
      const count = Math.round(s.massKg / 0.5);
      o.weightDiscs.forEach((d, idx) => { d.visible = idx < count; });

      // Force arrows
      const arrowSc = Math.max(0.18, (s.G / 40) * 1.25);
      o.arrowG.visible = s.G > 0.1;
      o.arrowG.scale.set(1, Math.min(2.0, arrowSc), 1);
      o.arrowG.position.set(o.dynX - 0.72, weightTopY - 0.35, 0);

      o.arrowF.visible = s.G > 0.1;
      o.arrowF.scale.set(1, Math.min(2.0, arrowSc), 1);
      o.arrowF.position.set(o.dynX + 0.72, weightTopY - 0.35, 0);

      // Plumb line stays strictly vertical despite base tilt (except zero-g!)
      const tiltRad = (s.tiltDeg * Math.PI) / 180;
      o.plumbBase.rotation.z = tiltRad;
      o.plumbPivot.rotation.z = s.g < 0.05 ? 0.65 : -tiltRad;

      // Update high-res Canvas Newton scale
      const { c, canvas, tex } = o.scaleDisp;
      c.fillStyle = '#0f172a';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 4;
      c.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
      c.fillStyle = '#f8fafc';
      c.font = 'bold 24px sans-serif';
      c.textAlign = 'center';
      c.fillText(s.planetName, canvas.width / 2, 34);
      c.fillStyle = '#38bdf8';
      c.font = 'bold 34px monospace';
      c.fillText(`${s.G.toFixed(1)} N`, canvas.width / 2, 74);
      c.fillStyle = '#94a3b8';
      c.font = 'bold 18px monospace';
      c.fillText(`m=${s.massKg.toFixed(1)}kg`, canvas.width / 2, 104);
      c.fillText(`g=${s.g.toFixed(2)}`, canvas.width / 2, 128);
      // Scale ticks
      c.strokeStyle = '#cbd5e1';
      c.fillStyle = '#cbd5e1';
      c.font = '15px monospace';
      c.textAlign = 'left';
      for (let v = 0; v <= 120; v += 20) {
        const ty = 152 + (v / 120) * 240;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(22, ty);
        c.lineTo(54, ty);
        c.stroke();
        c.fillText(`${v}N`, 60, ty + 5);
      }
      tex.needsUpdate = true;
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.weightGrp || !o.state.solved) return;
      const s = o.state.solved;
      if (s.planet === 'space') {
        // Gentle zero-G floating drift
        o.weightGrp.rotation.z = Math.sin(now * 0.002) * 0.14;
        o.plumbPivot.rotation.z = 0.45 + Math.sin(now * 0.0018) * 0.35;
      } else {
        o.weightGrp.rotation.z = Math.sin(now * 0.003) * 0.015;
      }
    }
  });

  /* ==================== 3. #57 惯性现象 (REALISTIC CUTAWAY SEDAN & HUMAN DRIVER ON PROVING TRACK) ==================== */
  Physics3DEngine.registerScene('inertia', {
    build(ctx, initState) {
      ctx.clearScene();
      if (ctx.scene) {
        ctx.scene.background = new THREE.Color(0x9ad1f0);
        ctx.scene.fog = new THREE.FogExp2(0x9ad1f0, 0.013);
      }

      // 1. Outdoor Proving Ground: Textured Asphalt, Rolling Hills, Guardrails & Trees
      const lawnGeo = new THREE.PlaneGeometry(76, 56, 32, 32);
      lawnGeo.rotateX(-Math.PI / 2);
      const lp = lawnGeo.attributes.position;
      for (let i = 0; i < lp.count; i++) {
        const vx = lp.getX(i), vz = lp.getZ(i);
        const edge = Math.max(0, Math.abs(vz) - 4.5);
        const hill = edge > 0 ? Math.sin(vx * 0.14) * Math.cos(vz * 0.18) * Math.min(2.6, edge * 0.22) : 0;
        lp.setY(i, hill - 0.02);
      }
      lawnGeo.computeVertexNormals();
      const lawn = new THREE.Mesh(lawnGeo, new THREE.MeshStandardMaterial({ color: 0x5c8f52, roughness: 0.94 }));
      lawn.receiveShadow = true;
      ctx.rootGroup.add(lawn);

      // High-res Canvas Asphalt Texture
      const roadDisp = createCanvasDisplay(512, 256);
      const rc = roadDisp.c;
      rc.fillStyle = '#2d333d';
      rc.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 2400; i++) {
        const g = 36 + Math.floor(Math.random() * 24);
        rc.fillStyle = `rgb(${g},${g + 3},${g + 7})`;
        rc.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
      }
      rc.fillStyle = 'rgba(255,255,255,0.88)';
      rc.fillRect(0, 12, 512, 7);
      rc.fillRect(0, 237, 512, 7);
      roadDisp.tex.wrapS = THREE.RepeatWrapping;
      roadDisp.tex.repeat.set(8, 1);
      roadDisp.tex.needsUpdate = true;

      const road = new THREE.Mesh(
        new THREE.BoxGeometry(56, 0.1, 5.2),
        new THREE.MeshStandardMaterial({ map: roadDisp.tex, roughness: 0.86, metalness: 0.05 })
      );
      road.position.set(0, 0.04, 0);
      road.receiveShadow = true;
      ctx.rootGroup.add(road);

      // Scrolling dashed centerline + red/white racing curbs
      const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      const stripes = [];
      for (let i = -12; i <= 12; i++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.02, 0.14), dashMat);
        dash.position.set(i * 2.2, 0.1, 0);
        ctx.rootGroup.add(dash);
        stripes.push(dash);
      }
      for (let i = -16; i <= 16; i++) {
        const col = i % 2 === 0 ? 0xdc2626 : 0xf8fafc;
        const cMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 });
        [-2.74, 2.74].forEach((cz) => {
          const curb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.3), cMat);
          curb.position.set(i * 1.45, 0.07, cz);
          ctx.rootGroup.add(curb);
        });
      }

      // Galvanized steel highway guardrail & roadside trees (far side)
      const railBeam = new THREE.Mesh(new THREE.BoxGeometry(46, 0.22, 0.08), LabKit3D.matChrome());
      railBeam.position.set(0, 0.68, -3.55);
      ctx.rootGroup.add(railBeam);
      for (let i = -10; i <= 10; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.1), LabKit3D.matGunmetal());
        post.position.set(i * 2.2, 0.41, -3.62);
        ctx.rootGroup.add(post);
      }
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
      const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f6f3e, roughness: 0.85 });
      const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3d8b4c, roughness: 0.82 });
      [-14, -8.5, -3.2, 2.8, 8.2, 13.8].forEach((tx, idx) => {
        const tree = new THREE.Group();
        tree.position.set(tx, 0, -5.8 - (idx % 2) * 2.2);
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.5, 10), trunkMat);
        tr.position.y = 0.75;
        tree.add(tr);
        const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), idx % 2 === 0 ? leafMat1 : leafMat2);
        c1.position.set(0, 2.05, 0);
        tree.add(c1);
        const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 10), leafMat2);
        c2.position.set(0.45, 1.75, 0.25);
        tree.add(c2);
        ctx.rootGroup.add(tree);
      });

      // 2. Realistic Sculpted Cutaway Modern Sedan (Clearcoat Metallic Paint + Full Interior)
      const car = new THREE.Group();
      car.position.set(-1.0, 0.09, 0);
      car.userData = { action: 'trigger-brake' };

      const paintMat = new THREE.MeshPhysicalMaterial({
        color: 0x1e56a8, metalness: 0.68, roughness: 0.18,
        clearcoat: 1.0, clearcoatRoughness: 0.08
      });
      const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.55, metalness: 0.3 });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff6ff, transparent: true, opacity: 0.34,
        roughness: 0.04, metalness: 0.05, clearcoat: 1.0, side: THREE.DoubleSide
      });

      // Sculpted lower floorpan + side skirts
      const floorPan = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.16, 1.94), darkTrimMat);
      floorPan.position.set(0.05, 0.42, 0);
      floorPan.castShadow = true;
      car.add(floorPan);

      // Sculpted Front Hood & Nose (ExtrudeGeometry streamlined profile!)
      const frontShape = new THREE.Shape();
      frontShape.moveTo(0.85, 0.44);
      frontShape.lineTo(2.45, 0.44);
      frontShape.quadraticCurveTo(2.68, 0.52, 2.65, 0.78);
      frontShape.quadraticCurveTo(2.58, 1.02, 2.15, 1.08);
      frontShape.quadraticCurveTo(1.55, 1.16, 0.92, 1.18);
      frontShape.lineTo(0.85, 0.44);
      const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
        depth: 1.82, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4
      });
      frontGeo.translate(0, 0, -0.91);
      const frontHood = new THREE.Mesh(frontGeo, paintMat);
      frontHood.castShadow = true;
      car.add(frontHood);

      // Sculpted Rear Trunk & Fastback Tail (ExtrudeGeometry)
      const rearShape = new THREE.Shape();
      rearShape.moveTo(-2.42, 0.46);
      rearShape.lineTo(-1.12, 0.46);
      rearShape.lineTo(-1.12, 1.24);
      rearShape.quadraticCurveTo(-1.72, 1.24, -2.18, 1.14);
      rearShape.quadraticCurveTo(-2.52, 1.06, -2.54, 0.72);
      rearShape.quadraticCurveTo(-2.54, 0.50, -2.42, 0.46);
      const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
        depth: 1.82, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4
      });
      rearGeo.translate(0, 0, -0.91);
      const rearTrunk = new THREE.Mesh(rearGeo, paintMat);
      rearTrunk.castShadow = true;
      car.add(rearTrunk);

      // Far-side full door panel + near-side sleek cutaway door sill
      const farDoor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 0.14), paintMat);
      farDoor.position.set(-0.14, 0.84, -0.9);
      car.add(farDoor);
      const nearSill = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.2, 0.16), paintMat);
      nearSill.position.set(-0.14, 0.54, 0.9);
      car.add(nearSill);

      // Sculpted Roof Canopy + A/B/C Pillars + Shark-Fin Antenna
      const roofShape = new THREE.Shape();
      roofShape.moveTo(-1.35, 1.72);
      roofShape.quadraticCurveTo(-0.35, 1.92, 0.45, 1.74);
      roofShape.lineTo(0.42, 1.66);
      roofShape.quadraticCurveTo(-0.35, 1.82, -1.32, 1.64);
      roofShape.closePath();
      const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
        depth: 1.62, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3
      });
      roofGeo.translate(0, 0, -0.81);
      const roofMesh = new THREE.Mesh(roofGeo, paintMat);
      roofMesh.castShadow = true;
      car.add(roofMesh);

      const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), darkTrimMat);
      sharkFin.position.set(-0.98, 1.88, 0);
      sharkFin.rotation.z = 0.42;
      car.add(sharkFin);

      // A-pillars & C-pillars (both sides) + far-side B-pillar (near side open for clear view!)
      [-0.84, 0.84].forEach((pz) => {
        const aPil = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.82, 10), darkTrimMat);
        aPil.position.set(0.68, 1.44, pz);
        aPil.rotation.z = 0.64;
        car.add(aPil);
        const cPil = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.72, 10), paintMat);
        cPil.position.set(-1.42, 1.44, pz);
        cPil.rotation.z = -0.58;
        car.add(cPil);
      });
      const bPilFar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.08), darkTrimMat);
      bPilFar.position.set(-0.32, 1.46, -0.86);
      car.add(bPilFar);

      // Curved Windshield + Rear Glass + Far-side Windows
      const windGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.86, 1.64), glassMat);
      windGlass.position.set(0.69, 1.44, 0);
      windGlass.rotation.z = 0.64;
      car.add(windGlass);
      const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 1.6), glassMat);
      rearGlass.position.set(-1.42, 1.44, 0);
      rearGlass.rotation.z = -0.58;
      car.add(rearGlass);

      // Front Grille with Chrome Slats + Emblem + Bumpers + Exhausts
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 1.05), darkTrimMat);
      grille.position.set(2.68, 0.68, 0);
      car.add(grille);
      [-0.08, 0, 0.08].forEach((gy) => {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.96), LabKit3D.matChrome());
        slat.position.set(2.69, 0.68 + gy, 0);
        car.add(slat);
      });
      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 1.9), darkTrimMat);
      frontBumper.position.set(2.64, 0.44, 0);
      car.add(frontBumper);
      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 1.88), darkTrimMat);
      rearBumper.position.set(-2.56, 0.48, 0);
      car.add(rearBumper);

      // LED Projector Headlights + DRL Strips + Wrap-around Brake Taillights
      const tailMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0xef4444, emissiveIntensity: 0.28, roughness: 0.2 });
      [-0.68, 0.68].forEach((lz) => {
        const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.42), new THREE.MeshBasicMaterial({ color: 0xfefce8 }));
        hlHousing.position.set(2.58, 0.86, lz);
        car.add(hlHousing);
        const drl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.44), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        drl.position.set(2.59, 0.95, lz);
        car.add(drl);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.48), tailMat);
        tl.position.set(-2.48, 0.94, lz);
        car.add(tl);
        const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 12), LabKit3D.matChrome());
        exh.rotation.z = Math.PI / 2;
        exh.position.set(-2.62, 0.44, lz * 0.72);
        car.add(exh);
      });

      // 4 Realistic Alloy Wheels with Sidewall Tires, Brake Discs & Glowing Red Calipers
      const wheels = [];
      const caliperMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xff2200, emissiveIntensity: 0.05, metalness: 0.6, roughness: 0.3 });
      [[-1.5, -0.96], [-1.5, 0.96], [1.56, -0.96], [1.56, 0.96]].forEach(([wx, wz]) => {
        const wGrp = new THREE.Group();
        wGrp.position.set(wx, 0.44, wz);
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.13, 14, 28), new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.88 }));
        wGrp.add(tire);
        const rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 22), LabKit3D.matChrome());
        rimBarrel.rotation.x = Math.PI / 2;
        wGrp.add(rimBarrel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 14), darkTrimMat);
        hub.rotation.x = Math.PI / 2;
        wGrp.add(hub);
        for (let sp = 0; sp < 5; sp++) {
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.24), LabKit3D.matChrome());
          spoke.rotation.z = (sp * Math.PI) / 5;
          wGrp.add(spoke);
        }
        car.add(wGrp);
        wheels.push(wGrp);

        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18), LabKit3D.matGunmetal());
        disc.rotation.x = Math.PI / 2;
        disc.position.set(wx, 0.44, wz * 0.85);
        car.add(disc);
        const cal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.11), caliperMat);
        cal.position.set(wx - 0.14, 0.48, wz * 0.84);
        car.add(cal);
      });

      // Detailed Interior: Dashboard, Steering Column/Wheel, Sculpted Leather Bucket Seat & Headrest
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 1.66), darkTrimMat);
      dash.position.set(0.84, 1.0, 0);
      car.add(dash);
      const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.42, 10), darkTrimMat);
      steerCol.rotation.z = 1.2;
      steerCol.position.set(0.62, 1.16, 0.08);
      car.add(steerCol);
      const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 10, 24), darkTrimMat);
      steerWheel.rotation.y = Math.PI / 2 - 0.34;
      steerWheel.position.set(0.46, 1.24, 0.08);
      car.add(steerWheel);

      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x2a313c, roughness: 0.62 });
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.62), leatherMat);
      seatBase.position.set(-0.34, 0.64, 0.08);
      car.add(seatBase);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.58), leatherMat);
      seatBack.position.set(-0.62, 1.06, 0.08);
      seatBack.rotation.z = 0.18;
      car.add(seatBack);
      const headRest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.32), leatherMat);
      headRest.position.set(-0.69, 1.54, 0.08);
      headRest.rotation.z = 0.14;
      car.add(headRest);

      // 3. REALISTIC HUMAN DRIVER (Natural Skin, Sculpted Face & Hair, Casual Jacket, Articulated Limbs!)
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c5a6, roughness: 0.58 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.75 });
      const jacketMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.68 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
      const jeansMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.8 });
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });

      // Seated lower body (hips, thighs, knees, calves, sneakers on pedals)
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.42), jeansMat);
      pelvis.position.set(-0.32, 0.78, 0.08);
      car.add(pelvis);
      [-0.12, 0.12].forEach((lz) => {
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.48, 12), jeansMat);
        thigh.rotation.z = Math.PI / 2 - 0.12;
        thigh.position.set(-0.04, 0.82, 0.08 + lz);
        car.add(thigh);
        const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.44, 12), jeansMat);
        calf.rotation.z = 0.36;
        calf.position.set(0.28, 0.64, 0.08 + lz);
        car.add(calf);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.11), shoeMat);
        shoe.position.set(0.45, 0.52, 0.08 + lz);
        car.add(shoe);
      });

      // Pivoting Upper Body (natural human torso, head with face & hair, arms gripping wheel)
      const dummyHip = new THREE.Group();
      dummyHip.position.set(-0.34, 0.84, 0.08);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.54, 16), jacketMat);
      torso.scale.set(0.82, 1, 1.18);
      torso.position.y = 0.28;
      dummyHip.add(torso);
      // White undershirt V-collar
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12), shirtMat);
      collar.position.set(0.06, 0.52, 0);
      dummyHip.add(collar);

      // Shoulders
      [-0.22, 0.22].forEach((sz) => {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), jacketMat);
        sh.position.set(0, 0.5, sz);
        dummyHip.add(sh);
      });

      // Neck & Realistic Head with Canvas Face Texture & Sculpted Hair
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.11, 12), skinMat);
      neck.position.y = 0.61;
      dummyHip.add(neck);

      const headGrp = new THREE.Group();
      headGrp.position.set(0.02, 0.78, 0);
      const faceDisp = createCanvasDisplay(256, 256);
      const fc = faceDisp.c;
      fc.fillStyle = '#f2c5a6';
      fc.fillRect(0, 0, 256, 256);
      // Natural face painted on +X side of sphere (uv ~ 0.5)
      fc.fillStyle = '#261a14';
      fc.fillRect(102, 92, 18, 5); // left brow
      fc.fillRect(136, 92, 18, 5); // right brow
      fc.fillStyle = '#ffffff';
      fc.beginPath(); fc.ellipse(111, 108, 9, 6, 0, 0, Math.PI * 2); fc.fill();
      fc.beginPath(); fc.ellipse(145, 108, 9, 6, 0, 0, Math.PI * 2); fc.fill();
      fc.fillStyle = '#1e1b18';
      fc.beginPath(); fc.arc(112, 108, 4.5, 0, Math.PI * 2); fc.fill();
      fc.beginPath(); fc.arc(146, 108, 4.5, 0, Math.PI * 2); fc.fill();
      // Subtle blush & friendly mouth
      fc.fillStyle = 'rgba(235,120,110,0.28)';
      fc.beginPath(); fc.arc(98, 124, 9, 0, Math.PI * 2); fc.fill();
      fc.beginPath(); fc.arc(158, 124, 9, 0, Math.PI * 2); fc.fill();
      fc.strokeStyle = '#a8524b';
      fc.lineWidth = 4;
      fc.beginPath(); fc.arc(128, 134, 14, 0.15 * Math.PI, 0.85 * Math.PI); fc.stroke();
      faceDisp.tex.needsUpdate = true;

      const headMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.165, 22, 18),
        new THREE.MeshStandardMaterial({ map: faceDisp.tex, roughness: 0.55 })
      );
      headMesh.scale.set(0.96, 1.1, 0.9);
      headMesh.rotation.y = Math.PI / 2;
      headGrp.add(headMesh);

      // Sculpted nose & ears
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 8), skinMat);
      nose.rotation.z = -Math.PI / 2;
      nose.position.set(0.165, -0.01, 0);
      headGrp.add(nose);
      [-0.145, 0.145].forEach((ez) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
        ear.position.set(-0.01, -0.01, ez);
        headGrp.add(ear);
      });

      // Sculpted realistic dark hair cap + front bangs + back hair
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.174, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      hairCap.scale.set(0.98, 1.08, 0.94);
      hairCap.position.set(-0.015, 0.025, 0);
      hairCap.rotation.z = 0.2;
      headGrp.add(hairCap);
      const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), hairMat);
      hairBack.position.set(-0.06, 0.0, 0);
      headGrp.add(hairBack);
      dummyHip.add(headGrp);

      // Articulated upper arms, forearms & hands gripping the steering wheel
      [-0.22, 0.22].forEach((az) => {
        const uArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.34, 10), jacketMat);
        uArm.rotation.z = -0.82;
        uArm.position.set(0.14, 0.42, az);
        dummyHip.add(uArm);
        const fArm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.32, 10), jacketMat);
        fArm.rotation.z = -1.42;
        fArm.position.set(0.42, 0.38, az * 0.88);
        dummyHip.add(fArm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
        hand.position.set(0.58, 0.4, az * 0.78);
        dummyHip.add(hand);
      });
      car.add(dummyHip);

      // Clickable 3-Point Red Seatbelt Strap with Metallic Buckle
      const beltGrp = new THREE.Group();
      beltGrp.userData = { action: 'toggle-seatbelt' };
      const beltMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.68, 0.085),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.22, roughness: 0.48 })
      );
      beltMesh.position.set(-0.18, 1.16, 0.14);
      beltMesh.rotation.z = -0.35;
      beltMesh.rotation.x = 0.38;
      beltGrp.add(beltMesh);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.07), LabKit3D.matChrome());
      buckle.position.set(-0.24, 0.88, 0.28);
      beltGrp.add(buckle);
      const beltHit = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.65), new THREE.MeshBasicMaterial({ visible: false }));
      beltHit.position.set(-0.18, 1.16, 0.14);
      beltGrp.add(beltHit);
      ctx.clickables.push(beltGrp);
      car.add(beltGrp);

      // Wooden Delivery Crate on Roof (slides forward on sudden braking!)
      const roofBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.34, 0.46),
        new THREE.MeshStandardMaterial({ color: 0xc2813b, roughness: 0.65 })
      );
      roofBlock.position.set(-0.35, 2.02, 0);
      roofBlock.castShadow = true;
      car.add(roofBlock);

      // Velocity / Inertia Arrow above car
      const velArrow = makeArrow3D(1.8, 0x22c55e, 0.065);
      velArrow.rotation.z = -Math.PI / 2;
      velArrow.position.set(1.2, 2.55, 0);
      car.add(velArrow);

      const carHit = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.5, 2.1), new THREE.MeshBasicMaterial({ visible: false }));
      carHit.position.set(0, 0.9, 0);
      car.add(carHit);
      ctx.clickables.push(car);
      ctx.rootGroup.add(car);

      // Tire brake smoke puffs
      const smoke = [];
      const smGeo = new THREE.SphereGeometry(0.18, 10, 10);
      const smMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.5 });
      for (let i = 0; i < 12; i++) {
        const sm = new THREE.Mesh(smGeo, smMat);
        sm.visible = false;
        ctx.rootGroup.add(sm);
        smoke.push({ mesh: sm, phase: i / 12, side: i % 2 === 0 ? -0.95 : 0.95 });
      }

      ctx.addLabel(1, '点击红色安全带切换系上/解开', new THREE.Vector3(-1.1, 1.85, 0.78));
      ctx.addLabel(2, '点击车身一键触发急刹车', new THREE.Vector3(0.5, 1.45, 0.98));
      ctx.addLabel(3, '车顶木箱与驾驶员因惯性前冲', new THREE.Vector3(-1.2, 2.75, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        car, wheels, stripes, tailMat, caliperMat, dummyHip, headGrp, beltMesh, buckle,
        roofBlock, velArrow, smoke,
        currLunge: 0, blockOffset: 0, roadScroll: 0, brakeTimer: 0,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.car) return;
      const s = PhysicsCore.solveInertia(st);
      o.state = { ...st, solved: s };

      o.beltMesh.visible = s.seatbelt;
      if (o.buckle) o.buckle.visible = s.seatbelt;
      o.tailMat.emissiveIntensity = s.braking ? 2.4 : 0.25;
      o.caliperMat.emissiveIntensity = s.braking ? 1.8 : 0.05;
      o.velArrow.scale.set(1, 0.55 + (s.speedMs / 30) * 1.15, 1);

      if (!s.braking) {
        o.brakeTimer = 0;
        o.blockOffset = 0;
      }
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.car || !o.state.solved) return;
      const s = o.state.solved;

      let effSpeed = s.speedMs;
      if (s.braking) {
        o.brakeTimer = Math.min(s.stopTimeS + 0.4, o.brakeTimer + dt);
        effSpeed = Math.max(0, s.speedMs - s.decelMs2 * o.brakeTimer);
      }

      const ds = effSpeed * dt * 0.45;
      o.roadScroll = (o.roadScroll + ds) % 2.2;
      o.stripes.forEach((stMesh, idx) => {
        stMesh.position.x = (idx - 12) * 2.2 - o.roadScroll;
      });
      o.wheels.forEach((w) => { w.rotation.z -= ds * 2.2; });

      const activeBrake = s.braking && effSpeed > 0.2;
      const targetPitch = activeBrake ? -0.06 : 0;
      o.car.rotation.z += (targetPitch - o.car.rotation.z) * Math.min(1, dt * 8);

      const targetLunge = s.braking ? -(s.lungeDeg * Math.PI) / 180 : 0;
      o.currLunge += (targetLunge - o.currLunge) * Math.min(1, dt * 9);
      o.dummyHip.rotation.z = o.currLunge;
      if (o.headGrp) o.headGrp.rotation.z = o.currLunge * 0.35;

      if (s.braking) {
        o.blockOffset = Math.min(1.55, o.blockOffset + dt * (s.speedMs * 0.14));
      } else {
        o.blockOffset += (0 - o.blockOffset) * Math.min(1, dt * 8);
      }
      o.roofBlock.position.x = -0.35 + o.blockOffset;
      o.roofBlock.rotation.z = o.blockOffset > 1.25 ? -0.38 : 0;

      o.smoke.forEach((sm) => {
        sm.mesh.visible = activeBrake;
        if (!activeBrake) return;
        sm.phase = (sm.phase + dt * 1.4) % 1;
        sm.mesh.position.set(
          o.car.position.x - 1.5 - sm.phase * 2.6,
          0.22 + sm.phase * 0.65,
          sm.side
        );
        sm.mesh.scale.setScalar(0.5 + sm.phase * 1.4);
      });
    }
  });

  /* ==================== 4. #77 机械能转化 (THEME-PARK 3-RAIL BOX-TRUSS COASTER & ARTICULATED TRAIN) ==================== */
  Physics3DEngine.registerScene('rollercoaster', {
    build(ctx, initState) {
      ctx.clearScene();
      if (ctx.scene) {
        ctx.scene.background = new THREE.Color(0x88ccf1);
        ctx.scene.fog = new THREE.FogExp2(0x88ccf1, 0.011);
      }

      // 1. Sculpted Sunlit Theme-Park Landscape + Travertine Plaza Deck + Trees
      const parkGeo = new THREE.CylinderGeometry(22, 23, 0.6, 56);
      const parkGround = new THREE.Mesh(parkGeo, new THREE.MeshStandardMaterial({ color: 0x4b8f50, roughness: 0.92 }));
      parkGround.position.y = -0.32;
      parkGround.receiveShadow = true;
      ctx.rootGroup.add(parkGround);

      // Polished architectural plaza deck with warm timber border
      const plazaTrim = new THREE.Mesh(
        new THREE.BoxGeometry(14.8, 0.24, 5.4),
        new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.65 })
      );
      plazaTrim.position.set(0.3, 0.06, 0);
      plazaTrim.receiveShadow = true;
      ctx.rootGroup.add(plazaTrim);
      const plazaDeck = new THREE.Mesh(
        new THREE.BoxGeometry(14.3, 0.26, 4.9),
        new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.55, metalness: 0.08 })
      );
      plazaDeck.position.set(0.3, 0.09, 0);
      plazaDeck.receiveShadow = true;
      ctx.rootGroup.add(plazaDeck);

      // Stylized Theme-Park Trees around the perimeter
      const tTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
      const tLeafA = new THREE.MeshStandardMaterial({ color: 0x2a7a47, roughness: 0.8 });
      const tLeafB = new THREE.MeshStandardMaterial({ color: 0x3da15d, roughness: 0.78 });
      [[-8.5, -4.5], [-5.2, -5.6], [0.4, -6.0], [5.8, -5.4], [9.2, -4.2], [-9.2, 4.2], [9.5, 3.8]].forEach(([tx, tz], i) => {
        const tr = new THREE.Group();
        tr.position.set(tx, 0, tz);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.3, 10), tTrunkMat);
        st.position.y = 0.65;
        tr.add(st);
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 10), i % 2 === 0 ? tLeafA : tLeafB);
        c1.position.y = 1.85;
        tr.add(c1);
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 10), tLeafB);
        c2.position.y = 2.65;
        tr.add(c2);
        ctx.rootGroup.add(tr);
      });

      // Dynamic 3-Rail Box-Truss Track Container
      const trackGrp = new THREE.Group();
      ctx.rootGroup.add(trackGrp);

      // 2. Sculpted Multi-Car Coaster Train (Lead Car + Articulated Rear Car with Excited Human Riders!)
      function buildCoasterCar(isLead) {
        const cGrp = new THREE.Group();
        if (isLead) cGrp.userData = { action: 'drag-cart' };

        const shellMat = new THREE.MeshPhysicalMaterial({
          color: 0xdc2626, metalness: 0.65, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.06
        });
        const whiteTrim = new THREE.MeshPhysicalMaterial({
          color: 0xf8fafc, metalness: 0.3, roughness: 0.2, clearcoat: 0.9
        });
        const goldMat = LabKit3D.matBrass();

        // Sculpted curved chassis fairing
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.32, 0.72), shellMat);
        hull.position.y = 0.26;
        hull.castShadow = true;
        cGrp.add(hull);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.75), whiteTrim);
        stripe.position.y = 0.28;
        cGrp.add(stripe);
        const goldPin = new THREE.Mesh(new THREE.BoxGeometry(1.01, 0.03, 0.76), goldMat);
        goldPin.position.y = 0.34;
        cGrp.add(goldPin);

        if (isLead) {
          // Aerodynamic nose cone + glowing headlamp + tinted wind deflector
          const nose = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), shellMat);
          nose.scale.set(1.25, 0.55, 0.98);
          nose.position.set(0.48, 0.24, 0);
          cGrp.add(nose);
          const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 14), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
          lamp.rotation.z = Math.PI / 2;
          lamp.position.set(0.88, 0.26, 0);
          cGrp.add(lamp);
          const shield = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.26, 0.64),
            new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, clearcoat: 1.0 })
          );
          shield.position.set(0.42, 0.48, 0);
          shield.rotation.z = 0.55;
          cGrp.add(shield);
        }

        // Seat backrest + yellow safety lap bar
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.62), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
        seat.position.set(-0.32, 0.5, 0);
        cGrp.add(seat);
        const lapBar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }));
        lapBar.position.set(0.12, 0.48, 0);
        lapBar.rotation.y = Math.PI / 2;
        cGrp.add(lapBar);

        // Excited Rider inside the car (natural skin, shirt, hair, raised arms!)
        const skinM = new THREE.MeshStandardMaterial({ color: 0xf2c5a6, roughness: 0.55 });
        const shirtM = new THREE.MeshStandardMaterial({ color: isLead ? 0x2563eb : 0x10b981, roughness: 0.6 });
        const hairM = new THREE.MeshStandardMaterial({ color: isLead ? 0x291a12 : 0x452414, roughness: 0.75 });
        const rTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.32, 12), shirtM);
        rTorso.position.set(-0.08, 0.54, 0);
        cGrp.add(rTorso);
        const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), skinM);
        rHead.position.set(-0.06, 0.8, 0);
        cGrp.add(rHead);
        const rHair = new THREE.Mesh(new THREE.SphereGeometry(0.132, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
        rHair.position.set(-0.08, 0.82, 0);
        cGrp.add(rHair);
        // Arms raised in joy!
        [-0.16, 0.16].forEach((az) => {
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.28, 8), shirtM);
          arm.position.set(-0.04, 0.78, az);
          arm.rotation.x = az > 0 ? -0.42 : 0.42;
          arm.rotation.z = -0.18;
          cGrp.add(arm);
        });

        // Under-track bogie wheels (running + up-stop)
        [[-0.3, -0.36], [-0.3, 0.36], [0.3, -0.36], [0.3, 0.36]].forEach(([wx, wz]) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), goldMat);
          wh.rotation.x = Math.PI / 2;
          wh.position.set(wx, 0.06, wz);
          cGrp.add(wh);
        });

        if (isLead) {
          const hit = new THREE.Mesh(new THREE.SphereGeometry(0.88, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
          hit.position.y = 0.4;
          cGrp.add(hit);
          ctx.clickables.push(cGrp);
        }
        return cGrp;
      }

      const cart = buildCoasterCar(true);
      const cart2 = buildCoasterCar(false);
      ctx.rootGroup.add(cart);
      ctx.rootGroup.add(cart2);

      // 3. Architectural Illuminated 3D Energy Pillar Station (Ep / Ek / Q)
      const hudX = 5.45;
      const hudBase = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.34, 1.55), LabKit3D.matDarkAnodized());
      hudBase.position.set(hudX, 0.38, 0);
      hudBase.castShadow = true;
      ctx.rootGroup.add(hudBase);
      const hudTrim = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.08, 1.65), LabKit3D.matBrass());
      hudTrim.position.set(hudX, 0.56, 0);
      ctx.rootGroup.add(hudTrim);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f7ff, transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1.0
      });
      const bars = {};
      [
        { key: 'Ep', x: -0.78, col: 0x3b82f6 },
        { key: 'Ek', x: 0, col: 0xf59e0b },
        { key: 'Q', x: 0.78, col: 0xef4444 }
      ].forEach((b) => {
        const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 3.6, 24), glassMat);
        casing.position.set(hudX + b.x, 2.38, 0);
        ctx.rootGroup.add(casing);
        // Brass calibration rings every 25%
        [1.48, 2.38, 3.28].forEach((ry) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.016, 8, 24), LabKit3D.matBrass());
          ring.rotation.x = Math.PI / 2;
          ring.position.set(hudX + b.x, ry, 0);
          ctx.rootGroup.add(ring);
        });
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), LabKit3D.matBrass());
        cap.position.set(hudX + b.x, 4.18, 0);
        ctx.rootGroup.add(cap);
        const fill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.2, 3.4, 20),
          new THREE.MeshStandardMaterial({ color: b.col, emissive: b.col, emissiveIntensity: 0.65, roughness: 0.18 })
        );
        fill.position.set(hudX + b.x, 0.65, 0);
        ctx.rootGroup.add(fill);
        bars[b.key] = fill;
      });

      const hudDisp = createCanvasDisplay(320, 96);
      const hudFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.86, 0.14), LabKit3D.matDarkAnodized());
      hudFrame.position.set(hudX, 4.86, 0);
      ctx.rootGroup.add(hudFrame);
      const hudScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.48, 0.74),
        new THREE.MeshBasicMaterial({ map: hudDisp.tex })
      );
      hudScreen.position.set(hudX, 4.86, 0.08);
      ctx.rootGroup.add(hudScreen);

      ctx.addLabel(1, '沿轨道拖动双节过山车', new THREE.Vector3(-4.5, 4.6, 0));
      ctx.addLabel(2, '高处势能 Ep ⇄ 低谷动能 Ek', new THREE.Vector3(-1.2, 1.4, 0.55));
      ctx.addLabel(3, '3D 实时能量柱（Ep / Ek / 热损）', new THREE.Vector3(hudX, 5.55, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        trackGrp, cart, cart2, bars, hudDisp,
        curve: null, builtHeight: -1, dir: 1,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-cart' ? (ctx.getExpObjects().state.trackPos ?? 0) : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.cart) return;
      const s = PhysicsCore.solveRollercoaster(st);
      o.state = { ...st, solved: s };

      // Rebuild 3-Rail Steel Box-Truss Track & A-Frame Support Towers when startHeightM changes
      if (Math.abs(o.builtHeight - s.startHeightM) > 0.01) {
        o.builtHeight = s.startHeightM;
        while (o.trackGrp.children.length) o.trackGrp.remove(o.trackGrp.children[0]);

        const pts = [];
        const spinePts = [];
        const samples = 48;
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const x = -5.6 + u * 9.3;
          const y = 0.58 + (s.startHeightM * s.heightAt(u)) * 0.44;
          pts.push(new THREE.Vector3(x, y, 0));
          spinePts.push(new THREE.Vector3(x, y - 0.24, 0));
        }
        o.curve = new THREE.CatmullRomCurve3(pts);

        // Twin gleaming chrome running rails
        [-0.34, 0.34].forEach((rz) => {
          const rPts = pts.map((p) => new THREE.Vector3(p.x, p.y, rz));
          const rCurve = new THREE.CatmullRomCurve3(rPts);
          const rail = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 72, 0.052, 10, false), LabKit3D.matChrome());
          rail.castShadow = true;
          o.trackGrp.add(rail);
        });

        // Heavy cobalt-blue central steel spine tube (real theme-park box-truss look!)
        const spineCurve = new THREE.CatmullRomCurve3(spinePts);
        const spineMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.72, roughness: 0.24 });
        const spineMesh = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 72, 0.095, 12, false), spineMat);
        spineMesh.castShadow = true;
        o.trackGrp.add(spineMesh);

        // Curved steel cross-ties & flared A-frame support towers with concrete footings
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.55, roughness: 0.32 });
        const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
        for (let i = 0; i <= 30; i++) {
          const u = i / 30;
          const p = o.curve.getPoint(u);
          const tan = o.curve.getTangent(u);
          const ang = Math.atan2(tan.y, tan.x);

          const tie = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.82), spineMat);
          tie.position.copy(p);
          tie.rotation.z = ang;
          o.trackGrp.add(tie);

          // V-ribs connecting running rails down to central spine
          [-0.22, 0.22].forEach((rz) => {
            const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 6), spineMat);
            strut.position.set(p.x, p.y - 0.12, rz);
            strut.rotation.x = rz > 0 ? 0.55 : -0.55;
            o.trackGrp.add(strut);
          });

          if (i % 5 === 0 && p.y > 0.85) {
            const h = p.y - 0.36;
            const spread = Math.min(0.65, h * 0.14);
            [-1, 1].forEach((side) => {
              const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.078, Math.hypot(h, spread), 12), pillarMat);
              leg.position.set(p.x, 0.22 + h / 2, side * (spread / 2));
              leg.rotation.x = side * Math.atan2(spread, h);
              leg.castShadow = true;
              o.trackGrp.add(leg);
              const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 12), concreteMat);
              foot.position.set(p.x, 0.26, side * spread);
              o.trackGrp.add(foot);
            });
            // Collar flange under spine
            const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 12), LabKit3D.matBrass());
            collar.position.set(p.x, p.y - 0.24, 0);
            o.trackGrp.add(collar);
          }
        }
      }

      // Position lead & trailing articulated coaster cars along curve
      if (o.curve) {
        const u1 = Math.max(0.07, s.trackPos);
        const u2 = Math.max(0.0, u1 - 0.095);
        [
          [o.cart, u1],
          [o.cart2, u2]
        ].forEach(([cMesh, uu]) => {
          const p = o.curve.getPoint(uu);
          const tan = o.curve.getTangent(uu);
          cMesh.position.set(p.x, p.y + 0.06, 0);
          cMesh.rotation.z = Math.atan2(tan.y, tan.x);
        });
      }

      // Update 3D Energy Pillar Heights
      const maxE = Math.max(1, s.E0);
      [
        ['Ep', s.Ep / maxE],
        ['Ek', s.Ek / maxE],
        ['Q', s.E_loss / maxE]
      ].forEach(([k, ratio]) => {
        const h = Math.max(0.02, Math.min(1, ratio));
        o.bars[k].scale.y = h;
        o.bars[k].position.y = 0.62 + (h * 3.4) / 2;
      });

      const { c, canvas, tex } = o.hudDisp;
      c.fillStyle = '#09111b';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 4;
      c.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
      c.fillStyle = '#38bdf8';
      c.font = 'bold 24px monospace';
      c.textAlign = 'center';
      c.fillText(`Ep:${s.Ep.toFixed(0)}J   Ek:${s.Ek.toFixed(0)}J`, canvas.width / 2, 36);
      c.fillStyle = '#fbbf24';
      c.fillText(`v=${s.vMs.toFixed(1)}m/s  Q:${s.E_loss.toFixed(0)}J`, canvas.width / 2, 72);
      tex.needsUpdate = true;
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.state || !o.state.playing || !o.state.solved) return;
      const s = o.state.solved;
      const curPos = o.state.trackPos ?? 0;
      const curDist = o.state.travelDist ?? curPos;

      // Real 1D track dynamics: gravity drives cart downhill/uphill, friction dissipates energy
      // Never magically bounce from the low finish back up to the high start!
      if (o.dir === undefined) o.dir = 1;
      if (curPos <= 0.005 && o.dir < 0) o.dir = 1;

      // Compute track slope dh/ds
      const eps = 0.008;
      const h1 = s.heightAt(Math.max(0, curPos - eps));
      const h2 = s.heightAt(Math.min(1, curPos + eps));
      const slope = (h2 - h1) / (2 * eps);

      // Speed from exact mechanical energy solver (s.vMs)
      const spd = s.vMs;
      // Kick-start gently at the top launch crest (s ≈ 0)
      const launchKick = curPos < 0.04 && o.dir > 0 ? 0.14 : 0;
      let stepNorm = Math.max(launchKick, spd * 0.028) * dt;

      // If kinetic energy hits 0 partway up a slope (high friction stall!), reverse under gravity!
      if (spd < 0.08 && curPos > 0.05) {
        if (Math.abs(slope) > 0.12) {
          // Gravity pulls cart back down toward the valley (opposite to slope sign)
          o.dir = slope > 0 ? -1 : 1;
          stepNorm = Math.abs(slope) * 0.16 * dt;
        } else {
          // Settled at the bottom of the valley with zero mechanical energy!
          o.state.playing = false;
          if (o.state._onStop) o.state._onStop('stalled');
          return;
        }
      }

      let nextPos = curPos + stepNorm * o.dir;
      const nextDist = curDist + Math.abs(nextPos - curPos);

      // Reached the right-side exit brake station -> stop cleanly (do NOT climb back up!)
      if (nextPos >= 1.0) {
        nextPos = 1.0;
        o.state.trackPos = 1.0;
        o.state.travelDist = nextDist;
        o.state.playing = false;
        if (o.state._onTick) o.state._onTick(1.0, nextDist);
        if (o.state._onStop) o.state._onStop('finished');
        return;
      }

      // Prevent going past start crest
      if (nextPos <= 0.0) {
        nextPos = 0.0;
        o.dir = 1;
      }

      o.state.trackPos = nextPos;
      o.state.travelDist = nextDist;
      if (o.state._onTick) o.state._onTick(nextPos, nextDist);
    }
  });

  /* ==================== 5. #78 杠杆平衡 (PRECISION BRASS LEVER BALANCE) ==================== */
  Physics3DEngine.registerScene('lever', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.8, 6.2, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      LabKit3D.addContactShadow(ctx.rootGroup, 4.2, 2.4, Y + 0.01);

      // 1. Cast-Iron & Brass Fulcrum Pedestal with Protractor Dial
      const pedBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 1.5), LabKit3D.matDarkAnodized());
      pedBase.position.set(0, Y + 0.12, 0);
      pedBase.castShadow = true;
      ctx.rootGroup.add(pedBase);
      // 4 brass leveling thumbscrews
      [[-1.0, -0.58], [1.0, -0.58], [-1.0, 0.58], [1.0, 0.58]].forEach(([sx, sz]) => {
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 16), LabKit3D.matBrass());
        screw.position.set(sx, Y + 0.24, sz);
        ctx.rootGroup.add(screw);
      });

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.65, 22), LabKit3D.matGunmetal());
      pillar.position.set(0, Y + 1.56, 0);
      pillar.castShadow = true;
      ctx.rootGroup.add(pillar);

      // Jewel knife-edge pivot housing
      const pivotY = Y + 2.95;
      const pivotHub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 24), LabKit3D.matBrass());
      pivotHub.rotation.x = Math.PI / 2;
      pivotHub.position.set(0, pivotY, 0);
      ctx.rootGroup.add(pivotHub);

      // 2. Pivoting Graduated Lever Beam (with Canvas Ruler -5..+5)
      const beamGrp = new THREE.Group();
      beamGrp.position.set(0, pivotY, 0);

      const rulerDisp = createCanvasDisplay(1024, 128);
      const rc = rulerDisp.c;
      rc.fillStyle = '#e5c16c';
      rc.fillRect(0, 0, 1024, 128);
      rc.strokeStyle = '#3b2809';
      rc.fillStyle = '#291a04';
      rc.lineWidth = 4;
      rc.strokeRect(4, 4, 1016, 120);
      rc.font = 'bold 34px monospace';
      rc.textAlign = 'center';
      for (let k = -5; k <= 5; k++) {
        const px = 512 + k * 88;
        rc.beginPath();
        rc.moveTo(px, 6);
        rc.lineTo(px, k === 0 ? 58 : 44);
        rc.stroke();
        rc.fillText(k === 0 ? 'O' : String(Math.abs(k)), px, 92);
      }
      rulerDisp.tex.needsUpdate = true;

      const beamMesh = new THREE.Mesh(
        new THREE.BoxGeometry(8.6, 0.34, 0.16),
        [
          LabKit3D.matBrass(), LabKit3D.matBrass(),
          LabKit3D.matBrass(), LabKit3D.matBrass(),
          new THREE.MeshStandardMaterial({ map: rulerDisp.tex, metalness: 0.45, roughness: 0.32 }),
          new THREE.MeshStandardMaterial({ map: rulerDisp.tex, metalness: 0.45, roughness: 0.32 })
        ]
      );
      beamMesh.castShadow = true;
      beamGrp.add(beamMesh);

      // Knurled brass balancing nuts at both ends
      [-4.45, 4.45].forEach((nx) => {
        const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 18), LabKit3D.matChrome());
        nut.rotation.z = Math.PI / 2;
        nut.position.set(nx, 0, 0);
        beamGrp.add(nut);
      });

      // Vertical balance pointer needle on beam
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.85, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      needle.position.set(0, 0.56, 0.1);
      beamGrp.add(needle);

      // Left & Right Draggable Slotted Weight Hangers (drag horizontally along beam!)
      function createHanger(actionName, color) {
        const hGrp = new THREE.Group();
        hGrp.userData = { action: actionName };
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.24), LabKit3D.matChrome());
        hGrp.add(collar);
        const hangPivot = new THREE.Group();
        hangPivot.position.y = -0.22;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 10), LabKit3D.matChrome());
        rod.position.y = -0.21;
        hangPivot.add(rod);
        const discs = [];
        for (let i = 0; i < 10; i++) {
          const d = makeSlottedWeightMesh(color, 0.26, 0.14);
          d.position.y = -0.45 - i * 0.145;
          d.castShadow = true;
          hangPivot.add(d);
          discs.push(d);
        }
        const hit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.9, 0.75), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.y = -0.8;
        hangPivot.add(hit);
        hGrp.add(hangPivot);
        ctx.clickables.push(hGrp);
        beamGrp.add(hGrp);
        return { hGrp, hangPivot, discs };
      }

      const leftH = createHanger('drag-l1', 0x3b82f6);
      const rightH = createHanger('drag-l2', 0xf97316);

      // Moment arm highlight bars (L1 blue, L2 amber)
      const armL1 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      armL1.position.set(-1, 0.26, 0.12);
      beamGrp.add(armL1);
      const armL2 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
      armL2.position.set(1, 0.26, 0.12);
      beamGrp.add(armL2);

      ctx.rootGroup.add(beamGrp);

      // Equilibrium indicator glow ring at fulcrum
      const eqRingMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.7 });
      const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 10, 28), eqRingMat);
      eqRing.position.set(0, pivotY, 0.22);
      ctx.rootGroup.add(eqRing);

      ctx.addLabel(1, '左右拖动蓝色钩码调节左力臂 L₁', new THREE.Vector3(-2.3, pivotY - 1.2, 0.4));
      ctx.addLabel(2, '支点 O（绿圈亮起即水平平衡）', new THREE.Vector3(0, pivotY + 1.15, 0));
      ctx.addLabel(3, '左右拖动橙色钩码调节右力臂 L₂', new THREE.Vector3(2.3, pivotY - 1.2, 0.4));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        beamGrp, leftH, rightH, armL1, armL2, eqRingMat,
        currTilt: 0, state: { ...initState },
        dragInit: (act) => {
          const st = ctx.getExpObjects().state;
          if (act === 'drag-l1') return st.L1 ?? 3;
          if (act === 'drag-l2') return st.L2 ?? 2;
          return null;
        }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.beamGrp) return;
      const s = PhysicsCore.solveLever(st);
      o.state = { ...st, solved: s };

      const gridUnit = 0.74;
      o.leftH.hGrp.position.x = -s.L1 * gridUnit;
      o.rightH.hGrp.position.x = s.L2 * gridUnit;
      o.leftH.discs.forEach((d, i) => { d.visible = i < s.F1; });
      o.rightH.discs.forEach((d, i) => { d.visible = i < s.F2; });

      o.armL1.scale.x = s.L1 * gridUnit;
      o.armL1.position.x = -(s.L1 * gridUnit) / 2;
      o.armL2.scale.x = s.L2 * gridUnit;
      o.armL2.position.x = (s.L2 * gridUnit) / 2;

      o.eqRingMat.color.setHex(s.isBalanced ? 0x22c55e : 0xf43f5e);
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.beamGrp || !o.state.solved) return;
      const target = -o.state.solved.tiltRad; // positive diff tilts right (negative z rotation)
      o.currTilt += (target - o.currTilt) * Math.min(1, dt * 6.5);
      o.beamGrp.rotation.z = o.currTilt;
      // Keep hanging weights strictly vertical!
      o.leftH.hangPivot.rotation.z = -o.currTilt;
      o.rightH.hangPivot.rotation.z = -o.currTilt;
    }
  });

  /* ==================== 6. #79 滑轮与滑轮组 (GANTRY CRANE & PRECISION PULLEY BLOCK) ==================== */
  Physics3DEngine.registerScene('pulley', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.8, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      LabKit3D.addContactShadow(ctx.rootGroup, 6.2, 2.8, Y + 0.01);

      // 1. Heavy-Duty Industrial Gantry Frame with Brass Gussets
      const topY = Y + 4.9;
      [-2.8, 2.8].forEach((gx) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.9, 0.28), LabKit3D.matDarkAnodized());
        col.position.set(gx, Y + 2.45, 0);
        col.castShadow = true;
        ctx.rootGroup.add(col);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 1.45), LabKit3D.matGunmetal());
        foot.position.set(gx, Y + 0.08, 0);
        ctx.rootGroup.add(foot);
      });
      const gantryBeam = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.24, 0.34), LabKit3D.matBrass());
      gantryBeam.position.set(0, topY, 0);
      gantryBeam.castShadow = true;
      ctx.rootGroup.add(gantryBeam);

      // Helper: Precision LatheGeometry V-Grooved Brass Pulley Sheave
      function createSheave(r = 0.38) {
        const grp = new THREE.Group();
        const pts = [
          new THREE.Vector2(0.06, -0.11),
          new THREE.Vector2(r, -0.11),
          new THREE.Vector2(r - 0.08, 0),
          new THREE.Vector2(r, 0.11),
          new THREE.Vector2(0.06, 0.11)
        ];
        const wheel = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), LabKit3D.matBrass());
        wheel.rotation.x = Math.PI / 2;
        grp.add(wheel);
        // Spoke marker so spinning is visually obvious!
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(r * 1.5, 0.05, 0.24), LabKit3D.matDarkAnodized());
        wheel.add(spoke);
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 14), LabKit3D.matChrome());
        axle.rotation.x = Math.PI / 2;
        grp.add(axle);
        // Side cheek plates
        [-0.14, 0.14].forEach((cz) => {
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.2, r * 2.1, 0.03), LabKit3D.matGunmetal());
          plate.position.z = cz;
          grp.add(plate);
        });
        return { grp, wheel };
      }

      const fixedPulley = createSheave(0.38);
      fixedPulley.grp.position.set(-0.35, topY - 0.56, 0);
      ctx.rootGroup.add(fixedPulley.grp);

      const movPulley = createSheave(0.38);
      movPulley.grp.position.set(-0.35, Y + 1.85, 0);
      ctx.rootGroup.add(movPulley.grp);

      // 2. Suspended Calibrated Load Crate
      const loadGrp = new THREE.Group();
      const loadBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.92, 0.92),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.32 })
      );
      loadBox.castShadow = true;
      loadGrp.add(loadBox);
      const loadDisp = createCanvasDisplay(192, 128);
      const loadPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.62),
        new THREE.MeshBasicMaterial({ map: loadDisp.tex })
      );
      loadPlate.position.z = 0.47;
      loadGrp.add(loadPlate);
      const loadEye = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 10, 20), LabKit3D.matBrass());
      loadEye.position.y = 0.54;
      loadGrp.add(loadEye);
      ctx.rootGroup.add(loadGrp);

      // 3. Draggable 3D Spring Dynamometer Handle at Free Rope End
      const handleGrp = new THREE.Group();
      handleGrp.userData = { action: 'drag-rope' };
      const dynCase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.15, 20), LabKit3D.matChrome());
      handleGrp.add(dynCase);
      const dynDisp = createCanvasDisplay(192, 128);
      const dynFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.75, 0.48),
        new THREE.MeshBasicMaterial({ map: dynDisp.tex })
      );
      dynFace.position.set(0, 0, 0.26);
      handleGrp.add(dynFace);
      const pullGrip = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.05, 12, 24),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      pullGrip.position.y = -0.72;
      handleGrp.add(pullGrip);
      const hHit = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      handleGrp.add(hHit);
      ctx.clickables.push(handleGrp);
      ctx.rootGroup.add(handleGrp);

      // Dynamic Rope Container
      const ropeGrp = new THREE.Group();
      ctx.rootGroup.add(ropeGrp);

      // Force arrow on handle
      const arrowPull = makeArrow3D(1.1, 0x22c55e, 0.055);
      ctx.rootGroup.add(arrowPull);

      ctx.addLabel(1, '精密黄铜定滑轮 / 动滑轮', new THREE.Vector3(-0.35, topY + 0.35, 0));
      ctx.addLabel(2, '上下拖动红色测力计拉绳提升重物', new THREE.Vector3(1.55, Y + 2.4, 0.35));
      ctx.addLabel(3, '重物上升 h，绳端移动 s = n·h', new THREE.Vector3(-1.35, Y + 1.1, 0.4));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, topY, fixedPulley, movPulley, loadGrp, loadDisp,
        handleGrp, dynDisp, ropeGrp, arrowPull,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-rope' ? (ctx.getExpObjects().state.liftHeightCm ?? 15) : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.loadGrp) return;
      const s = PhysicsCore.solvePulley(st);
      o.state = { ...st, solved: s };

      const liftU = (s.liftHeightCm / 40) * 1.45;
      const loadY = o.Y + 0.56 + liftU;
      const movY = loadY + 0.98;
      const fixY = o.topY - 0.56;
      const cx = -0.35;

      o.fixedPulley.grp.visible = s.mode !== 'movable';
      o.movPulley.grp.visible = s.hasMovable;

      o.loadGrp.position.set(cx, loadY, 0);
      o.movPulley.grp.position.set(cx, movY, 0);

      // Spin pulley wheels proportionally to rope travel
      o.fixedPulley.wheel.rotation.y = (s.ropePullCm / 10) * 0.9;
      o.movPulley.wheel.rotation.y = -(s.ropePullCm / 10) * 0.65;

      // Position free-end handle & build continuous braided rope path
      while (o.ropeGrp.children.length) o.ropeGrp.remove(o.ropeGrp.children[0]);
      const pts = [];
      let hx = 1.45, hy = 2.6, pullDown = true;

      if (s.mode === 'fixed') {
        hy = Math.max(o.Y + 0.85, fixY - 1.1 - liftU);
        pts.push(
          new THREE.Vector3(cx - 0.35, loadY + 0.52, 0),
          new THREE.Vector3(cx - 0.35, fixY, 0),
          new THREE.Vector3(cx, fixY + 0.36, 0),
          new THREE.Vector3(cx + 0.35, fixY, 0),
          new THREE.Vector3(hx, hy + 0.55, 0)
        );
      } else if (s.mode === 'movable') {
        pullDown = false;
        hx = cx + 0.42;
        hy = Math.min(o.topY - 0.65, movY + 1.05 + liftU * 0.5);
        pts.push(
          new THREE.Vector3(cx - 0.36, o.topY - 0.12, 0),
          new THREE.Vector3(cx - 0.36, movY, 0),
          new THREE.Vector3(cx, movY - 0.36, 0),
          new THREE.Vector3(cx + 0.36, movY, 0),
          new THREE.Vector3(hx, hy - 0.55, 0)
        );
      } else if (s.mode === 'block2') {
        hy = Math.max(o.Y + 0.85, fixY - 0.9 - liftU * 1.15);
        pts.push(
          new THREE.Vector3(cx - 0.36, fixY - 0.42, 0),
          new THREE.Vector3(cx - 0.36, movY, 0),
          new THREE.Vector3(cx, movY - 0.36, 0),
          new THREE.Vector3(cx + 0.36, movY, 0),
          new THREE.Vector3(cx + 0.36, fixY, 0),
          new THREE.Vector3(cx, fixY + 0.36, 0),
          new THREE.Vector3(cx + 0.38, fixY - 0.1, 0),
          new THREE.Vector3(hx, hy + 0.55, 0)
        );
      } else {
        // block3 (n=3, free end pulled upward!)
        pullDown = false;
        hx = 1.35;
        hy = Math.min(o.topY - 0.45, movY + 1.15 + liftU * 0.65);
        pts.push(
          new THREE.Vector3(cx - 0.36, movY + 0.42, 0),
          new THREE.Vector3(cx - 0.36, fixY, 0),
          new THREE.Vector3(cx, fixY + 0.36, 0),
          new THREE.Vector3(cx + 0.36, fixY, 0),
          new THREE.Vector3(cx + 0.36, movY, 0),
          new THREE.Vector3(cx, movY - 0.36, 0),
          new THREE.Vector3(hx - 0.35, movY + 0.15, 0),
          new THREE.Vector3(hx, hy - 0.55, 0)
        );
      }

      const ropeCurve = new THREE.CatmullRomCurve3(pts);
      const ropeMesh = new THREE.Mesh(
        new THREE.TubeGeometry(ropeCurve, 48, 0.042, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 })
      );
      o.ropeGrp.add(ropeMesh);

      o.handleGrp.position.set(hx, hy, 0);
      o.handleGrp.rotation.z = pullDown ? 0 : Math.PI;

      o.arrowPull.position.set(hx + 0.55, hy, 0);
      o.arrowPull.rotation.z = pullDown ? Math.PI : 0;
      o.arrowPull.scale.set(1, 0.5 + (s.F_pull / 50) * 1.1, 1);

      // Update Load Crate Canvas
      const ld = o.loadDisp;
      ld.c.fillStyle = '#1e293b';
      ld.c.fillRect(0, 0, ld.canvas.width, ld.canvas.height);
      ld.c.strokeStyle = '#f59e0b';
      ld.c.lineWidth = 5;
      ld.c.strokeRect(4, 4, ld.canvas.width - 8, ld.canvas.height - 8);
      ld.c.fillStyle = '#fbbf24';
      ld.c.font = 'bold 42px monospace';
      ld.c.textAlign = 'center';
      ld.c.textBaseline = 'middle';
      ld.c.fillText(`G=${s.loadN}N`, ld.canvas.width / 2, ld.canvas.height / 2);
      ld.tex.needsUpdate = true;

      // Update Dynamometer Handle Canvas
      const dd = o.dynDisp;
      dd.c.fillStyle = '#09111b';
      dd.c.fillRect(0, 0, dd.canvas.width, dd.canvas.height);
      dd.c.strokeStyle = '#22c55e';
      dd.c.lineWidth = 5;
      dd.c.strokeRect(4, 4, dd.canvas.width - 8, dd.canvas.height - 8);
      dd.c.fillStyle = '#4ade80';
      dd.c.font = 'bold 34px monospace';
      dd.c.textAlign = 'center';
      dd.c.textBaseline = 'middle';
      dd.c.fillText(`F=${s.F_pull.toFixed(1)}N`, dd.canvas.width / 2, dd.canvas.height / 2);
      dd.tex.needsUpdate = true;
    },

    animate() {}
  });
})();
