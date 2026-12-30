/* ==================== BATCH 1: 6 ELECTRICITY & ELECTROMAGNETISM 3D SCENES ==================== */
/* Registers #89 Rheostat, #94 Magnet, #95 Oersted/Solenoid, #96 Electromagnet, #97 Motor, #98 Generator */
(function () {
  if (!window.Physics3DEngine || !window.LabKit3D) return;

  function makeArrow3D(len, color, radius = 0.045) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color });
    const shaftLen = Math.max(0.1, len - 0.28);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 10), mat);
    shaft.position.y = shaftLen / 2;
    g.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.5, 0.28, 12), mat);
    head.position.y = shaftLen + 0.14;
    g.add(head);
    return g;
  }

  /* ==================== 1. #89 滑动变阻器 (SLIDING RHEOSTAT) ==================== */
  Physics3DEngine.registerScene('rheostat', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.4, 6.8, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // DC Power Supply (left)
      const psu = LabKit3D.createDCPowerSupply(ctx.clickables);
      psu.group.position.set(-3.65, Y, 0.25);
      psu.group.rotation.y = 0.22;
      ctx.rootGroup.add(psu.group);

      // Sculpted Edison Bulb (back right)
      const bulb = LabKit3D.createEdisonBulb3D(0, null);
      bulb.group.position.set(2.55, Y, -1.65);
      ctx.rootGroup.add(bulb.group);

      // Round Chrome Ammeter (right)
      const amm = LabKit3D.createRoundChromeMeter('A', '#2f7de1', 2.0, 'A');
      amm.group.position.set(3.55, Y, 0.65);
      amm.group.rotation.y = -0.35;
      amm.group.scale.setScalar(0.86);
      ctx.rootGroup.add(amm.group);

      // Brass Knife Switch (front center)
      const sw = LabKit3D.createPrecisionSwitch(ctx.clickables);
      sw.group.position.set(-0.5, Y, 2.2);
      ctx.rootGroup.add(sw.group);

      // === 3D Museum-Grade Wire-Wound Porcelain Sliding Rheostat (center) ===
      const rheo = new THREE.Group();
      rheo.position.set(-0.25, Y, -1.05);
      LabKit3D.addContactShadow(rheo, 4.4, 1.8);

      // Two cast-iron/anodized legs
      [-1.75, 1.75].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.18, 1.18), LabKit3D.matDarkAnodized());
        leg.position.set(lx, 0.59, 0);
        leg.castShadow = true;
        leg.receiveShadow = true;
        rheo.add(leg);
      });

      // Porcelain core cylinder
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 3.22, 32),
        new THREE.MeshStandardMaterial({ color: 0xebe8e0, roughness: 0.35, metalness: 0.05 })
      );
      core.rotation.z = Math.PI / 2;
      core.position.y = 0.72;
      core.castShadow = true;
      rheo.add(core);

      // 36 wound resistance coil rings (each can light up as active vs inactive!)
      const coilRings = [];
      const ringGeo = new THREE.TorusGeometry(0.438, 0.022, 8, 28);
      for (let i = 0; i < 36; i++) {
        const t = i / 35;
        const mat = new THREE.MeshStandardMaterial({
          color: 0xc28a58,
          emissive: 0xff6a1a,
          emissiveIntensity: 0,
          metalness: 0.85,
          roughness: 0.25
        });
        const ring = new THREE.Mesh(ringGeo, mat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(-1.52 + t * 3.04, 0.72, 0);
        rheo.add(ring);
        coilRings.push({ mesh: ring, mat, t });
      }

      // Top brushed chrome slider guide rail
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.55, 18), LabKit3D.matChrome());
      rail.rotation.z = Math.PI / 2;
      rail.position.y = 1.48;
      rail.castShadow = true;
      rheo.add(rail);

      // 4 Binding posts: A (bottom-left), B (bottom-right), C (top-left), D (top-right)
      const postA = LabKit3D.createBindingPost(0x2f7de1); postA.position.set(-1.75, 0.24, 0.52); rheo.add(postA);
      const postB = LabKit3D.createBindingPost(0x2f7de1); postB.position.set(1.75, 0.24, 0.52); rheo.add(postB);
      const postC = LabKit3D.createBindingPost(0xd93e3e); postC.position.set(-1.75, 1.24, 0); rheo.add(postC);
      const postD = LabKit3D.createBindingPost(0xd93e3e); postD.position.set(1.75, 1.24, 0); rheo.add(postD);

      // Draggable 3D Sliding Contact Carriage P
      const sliderP = new THREE.Group();
      sliderP.userData = { action: 'drag-slider' };
      const pBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.58), LabKit3D.matDarkAnodized());
      pBlock.position.y = 1.48;
      pBlock.castShadow = true;
      sliderP.add(pBlock);
      const pKnob = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.18, 0.26, 20),
        new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.3, metalness: 0.15 })
      );
      pKnob.position.y = 1.78;
      pKnob.castShadow = true;
      sliderP.add(pKnob);
      const pWiper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.12), LabKit3D.matBrass());
      pWiper.position.y = 1.26;
      sliderP.add(pWiper);
      const pHit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.95), new THREE.MeshBasicMaterial({ visible: false }));
      pHit.position.y = 1.55;
      sliderP.add(pHit);
      ctx.clickables.push(sliderP);
      rheo.add(sliderP);
      ctx.rootGroup.add(rheo);

      // Main circuit copper wire
      const mainWire = LabKit3D.createBentWire([
        new THREE.Vector3(-3.65, Y + 0.42, 1.02),
        new THREE.Vector3(-3.8, Y + 0.16, -1.05),
        new THREE.Vector3(-2.0, Y + 0.32, -0.53),
        new THREE.Vector3(1.5, Y + 1.24, -1.05),
        new THREE.Vector3(2.15, Y + 0.25, -1.65),
        new THREE.Vector3(2.95, Y + 0.25, -1.65),
        new THREE.Vector3(3.55, Y + 0.22, 0.65),
        new THREE.Vector3(3.55, Y + 0.16, 2.2),
        new THREE.Vector3(-0.5, Y + 0.34, 2.2),
        new THREE.Vector3(-3.4, Y + 0.16, 2.2),
        new THREE.Vector3(-3.45, Y + 0.42, 1.05)
      ], 0xd4784a, 0.056);
      ctx.rootGroup.add(mainWire.mesh);

      const flow = ctx.createCurrentParticles(mainWire.curve, 32, 0x3ef0ff);

      ctx.addLabel(1, '稳压电源（拖转 3D 旋钮）', new THREE.Vector3(-3.65, Y + 1.8, 0.25));
      ctx.addLabel(2, '滑片 P（左右拖动变阻）', new THREE.Vector3(-0.25, Y + 2.2, -1.05));
      ctx.addLabel(3, '小灯泡（亮度随电流变）', new THREE.Vector3(2.55, Y + 1.75, -1.65));
      ctx.addLabel(4, '电流表 A', new THREE.Vector3(3.55, Y + 1.65, 0.65));
      ctx.addLabel(5, '刀开关 S（点我）', new THREE.Vector3(-0.5, Y + 0.85, 2.2));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        psu, bulb, amm, sw, rheo, sliderP, coilRings, flow,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-slider' ? ctx.getExpObjects().state.pos : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.psu) return;
      const s = PhysicsCore.solveRheostat(st);
      o.state = { ...st, I: s.I, R_eff: s.R_eff };

      o.psu.update(s.U, s.closed);
      o.sw.targetAngle = s.closed ? 0 : 0.65;
      o.amm.update(s.I, s.wiring === 'top' ? '同上短路!' : (s.wiring === 'bottom' ? '同下定值' : '有效变阻'));

      // Position slider P smoothly along [-1.52, +1.52]
      const sx = -1.52 + s.pos * 3.04;
      o.sliderP.position.x = sx;
      if (ctx.labelAnchors[1]) ctx.labelAnchors[1].pos.set(-0.25 + sx, 0.39 + 2.2, -1.05);

      // Highlight active resistance wire coils!
      o.coilRings.forEach((r) => {
        let active = false;
        if (s.wiring === 'valid') active = r.t <= s.pos + 0.015;
        else if (s.wiring === 'bottom') active = true;
        else active = false;

        if (active && s.closed && s.I > 0.02) {
          r.mat.color.setHex(0xffb347);
          r.mat.emissiveIntensity = Math.min(1.6, 0.25 + s.I * 0.7);
        } else if (active) {
          r.mat.color.setHex(0xeba852);
          r.mat.emissiveIntensity = 0.08;
        } else {
          r.mat.color.setHex(0x6b7280);
          r.mat.emissiveIntensity = 0;
        }
      });

      // Bulb brightness
      const br = s.closed && s.P_bulb > 0.02 ? Math.min(1, Math.max(0.18, Math.pow(s.P_bulb / 4.2, 0.45))) : 0;
      o.bulb.glassMat.emissiveIntensity = br > 0 ? 0.12 + br * 0.7 : 0.02;
      o.bulb.filMat.emissiveIntensity = br > 0 ? 1.1 + br * 3.2 : 0.05;
      o.bulb.filMat.color.setHex(br > 0.02 ? 0xfff5c4 : 0x5c6670);
      o.bulb.glowMat.opacity = br > 0 ? 0.25 + br * 0.68 : 0;
      o.bulb.light.intensity = br * 4.0;
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.sw) return;
      o.sw.pivot.rotation.z += (o.sw.targetAngle - o.sw.pivot.rotation.z) * 0.2;
      const I = o.state.I || 0;
      o.flow.dots.forEach((d) => {
        d.mesh.visible = I > 0.01;
        if (I > 0.01) {
          d.t = (d.t + dt * Math.min(0.85, I * 0.22)) % 1;
          o.flow.curve.getPointAt(d.t, d.mesh.position);
        }
      });
    }
  });

  /* ==================== 2. #94 磁场与磁极 (MAGNETIC FIELD & POLES) ==================== */
  Physics3DEngine.registerScene('magnet', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.6, 7.0, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      const magnetHolder = new THREE.Group();
      magnetHolder.position.y = Y;
      ctx.rootGroup.add(magnetHolder);

      const fieldLinesGroup = new THREE.Group();
      fieldLinesGroup.position.y = Y;
      ctx.rootGroup.add(fieldLinesGroup);

      const filingsGroup = new THREE.Group();
      filingsGroup.position.y = Y + 0.04;
      ctx.rootGroup.add(filingsGroup);

      // Draggable 3D Brass Magnetic Compass!
      const compass = LabKit3D.createCompass3D(1.1, ctx.clickables, 'drag-compass');
      compass.group.position.set(0, Y, 1.8);
      ctx.rootGroup.add(compass.group);

      // Persistent invisible drag-hit proxies for 3D magnets (single bar/horseshoe, or pair left/right)
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitSingle = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.9, 1.8), hitMat);
      hitSingle.userData = { action: 'drag-magnet' };
      hitSingle.position.set(0, Y + 0.35, 0);
      ctx.clickables.push(hitSingle);
      ctx.rootGroup.add(hitSingle);

      const hitLeft = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.85, 1.1), hitMat);
      hitLeft.userData = { action: 'drag-magnet-left' };
      hitLeft.visible = false;
      ctx.clickables.push(hitLeft);
      ctx.rootGroup.add(hitLeft);

      const hitRight = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.85, 1.1), hitMat);
      hitRight.userData = { action: 'drag-magnet-right' };
      hitRight.visible = false;
      ctx.clickables.push(hitRight);
      ctx.rootGroup.add(hitRight);

      // Pre-built reusable 3D Iron Filings grid (rotates live at 60 FPS as magnet moves!)
      const filingMeshes = [];
      const filingGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6);
      filingGeo.rotateZ(Math.PI / 2);
      const filingMat = new THREE.MeshStandardMaterial({ color: 0xb0bac5, metalness: 0.85, roughness: 0.3 });
      for (let gx = -4.2; gx <= 4.2; gx += 0.42) {
        for (let gz = -2.6; gz <= 2.6; gz += 0.42) {
          const m = new THREE.Mesh(filingGeo, filingMat);
          m.position.set(gx, 0.02, gz);
          filingsGroup.add(m);
          filingMeshes.push({ mesh: m, gx, gz });
        }
      }

      ctx.addLabel(1, '可拖动磁体（红 N 极 / 蓝 S 极）', new THREE.Vector3(0, Y + 1.15, 0));
      ctx.addLabel(2, '可拖动 3D 指南针（探测磁场方向）', new THREE.Vector3(0, Y + 0.95, 1.8));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        Y, magnetHolder, fieldLinesGroup, filingsGroup, filingMeshes, compass,
        hitSingle, hitLeft, hitRight,
        builtKey: '',
        targetNeedleY: 0,
        state: { ...initState },
        dragInit: (act) => {
          const st = ctx.getExpObjects().state;
          if (act === 'drag-compass') return { x: st.compassX, z: st.compassZ };
          if (act === 'drag-magnet') return { x: st.magX || 0, z: st.magZ || 0 };
          if (act === 'drag-magnet-left' || act === 'drag-magnet-right') {
            return { dist: st.dist || 2.8, z: st.magZ || 0 };
          }
          return null;
        }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.magnetHolder) return;
      const s = PhysicsCore.solveMagnetField(st);
      o.state = { ...st };

      // Move magnet & field lines smoothly to (magX, magZ)!
      o.magnetHolder.position.set(s.magX, o.Y, s.magZ);
      o.fieldLinesGroup.position.set(s.magX, o.Y, s.magZ);
      if (ctx.labelAnchors[0]) ctx.labelAnchors[0].pos.set(s.magX, o.Y + 1.15, s.magZ);

      // Sync magnet drag-hit proxies
      const isPair = s.mode === 'pair';
      o.hitSingle.visible = !isPair;
      o.hitSingle.position.set(s.magX, o.Y + 0.35, s.magZ + (s.mode === 'horseshoe' ? 0.2 : 0));
      o.hitLeft.visible = isPair;
      o.hitRight.visible = isPair;
      if (isPair) {
        const half = s.dist / 2;
        o.hitLeft.position.set(s.magX - half - 0.85, o.Y + 0.35, s.magZ);
        o.hitRight.position.set(s.magX + half + 0.85, o.Y + 0.35, s.magZ);
      }

      // Update compass position & target angle
      o.compass.group.position.set(s.cx, o.Y, s.cz);
      o.targetNeedleY = -s.angle;
      if (ctx.labelAnchors[1]) ctx.labelAnchors[1].pos.set(s.cx, o.Y + 0.95, s.cz);

      // Live-update 3D iron filings alignment at 60 FPS without recreating meshes!
      o.filingsGroup.visible = !!st.showFilings;
      if (st.showFilings && o.filingMeshes) {
        o.filingMeshes.forEach(({ mesh, gx, gz }) => {
          const tooClose = s.poles.some((p) => Math.hypot(gx - p.x, gz - p.z) < 0.58);
          mesh.visible = !tooClose;
          if (tooClose) return;
          let bx = 0, bz = 0;
          s.poles.forEach((p) => {
            const dx = gx - p.x, dz = gz - p.z;
            const r3 = Math.pow(dx * dx + dz * dz + 0.16, 1.5);
            bx += (p.q * dx) / r3;
            bz += (p.q * dz) / r3;
          });
          mesh.rotation.y = -Math.atan2(bz, bx);
        });
      }

      const rebuildKey = `${s.mode}_${s.pairMode}_${s.dist.toFixed(2)}_${!!st.showLines}`;
      if (o.builtKey === rebuildKey) return;
      o.builtKey = rebuildKey;

      // Clear previous magnets & field lines
      while (o.magnetHolder.children.length) o.magnetHolder.remove(o.magnetHolder.children[0]);
      while (o.fieldLinesGroup.children.length) o.fieldLinesGroup.remove(o.fieldLinesGroup.children[0]);

      // Build magnets
      if (s.mode === 'bar') {
        const bar = LabKit3D.createBarMagnet(3.2, 0.72, 0.44, false);
        o.magnetHolder.add(bar);
      } else if (s.mode === 'horseshoe') {
        const uGrp = new THREE.Group();
        const nMat = new THREE.MeshStandardMaterial({ color: 0xd63636, metalness: 0.45, roughness: 0.28 });
        const sMat = new THREE.MeshStandardMaterial({ color: 0x2563c9, metalness: 0.45, roughness: 0.28 });
        // Curved back arc
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.24, 16, 36, Math.PI), LabKit3D.matChrome());
        arc.rotation.x = Math.PI / 2;
        arc.rotation.z = Math.PI;
        arc.position.set(0, 0.28, -0.35);
        uGrp.add(arc);
        // Left N arm
        const armN = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 1.45), nMat);
        armN.position.set(-0.95, 0.28, 0.35);
        armN.castShadow = true;
        uGrp.add(armN);
        // Right S arm
        const armS = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 1.45), sMat);
        armS.position.set(0.95, 0.28, 0.35);
        armS.castShadow = true;
        uGrp.add(armS);
        o.magnetHolder.add(uGrp);
      } else {
        const half = s.dist / 2;
        // Left magnet: S-left, N-right
        const mL = LabKit3D.createBarMagnet(2.2, 0.66, 0.42, true);
        mL.position.x = -half - 0.85;
        o.magnetHolder.add(mL);
        // Right magnet: S-left if attract, N-left if repel
        const mR = LabKit3D.createBarMagnet(2.2, 0.66, 0.42, s.pairMode === 'attract');
        mR.position.x = half + 0.85;
        o.magnetHolder.add(mR);

        // Force arrows between the two magnets
        const col = s.pairMode === 'attract' ? 0x2e9e6f : 0xef4444;
        const arrL = makeArrow3D(0.75, col, 0.045);
        arrL.rotation.z = s.pairMode === 'attract' ? -Math.PI / 2 : Math.PI / 2;
        arrL.position.set(-half * 0.45, 0.65, 0);
        o.magnetHolder.add(arrL);

        const arrR = makeArrow3D(0.75, col, 0.045);
        arrR.rotation.z = s.pairMode === 'attract' ? Math.PI / 2 : -Math.PI / 2;
        arrR.position.set(half * 0.45, 0.65, 0);
        o.magnetHolder.add(arrR);
      }

      // Trace 3D Magnetic Field Lines in local magnet coordinates via RK2 streamline integration!
      if (st.showLines !== false) {
        const lineMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.72 });
        const coneMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
        const coneGeo = new THREE.ConeGeometry(0.065, 0.18, 8);
        const tracePoles = s.localPoles || s.poles;

        const evalB = (x, y, z) => {
          let bx = 0, by = 0, bz = 0;
          tracePoles.forEach((p) => {
            const dx = x - p.x, dy = y - 0.24, dz = z - p.z;
            const r2 = dx * dx + dy * dy + dz * dz + 0.08;
            const r3 = Math.pow(r2, 1.5);
            bx += (p.q * dx) / r3;
            by += (p.q * dy) / r3;
            bz += (p.q * dz) / r3;
          });
          return [bx, by, bz];
        };

        const nPoles = tracePoles.filter((p) => p.q > 0);
        nPoles.forEach((np) => {
          const angles = [0, 0.6, -0.6, 1.25, -1.25, 2.0, -2.0, 2.6, -2.6];
          angles.forEach((ang, idx) => {
            const elev = idx % 3 === 1 ? 0.55 : (idx % 3 === 2 ? 0.25 : 0.0);
            let x = np.x + Math.cos(ang) * 0.34;
            let y = 0.26 + elev * 0.32;
            let z = np.z + Math.sin(ang) * 0.34;
            const pts = [new THREE.Vector3(x, y, z)];
            for (let step = 0; step < 52; step++) {
              const [bx, by, bz] = evalB(x, y, z);
              const mag = Math.hypot(bx, by, bz);
              if (mag < 0.02) break;
              const ds = 0.16;
              x += (bx / mag) * ds;
              y = Math.max(0.14, y + (by / mag) * ds);
              z += (bz / mag) * ds;
              if (Math.abs(x) > 4.9 || Math.abs(z) > 3.1 || y > 2.8) break;
              pts.push(new THREE.Vector3(x, y, z));
              // Stop if reached an S pole
              const hitS = tracePoles.some((p) => p.q < 0 && Math.hypot(x - p.x, z - p.z) < 0.32);
              if (hitS) break;
            }
            if (pts.length >= 6) {
              const curve = new THREE.CatmullRomCurve3(pts);
              const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(36, pts.length * 2), 0.018, 6, false), lineMat);
              o.fieldLinesGroup.add(tube);
              // Add directional arrow cone at midpoint
              const midPt = curve.getPointAt(0.48);
              const tan = curve.getTangentAt(0.48).normalize();
              const cone = new THREE.Mesh(coneGeo, coneMat);
              cone.position.copy(midPt);
              cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
              o.fieldLinesGroup.add(cone);
            }
          });
        });
      }
    },

    animate(ctx) {
      const o = ctx.getExpObjects();
      if (!o.compass) return;
      // Shortest-angle smooth needle rotation
      let diff = o.targetNeedleY - o.compass.needlePivot.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      o.compass.needlePivot.rotation.y += diff * 0.16;
    }
  });

  /* ==================== 3. #95 电流的磁效应 (OERSTED & SOLENOID) ==================== */
  Physics3DEngine.registerScene('oersted', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.2, 6.6, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      const psu = LabKit3D.createDCPowerSupply(ctx.clickables);
      psu.group.position.set(-3.55, Y, 0.5);
      psu.group.rotation.y = 0.25;
      ctx.rootGroup.add(psu.group);

      const sw = LabKit3D.createPrecisionSwitch(ctx.clickables);
      sw.group.position.set(-0.2, Y, 2.05);
      ctx.rootGroup.add(sw.group);

      const modeGroup = new THREE.Group();
      ctx.rootGroup.add(modeGroup);

      ctx.setExpObjects({
        Y, psu, sw, modeGroup, builtMode: '',
        compasses: [], flows: [], fieldGroup: null, poleLabels: null,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.psu) return;
      const s = PhysicsCore.solveOersted(st);
      o.state = { ...st, U: st.I * 3, solved: s };
      o.psu.update(s.I * 3, s.closed);
      o.sw.targetAngle = s.closed ? 0 : 0.65;

      const Y = o.Y;
      if (o.builtMode !== s.mode) {
        o.builtMode = s.mode;
        while (o.modeGroup.children.length) o.modeGroup.remove(o.modeGroup.children[0]);
        o.compasses = [];
        o.flows = [];
        ctx.labelAnchors.length = 0;

        if (s.mode === 'oersted') {
          // Two brass stands supporting straight thick copper wire directly over a large compass!
          [-2.0, 2.0].forEach((px) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.35, 18), LabKit3D.matBrass());
            post.position.set(px + 0.7, Y + 0.68, -0.5);
            post.castShadow = true;
            o.modeGroup.add(post);
          });
          const wirePts = [
            new THREE.Vector3(-1.3, Y + 1.32, -0.5),
            new THREE.Vector3(2.7, Y + 1.32, -0.5)
          ];
          const straightWire = LabKit3D.createBentWire(wirePts, 0xd4784a, 0.075);
          o.modeGroup.add(straightWire.mesh);

          // Connecting leads back to PSU & switch
          o.modeGroup.add(
            LabKit3D.createBentWire([
              new THREE.Vector3(-3.4, Y + 0.42, 1.25),
              new THREE.Vector3(-2.6, Y + 0.2, -0.5),
              new THREE.Vector3(-1.3, Y + 1.32, -0.5)
            ], 0xd4784a, 0.048).mesh,
            LabKit3D.createBentWire([
              new THREE.Vector3(2.7, Y + 1.32, -0.5),
              new THREE.Vector3(3.1, Y + 0.2, 2.05),
              new THREE.Vector3(-0.2, Y + 0.34, 2.05),
              new THREE.Vector3(-3.2, Y + 0.42, 1.25)
            ], 0xd4784a, 0.048).mesh
          );

          // Concentric magnetic field rings around wire
          const fGrp = new THREE.Group();
          [-0.5, 0.7, 1.9].forEach((rx) => {
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(0.42, 0.018, 8, 32),
              new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.75 })
            );
            ring.rotation.y = Math.PI / 2;
            ring.position.set(rx, Y + 1.32, -0.5);
            fGrp.add(ring);
          });
          o.modeGroup.add(fGrp);
          o.fieldGroup = fGrp;

          // Large brass compass directly beneath the wire
          const comp = LabKit3D.createCompass3D(1.55);
          comp.group.position.set(0.7, Y, -0.5);
          o.modeGroup.add(comp.group);
          o.compasses.push({ comp, targetY: 0 });

          // Current flow particles on straight wire
          const geo = new THREE.SphereGeometry(0.085, 10, 10);
          const mat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
          const dots = [];
          for (let i = 0; i < 14; i++) {
            const m = new THREE.Mesh(geo, mat);
            o.modeGroup.add(m);
            dots.push({ mesh: m, t: i / 14 });
          }
          o.flows.push({ curve: straightWire.curve, dots });

          ctx.addLabel(1, '直流电源', new THREE.Vector3(-3.55, Y + 1.8, 0.5));
          ctx.addLabel(2, '通电直导线（产生环形磁场）', new THREE.Vector3(0.7, Y + 1.75, -0.5));
          ctx.addLabel(3, '小磁针（通电立即偏转）', new THREE.Vector3(0.7, Y + 0.65, 0.45));
          ctx.addLabel(4, '刀开关 S（点我）', new THREE.Vector3(-0.2, Y + 0.85, 2.05));
        } else {
          // SOLENOID MODE: Transparent acrylic tube + helical gleaming copper solenoid + 4 compasses!
          const tube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.56, 0.56, 3.6, 28, 1, true),
            new THREE.MeshPhysicalMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.25, roughness: 0.08, side: THREE.DoubleSide })
          );
          tube.rotation.z = Math.PI / 2;
          tube.position.set(0.8, Y + 0.95, -0.55);
          o.modeGroup.add(tube);

          // Helical coil curve
          const hPts = [];
          const loops = 11;
          for (let i = 0; i <= loops * 16; i++) {
            const t = i / (loops * 16);
            const ang = t * loops * Math.PI * 2;
            hPts.push(new THREE.Vector3(-0.9 + t * 3.4, Y + 0.95 + Math.sin(ang) * 0.62, -0.55 + Math.cos(ang) * 0.62));
          }
          const helixCurve = new THREE.CatmullRomCurve3(hPts);
          const helixMesh = new THREE.Mesh(
            new THREE.TubeGeometry(helixCurve, 220, 0.048, 8, false),
            LabKit3D.matCopper()
          );
          helixMesh.castShadow = true;
          o.modeGroup.add(helixMesh);

          const geo = new THREE.SphereGeometry(0.075, 8, 8);
          const mat = new THREE.MeshBasicMaterial({ color: 0x3ef0ff });
          const dots = [];
          for (let i = 0; i < 28; i++) {
            const m = new THREE.Mesh(geo, mat);
            o.modeGroup.add(m);
            dots.push({ mesh: m, t: i / 28 });
          }
          o.flows.push({ curve: helixCurve, dots });

          // Dipole magnetic field loops around solenoid
          const fGrp = new THREE.Group();
          [-1, 1].forEach((sz) => {
            [1.15, 1.8].forEach((rad) => {
              const pts = [];
              for (let k = 0; k <= 24; k++) {
                const a = (k / 24) * Math.PI * 2;
                pts.push(new THREE.Vector3(0.8 + Math.cos(a) * (1.8 + rad * 0.55), Y + 0.95, -0.55 + sz * (0.35 + Math.sin(a) * rad)));
              }
              const c = new THREE.CatmullRomCurve3(pts, true);
              const l = new THREE.Mesh(new THREE.TubeGeometry(c, 48, 0.018, 6, true), new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.68 }));
              fGrp.add(l);
            });
          });
          o.modeGroup.add(fGrp);
          o.fieldGroup = fGrp;

          // 4 surrounding mini compasses (left, right, front, back)
          const cPos = [
            { x: -1.85, z: -0.55, role: 'left' },
            { x: 3.45, z: -0.55, role: 'right' },
            { x: 0.8, z: 1.05, role: 'front' },
            { x: 0.8, z: -2.15, role: 'back' }
          ];
          cPos.forEach((cp) => {
            const c = LabKit3D.createCompass3D(0.85);
            c.group.position.set(cp.x, Y, cp.z);
            o.modeGroup.add(c.group);
            o.compasses.push({ comp: c, role: cp.role, targetY: 0 });
          });

          ctx.addLabel(1, '直流电源', new THREE.Vector3(-3.55, Y + 1.8, 0.5));
          ctx.addLabel(2, '通电螺线管（安培定则）', new THREE.Vector3(0.8, Y + 1.95, -0.55));
          ctx.addLabel(3, '右端磁极', new THREE.Vector3(2.6, Y + 1.5, -0.55));
          ctx.addLabel(4, '刀开关 S（点我）', new THREE.Vector3(-0.2, Y + 0.85, 2.05));
        }
        ctx.rebuildLabelDOM();
      }

      // Update field visibility & compass target orientations
      if (o.fieldGroup) o.fieldGroup.visible = s.closed;
      if (s.mode === 'oersted' && o.compasses[0]) {
        // Default needle points along +X (parallel to wire); deflects by deflectRad
        o.compasses[0].targetY = s.deflectRad;
      } else if (s.mode === 'solenoid') {
        o.compasses.forEach((c) => {
          if (!s.closed) { c.targetY = Math.PI / 2; return; }
          if (c.role === 'left' || c.role === 'right') c.targetY = s.dir === 1 ? 0 : Math.PI;
          else c.targetY = s.dir === 1 ? Math.PI : 0; // Outside field points N -> S!
        });
        if (ctx.labelAnchors[2]) {
          ctx.labelAnchors[2].text = s.closed ? `右端：${s.rightPole} 极（左端 ${s.leftPole} 极）` : '通电后显示 N / S 极';
          if (ctx.labelAnchors[2].el) ctx.labelAnchors[2].el.querySelector('span:last-child').textContent = ctx.labelAnchors[2].text;
        }
      }
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.sw) return;
      o.sw.pivot.rotation.z += (o.sw.targetAngle - o.sw.pivot.rotation.z) * 0.2;
      const s = o.state.solved;
      if (!s) return;

      o.compasses.forEach((c) => {
        let diff = c.targetY - c.comp.needlePivot.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.comp.needlePivot.rotation.y += diff * 0.14;
      });

      o.flows.forEach((fl) => {
        fl.dots.forEach((d) => {
          d.mesh.visible = s.closed && s.I > 0.05;
          if (d.mesh.visible) {
            d.t = (d.t + dt * s.dir * Math.min(0.6, s.I * 0.18) + 1) % 1;
            fl.curve.getPointAt(d.t, d.mesh.position);
          }
        });
      });
    }
  });

  /* ==================== 4. #96 电磁铁与继电器 (ELECTROMAGNET & RELAY) ==================== */
  Physics3DEngine.registerScene('electromagnet', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.2, 6.8, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      const psu = LabKit3D.createDCPowerSupply(ctx.clickables);
      psu.group.position.set(-3.55, Y, 0.35);
      psu.group.rotation.y = 0.22;
      ctx.rootGroup.add(psu.group);

      const sw = LabKit3D.createPrecisionSwitch(ctx.clickables);
      sw.group.position.set(-0.5, Y, 2.2);
      ctx.rootGroup.add(sw.group);

      const amm = LabKit3D.createRoundChromeMeter('A', '#2f7de1', 3.5, 'A');
      amm.group.position.set(3.45, Y, 1.45);
      amm.group.rotation.y = -0.4;
      amm.group.scale.setScalar(0.82);
      ctx.rootGroup.add(amm.group);

      const modeGroup = new THREE.Group();
      ctx.rootGroup.add(modeGroup);

      ctx.setExpObjects({
        Y, psu, sw, amm, modeGroup, builtMode: '',
        coilGroup: null, ironCore: null, nails: [], armaturePivot: null, relayBulb: null,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.psu) return;
      const s = PhysicsCore.solveElectromagnet(st);
      o.state = { ...st, U: st.I * 4, solved: s };
      o.psu.update(s.I * 4, s.closed);
      o.sw.targetAngle = s.closed ? 0 : 0.65;
      o.amm.update(s.I, '控制电流');

      const Y = o.Y;
      if (o.builtMode !== s.mode) {
        o.builtMode = s.mode;
        while (o.modeGroup.children.length) o.modeGroup.remove(o.modeGroup.children[0]);
        o.nails = [];
        o.armaturePivot = null;
        o.relayBulb = null;
        ctx.labelAnchors.length = 0;

        // Gantry stand + Vertical Electromagnet Coil
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.3, 16), LabKit3D.matChrome());
        stand.position.set(-0.85, Y + 1.65, -1.0);
        o.modeGroup.add(stand);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.2), LabKit3D.matDarkAnodized());
        arm.position.set(-0.15, Y + 3.15, -1.0);
        o.modeGroup.add(arm);

        // Removable glossy soft-iron core (clickable!)
        const ironCore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 1.72, 24),
          LabKit3D.matGunmetal()
        );
        ironCore.position.set(0.45, Y + 2.25, -1.0);
        ironCore.castShadow = true;
        ironCore.userData = { action: 'toggle-core' };
        ctx.clickables.push(ironCore);
        o.modeGroup.add(ironCore);
        o.ironCore = ironCore;

        // Copper coil rings around core
        const coilGroup = new THREE.Group();
        coilGroup.position.set(0.45, Y + 2.25, -1.0);
        o.modeGroup.add(coilGroup);
        o.coilGroup = coilGroup;

        if (s.mode === 'crane') {
          // Brass dish holding 12 metallic 3D iron nails
          const dish = new THREE.Mesh(
            new THREE.CylinderGeometry(1.15, 0.95, 0.14, 28),
            new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.4, metalness: 0.4 })
          );
          dish.position.set(0.45, Y + 0.07, -1.0);
          o.modeGroup.add(dish);

          const nailGeo = new THREE.CylinderGeometry(0.032, 0.012, 0.46, 8);
          const nailMat = LabKit3D.matChrome();
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            const r = 0.2 + (i % 3) * 0.25;
            const n = new THREE.Mesh(nailGeo, nailMat);
            const restPos = new THREE.Vector3(0.45 + Math.cos(ang) * r, Y + 0.18, -1.0 + Math.sin(ang) * r);
            const liftPos = new THREE.Vector3(
              0.45 + Math.cos(ang) * (0.14 + (i % 2) * 0.14),
              Y + 1.15 - Math.floor(i / 6) * 0.34,
              -1.0 + Math.sin(ang) * (0.14 + (i % 2) * 0.14)
            );
            n.position.copy(restPos);
            n.rotation.z = Math.PI / 2;
            n.rotation.y = ang;
            n.castShadow = true;
            o.modeGroup.add(n);
            o.nails.push({ mesh: n, restPos, liftPos, idx: i });
          }

          ctx.addLabel(1, '电磁铁线圈（可调匝数）', new THREE.Vector3(0.45, Y + 3.35, -1.0));
          ctx.addLabel(2, '铁芯（点我插入/拔出）', new THREE.Vector3(0.45, Y + 2.4, -0.3));
          ctx.addLabel(3, '铁钉盘（动态吸附）', new THREE.Vector3(0.45, Y + 0.55, -0.1));
          ctx.addLabel(4, '控制开关 S（点我）', new THREE.Vector3(-0.5, Y + 0.85, 2.2));
        } else {
          // RELAY MODE: Hinged iron armature + high-voltage Edison working lamp!
          const pivotBase = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.4), LabKit3D.matDarkAnodized());
          pivotBase.position.set(2.15, Y + 0.35, -1.0);
          o.modeGroup.add(pivotBase);

          const armPivot = new THREE.Group();
          armPivot.position.set(2.15, Y + 0.7, -1.0);
          const lever = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.28), LabKit3D.matChrome());
          lever.position.set(-1.1, 0, 0);
          armPivot.add(lever);
          // Contact tip on right side of lever
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 12), LabKit3D.matBrass());
          tip.position.set(-0.25, -0.1, 0);
          armPivot.add(tip);
          o.modeGroup.add(armPivot);
          o.armaturePivot = armPivot;

          // Fixed contact anvil
          const anvil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.42, 14), LabKit3D.matBrass());
          anvil.position.set(1.9, Y + 0.21, -1.0);
          o.modeGroup.add(anvil);

          // High-voltage working Edison lamp
          const relayBulb = LabKit3D.createEdisonBulb3D(0, null);
          relayBulb.group.position.set(3.25, Y, -1.0);
          o.modeGroup.add(relayBulb.group);
          o.relayBulb = relayBulb;

          ctx.addLabel(1, '低压控制电磁铁', new THREE.Vector3(0.45, Y + 3.25, -1.0));
          ctx.addLabel(2, '衔铁（通电吸合动触点）', new THREE.Vector3(1.25, Y + 1.15, -1.0));
          ctx.addLabel(3, '高压工作电路灯泡', new THREE.Vector3(3.25, Y + 1.75, -1.0));
          ctx.addLabel(4, '低压控制开关 S', new THREE.Vector3(-0.5, Y + 0.85, 2.2));
        }
        ctx.rebuildLabelDOM();
      }

      // Rebuild coil turns visually
      if (o.coilGroup && o.coilGroup.userData.turns !== s.turns) {
        o.coilGroup.userData.turns = s.turns;
        while (o.coilGroup.children.length) o.coilGroup.remove(o.coilGroup.children[0]);
        const count = Math.round(s.turns / 6);
        const geo = new THREE.TorusGeometry(0.32, 0.032, 8, 24);
        const mat = LabKit3D.matCopper();
        for (let i = 0; i < count; i++) {
          const r = new THREE.Mesh(geo, mat);
          r.rotation.x = Math.PI / 2;
          r.position.y = -0.62 + (i / Math.max(1, count - 1)) * 1.24;
          o.coilGroup.add(r);
        }
      }

      // Iron core inserted vs pulled up
      if (o.ironCore) {
        o.ironCore.position.y = s.hasCore ? o.Y + 2.25 : o.Y + 3.65;
        o.ironCore.material.opacity = s.hasCore ? 1.0 : 0.35;
        o.ironCore.material.transparent = !s.hasCore;
      }

      // Relay high-voltage lamp state
      if (o.relayBulb) {
        const on = s.relayClosed;
        o.relayBulb.glassMat.emissiveIntensity = on ? 0.78 : 0.02;
        o.relayBulb.filMat.emissiveIntensity = on ? 3.6 : 0.05;
        o.relayBulb.filMat.color.setHex(on ? 0xfff5c4 : 0x5c6670);
        o.relayBulb.glowMat.opacity = on ? 0.85 : 0;
        o.relayBulb.light.intensity = on ? 4.2 : 0;
      }
    },

    animate(ctx) {
      const o = ctx.getExpObjects();
      if (!o.sw || !o.state.solved) return;
      o.sw.pivot.rotation.z += (o.sw.targetAngle - o.sw.pivot.rotation.z) * 0.2;
      const s = o.state.solved;

      // Animate iron nails leaping up / dropping down!
      if (o.nails.length) {
        o.nails.forEach((n) => {
          const lifted = n.idx < s.nailsLifted;
          const tgt = lifted ? n.liftPos : n.restPos;
          n.mesh.position.lerp(tgt, lifted ? 0.16 : 0.12);
          const tgtRotZ = lifted ? 0.15 * Math.sin(n.idx) : Math.PI / 2;
          n.mesh.rotation.z += (tgtRotZ - n.mesh.rotation.z) * 0.14;
        });
      }

      // Animate relay armature pivoting!
      if (o.armaturePivot) {
        const tgtAngle = s.relayClosed ? 0.18 : -0.18;
        o.armaturePivot.rotation.z += (tgtAngle - o.armaturePivot.rotation.z) * 0.18;
      }
    }
  });

  /* ==================== 5. #97 电动机工作原理 (DC MOTOR) ==================== */
  Physics3DEngine.registerScene('motor', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.2, 6.8, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      const psu = LabKit3D.createDCPowerSupply(null);
      psu.group.position.set(-3.65, Y, 0.65);
      psu.group.rotation.y = 0.25;
      ctx.rootGroup.add(psu.group);

      const sw = LabKit3D.createPrecisionSwitch(ctx.clickables);
      sw.group.position.set(-0.3, Y, 2.25);
      ctx.rootGroup.add(sw.group);

      // Motor Center Assembly
      const motorGrp = new THREE.Group();
      motorGrp.position.set(0.95, Y + 1.55, -0.45);
      ctx.rootGroup.add(motorGrp);

      // Stator magnet poles (Left & Right)
      const leftPoleMat = new THREE.MeshStandardMaterial({ color: 0xd63636, metalness: 0.45, roughness: 0.28 });
      const rightPoleMat = new THREE.MeshStandardMaterial({ color: 0x2563c9, metalness: 0.45, roughness: 0.28 });

      const statorL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.8, 2.1), leftPoleMat);
      statorL.position.set(-1.95, 0, 0);
      statorL.castShadow = true;
      motorGrp.add(statorL);

      const statorR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.8, 2.1), rightPoleMat);
      statorR.position.set(1.95, 0, 0);
      statorR.castShadow = true;
      motorGrp.add(statorR);

      // Stator pedestals
      [-1.95, 1.95].forEach((px) => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 2.2), LabKit3D.matDarkAnodized());
        ped.position.set(px, -1.21, 0);
        motorGrp.add(ped);
      });

      // Magnetic field arrows (B lines across gap)
      const bGroup = new THREE.Group();
      [-0.45, 0, 0.45].forEach((by) => {
        [-0.55, 0.55].forEach((bz) => {
          const arr = makeArrow3D(2.6, 0x38e8ff, 0.022);
          arr.rotation.z = -Math.PI / 2;
          arr.position.set(-1.3, by, bz);
          bGroup.add(arr);
        });
      });
      motorGrp.add(bGroup);

      // Rotating Armature Group (around Z axis)
      const rotor = new THREE.Group();
      motorGrp.add(rotor);

      // Rectangular copper coil loop
      const coilPts = [
        new THREE.Vector3(-0.22, 0, 1.45),
        new THREE.Vector3(-0.92, 0, 1.05),
        new THREE.Vector3(-0.92, 0, -1.05),
        new THREE.Vector3(0.92, 0, -1.05),
        new THREE.Vector3(0.92, 0, 1.05),
        new THREE.Vector3(0.22, 0, 1.45)
      ];
      const coilWire = LabKit3D.createBentWire(coilPts, 0xe88b4f, 0.068);
      rotor.add(coilWire.mesh);

      // Shaft
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 16), LabKit3D.matChrome());
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = -0.15;
      rotor.add(shaft);

      // Split-ring Brass Commutator (two half-cylinders with visible air gap!)
      const commGroup = new THREE.Group();
      commGroup.position.z = 1.45;
      const halfGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 20, 1, false, 0.14, Math.PI - 0.28);
      const half1 = new THREE.Mesh(halfGeo, LabKit3D.matBrass());
      half1.rotation.x = Math.PI / 2;
      commGroup.add(half1);
      const half2 = new THREE.Mesh(halfGeo, LabKit3D.matBrass());
      half2.rotation.x = Math.PI / 2;
      half2.rotation.z = Math.PI;
      commGroup.add(half2);
      rotor.add(commGroup);

      // Fixed Carbon Brushes (A & B) touching the commutator
      [-0.32, 0.32].forEach((bx) => {
        const brush = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.28), LabKit3D.matDarkAnodized());
        brush.position.set(bx, 0, 1.45);
        motorGrp.add(brush);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.48, 12), LabKit3D.matCopper());
        post.position.set(bx * 1.35, -0.78, 1.45);
        motorGrp.add(post);
      });

      // 3D Lorentz/Ampère Force Arrows (green, attached to left & right sides of rotor!)
      const fLeft = makeArrow3D(0.95, 0x34d399, 0.055);
      fLeft.position.set(-0.92, 0, 0);
      rotor.add(fLeft);
      const fRight = makeArrow3D(0.95, 0x34d399, 0.055);
      fRight.position.set(0.92, 0, 0);
      rotor.add(fRight);

      ctx.addLabel(1, '定子磁极（N / S）', new THREE.Vector3(-1.0, Y + 2.65, -0.45));
      ctx.addLabel(2, '通电线圈（受安培力转动）', new THREE.Vector3(0.95, Y + 2.65, -0.45));
      ctx.addLabel(3, '换向器与电刷（每半圈换向）', new THREE.Vector3(0.95, Y + 1.85, 1.15));
      ctx.addLabel(4, '刀开关 S（点我启停）', new THREE.Vector3(-0.3, Y + 0.85, 2.25));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        psu, sw, leftPoleMat, rightPoleMat, bGroup, rotor, commGroup, fLeft, fRight,
        angle: 0.35,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.psu) return;
      const s = PhysicsCore.solveMotor(st);
      o.state = { ...st, solved: s };
      o.psu.update(s.U, s.closed);
      o.sw.targetAngle = s.closed ? 0 : 0.65;

      // Magnet polarity colors & B arrow direction
      o.leftPoleMat.color.setHex(s.magnetDir === 1 ? 0xd63636 : 0x2563c9);
      o.rightPoleMat.color.setHex(s.magnetDir === 1 ? 0x2563c9 : 0xd63636);
      o.bGroup.rotation.y = s.magnetDir === 1 ? 0 : Math.PI;
      o.commGroup.visible = s.commutator;
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.sw || !o.state.solved) return;
      o.sw.pivot.rotation.z += (o.sw.targetAngle - o.sw.pivot.rotation.z) * 0.2;
      const s = o.state.solved;

      if (s.closed) {
        if (s.commutator) {
          o.angle += dt * s.omega;
        } else {
          // Without commutator: oscillates back and forth around vertical equilibrium plane (PI/2)!
          const target = Math.PI / 2;
          const torque = Math.cos(o.angle) * s.spinDir * 4.5;
          o.vel = ((o.vel || 0) + torque * dt) * 0.96;
          o.angle += o.vel * dt;
          if (Math.abs(o.angle - target) > 2.8) o.angle = target;
        }
      }
      o.rotor.rotation.z = o.angle;

      // Keep Force Arrows vertical (up on one side, down on the other) so students clearly see torque!
      const showF = s.closed && s.forceNorm > 0.05;
      o.fLeft.visible = showF;
      o.fRight.visible = showF;
      if (showF) {
        const sideSign = s.commutator
          ? (Math.cos(o.angle) >= 0 ? 1 : -1) * s.spinDir
          : s.spinDir;
        // Cancel rotor rotation so arrows point purely along ±Y in world space
        o.fLeft.rotation.z = -o.angle + (sideSign > 0 ? Math.PI : 0);
        o.fRight.rotation.z = -o.angle + (sideSign > 0 ? 0 : Math.PI);
        const sc = 0.55 + s.forceNorm * 0.65;
        o.fLeft.scale.setScalar(sc);
        o.fRight.scale.setScalar(sc);
      }
    }
  });

  /* ==================== 6. #98 电磁感应与发电机 (INDUCTION & GENERATOR) ==================== */
  Physics3DEngine.registerScene('generator', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(10.4, 6.8, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // Center-Zero Sensitive Galvanometer (right)
      const galv = LabKit3D.createCenterZeroMeter('G', '#2e9e6f', 3.0, 'mA');
      galv.group.position.set(3.25, Y, 0.35);
      galv.group.rotation.y = -0.35;
      ctx.rootGroup.add(galv.group);

      // Edison Bulb (front right, glows in AC generator mode!)
      const bulb = LabKit3D.createEdisonBulb3D(0, null);
      bulb.group.position.set(1.25, Y, 2.05);
      bulb.group.scale.setScalar(0.85);
      ctx.rootGroup.add(bulb.group);

      const modeGroup = new THREE.Group();
      ctx.rootGroup.add(modeGroup);

      ctx.setExpObjects({
        Y, galv, bulb, modeGroup, builtMode: '',
        rodGroup: null, rotor: null, crankHandle: null, bGroup: null,
        rodX: 0, rodY: 0, phase: 0,
        state: { ...initState },
        dragInit: () => ({ x: ctx.getExpObjects().rodX, y: ctx.getExpObjects().rodY })
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.galv) return;
      o.state = { ...st };
      const Y = o.Y;

      if (o.builtMode !== st.mode) {
        o.builtMode = st.mode;
        while (o.modeGroup.children.length) o.modeGroup.remove(o.modeGroup.children[0]);
        o.rodGroup = null;
        o.rotor = null;
        ctx.labelAnchors.length = 0;

        if (st.mode === 'cut') {
          // Horseshoe magnet placed vertically so B field points vertically between top/bottom poles!
          const topPole = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 0.42, 1.5),
            new THREE.MeshStandardMaterial({ color: st.magnetDir === 1 ? 0xd63636 : 0x2563c9, metalness: 0.45, roughness: 0.28 })
          );
          topPole.position.set(-1.35, Y + 2.45, -0.35);
          topPole.castShadow = true;
          o.modeGroup.add(topPole);

          const botPole = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 0.42, 1.5),
            new THREE.MeshStandardMaterial({ color: st.magnetDir === 1 ? 0x2563c9 : 0xd63636, metalness: 0.45, roughness: 0.28 })
          );
          botPole.position.set(-1.35, Y + 0.35, -0.35);
          botPole.castShadow = true;
          o.modeGroup.add(botPole);

          const backYoke = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.52, 0.32), LabKit3D.matChrome());
          backYoke.position.set(-1.35, Y + 1.4, -1.2);
          o.modeGroup.add(backYoke);

          // Vertical magnetic field arrows
          const bGroup = new THREE.Group();
          [-2.05, -1.35, -0.65].forEach((bx) => {
            const arr = makeArrow3D(1.55, 0x38e8ff, 0.025);
            arr.position.set(bx, Y + 0.62, -0.35);
            arr.rotation.z = st.magnetDir === 1 ? Math.PI : 0;
            if (st.magnetDir === 1) arr.position.y = Y + 2.18;
            bGroup.add(arr);
          });
          o.modeGroup.add(bGroup);
          o.bGroup = bGroup;

          // Draggable 3D Copper Conductor Rod AB!
          const rodGroup = new THREE.Group();
          rodGroup.position.set(-1.35, Y + 1.4, -0.35);
          rodGroup.userData = { action: 'drag-rod' };
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.1, 20), LabKit3D.matCopper());
          rod.rotation.x = Math.PI / 2;
          rod.castShadow = true;
          rodGroup.add(rod);
          const grip = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.3 })
          );
          grip.position.z = 1.1;
          rodGroup.add(grip);
          const hit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 2.6), new THREE.MeshBasicMaterial({ visible: false }));
          rodGroup.add(hit);
          ctx.clickables.push(rodGroup);
          o.modeGroup.add(rodGroup);
          o.rodGroup = rodGroup;

          // Flexible wires to galvanometer
          o.modeGroup.add(
            LabKit3D.createBentWire([
              new THREE.Vector3(-0.3, Y + 0.3, 0.55),
              new THREE.Vector3(1.5, Y + 0.2, 0.8),
              new THREE.Vector3(2.9, Y + 0.25, 0.55)
            ], 0xd4784a, 0.042).mesh
          );

          ctx.addLabel(1, '蹄形磁铁（竖直磁感线）', new THREE.Vector3(-1.35, Y + 2.95, -0.35));
          ctx.addLabel(2, '导体棒 ab（左右拖动切割！）', new THREE.Vector3(-1.35, Y + 1.85, 0.75));
          ctx.addLabel(3, '灵敏电流计 G（零点在中央）', new THREE.Vector3(3.25, Y + 1.75, 0.35));
        } else {
          // AC GENERATOR MODE: Stator poles + rotating copper coil + dual slip rings + hand crank!
          const genGrp = new THREE.Group();
          genGrp.position.set(-1.1, Y + 1.55, -0.35);
          o.modeGroup.add(genGrp);

          const sL = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.75, 1.95),
            new THREE.MeshStandardMaterial({ color: st.magnetDir === 1 ? 0xd63636 : 0x2563c9, metalness: 0.45, roughness: 0.28 })
          );
          sL.position.x = -1.85;
          genGrp.add(sL);
          const sR = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.75, 1.95),
            new THREE.MeshStandardMaterial({ color: st.magnetDir === 1 ? 0x2563c9 : 0xd63636, metalness: 0.45, roughness: 0.28 })
          );
          sR.position.x = 1.85;
          genGrp.add(sR);

          const rotor = new THREE.Group();
          genGrp.add(rotor);
          const coilWire = LabKit3D.createBentWire([
            new THREE.Vector3(-0.2, 0, 1.3),
            new THREE.Vector3(-0.88, 0, 0.95),
            new THREE.Vector3(-0.88, 0, -0.95),
            new THREE.Vector3(0.88, 0, -0.95),
            new THREE.Vector3(0.88, 0, 0.95),
            new THREE.Vector3(0.2, 0, 1.65)
          ], 0xe88b4f, 0.065);
          rotor.add(coilWire.mesh);

          // Dual brass slip rings (滑环 - distinct from DC motor's split-ring commutator!)
          [1.3, 1.68].forEach((rz) => {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 28), LabKit3D.matBrass());
            ring.position.z = rz;
            rotor.add(ring);
          });

          // Hand crank at back
          const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.1), LabKit3D.matChrome());
          crankArm.position.set(0, 0.35, -1.32);
          rotor.add(crankArm);
          const crankKnob = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.35, 14),
            new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.35 })
          );
          crankKnob.rotation.x = Math.PI / 2;
          crankKnob.position.set(0, 0.72, -1.52);
          rotor.add(crankKnob);
          o.rotor = rotor;

          ctx.addLabel(1, '交流发电机线圈（双滑环）', new THREE.Vector3(-1.1, Y + 2.75, -0.35));
          ctx.addLabel(2, '小灯泡（交流电点亮）', new THREE.Vector3(1.25, Y + 1.55, 2.05));
          ctx.addLabel(3, '灵敏电流计 G（指针左右摆动）', new THREE.Vector3(3.25, Y + 1.75, 0.35));
        }
        ctx.rebuildLabelDOM();
      }
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.galv) return;
      const st = o.state;

      if (st.mode === 'cut') {
        if (o.rodGroup) {
          o.rodGroup.position.x = -1.35 + (st.rodX || 0);
          o.rodGroup.position.y = o.Y + 1.4 + (st.rodY || 0);
        }
        // Decay velocity smoothly when user stops dragging
        if (st.rodVx) st.rodVx *= 0.86;
        if (Math.abs(st.rodVx) < 0.02) st.rodVx = 0;
        const s = PhysicsCore.solveGenerator(st);
        o.galv.update(s.I, s.cutting ? '切割产生感应电流!' : '静止/平行无电流');
        o.bulb.glowMat.opacity = Math.min(0.6, Math.abs(s.I) * 0.22);
        o.bulb.filMat.emissiveIntensity = 0.05 + Math.abs(s.I) * 0.9;
      } else {
        if (st.playing && st.rpm > 0) {
          const omega = (st.rpm / 60) * Math.PI * 2;
          st.phase = (st.phase + dt * omega) % (Math.PI * 2);
        }
        if (o.rotor) o.rotor.rotation.z = st.phase || 0;
        const s = PhysicsCore.solveGenerator(st);
        o.galv.update(s.I, st.playing ? '交流电正弦摆动' : '已暂停摇动');
        const br = st.closed && st.playing ? Math.min(1, Math.abs(s.I) / 2.2) : 0;
        o.bulb.glassMat.emissiveIntensity = 0.04 + br * 0.6;
        o.bulb.filMat.emissiveIntensity = 0.05 + br * 3.0;
        o.bulb.filMat.color.setHex(br > 0.15 ? 0xfff5c4 : 0x5c6670);
        o.bulb.glowMat.opacity = br * 0.78;
        o.bulb.light.intensity = br * 3.5;
      }
    }
  });
})();
