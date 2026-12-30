/* ==================== BATCH 3: 6 PRESSURE & BUOYANCY 3D SCENES (UPGRADED MUSEUM EDITION) ==================== */
/* Registers #61 Liquid Pressure, #64 Atm Pressure, #66 Hydraulic, #67 Bernoulli, #69 Archimedes, #71 Underwater Submarine */
(function () {
  if (!window.Physics3DEngine || !window.LabKit3D) return;

  function makeArrow3D(len, color, radius = 0.05) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color });
    const shaftLen = Math.max(0.12, len - 0.3);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 10), mat);
    shaft.position.y = shaftLen / 2;
    g.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.6, 0.3, 12), mat);
    head.position.y = shaftLen + 0.15;
    g.add(head);
    return g;
  }

  /* ==================== 1. #61 液体压强 (LIQUID PRESSURE TANK & PARABOLIC JETS) ==================== */
  Physics3DEngine.registerScene('liquid_pressure', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.8, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      const pedH = 1.15;
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(2.6, pedH, 2.6), LabKit3D.matDarkAnodized());
      pedestal.position.set(-2.6, Y + pedH / 2, 0);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      ctx.rootGroup.add(pedestal);
      LabKit3D.addContactShadow(ctx.rootGroup, 2.9, 2.9, Y + 0.01);

      const tankBaseY = Y + pedH;
      const tankH = 3.2;
      const tankW = 2.2;
      const mToUnit = 4.6;

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff6ff,
        transparent: true,
        opacity: 0.22,
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      });
      const tankWalls = new THREE.Mesh(new THREE.BoxGeometry(tankW, tankH, tankW), glassMat);
      tankWalls.position.set(-2.6, tankBaseY + tankH / 2, 0);
      ctx.rootGroup.add(tankWalls);

      [tankBaseY + 0.04, tankBaseY + tankH].forEach((ry) => {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(tankW + 0.1, 0.08, tankW + 0.1), LabKit3D.matBrass());
        rim.position.set(-2.6, ry, 0);
        ctx.rootGroup.add(rim);
      });

      const liqMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.56,
        roughness: 0.12,
        metalness: 0.04
      });
      const liqMesh = new THREE.Mesh(new THREE.BoxGeometry(tankW - 0.12, 1.0, tankW - 0.12), liqMat);
      liqMesh.position.set(-2.6, tankBaseY + 0.5, 0);
      ctx.rootGroup.add(liqMesh);

      const tray = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 2.4), LabKit3D.matGunmetal());
      tray.position.set(1.5, Y + 0.14, 0);
      tray.receiveShadow = true;
      ctx.rootGroup.add(tray);
      const trayWater = new THREE.Mesh(
        new THREE.BoxGeometry(5.35, 0.16, 2.15),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.52, roughness: 0.15 })
      );
      trayWater.position.set(1.5, Y + 0.24, 0);
      ctx.rootGroup.add(trayWater);

      const holeHeightsM = [0.36, 0.23, 0.10];
      const stoppers = [];
      const jetsGroup = new THREE.Group();
      ctx.rootGroup.add(jetsGroup);
      const jetStreams = [];

      holeHeightsM.forEach((hM, i) => {
        const hy = tankBaseY + hM * mToUnit;
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 16), LabKit3D.matBrass());
        nozzle.rotation.z = Math.PI / 2;
        nozzle.position.set(-2.6 + tankW / 2 + 0.08, hy, 0);
        ctx.rootGroup.add(nozzle);

        const stopperGrp = new THREE.Group();
        stopperGrp.position.set(-2.6 + tankW / 2 + 0.26, hy, 0);
        stopperGrp.userData = { action: 'toggle-hole', index: i };
        const plug = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.08, 0.22, 14),
          new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.45 })
        );
        plug.rotation.z = Math.PI / 2;
        stopperGrp.add(plug);
        const hit = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
        stopperGrp.add(hit);
        ctx.clickables.push(stopperGrp);
        ctx.rootGroup.add(stopperGrp);
        stoppers.push({ group: stopperGrp, baseX: -2.6 + tankW / 2 + 0.26, hy });

        const drops = [];
        const dropGeo = new THREE.SphereGeometry(0.065, 8, 8);
        const dropMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
        for (let k = 0; k < 10; k++) {
          const d = new THREE.Mesh(dropGeo, dropMat);
          d.visible = false;
          ctx.rootGroup.add(d);
          drops.push({ mesh: d, phase: k / 10 });
        }
        jetStreams.push({ drops, curve: null, active: false, dropMat });
      });

      const gauge = LabKit3D.createRoundChromeMeter('P', '#0284c7', 8.0, 'kPa');
      gauge.group.position.set(-2.6, Y + 0.9, 1.9);
      gauge.group.scale.setScalar(0.74);
      ctx.rootGroup.add(gauge.group);

      ctx.addLabel(1, '透明水箱（可调液面与密度）', new THREE.Vector3(-2.6, tankBaseY + tankH + 0.35, 0));
      ctx.addLabel(2, '点击红塞开关 3 个侧壁小孔', new THREE.Vector3(-1.1, tankBaseY + 1.2, 0.35));
      ctx.addLabel(3, '底部压强表 p = ρgh', new THREE.Vector3(-2.6, Y + 1.9, 1.9));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, tankBaseY, mToUnit, liqMesh, liqMat, trayWater, stoppers, jetsGroup, jetStreams, gauge,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.liqMesh) return;
      const s = PhysicsCore.solveLiquidPressure(st);
      o.state = { ...st, solved: s };

      const hUnits = s.waterHeight * o.mToUnit;
      o.liqMesh.scale.y = Math.max(0.05, hUnits);
      o.liqMesh.position.y = o.tankBaseY + hUnits / 2;
      o.liqMat.color.setHex(s.color);
      o.trayWater.material.color.setHex(s.color);
      o.gauge.update(s.bottomPressureKPa, `${s.liquidName}底压`);

      while (o.jetsGroup.children.length) o.jetsGroup.remove(o.jetsGroup.children[0]);
      const startX = -2.6 + 1.1 + 0.18;
      const floorY = o.Y + 0.28;

      s.holes.forEach((h, i) => {
        const stp = o.stoppers[i];
        stp.group.position.set(stp.baseX, stp.hy, h.open ? 0.55 : 0);
        stp.group.scale.setScalar(h.open ? 0.72 : 1.0);

        const stream = o.jetStreams[i];
        stream.dropMat.color.setHex(s.color);
        if (h.open && h.depth > 0.005) {
          const pts = [];
          const rangeUnits = h.rangeM * o.mToUnit * 1.12;
          const dyTotal = stp.hy - floorY;
          for (let k = 0; k <= 16; k++) {
            const t = k / 16;
            const px = startX + rangeUnits * t;
            const py = stp.hy - dyTotal * t * t;
            pts.push(new THREE.Vector3(px, py, 0));
          }
          const curve = new THREE.CatmullRomCurve3(pts);
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 24, 0.048, 8, false),
            new THREE.MeshPhysicalMaterial({ color: s.color, transparent: true, opacity: 0.72, roughness: 0.1 })
          );
          o.jetsGroup.add(tube);
          stream.curve = curve;
          stream.active = true;
          stream.speed = 0.8 + h.speed * 0.45;
        } else {
          stream.curve = null;
          stream.active = false;
          stream.drops.forEach((d) => { d.mesh.visible = false; });
        }
      });
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.jetStreams) return;
      o.jetStreams.forEach((stream) => {
        if (!stream.active || !stream.curve) return;
        stream.drops.forEach((d) => {
          d.phase = (d.phase + dt * stream.speed * 0.65) % 1;
          d.mesh.position.copy(stream.curve.getPoint(d.phase));
          d.mesh.visible = true;
        });
      });
    }
  });

  /* ==================== 2. #64 大气压强 (PRECISION MAGDEBURG HEMISPHERES & TENSION RIG) ==================== */
  Physics3DEngine.registerScene('atm_pressure', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.0, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const CY = Y + 2.15;

      // Cast-iron optical rail bed + dual tension winch towers (left & right)
      const railBed = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 1.85), LabKit3D.matDarkAnodized());
      railBed.position.set(0, Y + 0.11, 0);
      railBed.receiveShadow = true;
      ctx.rootGroup.add(railBed);
      LabKit3D.addContactShadow(ctx.rootGroup, 9.6, 2.3, Y + 0.01);

      [-4.1, 4.1].forEach((tx) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.55, 0.85), LabKit3D.matGunmetal());
        tower.position.set(tx, Y + 1.38, 0);
        tower.castShadow = true;
        ctx.rootGroup.add(tower);
        const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 24), LabKit3D.matBrass());
        pulley.rotation.x = Math.PI / 2;
        pulley.position.set(tx, CY, 0);
        ctx.rootGroup.add(pulley);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.95), LabKit3D.matBrass());
        cap.position.set(tx, Y + 2.68, 0);
        ctx.rootGroup.add(cap);
      });

      // Forged Copper/Brass Magdeburg Hemispheres with Flange Studs & Rubber O-Ring
      function buildHemisphere(sign) {
        const grp = new THREE.Group();
        grp.userData = { action: 'pull-test' };
        const copperMat = new THREE.MeshStandardMaterial({
          color: 0xc97b3d,
          metalness: 0.86,
          roughness: 0.22,
          side: THREE.DoubleSide
        });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.14, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2), copperMat);
        dome.rotation.z = sign < 0 ? Math.PI / 2 : -Math.PI / 2;
        dome.castShadow = true;
        grp.add(dome);

        // Stepped brass flange rim + 12 decorative alignment studs
        const flange = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.085, 14, 40), LabKit3D.matBrass());
        flange.rotation.y = Math.PI / 2;
        grp.add(flange);
        for (let b = 0; b < 12; b++) {
          const a = (b / 12) * Math.PI * 2;
          const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 8), LabKit3D.matChrome());
          stud.rotation.z = Math.PI / 2;
          stud.position.set(sign * 0.08, Math.cos(a) * 1.18, Math.sin(a) * 1.18);
          grp.add(stud);
        }
        // Black rubber vacuum O-ring gasket on left face
        if (sign < 0) {
          const gasket = new THREE.Mesh(
            new THREE.TorusGeometry(1.09, 0.045, 10, 36),
            new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 })
          );
          gasket.rotation.y = Math.PI / 2;
          grp.add(gasket);
        }

        // Forged brass boss + heavy forged iron pull shackle
        const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.24, 20), LabKit3D.matBrass());
        boss.rotation.z = Math.PI / 2;
        boss.position.x = sign * 1.18;
        grp.add(boss);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.36, 16), LabKit3D.matChrome());
        stem.rotation.z = Math.PI / 2;
        stem.position.x = sign * 1.42;
        grp.add(stem);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.068, 14, 28), LabKit3D.matChrome());
        ring.position.x = sign * 1.74;
        grp.add(ring);

        const hit = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.x = sign * 0.5;
        grp.add(hit);
        ctx.clickables.push(grp);
        return grp;
      }

      const leftHemi = buildHemisphere(-1);
      leftHemi.position.set(0, CY, 0);
      ctx.rootGroup.add(leftHemi);

      const rightHemi = buildHemisphere(1);
      rightHemi.position.set(0, CY, 0);
      ctx.rootGroup.add(rightHemi);

      // Taut steel tension cables connecting shackles to winch towers
      const cableL = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 10), LabKit3D.matChrome());
      cableL.rotation.z = Math.PI / 2;
      cableL.position.y = CY;
      ctx.rootGroup.add(cableL);
      const cableR = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 10), LabKit3D.matChrome());
      cableR.rotation.z = Math.PI / 2;
      cableR.position.y = CY;
      ctx.rootGroup.add(cableR);

      // Precision brass ball-valve stopcock on top of right hemisphere (clickable!)
      const valveGrp = new THREE.Group();
      valveGrp.position.set(0.38, CY + 1.18, 0);
      valveGrp.userData = { action: 'toggle-valve' };
      const vNut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.18, 6), LabKit3D.matBrass());
      valveGrp.add(vNut);
      const vStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.34, 14), LabKit3D.matBrass());
      vStem.position.y = 0.22;
      valveGrp.add(vStem);
      const vKnob = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.12, 0.15),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.25, roughness: 0.32 })
      );
      vKnob.position.y = 0.4;
      valveGrp.add(vKnob);
      const vHit = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      valveGrp.add(vHit);
      ctx.clickables.push(valveGrp);
      ctx.rootGroup.add(valveGrp);

      // Pulling force arrows (amber) & Atmospheric pressure squeezing arrows (cyan)
      const pullArrowL = makeArrow3D(1.3, 0xf59e0b, 0.065);
      pullArrowL.rotation.z = Math.PI / 2;
      pullArrowL.position.set(-2.1, CY + 0.52, 0);
      ctx.rootGroup.add(pullArrowL);

      const pullArrowR = makeArrow3D(1.3, 0xf59e0b, 0.065);
      pullArrowR.rotation.z = -Math.PI / 2;
      pullArrowR.position.set(2.1, CY + 0.52, 0);
      ctx.rootGroup.add(pullArrowR);

      const atmArrows = [];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const arr = makeArrow3D(0.75, 0x38bdf8, 0.042);
        const dir = new THREE.Vector3(Math.cos(ang), Math.sin(ang) * 0.65, Math.sin(ang) * 0.42).normalize();
        const pos = dir.clone().multiplyScalar(2.3);
        arr.position.set(pos.x, CY + pos.y, pos.z);
        arr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
        ctx.rootGroup.add(arr);
        atmArrows.push({ mesh: arr, dir });
      }

      // Chrome Vacuum Pressure Gauge + braided hose
      const gauge = LabKit3D.createRoundChromeMeter('P', '#06b6d4', 105, 'kPa');
      gauge.group.position.set(3.25, Y + 0.78, 1.75);
      gauge.group.scale.setScalar(0.76);
      ctx.rootGroup.add(gauge.group);

      ctx.addLabel(1, '锻造铜质马德堡半球（点击测试拉扯）', new THREE.Vector3(0, CY + 1.48, 0));
      ctx.addLabel(2, '红色放气球阀（点击放气秒开）', new THREE.Vector3(0.45, CY + 1.98, 0));
      ctx.addLabel(3, '球内真空气压表', new THREE.Vector3(3.25, Y + 1.85, 1.75));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        CY, leftHemi, rightHemi, cableL, cableR, valveGrp, vKnob,
        pullArrowL, pullArrowR, atmArrows, gauge, sepCurr: 0, wasOpened: false, state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.leftHemi) return;
      const s = PhysicsCore.solveAtmPressure(st);
      if (s.isOpened && !o.wasOpened && window.AudioFX) AudioFX.playChime();
      o.wasOpened = s.isOpened;
      o.state = { ...st, solved: s };

      const rScale = s.radiusCm / 10;
      o.leftHemi.scale.setScalar(rScale);
      o.rightHemi.scale.setScalar(rScale);
      o.gauge.update(s.pInKPa, s.airPct < 10 ? '球内近真空' : '球内气压');
      o.vKnob.rotation.y = s.airPct > 80 ? Math.PI / 2 : 0;

      const pSc = 0.25 + (s.pullForceN / 4800) * 1.3;
      o.pullArrowL.scale.set(1, pSc, 1);
      o.pullArrowR.scale.set(1, pSc, 1);
      o.pullArrowL.visible = s.pullForceN > 50;
      o.pullArrowR.visible = s.pullForceN > 50;

      const atmSc = s.deltaPKPa / 101.3;
      o.atmArrows.forEach((a) => {
        a.mesh.visible = atmSc > 0.04;
        a.mesh.scale.set(1, 0.3 + atmSc * 1.1, 1);
      });
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.leftHemi || !o.state.solved) return;
      const s = o.state.solved;
      const targetSep = s.isOpened ? 0.92 : 0.0;
      o.sepCurr += (targetSep - o.sepCurr) * Math.min(1, dt * 6.5);

      const strain = (!s.isOpened && s.holdForceN > 10) ? Math.min(1, s.pullForceN / s.holdForceN) : 0;
      const jitter = strain > 0.25 ? Math.sin(now * 0.065) * 0.025 * strain : 0;
      const rScale = s.radiusCm / 10;

      o.leftHemi.position.x = -o.sepCurr - jitter;
      o.rightHemi.position.x = o.sepCurr + jitter;
      o.valveGrp.position.x = 0.38 * rScale + o.sepCurr + jitter;
      o.valveGrp.position.y = o.CY + 1.18 * rScale;

      // Update steel tension cables dynamically between rings and winch towers
      const ringLX = -o.sepCurr - jitter - 1.85 * rScale;
      const lenL = Math.max(0.2, ringLX - (-4.0));
      o.cableL.scale.y = lenL;
      o.cableL.position.x = -4.0 + lenL / 2;

      const ringRX = o.sepCurr + jitter + 1.85 * rScale;
      const lenR = Math.max(0.2, 4.0 - ringRX);
      o.cableR.scale.y = lenR;
      o.cableR.position.x = ringRX + lenR / 2;
    }
  });

  /* ==================== 3. #66 液压传动 (INDUSTRIAL CUTAWAY HYDRAULIC CAR-LIFT PRESS) ==================== */
  Physics3DEngine.registerScene('hydraulic', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.8, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // Heavy cast-iron base manifold block + brass bleed valve handwheel
      const manifold = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.62, 2.2), LabKit3D.matDarkAnodized());
      manifold.position.set(0, Y + 0.31, 0);
      manifold.castShadow = true;
      manifold.receiveShadow = true;
      ctx.rootGroup.add(manifold);
      LabKit3D.addContactShadow(ctx.rootGroup, 7.6, 2.6, Y + 0.01);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff6ff,
        transparent: true,
        opacity: 0.24,
        roughness: 0.04,
        metalness: 0.06,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      });
      const oilMat = new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.74,
        roughness: 0.12
      });

      // Cutaway visible horizontal hydraulic conduit + brass flanged collars
      const pipeGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 4.7, 24), glassMat);
      pipeGlass.rotation.z = Math.PI / 2;
      pipeGlass.position.set(-0.1, Y + 0.42, 0.78);
      ctx.rootGroup.add(pipeGlass);
      const pipeOil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 4.6, 24), oilMat);
      pipeOil.rotation.z = Math.PI / 2;
      pipeOil.position.set(-0.1, Y + 0.42, 0.78);
      ctx.rootGroup.add(pipeOil);

      // Left (Small) Cylinder with Brass Flanges & Graduated Scale + Draggable Plunger
      const leftX = -2.45;
      const cylH = 3.15;
      const leftFlangeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.14, 28), LabKit3D.matBrass());
      leftFlangeBot.position.set(leftX, Y + 0.66, 0);
      ctx.rootGroup.add(leftFlangeBot);
      const leftFlangeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 28), LabKit3D.matBrass());
      leftFlangeTop.position.set(leftX, Y + 0.66 + cylH, 0);
      ctx.rootGroup.add(leftFlangeTop);

      const leftCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, cylH, 32, 1, true), glassMat);
      leftCyl.position.set(leftX, Y + 0.66 + cylH / 2, 0);
      ctx.rootGroup.add(leftCyl);
      const leftOil = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 1.0, 28), oilMat);
      leftOil.position.set(leftX, Y + 0.66, 0);
      ctx.rootGroup.add(leftOil);

      const leftPiston = new THREE.Group();
      leftPiston.userData = { action: 'drag-piston' };
      const lpHead = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.28, 28), LabKit3D.matChrome());
      leftPiston.add(lpHead);
      // Dual black hydraulic O-ring seals on piston
      [-0.08, 0.08].forEach((oy) => {
        const seal = new THREE.Mesh(new THREE.TorusGeometry(0.525, 0.024, 8, 28), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
        seal.rotation.x = Math.PI / 2;
        seal.position.y = oy;
        leftPiston.add(seal);
      });
      const lpRod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.05, 16), LabKit3D.matChrome());
      lpRod.position.y = 0.64;
      leftPiston.add(lpRod);
      const lpHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.36, 0.16, 24),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.25, roughness: 0.3 })
      );
      lpHandle.position.y = 1.22;
      leftPiston.add(lpHandle);
      const lpHit = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.9, 10), new THREE.MeshBasicMaterial({ visible: false }));
      lpHit.position.y = 0.6;
      leftPiston.add(lpHit);
      ctx.clickables.push(leftPiston);
      ctx.rootGroup.add(leftPiston);

      // Right (Large) Cylinder with Brass Flanges & Tie Rods + Hydraulic Lift Platform + Miniature 3D Car!
      const rightX = 2.15;
      const rightFlangeBot = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.62, 0.16, 36), LabKit3D.matBrass());
      rightFlangeBot.position.set(rightX, Y + 0.66, 0);
      ctx.rootGroup.add(rightFlangeBot);
      const rightFlangeTop = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.14, 36), LabKit3D.matBrass());
      rightFlangeTop.position.set(rightX, Y + 0.66 + cylH, 0);
      ctx.rootGroup.add(rightFlangeTop);

      // 4 Chrome Tie-Rods around the large hydraulic cylinder
      [[-1.38, -0.82], [1.38, -0.82], [-1.38, 0.82], [1.38, 0.82]].forEach(([rx, rz]) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, cylH + 0.18, 10), LabKit3D.matChrome());
        rod.position.set(rightX + rx, Y + 0.66 + cylH / 2, rz);
        ctx.rootGroup.add(rod);
      });

      const rightCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, cylH, 36, 1, true), glassMat);
      rightCyl.position.set(rightX, Y + 0.66 + cylH / 2, 0);
      ctx.rootGroup.add(rightCyl);
      const rightOil = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.0, 32), oilMat);
      rightOil.position.set(rightX, Y + 0.66, 0);
      ctx.rootGroup.add(rightOil);

      const rightPiston = new THREE.Group();
      const rpHead = new THREE.Mesh(new THREE.CylinderGeometry(1.27, 1.27, 0.3, 32), LabKit3D.matChrome());
      rightPiston.add(rpHead);
      [-0.09, 0.09].forEach((oy) => {
        const seal = new THREE.Mesh(new THREE.TorusGeometry(1.275, 0.028, 8, 36), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
        seal.rotation.x = Math.PI / 2;
        seal.position.y = oy;
        rightPiston.add(seal);
      });
      const rpRod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 18), LabKit3D.matChrome());
      rpRod.position.y = 0.46;
      rightPiston.add(rpRod);
      const rpDeck = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 1.75), LabKit3D.matDarkAnodized());
      rpDeck.position.y = 0.88;
      rpDeck.castShadow = true;
      rightPiston.add(rpDeck);
      // Yellow/black safety hazard trim on lift platform
      const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.06, 1.8), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 }));
      deckTrim.position.y = 0.82;
      rightPiston.add(deckTrim);

      // Sleek Miniature 3D Sedan Car lifted by the hydraulic jack!
      const car = new THREE.Group();
      car.position.y = 1.06;
      const carBodyMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.55, roughness: 0.22 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 1.12), carBodyMat);
      chassis.position.y = 0.34;
      chassis.castShadow = true;
      car.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.98), carBodyMat);
      cabin.position.set(-0.08, 0.72, 0);
      car.add(cabin);
      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.3, 1.01),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65, roughness: 0.08, clearcoat: 1 })
      );
      windshield.position.set(-0.08, 0.72, 0);
      car.add(windshield);
      [[-0.68, -0.56], [0.68, -0.56], [-0.68, 0.56], [0.68, 0.56]].forEach(([wx, wz]) => {
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
        tire.rotation.x = Math.PI / 2;
        tire.position.set(wx, 0.16, wz);
        car.add(tire);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12), LabKit3D.matChrome());
        rim.rotation.x = Math.PI / 2;
        rim.position.set(wx, 0.16, wz);
        car.add(rim);
      });
      rightPiston.add(car);
      ctx.rootGroup.add(rightPiston);

      // Force arrows F1 & F2
      const arrowF1 = makeArrow3D(1.1, 0xef4444, 0.055);
      arrowF1.rotation.z = Math.PI;
      ctx.rootGroup.add(arrowF1);
      const arrowF2 = makeArrow3D(1.5, 0x22c55e, 0.085);
      ctx.rootGroup.add(arrowF2);

      // Flowing oil pulse beads in front transparent conduit
      const oilBeads = [];
      const beadGeo = new THREE.SphereGeometry(0.08, 10, 10);
      const beadMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
      for (let i = 0; i < 12; i++) {
        const b = new THREE.Mesh(beadGeo, beadMat);
        b.position.set(-2.3 + (i / 11) * 4.4, Y + 0.42, 0.78);
        ctx.rootGroup.add(b);
        oilBeads.push({ mesh: b, phase: i / 12 });
      }

      // Chrome Pascal Pressure Gauge mounted at center
      const gauge = LabKit3D.createRoundChromeMeter('P', '#f59e0b', 200, 'kPa');
      gauge.group.position.set(-0.2, Y + 0.92, 1.55);
      gauge.group.scale.setScalar(0.75);
      ctx.rootGroup.add(gauge.group);

      ctx.addLabel(1, '小活塞 S₁（上下拖动下压）', new THREE.Vector3(leftX, Y + 4.4, 0));
      ctx.addLabel(2, '帕斯卡液压表 p = F₁/S₁ = F₂/S₂', new THREE.Vector3(-0.2, Y + 2.0, 1.55));
      ctx.addLabel(3, '大活塞 S₂ 举升轿车（省力放大）', new THREE.Vector3(rightX, Y + 4.7, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, leftX, rightX, leftCyl, leftOil, leftPiston, leftFlangeTop, leftFlangeBot,
        rightCyl, rightOil, rightPiston, rightFlangeTop, rightFlangeBot,
        arrowF1, arrowF2, oilBeads, gauge, state: { ...initState },
        dragInit: (act) => (act === 'drag-piston' ? ctx.getExpObjects().state.pushDepthCm : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.leftPiston) return;
      const s = PhysicsCore.solveHydraulic(st);
      o.state = { ...st, solved: s };

      const r1Scale = Math.sqrt(s.S1 / 10);
      const r2Scale = Math.sqrt(s.S2 / 100);
      [o.leftCyl, o.leftFlangeTop, o.leftFlangeBot, o.leftPiston].forEach((m) => m.scale.set(r1Scale, 1, r1Scale));
      o.leftOil.scale.x = r1Scale;
      o.leftOil.scale.z = r1Scale;

      [o.rightCyl, o.rightFlangeTop, o.rightFlangeBot].forEach((m) => m.scale.set(r2Scale, 1, r2Scale));
      o.rightOil.scale.x = r2Scale;
      o.rightOil.scale.z = r2Scale;

      const baseOilY = o.Y + 0.66;
      const leftH = Math.max(0.42, 2.5 - s.pushDepthCm * 0.085);
      const rightH = Math.min(2.85, 1.05 + s.liftHeightCm * 0.085);

      o.leftOil.scale.y = leftH;
      o.leftOil.position.y = baseOilY + leftH / 2;
      o.leftPiston.position.set(o.leftX, baseOilY + leftH + 0.14, 0);

      o.rightOil.scale.y = rightH;
      o.rightOil.position.y = baseOilY + rightH / 2;
      o.rightPiston.position.set(o.rightX, baseOilY + rightH + 0.15, 0);

      const f1Sc = 0.45 + (s.F1 / 200) * 0.85;
      o.arrowF1.scale.set(1, f1Sc, 1);
      o.arrowF1.position.set(o.leftX, baseOilY + leftH + 1.55 + f1Sc * 0.8, 0);

      const f2Sc = 0.55 + Math.min(1.5, s.F2 / 1500);
      o.arrowF2.scale.set(1, f2Sc, 1);
      o.arrowF2.position.set(o.rightX + 1.85, baseOilY + rightH + 0.6, 0);

      o.gauge.update(s.pKPa, '液体压强 p');
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.oilBeads || !o.state.solved) return;
      const speed = 0.25 + (o.state.solved.F1 / 200) * 0.45;
      o.oilBeads.forEach((b) => {
        b.phase = (b.phase + dt * speed) % 1;
        b.mesh.position.x = -2.3 + b.phase * 4.4;
      });
    }
  });

  /* ==================== 4. #67 流体压强与流速 (PRECISION WIND-TUNNEL VENTURI & AIRFOIL) ==================== */
  Physics3DEngine.registerScene('bernoulli', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.0, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const TUBE_Y = Y + 1.52;

      // 1. Industrial Shrouded Turbine Blower Fan (left, clickable to boost wind!)
      const fanGrp = new THREE.Group();
      fanGrp.position.set(-4.35, TUBE_Y, 0);
      fanGrp.userData = { action: 'boost-wind' };
      const fanCasing = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.06, 0.72, 28, 1, true), LabKit3D.matGunmetal());
      fanCasing.rotation.z = Math.PI / 2;
      fanGrp.add(fanCasing);
      const fanRimF = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.06, 12, 32), LabKit3D.matBrass());
      fanRimF.rotation.y = Math.PI / 2;
      fanRimF.position.x = 0.36;
      fanGrp.add(fanRimF);
      const fanStand = new THREE.Mesh(new THREE.BoxGeometry(0.85, TUBE_Y - Y, 1.25), LabKit3D.matDarkAnodized());
      fanStand.position.y = -(TUBE_Y - Y) / 2 - 0.1;
      fanGrp.add(fanStand);

      // 6-Blade brass turbine impeller + hub cone
      const blades = new THREE.Group();
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 16), LabKit3D.matBrass());
      hub.rotation.z = -Math.PI / 2;
      hub.position.x = 0.12;
      blades.add(hub);
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.82, 0.24), LabKit3D.matBrass());
        bl.rotation.x = ang;
        bl.rotation.y = 0.28;
        bl.position.y = Math.cos(ang) * 0.42;
        bl.position.z = Math.sin(ang) * 0.42;
        blades.add(bl);
      }
      fanGrp.add(blades);
      const fanHit = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      fanGrp.add(fanHit);
      ctx.clickables.push(fanGrp);
      ctx.rootGroup.add(fanGrp);

      // --- MODE A: FLANGED GLASS VENTURI TUBE + GRADUATED 3-COLUMN PIEZOMETER BOARD ---
      const venturiGrp = new THREE.Group();
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff6ff,
        transparent: true,
        opacity: 0.24,
        roughness: 0.04,
        metalness: 0.05,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      });

      // Cradle supports + brass pipe flanges
      [-2.5, 2.5].forEach((sx) => {
        const sup = new THREE.Mesh(new THREE.BoxGeometry(0.32, TUBE_Y - Y - 0.65, 1.15), LabKit3D.matDarkAnodized());
        sup.position.set(sx, Y + (TUBE_Y - Y - 0.65) / 2, 0);
        venturiGrp.add(sup);
        const flange = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.075, 12, 32), LabKit3D.matBrass());
        flange.rotation.y = Math.PI / 2;
        flange.position.set(sx + (sx < 0 ? 1.1 : -1.1), TUBE_Y, 0);
        venturiGrp.add(flange);
      });

      const inletCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 2.2, 32, 1, true), glassMat);
      inletCyl.rotation.z = Math.PI / 2;
      inletCyl.position.set(-2.5, TUBE_Y, 0);
      venturiGrp.add(inletCyl);

      const outletCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 2.2, 32, 1, true), glassMat);
      outletCyl.rotation.z = Math.PI / 2;
      outletCyl.position.set(2.5, TUBE_Y, 0);
      venturiGrp.add(outletCyl);

      const throatGroup = new THREE.Group();
      venturiGrp.add(throatGroup);

      // Graduated millimeter backboard behind the 3 piezometer tubes
      const scaleTex = LabKit3D.makeCanvasTex('venturi_scale_board', 512, 256, (c, w, h) => {
        c.fillStyle = '#1e293b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(148,163,184,0.35)';
        for (let y = 24; y < h - 16; y += 22) {
          c.lineWidth = (y % 44 === 0) ? 2 : 1;
          c.beginPath();
          c.moveTo(16, y);
          c.lineTo(w - 16, y);
          c.stroke();
        }
        c.fillStyle = '#94a3b8';
        c.font = 'bold 16px monospace';
        c.fillText('P₁ 粗管', 52, 24);
        c.fillText('P₂ 喉部(低压)', 195, 24);
        c.fillText('P₃ 粗管', 385, 24);
      }).tex;
      const scaleBoard = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 2.65, 0.08),
        new THREE.MeshStandardMaterial({ map: scaleTex, roughness: 0.6 })
      );
      scaleBoard.position.set(0, TUBE_Y + 0.85 + 1.32, -0.35);
      venturiGrp.add(scaleBoard);

      const colPositions = [-2.5, 0, 2.5];
      const waterCols = [];
      const colMaxH = 2.35;
      colPositions.forEach((cx) => {
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 18), LabKit3D.matBrass());
        collar.position.set(cx, TUBE_Y + 0.84, 0);
        venturiGrp.add(collar);
        const pTube = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, colMaxH + 0.24, 20, 1, true), glassMat);
        pTube.position.set(cx, TUBE_Y + 0.84 + colMaxH / 2, 0);
        venturiGrp.add(pTube);

        const colMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.13, 1.0, 18),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.3, roughness: 0.18 })
        );
        colMesh.position.set(cx, TUBE_Y + 0.84, 0);
        venturiGrp.add(colMesh);
        // Bright red meniscus float disk on top of each water column
        const meniscus = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.05, 18), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
        venturiGrp.add(meniscus);
        waterCols.push({ mesh: colMesh, meniscus, baseY: TUBE_Y + 0.84, cx });
      });
      ctx.rootGroup.add(venturiGrp);

      // --- MODE B: PRECISION WIND-TUNNEL AIRFOIL WITH WING RIBS & GUIDE FRAME ---
      const airfoilGrp = new THREE.Group();
      airfoilGrp.visible = false;
      const gFrameBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 2.6), LabKit3D.matDarkAnodized());
      gFrameBase.position.set(0.2, Y + 0.1, 0);
      airfoilGrp.add(gFrameBase);
      [-1.15, 1.15].forEach((gz) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.8, 14), LabKit3D.matChrome());
        rod.position.set(0.2, Y + 1.95, gz);
        airfoilGrp.add(rod);
      });

      const wingNode = new THREE.Group();
      wingNode.position.set(0.2, TUBE_Y, 0);
      const wingShape = new THREE.Shape();
      wingShape.moveTo(-1.75, -0.14);
      wingShape.quadraticCurveTo(-0.55, 0.76, 1.75, -0.04);
      wingShape.quadraticCurveTo(0.0, -0.2, -1.75, -0.14);
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 2.2, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.045 });
      wingGeo.translate(0, 0, -1.1);
      const wingMesh = new THREE.Mesh(wingGeo, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.52, roughness: 0.24 }));
      wingMesh.castShadow = true;
      wingNode.add(wingMesh);
      // Red aerospace leading-edge stripe & brass guide bushings
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.26), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 }));
      stripe.position.set(-1.35, 0.06, 0);
      wingNode.add(stripe);
      [-1.15, 1.15].forEach((gz) => {
        const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), LabKit3D.matBrass());
        bush.position.set(0, 0.05, gz);
        wingNode.add(bush);
      });

      const liftArrow = makeArrow3D(1.5, 0x22c55e, 0.075);
      liftArrow.position.set(0, 0.62, 0);
      wingNode.add(liftArrow);
      airfoilGrp.add(wingNode);
      ctx.rootGroup.add(airfoilGrp);

      // Animated Airflow Streamline Particles
      const airDots = [];
      const dotGeo = new THREE.SphereGeometry(0.068, 8, 8);
      for (let i = 0; i < 45; i++) {
        const lane = (i % 7) - 3;
        const mat = new THREE.MeshBasicMaterial({ color: lane > 0 ? 0x38bdf8 : 0x7dd3fc });
        const m = new THREE.Mesh(dotGeo, mat);
        ctx.rootGroup.add(m);
        airDots.push({ mesh: m, mat, x: -3.6 + (i / 45) * 7.4, lane, z: ((i % 3) - 1) * 0.28 });
      }

      ctx.addLabel(1, '涡轮鼓风机（点击加速风速）', new THREE.Vector3(-4.35, TUBE_Y + 1.32, 0));
      ctx.addLabel(2, '细管喉部（流速大 → 液柱低）', new THREE.Vector3(0, TUBE_Y + 3.55, 0));
      ctx.addLabel(3, '粗管段（流速小 → 液柱高）', new THREE.Vector3(2.5, TUBE_Y + 3.55, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, TUBE_Y, blades, venturiGrp, throatGroup, glassMat, waterCols, colMaxH,
        airfoilGrp, wingNode, liftArrow, airDots, wingCurrY: TUBE_Y, state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.venturiGrp) return;
      const s = PhysicsCore.solveBernoulli(st);
      o.state = { ...st, solved: s };

      const isWing = s.mode === 'airfoil';
      o.venturiGrp.visible = !isWing;
      o.airfoilGrp.visible = isWing;

      if (!isWing) {
        while (o.throatGroup.children.length) o.throatGroup.remove(o.throatGroup.children[0]);
        const rWide = 0.82;
        const rThroat = Math.max(0.32, rWide * Math.sqrt(s.throatRatio));

        const leftTaper = new THREE.Mesh(new THREE.CylinderGeometry(rThroat, rWide, 0.9, 28, 1, true), o.glassMat);
        leftTaper.rotation.z = -Math.PI / 2;
        leftTaper.position.set(-0.95, o.TUBE_Y, 0);
        o.throatGroup.add(leftTaper);

        const midThroat = new THREE.Mesh(new THREE.CylinderGeometry(rThroat, rThroat, 1.0, 28, 1, true), o.glassMat);
        midThroat.rotation.z = Math.PI / 2;
        midThroat.position.set(0, o.TUBE_Y, 0);
        o.throatGroup.add(midThroat);

        const rightTaper = new THREE.Mesh(new THREE.CylinderGeometry(rWide, rThroat, 0.9, 28, 1, true), o.glassMat);
        rightTaper.rotation.z = -Math.PI / 2;
        rightTaper.position.set(0.95, o.TUBE_Y, 0);
        o.throatGroup.add(rightTaper);

        const hs = [s.colH1, s.colH2, s.colH3];
        o.waterCols.forEach((wc, idx) => {
          const h = hs[idx] * o.colMaxH;
          wc.mesh.scale.y = h;
          wc.mesh.position.y = wc.baseY + h / 2;
          wc.meniscus.position.set(wc.cx, wc.baseY + h, 0);
        });
      } else {
        const lSc = 0.35 + Math.min(1.8, s.liftForceN / 22);
        o.liftArrow.scale.set(1, lSc, 1);
      }
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.blades || !o.state.solved) return;
      const s = o.state.solved;
      o.blades.rotation.x += dt * (2.5 + s.flowSpeed * 1.45);

      if (s.mode === 'venturi') {
        const rWide = 0.72;
        const rThroat = Math.max(0.28, rWide * Math.sqrt(s.throatRatio));
        o.airDots.forEach((d) => {
          const inThroat = Math.exp(-(d.x * d.x) / 1.15);
          const localSpeed = s.v1 + (s.v2 - s.v1) * inThroat;
          d.x += dt * localSpeed * 0.48;
          if (d.x > 3.7) d.x = -3.7;
          const rLocal = rWide - (rWide - rThroat) * inThroat;
          d.mesh.position.set(d.x, o.TUBE_Y + (d.lane / 3.4) * rLocal, d.z * (rLocal / rWide));
          d.mat.color.setHex(inThroat > 0.45 ? 0xffb74d : 0x38bdf8);
        });
      } else {
        const targetY = o.TUBE_Y + Math.min(1.45, s.liftForceN * 0.045);
        o.wingCurrY += (targetY - o.wingCurrY) * Math.min(1, dt * 5);
        o.wingNode.position.y = o.wingCurrY;

        o.airDots.forEach((d) => {
          const isTop = d.lane >= 0;
          const nearWing = Math.exp(-((d.x - 0.2) * (d.x - 0.2)) / 2.2);
          const spd = isTop ? (s.v1 + (s.vTop - s.v1) * nearWing) : s.vBot;
          d.x += dt * spd * 0.52;
          if (d.x > 3.8) d.x = -3.6;
          const arch = isTop ? nearWing * 0.65 : -nearWing * 0.16;
          const baseY = o.wingCurrY + (isTop ? 0.28 + d.lane * 0.24 : -0.32 + d.lane * 0.22);
          d.mesh.position.set(d.x, baseY + arch, d.z * 2.0);
          d.mat.color.setHex(isTop && nearWing > 0.35 ? 0xf59e0b : 0x38bdf8);
        });
      }
    }
  });

  /* ==================== 5. #69 阿基米德原理 (PRECISION DYNAMOMETER, OVERFLOW CUP & DIGITAL SCALE) ==================== */
  Physics3DEngine.registerScene('archimedes', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.0, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // 1. Cast-Iron Retort Stand + Brass Bosshead Clamp
      const standBase = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.2, 2.3), LabKit3D.matDarkAnodized());
      standBase.position.set(-1.55, Y + 0.1, 0);
      standBase.castShadow = true;
      ctx.rootGroup.add(standBase);
      const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 5.55, 18), LabKit3D.matChrome());
      standPole.position.set(-2.75, Y + 2.85, 0);
      ctx.rootGroup.add(standPole);
      const bossClamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), LabKit3D.matBrass());
      bossClamp.position.set(-2.75, Y + 5.32, 0);
      ctx.rootGroup.add(bossClamp);
      const standArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.65, 14), LabKit3D.matChrome());
      standArm.rotation.z = Math.PI / 2;
      standArm.position.set(-1.95, Y + 5.32, 0);
      ctx.rootGroup.add(standArm);

      // 2. High-Precision Transparent Tubular Spring Dynamometer with Real Helical Spring!
      const dynX = -1.25;
      const dynTopY = Y + 5.22;
      const dynH = 1.62;
      const dynCapTop = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.14, 20), LabKit3D.matBrass());
      dynCapTop.position.set(dynX, dynTopY, 0);
      ctx.rootGroup.add(dynCapTop);
      const dynTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.21, dynH, 24, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide })
      );
      dynTube.position.set(dynX, dynTopY - dynH / 2, 0);
      ctx.rootGroup.add(dynTube);
      // Engraved Newton scale plate on back of dynamometer
      const dynScaleTex = LabKit3D.makeCanvasTex('arch_dyn_scale', 128, 512, (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#1e293b';
        for (let i = 0; i <= 20; i++) {
          const y = 32 + (i / 20) * (h - 64);
          c.lineWidth = i % 5 === 0 ? 4 : 2;
          c.beginPath();
          c.moveTo(12, y);
          c.lineTo(i % 5 === 0 ? 58 : 38, y);
          c.stroke();
          if (i % 5 === 0) {
            c.fillStyle = '#0f172a';
            c.font = 'bold 26px monospace';
            c.fillText((i * 2) + 'N', 66, y + 8);
          }
        }
      }).tex;
      const dynBack = new THREE.Mesh(new THREE.PlaneGeometry(0.32, dynH - 0.08), new THREE.MeshBasicMaterial({ map: dynScaleTex }));
      dynBack.position.set(dynX, dynTopY - dynH / 2, -0.02);
      ctx.rootGroup.add(dynBack);

      // Real coiled chrome helical spring inside dynamometer (scales physically with F_pull!)
      const spPts = [];
      for (let i = 0; i <= 64; i++) {
        const t = i / 64;
        const a = t * 9 * Math.PI * 2;
        spPts.push(new THREE.Vector3(Math.cos(a) * 0.095, -t, Math.sin(a) * 0.095));
      }
      const dynSpring = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spPts), 80, 0.016, 6, false),
        LabKit3D.matChrome()
      );
      dynSpring.position.set(dynX, dynTopY - 0.08, 0.04);
      ctx.rootGroup.add(dynSpring);

      const dynPointer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.06, 20),
        new THREE.MeshBasicMaterial({ color: 0xe11d48 })
      );
      dynPointer.position.set(dynX, dynTopY - 0.6, 0);
      ctx.rootGroup.add(dynPointer);

      // Hanging steel rod + Draggable Turned Metal Calibration Weight
      const hangLine = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8), LabKit3D.matChrome());
      ctx.rootGroup.add(hangLine);

      const objGrp = new THREE.Group();
      objGrp.userData = { action: 'drag-submerge' };
      const objMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.84, roughness: 0.22 });
      const objCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.15, 28), objMat);
      objCyl.castShadow = true;
      objGrp.add(objCyl);
      [-0.45, 0.45].forEach((ry) => {
        const groove = new THREE.Mesh(new THREE.TorusGeometry(0.442, 0.016, 8, 28), LabKit3D.matDarkAnodized());
        groove.rotation.x = Math.PI / 2;
        groove.position.y = ry;
        objGrp.add(groove);
      });
      const objCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 18), LabKit3D.matBrass());
      objCap.position.y = 0.62;
      objGrp.add(objCap);
      const objHook = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 10, 18), LabKit3D.matBrass());
      objHook.position.y = 0.76;
      objGrp.add(objHook);
      const objHit = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.65, 10), new THREE.MeshBasicMaterial({ visible: false }));
      objGrp.add(objHit);
      ctx.clickables.push(objGrp);
      ctx.rootGroup.add(objGrp);

      // Buoyancy (green up) & Gravity (red down) 3D Force Arrows
      const arrowFbuoy = makeArrow3D(1.0, 0x22c55e, 0.055);
      ctx.rootGroup.add(arrowFbuoy);
      const arrowG = makeArrow3D(1.0, 0xef4444, 0.055);
      arrowG.rotation.z = Math.PI;
      ctx.rootGroup.add(arrowG);

      // 3. Graduated Borosilicate Overflow Cup (溢水杯) with Lip Rim & Curved Glass Spout
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdff6ff, transparent: true, opacity: 0.26, roughness: 0.04, clearcoat: 1.0, side: THREE.DoubleSide
      });
      const cupBaseY = Y + 0.2;
      const cupH = 2.15;
      const overflowCup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, cupH, 36, 1, true), glassMat);
      overflowCup.position.set(dynX, cupBaseY + cupH / 2, 0);
      ctx.rootGroup.add(overflowCup);
      const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.032, 10, 36), glassMat);
      cupRim.rotation.x = Math.PI / 2;
      cupRim.position.set(dynX, cupBaseY + cupH, 0);
      ctx.rootGroup.add(cupRim);

      const cupLiqMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.56, roughness: 0.1 });
      const cupLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 0.90, 1.65, 32), cupLiqMat);
      cupLiq.position.set(dynX, cupBaseY + 0.84, 0);
      ctx.rootGroup.add(cupLiq);

      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.98, 16), glassMat);
      spout.rotation.z = -1.15;
      spout.position.set(dynX + 1.25, cupBaseY + 1.52, 0);
      ctx.rootGroup.add(spout);

      // 4. Precision Digital Electronic Scale (LED readout for G排!) + Graduated Catch Beaker
      const catchX = 1.48;
      const scaleBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.34, 1.95), LabKit3D.matGunmetal());
      scaleBody.position.set(catchX, Y + 0.17, 0);
      scaleBody.castShadow = true;
      ctx.rootGroup.add(scaleBody);
      const scalePan = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.06, 28), LabKit3D.matChrome());
      scalePan.position.set(catchX, Y + 0.36, -0.05);
      ctx.rootGroup.add(scalePan);

      // Live LED Digital Screen on front of electronic scale!
      const ledTex = LabKit3D.makeCanvasTex(null, 256, 96, () => {});
      const ledScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 0.32),
        new THREE.MeshBasicMaterial({ map: ledTex.tex })
      );
      ledScreen.position.set(catchX, Y + 0.19, 0.985);
      ctx.rootGroup.add(ledScreen);

      const catchCup = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 1.38, 32, 1, true), glassMat);
      catchCup.position.set(catchX, Y + 0.39 + 0.69, -0.05);
      ctx.rootGroup.add(catchCup);
      const catchRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.026, 8, 32), glassMat);
      catchRim.rotation.x = Math.PI / 2;
      catchRim.position.set(catchX, Y + 0.39 + 1.38, -0.05);
      ctx.rootGroup.add(catchRim);
      const catchLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 1.0, 28), cupLiqMat);
      catchLiq.position.set(catchX, Y + 0.4, -0.05);
      ctx.rootGroup.add(catchLiq);

      const pourCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dynX + 1.66, cupBaseY + 1.32, 0),
        new THREE.Vector3(catchX - 0.18, cupBaseY + 1.02, -0.02),
        new THREE.Vector3(catchX, Y + 0.68, -0.05)
      ]);
      const pourTube = new THREE.Mesh(
        new THREE.TubeGeometry(pourCurve, 20, 0.048, 8, false),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.76 })
      );
      pourTube.visible = false;
      ctx.rootGroup.add(pourTube);

      // Chrome Force Meter showing F_pull
      const gauge = LabKit3D.createRoundChromeMeter('F', '#2e9e6f', 40, 'N');
      gauge.group.position.set(3.65, Y + 0.85, 0.6);
      gauge.group.scale.setScalar(0.76);
      ctx.rootGroup.add(gauge.group);

      ctx.addLabel(1, '透明螺旋弹簧测力计（F拉 = G - F浮）', new THREE.Vector3(dynX, Y + 5.55, 0));
      ctx.addLabel(2, '车削砝码（上下拖动浸入溢水杯）', new THREE.Vector3(dynX, Y + 2.65, 0.6));
      ctx.addLabel(3, '电子秤与接水烧杯（直读 G排 = F浮）', new THREE.Vector3(catchX, Y + 2.05, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, dynX, dynTopY, cupBaseY, dynSpring, dynPointer, hangLine, objGrp, objMat, objCyl,
        arrowFbuoy, arrowG, cupLiqMat, catchLiq, pourTube, ledTex, gauge,
        lastSub: 0, pourTimer: 0, state: { ...initState },
        dragInit: (act) => (act === 'drag-submerge' ? ctx.getExpObjects().state.submergedPct : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.objGrp) return;
      const s = PhysicsCore.solveArchimedes(st);
      if (s.submergedPct > o.lastSub + 0.5) o.pourTimer = 0.6;
      o.lastSub = s.submergedPct;
      o.state = { ...st, solved: s };

      o.objMat.color.setHex(s.objColor);
      o.cupLiqMat.color.setHex(s.liqColor);
      o.pourTube.material.color.setHex(s.liqColor);

      const vSc = Math.pow(s.objVolumeCm3 / 200, 1 / 3);
      o.objCyl.scale.set(vSc, 1, vSc);

      const topY = o.cupBaseY + 2.34;
      const botY = o.cupBaseY + 1.02;
      const objY = topY - (s.submergedPct / 100) * (topY - botY);
      o.objGrp.position.set(o.dynX, objY, 0);

      // Physically stretch/contract coiled chrome spring with F_pull!
      const pullNorm = Math.min(1, s.F_pull / 40);
      const springLen = 0.35 + pullNorm * 1.05;
      o.dynSpring.scale.y = springLen;
      const pointerY = o.dynTopY - 0.08 - springLen;
      o.dynPointer.position.y = pointerY;

      const hookY = objY + 0.76;
      const lineLen = Math.max(0.1, pointerY - hookY);
      o.hangLine.scale.y = lineLen;
      o.hangLine.position.set(o.dynX, hookY + lineLen / 2, 0);

      o.gauge.update(s.F_pull, '测力计示数');

      // Update LED digital scale screen with exact G_disp!
      const { ctx: c, canvas, tex } = o.ledTex;
      c.fillStyle = '#07131d';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.strokeStyle = '#1e3a5f';
      c.lineWidth = 4;
      c.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
      c.fillStyle = '#38e8ff';
      c.font = 'bold 42px monospace';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`G排 ${s.G_disp.toFixed(2)} N`, canvas.width / 2, canvas.height / 2 + 2);
      tex.needsUpdate = true;

      const dispH = Math.max(0.02, (s.vDispCm3 / 500) * 1.15);
      o.catchLiq.scale.y = dispH;
      o.catchLiq.position.y = o.Y + 0.4 + dispH / 2;
      o.catchLiq.visible = s.vDispCm3 > 1;

      const fbSc = Math.min(1.8, s.F_buoy / 3.5);
      o.arrowFbuoy.visible = s.F_buoy > 0.05;
      o.arrowFbuoy.scale.set(1, Math.max(0.25, fbSc), 1);
      o.arrowFbuoy.position.set(o.dynX - 0.75, objY, 0);

      const gSc = Math.min(1.8, s.G / 10);
      o.arrowG.scale.set(1, Math.max(0.35, gSc), 1);
      o.arrowG.position.set(o.dynX + 0.75, objY, 0);
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.pourTube) return;
      if (o.pourTimer > 0) {
        o.pourTimer = Math.max(0, o.pourTimer - dt);
        o.pourTube.visible = true;
      } else {
        o.pourTube.visible = false;
      }
    }
  });

  /* ==================== 6. #71 浮力的实际应用 (FULL-BLEED UNDERWATER REAL SUBMARINE) ==================== */
  Physics3DEngine.registerScene('submarine', {
    build(ctx, initState) {
      ctx.clearScene();
      // Full-bleed underwater atmosphere — NO glass box, NO wooden table!
      if (ctx.scene) {
        ctx.scene.background = new THREE.Color(0x062944);
        ctx.scene.fog = new THREE.FogExp2(0x062944, 0.028);
      }

      // 1. Animated GLSL Ocean Surface Overhead (Snell's window + sunlit wave caustics!)
      const surfaceUniforms = { uTime: { value: 0 } };
      const oceanSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(54, 54, 46, 46),
        new THREE.ShaderMaterial({
          uniforms: surfaceUniforms,
          side: THREE.DoubleSide,
          transparent: true,
          vertexShader: `
            uniform float uTime;
            varying vec2 vUv;
            varying float vWave;
            void main() {
              vUv = uv;
              vec3 pos = position;
              float w1 = sin(pos.x * 0.52 + uTime * 1.35) * cos(pos.y * 0.44 + uTime * 1.05) * 0.26;
              float w2 = sin(pos.x * 1.15 - uTime * 1.8 + pos.y * 0.85) * 0.11;
              pos.z += w1 + w2;
              vWave = w1 + w2;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            varying float vWave;
            void main() {
              float dist = length(vUv - 0.5) * 2.0;
              float caustic = pow(max(0.0, 0.5 + vWave * 1.85), 2.1);
              float snell = smoothstep(0.96, 0.05, dist);
              vec3 col = mix(vec3(0.03, 0.19, 0.34), vec3(0.32, 0.84, 0.98), (0.32 + caustic * 0.65) * snell);
              gl_FragColor = vec4(col, smoothstep(1.05, 0.2, dist) * 0.82);
            }
          `
        })
      );
      oceanSurface.rotation.x = Math.PI / 2;
      oceanSurface.position.set(0, 5.2, 0);
      ctx.rootGroup.add(oceanSurface);

      // 2. Sculpted 3D Seabed Ocean Floor
      const bedGeo = new THREE.PlaneGeometry(34, 34, 44, 44);
      bedGeo.rotateX(-Math.PI / 2);
      const pAttr = bedGeo.attributes.position;
      const bCols = [];
      for (let i = 0; i < pAttr.count; i++) {
        const vx = pAttr.getX(i), vz = pAttr.getZ(i);
        const h = Math.sin(vx * 0.35) * Math.cos(vz * 0.32) * 0.6 + Math.sin(vx * 0.8 + vz * 0.55) * 0.22;
        pAttr.setY(i, h);
        const t = Math.max(0, Math.min(1, (h + 0.8) / 1.6));
        bCols.push(0.08 + t * 0.16, 0.18 + t * 0.22, 0.26 + t * 0.22);
      }
      bedGeo.setAttribute('color', new THREE.Float32BufferAttribute(bCols, 3));
      bedGeo.computeVertexNormals();
      const seabed = new THREE.Mesh(bedGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
      seabed.position.set(0, -1.5, 0);
      ctx.rootGroup.add(seabed);

      // 3. Drifting Underwater Marine Snow Particles
      const snowPos = new Float32Array(200 * 3);
      for (let i = 0; i < 200; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 20;
        snowPos[i * 3 + 1] = -1.5 + Math.random() * 7.2;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const marineSnow = new THREE.Points(
        snowGeo,
        new THREE.PointsMaterial({ color: 0xa5f3fc, size: 0.065, transparent: true, opacity: 0.55 })
      );
      ctx.rootGroup.add(marineSnow);

      // 4. REAL STREAMLINED 3D SUBMARINE WITH CUTAWAY BALLAST TANKS!
      const sub = new THREE.Group();
      sub.position.set(0, 2.2, 0);
      sub.userData = { action: 'toggle-dive' };

      // Streamlined LatheGeometry Submarine Hull (semi-transparent cutaway midsection!)
      const hullPts = [
        new THREE.Vector2(0.02, -2.65),
        new THREE.Vector2(0.24, -2.3),
        new THREE.Vector2(0.54, -1.75),
        new THREE.Vector2(0.76, -1.1),
        new THREE.Vector2(0.78, 1.15),
        new THREE.Vector2(0.68, 1.85),
        new THREE.Vector2(0.45, 2.28),
        new THREE.Vector2(0.02, 2.48)
      ];
      const hullGeo = new THREE.LatheGeometry(hullPts, 36);
      hullGeo.rotateZ(-Math.PI / 2);
      const hullMat = new THREE.MeshPhysicalMaterial({
        color: 0x263547,
        transparent: true,
        opacity: 0.44,
        metalness: 0.62,
        roughness: 0.26,
        clearcoat: 0.85,
        side: THREE.DoubleSide
      });
      const hullMesh = new THREE.Mesh(hullGeo, hullMat);
      sub.add(hullMesh);

      // Hull structural rib rings + red lower waterline stripe
      [-1.45, -0.55, 0.55, 1.45].forEach((rx) => {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(rx === -1.45 || rx === 1.45 ? 0.72 : 0.785, 0.028, 8, 36), LabKit3D.matGunmetal());
        rib.rotation.y = Math.PI / 2;
        rib.position.x = rx;
        sub.add(rib);
      });

      // Streamlined Conning Tower (Sail / 指挥塔围壳) + Diving Planes + Periscopes
      const sail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 0.82, 20),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.32 })
      );
      sail.scale.set(1.85, 1, 0.85);
      sail.position.set(0.35, 1.05, 0);
      sub.add(sail);
      const sailBand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.46), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 }));
      sailBand.position.set(0.35, 1.28, 0);
      sub.add(sailBand);
      // Fairwater diving planes on sail
      const sailPlanes = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.45), LabKit3D.matGunmetal());
      sailPlanes.position.set(0.45, 1.05, 0);
      sub.add(sailPlanes);
      // Dual periscopes & radar mast
      [0.25, 0.52].forEach((px, idx) => {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, idx === 0 ? 0.65 : 0.48, 10), LabKit3D.matChrome());
        mast.position.set(px, 1.65, 0);
        sub.add(mast);
      });

      // Cruciform Stern Rudders & Diving Planes + Spinning 5-Blade Brass Propeller
      const sternV = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.28, 0.06), LabKit3D.matGunmetal());
      sternV.position.set(-2.15, 0, 0);
      sub.add(sternV);
      const sternH = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 1.38), LabKit3D.matGunmetal());
      sternH.position.set(-2.15, 0, 0);
      sub.add(sternH);

      const prop = new THREE.Group();
      prop.position.set(-2.68, 0, 0);
      const propHub = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 12), LabKit3D.matBrass());
      propHub.rotation.z = Math.PI / 2;
      prop.add(propHub);
      for (let i = 0; i < 5; i++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.64, 0.14), LabKit3D.matBrass());
        bl.rotation.x = (i * Math.PI * 2) / 5;
        bl.rotation.y = 0.25;
        prop.add(bl);
      }
      sub.add(prop);

      // Volumetric Underwater Headlight Cone at Bow
      const headlight = new THREE.Mesh(
        new THREE.ConeGeometry(1.05, 4.2, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
      );
      headlight.rotation.z = Math.PI / 2;
      headlight.position.set(4.5, -0.05, 0);
      sub.add(headlight);

      // Internal Cutaway Ballast Water Tanks (front & rear chambers + yellow compressed air bottles!)
      const ballastMeshes = [];
      [-0.82, 0.82].forEach((bx) => {
        const tankCage = new THREE.Mesh(
          new THREE.BoxGeometry(1.12, 0.86, 0.86),
          new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.42 })
        );
        tankCage.position.set(bx, -0.05, 0);
        sub.add(tankCage);

        const bWater = new THREE.Mesh(
          new THREE.BoxGeometry(1.04, 0.8, 0.78),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, transparent: true, opacity: 0.88 })
        );
        bWater.position.set(bx, -0.45, 0);
        sub.add(bWater);
        ballastMeshes.push(bWater);
      });
      // High-pressure compressed air cylinder between the two ballast tanks
      const airTank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.78, 18),
        new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.55, roughness: 0.28 })
      );
      airTank.position.set(0, 0.12, 0);
      sub.add(airTank);

      // 3D Force Arrows: F浮 (green up, constant when submerged) vs G (red down, changes with ballast)
      const arrowF = makeArrow3D(1.5, 0x22c55e, 0.068);
      arrowF.position.set(-0.65, 1.05, 0.78);
      sub.add(arrowF);

      const arrowG = makeArrow3D(1.5, 0xef4444, 0.068);
      arrowG.rotation.z = Math.PI;
      arrowG.position.set(0.65, -0.95, 0.78);
      sub.add(arrowG);

      const subHit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
      sub.add(subHit);
      ctx.clickables.push(sub);
      ctx.rootGroup.add(sub);

      // Rising compressed-air ballast bubbles
      const bubbles = [];
      const bubGeo = new THREE.SphereGeometry(0.07, 8, 8);
      const bubMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78 });
      for (let i = 0; i < 24; i++) {
        const b = new THREE.Mesh(bubGeo, bubMat);
        b.visible = false;
        ctx.rootGroup.add(b);
        bubbles.push({ mesh: b, phase: i / 24, ox: (Math.random() - 0.5) * 2.4, oz: (Math.random() - 0.5) * 0.7 });
      }

      ctx.addLabel(1, '透视压载水舱（注水增重 / 排水减重）', new THREE.Vector3(0, 3.6, 0));
      ctx.addLabel(2, '绿箭 F浮（不变） vs 红箭 G（可变）', new THREE.Vector3(1.5, 2.4, 0.85));
      ctx.addLabel(3, '点击潜水艇一键切换下潜/上浮', new THREE.Vector3(-2.6, 1.4, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        surfaceUniforms, marineSnow, sub, prop, ballastMeshes, arrowF, arrowG, bubbles,
        currY: 2.2, state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.sub) return;
      const s = PhysicsCore.solveSubmarine(st);
      o.state = { ...st, solved: s };

      // Slight ocean tint shift between seawater & freshwater
      if (ctx.scene) {
        const col = new THREE.Color(s.liquid === 'seawater' ? 0x062944 : 0x0a3854);
        ctx.scene.background = col;
        if (ctx.scene.fog) ctx.scene.fog.color.copy(col);
      }

      const fill = Math.max(0.02, s.ballastPct / 100);
      o.ballastMeshes.forEach((bm) => {
        bm.visible = s.ballastPct > 1;
        bm.scale.y = fill;
        bm.position.y = -0.45 + (fill * 0.8) / 2;
      });

      o.arrowF.scale.set(1, s.F_buoyFull / 10000, 1);
      o.arrowG.scale.set(1, s.G_total / 10000, 1);
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.sub || !o.state.solved) return;
      const s = o.state.solved;

      o.surfaceUniforms.uTime.value = now * 0.001;
      o.marineSnow.rotation.y += dt * 0.014;
      o.prop.rotation.x += dt * 8.0;

      // Smooth buoyancy vertical motion between ocean surface (y=4.1) and seabed (y=0.35)
      const topY = 4.05;
      const botY = 0.4;
      const targetY = topY - s.targetDepthNorm * (topY - botY);
      o.currY += (targetY - o.currY) * Math.min(1, dt * 2.0);
      o.sub.position.y = o.currY + Math.sin(now * 0.0022) * 0.06;
      o.sub.rotation.z = (targetY - o.currY) * 0.075;

      if (ctx.labelAnchors[0]) ctx.labelAnchors[0].pos.set(0, o.currY + 1.55, 0);
      if (ctx.labelAnchors[1]) ctx.labelAnchors[1].pos.set(1.5, o.currY + 0.3, 0.85);

      const showBub = s.stateCode === 'floating' || Math.abs(targetY - o.currY) > 0.12;
      o.bubbles.forEach((b) => {
        b.mesh.visible = showBub;
        if (!showBub) return;
        b.phase = (b.phase + dt * 0.52) % 1;
        const py = o.currY + 0.25 + b.phase * (5.1 - o.currY);
        b.mesh.position.set(b.ox, Math.min(5.05, py), b.oz);
      });
    }
  });
})();
