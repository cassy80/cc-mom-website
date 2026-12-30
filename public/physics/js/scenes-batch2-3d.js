/* ==================== BATCH 2: 6 ACOUSTICS, OPTICS & THERMAL 3D SCENES ==================== */
/* Registers #10 Vacuum Bell, #14 Sonar, #18 Eclipse, #24 Prism, #28 Eye, #39 4-Stroke Engine */
(function () {
  if (!window.Physics3DEngine || !window.LabKit3D) return;

  function makeBeam(a, b, color, radius = 0.028, opacity = 0.92) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.01) return null;
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, len, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
    );
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return m;
  }

  /* ==================== 1. #10 真空不能传声 (VACUUM BELL JAR) ==================== */
  Physics3DEngine.registerScene('vacuum', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(9.6, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      // Heavy cast-iron vacuum base plate + brass valve
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.3, 0.28, 40), LabKit3D.matDarkAnodized());
      plate.position.set(-0.6, Y + 0.14, 0);
      plate.castShadow = true;
      plate.receiveShadow = true;
      ctx.rootGroup.add(plate);

      const seal = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.06, 12, 40), new THREE.MeshStandardMaterial({ color: 0x11161c, roughness: 0.85 }));
      seal.rotation.x = Math.PI / 2;
      seal.position.set(-0.6, Y + 0.29, 0);
      ctx.rootGroup.add(seal);

      // Alarm clock inside the bell jar (retro twin-bell brass alarm clock!)
      const clockGrp = new THREE.Group();
      clockGrp.position.set(-0.6, Y + 0.35, 0);
      const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.9 }));
      foam.position.y = 0.07;
      clockGrp.add(foam);

      const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.38, 28), new THREE.MeshStandardMaterial({ color: 0xd63636, metalness: 0.35, roughness: 0.3 }));
      clockBody.rotation.x = Math.PI / 2;
      clockBody.position.y = 0.84;
      clockBody.castShadow = true;
      clockGrp.add(clockBody);

      const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.54, 28), new THREE.MeshBasicMaterial({ color: 0xfbf7ee }));
      clockFace.position.set(0, 0.84, 0.2);
      clockGrp.add(clockFace);

      // Twin brass bells on top
      [-0.44, 0.44].forEach((bx) => {
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), LabKit3D.matBrass());
        bell.position.set(bx, 1.46, 0);
        bell.rotation.z = bx < 0 ? 0.38 : -0.38;
        clockGrp.add(bell);
      });

      // Vibrating hammer between bells
      const hammerPivot = new THREE.Group();
      hammerPivot.position.set(0, 1.38, 0);
      const hStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8), LabKit3D.matChrome());
      hStem.position.y = 0.16;
      hammerPivot.add(hStem);
      const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), LabKit3D.matBrass());
      hHead.position.y = 0.32;
      hammerPivot.add(hHead);
      clockGrp.add(hammerPivot);
      ctx.rootGroup.add(clockGrp);

      // Crystal-clear Bell Jar dome
      const jarMat = new THREE.MeshPhysicalMaterial({
        color: 0xdcf4ff,
        transparent: true,
        opacity: 0.24,
        roughness: 0.04,
        metalness: 0.05,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      });
      const jarCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.76, 1.76, 1.95, 40, 1, true), jarMat);
      jarCyl.position.set(-0.6, Y + 1.26, 0);
      ctx.rootGroup.add(jarCyl);
      const jarTop = new THREE.Mesh(new THREE.SphereGeometry(1.76, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), jarMat);
      jarTop.position.set(-0.6, Y + 2.23, 0);
      ctx.rootGroup.add(jarTop);
      const jarKnob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), jarMat);
      jarKnob.position.set(-0.6, Y + 4.05, 0);
      ctx.rootGroup.add(jarKnob);

      // Air molecules inside jar
      const airDots = [];
      const airGeo = new THREE.SphereGeometry(0.055, 8, 8);
      const airMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75 });
      for (let i = 0; i < 48; i++) {
        const m = new THREE.Mesh(airGeo, airMat);
        const ang = Math.random() * Math.PI * 2;
        const rad = 0.45 + Math.random() * 1.15;
        const py = Y + 0.5 + Math.random() * 2.5;
        m.position.set(-0.6 + Math.cos(ang) * rad, py, Math.sin(ang) * rad);
        m.userData = { bx: m.position.x, by: py, bz: m.position.z, ph: Math.random() * Math.PI * 2 };
        ctx.rootGroup.add(m);
        airDots.push(m);
      }

      // Expanding sound wave rings
      const waveRings = [];
      for (let i = 0; i < 4; i++) {
        const wMat = new THREE.MeshBasicMaterial({ color: 0xffc14d, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 36), wMat);
        ring.position.set(-0.6, Y + 1.4, 0);
        ctx.rootGroup.add(ring);
        waveRings.push({ mesh: ring, mat: wMat, phase: i * 0.25 });
      }

      // Vacuum Pump Unit + Pressure Meter on right
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, 1.35), LabKit3D.matGunmetal());
      pump.position.set(2.85, Y + 0.58, 0.2);
      pump.castShadow = true;
      ctx.rootGroup.add(pump);

      const hose = LabKit3D.createBentWire([
        new THREE.Vector3(1.15, Y + 0.2, 0.2),
        new THREE.Vector3(1.75, Y + 0.2, 0.45),
        new THREE.Vector3(2.1, Y + 0.45, 0.2)
      ], 0x263240, 0.085);
      ctx.rootGroup.add(hose.mesh);

      const gauge = LabKit3D.createRoundChromeMeter('P', '#06b6d4', 105, 'kPa');
      gauge.group.position.set(2.85, Y + 1.15, 0.2);
      gauge.group.scale.setScalar(0.75);
      ctx.rootGroup.add(gauge.group);

      ctx.addLabel(1, '玻璃真空罩（观察空气分子）', new THREE.Vector3(-0.6, Y + 3.9, 0));
      ctx.addLabel(2, '发声闹钟（持续振动）', new THREE.Vector3(-0.6, Y + 1.85, 0.6));
      ctx.addLabel(3, '抽气机与气压表', new THREE.Vector3(2.85, Y + 2.45, 0.2));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({ hammerPivot, airDots, waveRings, gauge, state: { ...initState }, lastRingSound: 0 });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.gauge) return;
      const s = PhysicsCore.solveVacuum(st);
      o.state = { ...st, solved: s };
      o.gauge.update(s.pressureKPa, s.airPct < 5 ? '接近真空' : '罩内气压');
      o.airDots.forEach((m, i) => { m.visible = i < s.airParticles; });
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.hammerPivot || !o.state.solved) return;
      const s = o.state.solved;

      // Hammer always vibrates when clock is ringing — even in vacuum!
      o.hammerPivot.rotation.z = s.ringing ? Math.sin(now * 0.055) * 0.42 : 0;

      // Air molecules Brownian motion
      o.airDots.forEach((m) => {
        if (!m.visible) return;
        const ph = m.userData.ph;
        m.position.x = m.userData.bx + Math.sin(now * 0.003 + ph) * 0.14;
        m.position.y = m.userData.by + Math.cos(now * 0.004 + ph) * 0.14;
      });

      // Sound wave rings expand and fade proportionally to air density!
      o.waveRings.forEach((w) => {
        w.mesh.visible = s.ringing && s.loudness > 0.02;
        if (!w.mesh.visible) return;
        w.phase = (w.phase + dt * 0.9) % 1;
        const sc = 0.5 + w.phase * 4.2;
        w.mesh.scale.setScalar(sc);
        w.mat.opacity = (1 - w.phase) * s.loudness * 0.85;
      });
    }
  });

  /* ==================== 2. #14 回声与超声波 (FLAGSHIP DEEP-SEA SUBMERSIBLE SONAR) ==================== */
  Physics3DEngine.registerScene('sonar', {
    build(ctx, initState) {
      ctx.clearScene();
      if (ctx.scene) {
        ctx.scene.background = new THREE.Color(0x051f36);
        ctx.scene.fog = new THREE.FogExp2(0x051f36, 0.032);
      }

      // 1. Animated GLSL Ocean Surface Overhead (looking up at shimmering waves & Snell's window!)
      const surfaceUniforms = {
        uTime: { value: 0 },
        uShallow: { value: 0.65 }
      };
      const oceanSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(54, 54, 48, 48),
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
              float w1 = sin(pos.x * 0.55 + uTime * 1.4) * cos(pos.y * 0.45 + uTime * 1.1) * 0.28;
              float w2 = sin(pos.x * 1.25 - uTime * 1.9 + pos.y * 0.9) * 0.12;
              pos.z += w1 + w2;
              vWave = w1 + w2;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uTime;
            uniform float uShallow;
            varying vec2 vUv;
            varying float vWave;
            void main() {
              vec2 c = vUv - 0.5;
              float dist = length(c) * 2.0;
              float caustic = pow(max(0.0, 0.5 + vWave * 1.8), 2.2);
              float snell = smoothstep(0.95, 0.05, dist);
              vec3 deepCol = vec3(0.02, 0.14, 0.26);
              vec3 sunCol = vec3(0.24, 0.78, 0.94);
              vec3 col = mix(deepCol, sunCol, (0.28 + caustic * 0.68) * snell * (0.35 + 0.65 * uShallow));
              float alpha = smoothstep(1.05, 0.25, dist) * (0.45 + 0.45 * uShallow);
              gl_FragColor = vec4(col, alpha);
            }
          `
        })
      );
      oceanSurface.rotation.x = Math.PI / 2;
      oceanSurface.position.set(0, 6.2, 0);
      ctx.rootGroup.add(oceanSurface);

      // 2. Sculpted 3D Abyssal Seabed Terrain (displaced vertex-colored ocean floor + sonar contour grid)
      const seabed = new THREE.Group();
      const bedGeo = new THREE.PlaneGeometry(32, 32, 46, 46);
      bedGeo.rotateX(-Math.PI / 2);
      const posAttr = bedGeo.attributes.position;
      const colors = [];
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const h =
          Math.sin(vx * 0.38) * Math.cos(vz * 0.34) * 0.72 +
          Math.sin(vx * 0.85 + vz * 0.6) * 0.26 +
          Math.cos(Math.hypot(vx - 1.2, vz + 0.8) * 0.48) * 0.38;
        posAttr.setY(i, h);
        const t = Math.max(0, Math.min(1, (h + 1.1) / 2.2));
        colors.push(0.06 + t * 0.18, 0.14 + t * 0.24, 0.22 + t * 0.26);
      }
      bedGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      bedGeo.computeVertexNormals();
      const bedMesh = new THREE.Mesh(
        bedGeo,
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.08 })
      );
      bedMesh.receiveShadow = true;
      seabed.add(bedMesh);

      // Subtle glowing bathymetric contour wireframe overlay
      const bedGrid = new THREE.Mesh(
        bedGeo,
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.1 })
      );
      bedGrid.position.y = 0.03;
      seabed.add(bedGrid);

      // Seabed echo impact flash ring
      const impactMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0, side: THREE.DoubleSide });
      const impactRing = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.55, 36), impactMat);
      impactRing.rotation.x = -Math.PI / 2;
      impactRing.position.y = 0.52;
      seabed.add(impactRing);

      seabed.position.set(0, -1.6, 0);
      ctx.rootGroup.add(seabed);

      // 3. Drifting Marine Snow / Deep-Sea Plankton Particles
      const snowCount = 220;
      const snowPos = new Float32Array(snowCount * 3);
      for (let i = 0; i < snowCount; i++) {
        snowPos[i * 3] = (Math.random() - 0.5) * 20;
        snowPos[i * 3 + 1] = -2.5 + Math.random() * 9.5;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const marineSnow = new THREE.Points(
        snowGeo,
        new THREE.PointsMaterial({ color: 0x9be7ff, size: 0.065, transparent: true, opacity: 0.58 })
      );
      ctx.rootGroup.add(marineSnow);

      // 4. High-Detail Manned Deep-Sea Research Submersible (clickable to fire sonar ping!)
      const sub = new THREE.Group();
      sub.position.set(0, 3.05, 0);
      sub.userData = { action: 'fire-ping' };

      // Sculpted LatheGeometry pressure hull (white titanium-ceramic shell)
      const hullPts = [
        new THREE.Vector2(0.01, -1.75),
        new THREE.Vector2(0.32, -1.55),
        new THREE.Vector2(0.58, -1.15),
        new THREE.Vector2(0.74, -0.55),
        new THREE.Vector2(0.78, 0.25),
        new THREE.Vector2(0.74, 0.82),
        new THREE.Vector2(0.66, 1.02)
      ];
      const hullGeo = new THREE.LatheGeometry(hullPts, 32);
      hullGeo.rotateZ(-Math.PI / 2);
      const hullMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, metalness: 0.28, roughness: 0.28 });
      const hullMesh = new THREE.Mesh(hullGeo, hullMat);
      hullMesh.castShadow = true;
      sub.add(hullMesh);

      // Burnt-orange dorsal fairing & rivet seam collars (WeduLab documentary accent!)
      const dorsal = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.22, 0.64),
        new THREE.MeshStandardMaterial({ color: 0xc84b28, metalness: 0.32, roughness: 0.36 })
      );
      dorsal.position.set(-0.22, 0.75, 0);
      sub.add(dorsal);

      [-0.75, 0.15, 0.96].forEach((rx) => {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(rx > 0.8 ? 0.67 : 0.785, 0.032, 10, 36), LabKit3D.matGunmetal());
        collar.rotation.y = Math.PI / 2;
        collar.position.x = rx;
        sub.add(collar);
      });

      // Crystal-clear acrylic observation dome + visible pilot cabin interior!
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.67, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
        new THREE.MeshPhysicalMaterial({
          color: 0xbef2ff,
          transparent: true,
          opacity: 0.34,
          roughness: 0.04,
          metalness: 0.06,
          clearcoat: 1.0,
          side: THREE.DoubleSide
        })
      );
      dome.rotation.z = -Math.PI / 2;
      dome.position.x = 0.96;
      sub.add(dome);

      // Interior pilot console + glowing cyan display + cabin warm light
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.56), LabKit3D.matDarkAnodized());
      consoleBox.position.set(1.12, -0.18, 0);
      sub.add(consoleBox);
      const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18), new THREE.MeshBasicMaterial({ color: 0x38e8ff }));
      screenGlow.rotation.y = Math.PI / 2;
      screenGlow.position.set(1.29, -0.12, 0);
      sub.add(screenGlow);
      const cabinLight = new THREE.PointLight(0x55d8ff, 1.4, 3.6);
      cabinLight.position.set(1.15, 0.1, 0);
      sub.add(cabinLight);

      // Twin Shrouded Side Thruster Pods with spinning brass propellers
      const propellers = [];
      [-0.86, 0.86].forEach((tz) => {
        const shroud = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.42, 20, 1, true),
          new THREE.MeshStandardMaterial({ color: 0x9a3412, metalness: 0.45, roughness: 0.35, side: THREE.DoubleSide })
        );
        shroud.rotation.z = Math.PI / 2;
        shroud.position.set(-0.35, 0.15, tz);
        sub.add(shroud);

        const prop = new THREE.Group();
        prop.position.set(-0.35, 0.15, tz);
        for (let b = 0; b < 4; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 0.09), LabKit3D.matBrass());
          blade.rotation.x = (b * Math.PI) / 2;
          prop.add(blade);
        }
        sub.add(prop);
        propellers.push(prop);
      });

      // Rear stabilizer fins & twin landing skids
      const tailFinH = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 1.35), LabKit3D.matGunmetal());
      tailFinH.position.set(-1.55, 0.05, 0);
      sub.add(tailFinH);
      const tailFinV = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.06), LabKit3D.matGunmetal());
      tailFinV.position.set(-1.55, 0.12, 0);
      sub.add(tailFinV);
      [-0.52, 0.52].forEach((sz) => {
        const skid = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.1), LabKit3D.matDarkAnodized());
        skid.position.set(0.05, -0.88, sz);
        sub.add(skid);
        [-0.55, 0.55].forEach((sx) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 8), LabKit3D.matChrome());
          strut.position.set(sx, -0.7, sz * 0.85);
          sub.add(strut);
        });
      });

      // Dual Volumetric Floodlight Cones cutting through the abyss!
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xa5f3fc,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      [-0.36, 0.36].forEach((lz) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.8, 18, 1, true), beamMat);
        cone.rotation.z = Math.PI / 2;
        cone.position.set(3.25, -0.25, lz);
        sub.add(cone);
      });

      // Bottom Ultrasonic Transducer Emitter
      const emitter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.14, 0.14, 18),
        new THREE.MeshBasicMaterial({ color: 0x38e8ff })
      );
      emitter.position.set(0.1, -0.82, 0);
      sub.add(emitter);

      const subHit = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 2.2), new THREE.MeshBasicMaterial({ visible: false }));
      sub.add(subHit);
      ctx.clickables.push(sub);
      ctx.rootGroup.add(sub);

      // 5. Cascading 3-Ring Volumetric Sonar Wavefront (cyan down -> golden-amber echo up!)
      const pulseRings = [];
      for (let i = 0; i < 3; i++) {
        const pMat = new THREE.MeshBasicMaterial({
          color: 0x38e8ff,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 10, 44), pMat);
        ring.rotation.x = Math.PI / 2;
        ring.visible = false;
        ctx.rootGroup.add(ring);
        pulseRings.push({ mesh: ring, mat: pMat, delay: i * 0.08 });
      }

      // Vertical depth laser ruler line
      const depthLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.1, 2.2, 0), new THREE.Vector3(0.1, -1.6, 0)]),
        new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 0.18, gapSize: 0.12, transparent: true, opacity: 0.55 })
      );
      depthLine.computeLineDistances();
      ctx.rootGroup.add(depthLine);

      ctx.addLabel(1, '载人深潜器（点击发射声呐）', new THREE.Vector3(0.2, 4.15, 0));
      ctx.addLabel(2, '透明载人球舱', new THREE.Vector3(1.25, 3.6, 0.35));
      ctx.addLabel(3, '海底地形（反射金色回波）', new THREE.Vector3(1.8, -0.6, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        surfaceUniforms, seabed, impactRing, impactMat, marineSnow, sub, propellers,
        beamMat, pulseRings, depthLine, pingT: -1, lastPingId: 0, echoChimed: false,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.sub) return;
      const s = PhysicsCore.solveSonar(st);
      o.state = { ...st, solved: s };

      // Depth-reactive water absorption (shallow turquoise -> twilight blue -> abyssal navy!)
      const ratio = (s.depth - 150) / 1350; // 0..1
      o.seabed.position.y = 0.65 - ratio * 3.15;
      o.surfaceUniforms.uShallow.value = 1.0 - ratio * 0.72;
      o.beamMat.opacity = 0.09 + ratio * 0.22;

      if (ctx.scene) {
        const bgCol = new THREE.Color().setRGB(
          0.035 - ratio * 0.025,
          0.22 - ratio * 0.17,
          0.34 - ratio * 0.24
        );
        ctx.scene.background = bgCol;
        if (ctx.scene.fog) {
          ctx.scene.fog.color.copy(bgCol);
          ctx.scene.fog.density = 0.024 + ratio * 0.024;
        }
      }

      if (ctx.labelAnchors[2]) ctx.labelAnchors[2].pos.set(1.8, o.seabed.position.y + 0.95, 0);

      if (st._pingId && st._pingId !== o.lastPingId) {
        o.lastPingId = st._pingId;
        o.pingT = 0;
        o.echoChimed = false;
      }
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.sub || !o.state.solved) return;

      o.surfaceUniforms.uTime.value = now * 0.001;
      // Subtle buoyancy bob + spinning thruster propellers
      o.sub.position.y = 3.05 + Math.sin(now * 0.0018) * 0.08;
      o.sub.rotation.z = Math.sin(now * 0.0012) * 0.025;
      o.propellers.forEach((p) => { p.rotation.x += dt * 7.5; });

      // Gentle marine snow drift
      o.marineSnow.rotation.y += dt * 0.015;

      // Cascading 3-ring volumetric sonar pulse animation
      if (o.pingT >= 0) {
        const dur = Math.max(1.1, Math.min(3.2, o.state.solved.echoTime * 1.35));
        o.pingT += dt / dur;
        const topY = o.sub.position.y - 0.82;
        const botY = o.seabed.position.y + 0.45;

        if (o.pingT >= 1.2) {
          o.pingT = -1;
          o.pulseRings.forEach((r) => { r.mesh.visible = false; });
          o.impactMat.opacity = 0;
        } else {
          o.pulseRings.forEach((r) => {
            const localT = o.pingT - r.delay;
            if (localT < 0 || localT > 1) {
              r.mesh.visible = false;
              return;
            }
            r.mesh.visible = true;
            const goingDown = localT < 0.5;
            const frac = goingDown ? localT * 2 : (1 - localT) * 2;
            r.mesh.position.set(0.1, topY + (botY - topY) * frac, 0);
            r.mesh.scale.setScalar(0.55 + frac * 3.1);
            r.mat.color.setHex(goingDown ? 0x38e8ff : 0xffb347);
            r.mat.opacity = (goingDown ? 0.85 : 0.92) * (1 - Math.abs(localT - 0.5) * 0.6);
          });

          // Seabed impact flash right around t = 0.5!
          const hitDist = Math.abs(o.pingT - 0.54);
          if (hitDist < 0.22) {
            const p = 1 - hitDist / 0.22;
            o.impactMat.opacity = p * 0.85;
            o.impactRing.scale.setScalar(1.0 + (1 - p) * 5.2);
          } else {
            o.impactMat.opacity = 0;
          }

          if (o.pingT >= 1.0 && !o.echoChimed) {
            o.echoChimed = true;
            if (window.AudioFX) AudioFX.playChime();
          }
        }
      }
    }
  });

  /* ==================== 3. #18 日食与月食 (FLAGSHIP DEEP-SPACE COSMIC OBSERVATORY) ==================== */
  Physics3DEngine.registerScene('eclipse', {
    build(ctx, initState) {
      ctx.clearScene();
      if (ctx.scene) {
        ctx.scene.background = new THREE.Color(0x02050e);
        ctx.scene.fog = null;
      }
      const CY = 2.0;

      // 1. Deep-Space 3D Starfield (700 multi-colored stars!)
      const starCount = 700;
      const starPos = new Float32Array(starCount * 3);
      const starCol = new Float32Array(starCount * 3);
      const palette = [
        [0.82, 0.91, 1.0],
        [1.0, 0.96, 0.86],
        [0.65, 0.84, 1.0],
        [1.0, 0.82, 0.62]
      ];
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const rad = 26 + Math.random() * 18;
        starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = rad * Math.cos(phi);
        starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
        const c = palette[i % palette.length];
        starCol[i * 3] = c[0];
        starCol[i * 3 + 1] = c[1];
        starCol[i * 3 + 2] = c[2];
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
      const starfield = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ size: 0.18, vertexColors: true, transparent: true, opacity: 0.9 })
      );
      ctx.rootGroup.add(starfield);

      // 2. Procedural Solar Plasma Sun + Multi-Layer Additive Corona
      const sunTex = LabKit3D.makeCanvasTex('flagship_sun_plasma', 256, 128, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#ff8c1a');
        g.addColorStop(0.5, '#ffdf5e');
        g.addColorStop(1, '#ff7b00');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 5 === 0 ? 'rgba(180,45,0,0.28)' : 'rgba(255,252,210,0.26)';
          c.beginPath();
          c.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 7, 0, Math.PI * 2);
          c.fill();
        }
      }).tex;

      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(1.42, 40, 40),
        new THREE.MeshBasicMaterial({ map: sunTex })
      );
      sun.position.set(-4.1, CY, 0);
      ctx.rootGroup.add(sun);

      const coronaTex = LabKit3D.makeCanvasTex('flagship_sun_corona', 128, 128, (c, w, h) => {
        const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255, 245, 190, 0.95)');
        g.addColorStop(0.32, 'rgba(255, 170, 50, 0.55)');
        g.addColorStop(0.68, 'rgba(255, 95, 20, 0.14)');
        g.addColorStop(1, 'rgba(255, 60, 0, 0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }).tex;
      const coronaSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: coronaTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })
      );
      coronaSprite.scale.set(6.2, 6.2, 1);
      coronaSprite.position.copy(sun.position);
      ctx.rootGroup.add(coronaSprite);

      const sunLight = new THREE.PointLight(0xfff0c8, 3.6, 30);
      sunLight.position.copy(sun.position);
      ctx.rootGroup.add(sunLight);

      // 3. Procedural Textured Earth + Swirling Cloud Layer + Blue Atmospheric Halo + Eclipse Shadow Spot
      const earthTex = LabKit3D.makeCanvasTex('flagship_earth_map', 512, 256, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#e8f4fc');
        g.addColorStop(0.1, '#104986');
        g.addColorStop(0.5, '#0c3b73');
        g.addColorStop(0.9, '#104986');
        g.addColorStop(1, '#e8f4fc');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        // Stylized realistic continents
        const blobs = [
          [90, 88, 52, 34, '#2d7a47'], [135, 148, 30, 42, '#3a8c50'],
          [255, 86, 48, 30, '#368049'], [278, 140, 34, 44, '#c2a661'],
          [375, 92, 68, 38, '#2f7844'], [415, 168, 30, 22, '#b99352']
        ];
        blobs.forEach(([x, y, rx, ry, col]) => {
          c.fillStyle = col;
          c.beginPath();
          c.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
          c.fill();
        });
      }).tex;

      const cloudTex = LabKit3D.makeCanvasTex('flagship_earth_clouds', 256, 128, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) {
          c.fillStyle = 'rgba(255,255,255,0.28)';
          c.beginPath();
          c.ellipse(Math.random() * w, 16 + Math.random() * (h - 32), 10 + Math.random() * 24, 3 + Math.random() * 6, 0, 0, Math.PI * 2);
          c.fill();
        }
      }).tex;

      const earthGroup = new THREE.Group();
      earthGroup.position.set(1.75, CY, 0);
      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(0.76, 36, 36),
        new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.08 })
      );
      earth.rotation.z = 0.41; // 23.4 deg axial tilt
      earthGroup.add(earth);

      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(0.782, 32, 32),
        new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0.72, depthWrite: false })
      );
      earthGroup.add(clouds);

      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(0.84, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, side: THREE.BackSide })
      );
      earthGroup.add(atmo);

      // Dark Solar Eclipse Umbra Spot cast directly onto Earth's sun-facing side!
      const eclipseSpot = new THREE.Mesh(
        new THREE.CircleGeometry(0.24, 24),
        new THREE.MeshBasicMaterial({ color: 0x020408, transparent: true, opacity: 0.88 })
      );
      eclipseSpot.rotation.y = -Math.PI / 2;
      eclipseSpot.position.set(-0.79, 0, 0);
      eclipseSpot.visible = false;
      earthGroup.add(eclipseSpot);
      ctx.rootGroup.add(earthGroup);

      // Earth's Volumetric Umbra (inner dark) & Penumbra (outer faint) Shadow Cones
      const earthUmbra = new THREE.Mesh(
        new THREE.ConeGeometry(0.76, 4.1, 28, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x050914, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
      );
      earthUmbra.rotation.z = -Math.PI / 2;
      earthUmbra.position.set(1.75 + 2.05, CY, 0);
      ctx.rootGroup.add(earthUmbra);

      const earthPenumbra = new THREE.Mesh(
        new THREE.CylinderGeometry(1.22, 0.76, 4.2, 28, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
      );
      earthPenumbra.rotation.z = -Math.PI / 2;
      earthPenumbra.position.set(1.75 + 2.1, CY, 0);
      ctx.rootGroup.add(earthPenumbra);

      // Moon Orbital Path Ring around Earth
      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.25, 0.016, 8, 72),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 })
      );
      orbitRing.rotation.x = Math.PI / 2;
      orbitRing.position.set(1.75, CY, 0);
      ctx.rootGroup.add(orbitRing);

      // 4. Procedural Cratered Draggable 3D Moon + Blood Moon Eclipse Glow
      const moonTex = LabKit3D.makeCanvasTex('flagship_moon_craters', 256, 128, (c, w, h) => {
        c.fillStyle = '#c8cfd8';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 18; i++) {
          c.fillStyle = 'rgba(110,120,135,0.35)';
          c.beginPath();
          c.arc(Math.random() * w, Math.random() * h, 8 + Math.random() * 18, 0, Math.PI * 2);
          c.fill();
        }
        for (let i = 0; i < 65; i++) {
          const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 5;
          c.strokeStyle = 'rgba(245,248,255,0.45)';
          c.lineWidth = 1.2;
          c.beginPath();
          c.arc(x, y, r, 0, Math.PI * 2);
          c.stroke();
        }
      }).tex;

      const moonGrp = new THREE.Group();
      moonGrp.userData = { action: 'drag-moon' };
      const moonMat = new THREE.MeshStandardMaterial({ map: moonTex, emissive: 0x991b1b, emissiveIntensity: 0, roughness: 0.88 });
      const moon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 28), moonMat);
      moonGrp.add(moon);
      const moonHit = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
      moonGrp.add(moonHit);
      ctx.clickables.push(moonGrp);
      ctx.rootGroup.add(moonGrp);

      const moonShadow = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 2.35, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x050810, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      moonShadow.rotation.z = -Math.PI / 2;
      ctx.rootGroup.add(moonShadow);

      // Golden tangent sunbeams illustrating rectilinear propagation
      const b1 = makeBeam(new THREE.Vector3(-4.1, CY + 1.15, 0), new THREE.Vector3(1.75, CY + 0.76, 0), 0xffe066, 0.015, 0.36);
      const b2 = makeBeam(new THREE.Vector3(-4.1, CY - 1.15, 0), new THREE.Vector3(1.75, CY - 0.76, 0), 0xffe066, 0.015, 0.36);
      if (b1) ctx.rootGroup.add(b1);
      if (b2) ctx.rootGroup.add(b2);

      ctx.addLabel(1, '太阳（恒星光源）', new THREE.Vector3(-4.1, CY + 1.8, 0));
      ctx.addLabel(2, '地球与本影/半影区', new THREE.Vector3(1.75, CY + 1.2, 0));
      ctx.addLabel(3, '月球（可拖转公转轨道）', new THREE.Vector3(-0.5, CY + 0.65, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        CY, starfield, sun, coronaSprite, earth, clouds, eclipseSpot,
        moonGrp, moon, moonMat, moonShadow, orbitRing,
        state: { ...initState },
        dragInit: (act) => (act === 'drag-moon' ? ctx.getExpObjects().state.angleDeg : null)
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.moonGrp) return;
      const s = PhysicsCore.solveEclipse(st);
      o.state = { ...st, solved: s };

      const rad = (s.angleDeg * Math.PI) / 180;
      const R = 2.25;
      const mx = 1.75 - Math.cos(rad) * R;
      const mz = Math.sin(rad) * R;
      const my = o.CY + (s.tiltDeg / 10) * 0.65;
      o.moonGrp.position.set(mx, my, mz);
      o.moonShadow.position.set(mx + 1.18, my, mz);
      o.orbitRing.rotation.z = -(s.tiltDeg * Math.PI) / 180 * 0.6;

      // Cast real dark eclipse shadow spot onto Earth during solar eclipse!
      o.eclipseSpot.visible = s.code === 'solar';
      if (s.code === 'solar') {
        o.eclipseSpot.position.set(-0.79, (s.tiltDeg / 10) * 0.42, mz * 0.32);
      }

      // Dramatic copper Blood Moon during total lunar eclipse!
      o.moonMat.emissiveIntensity = s.code === 'lunar' ? 1.15 : 0;
      o.moonMat.color.setHex(s.code === 'lunar' ? 0xd94c34 : 0xffffff);
      if (ctx.labelAnchors[2]) ctx.labelAnchors[2].pos.set(mx, my + 0.62, mz);
    },

    animate(ctx, dt, now) {
      const o = ctx.getExpObjects();
      if (!o.earth) return;
      o.sun.rotation.y += dt * 0.12;
      o.earth.rotation.y += dt * 0.35;
      o.clouds.rotation.y += dt * 0.48;
      o.starfield.rotation.y += dt * 0.008;
      const pulse = 6.0 + Math.sin(now * 0.0025) * 0.28;
      o.coronaSprite.scale.set(pulse, pulse, 1);

      if (o.state.autoOrbit) {
        o.state.angleDeg = (o.state.angleDeg + dt * 24) % 360;
        this.update(ctx, o.state);
      }
    }
  });

  /* ==================== 4. #24 三棱镜光的色散 (PRECISION OPTICAL SPECTROMETER) ==================== */
  Physics3DEngine.registerScene('prism', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.0, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const CY = Y + 1.62;

      // 1. Precision Finned Optical Collimator Lamp (left)
      const lampGrp = new THREE.Group();
      lampGrp.position.set(-4.15, Y, 0);
      LabKit3D.addContactShadow(lampGrp, 1.7, 1.4);

      const lBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.24, 1.05), LabKit3D.matDarkAnodized());
      lBase.position.y = 0.12;
      lBase.castShadow = true;
      lampGrp.add(lBase);
      // 4 Brass leveling feet
      [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].forEach(([fx, fz]) => {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12), LabKit3D.matBrass());
        foot.position.set(fx, 0.06, fz);
        lampGrp.add(foot);
      });
      const lPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 18), LabKit3D.matChrome());
      lPillar.position.y = 0.88;
      lampGrp.add(lPillar);
      const lCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 18), LabKit3D.matBrass());
      lCollar.position.y = 0.65;
      lampGrp.add(lCollar);

      // Finned lamp housing barrel
      const lHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.15, 24), LabKit3D.matGunmetal());
      lHousing.rotation.z = Math.PI / 2;
      lHousing.position.y = 1.62;
      lHousing.castShadow = true;
      lampGrp.add(lHousing);
      for (let f = 0; f < 5; f++) {
        const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 24), LabKit3D.matDarkAnodized());
        fin.rotation.z = Math.PI / 2;
        fin.position.set(-0.36 + f * 0.16, 1.62, 0);
        lampGrp.add(fin);
      }
      // Brass condensing nose + glowing slit aperture
      const lNose = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.28, 22), LabKit3D.matBrass());
      lNose.rotation.z = Math.PI / 2;
      lNose.position.set(0.66, 1.62, 0);
      lampGrp.add(lNose);
      const slitGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.28, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xfffef0 })
      );
      slitGlow.position.set(0.81, 1.62, 0);
      lampGrp.add(slitGlow);
      const lampLight = new THREE.PointLight(0xfff5dd, 1.6, 4.5);
      lampLight.position.set(0.95, 1.62, 0);
      lampGrp.add(lampLight);
      ctx.rootGroup.add(lampGrp);

      // 2. Graduated Brass Goniometer Turntable + Crown-Glass Prism (draggable in 3D!)
      const stageGrp = new THREE.Group();
      stageGrp.position.set(-0.4, Y, 0);
      LabKit3D.addContactShadow(stageGrp, 2.9, 2.9);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.38, 0.28, 36), LabKit3D.matDarkAnodized());
      pedestal.position.y = 0.14;
      pedestal.castShadow = true;
      stageGrp.add(pedestal);

      // Engraved 360-degree brass protractor scale plate
      const dialTex = LabKit3D.makeCanvasTex('prism_goniometer_dial', 512, 512, (c, w, h) => {
        const cx = w / 2, cy = h / 2;
        const g = c.createRadialGradient(cx, cy, 30, cx, cy, 250);
        g.addColorStop(0, '#e5c174');
        g.addColorStop(0.75, '#c79b42');
        g.addColorStop(1, '#9c7328');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#3d2a0d';
        for (let deg = 0; deg < 360; deg += 5) {
          const rad = (deg * Math.PI) / 180;
          const r1 = deg % 30 === 0 ? 196 : (deg % 10 === 0 ? 210 : 222);
          c.lineWidth = deg % 30 === 0 ? 3 : 1.4;
          c.beginPath();
          c.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
          c.lineTo(cx + Math.cos(rad) * 240, cy + Math.sin(rad) * 240);
          c.stroke();
        }
        c.fillStyle = '#2b1d08';
        c.font = 'bold 20px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        [0, 60, 120, 180, 240, 300].forEach((deg) => {
          const rad = (deg * Math.PI) / 180;
          c.fillText(deg + '°', cx + Math.cos(rad) * 168, cy + Math.sin(rad) * 168);
        });
      }).tex;
      const dialDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.18, 0.08, 40),
        [LabKit3D.matBrass(), new THREE.MeshStandardMaterial({ map: dialTex, metalness: 0.72, roughness: 0.28 }), LabKit3D.matBrass()]
      );
      dialDisc.position.y = 0.32;
      stageGrp.add(dialDisc);

      // Rotating prism assembly (draggable!)
      const prismPivot = new THREE.Group();
      prismPivot.position.y = 0.36;
      prismPivot.userData = { action: 'drag-prism' };

      const clampPadBot = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.1, 3), LabKit3D.matBrass());
      clampPadBot.position.y = 0.05;
      prismPivot.add(clampPadBot);

      const prismGeo = new THREE.CylinderGeometry(1.06, 1.06, 2.08, 3);
      const prismMesh = new THREE.Mesh(
        prismGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xdff8ff,
          transparent: true,
          opacity: 0.36,
          roughness: 0.02,
          metalness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          reflectivity: 1.0
        })
      );
      prismMesh.position.y = 1.14;
      prismPivot.add(prismMesh);

      // Crisp specular glass edges on the equilateral prism
      const prismEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(prismGeo),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
      );
      prismEdges.position.y = 1.14;
      prismPivot.add(prismEdges);

      const clampPadTop = new THREE.Mesh(new THREE.CylinderGeometry(1.09, 1.09, 0.08, 3), LabKit3D.matBrass());
      clampPadTop.position.y = 2.22;
      prismPivot.add(clampPadTop);
      const topFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.22, 16), LabKit3D.matBrass());
      topFinial.position.y = 2.35;
      prismPivot.add(topFinial);

      const prismHit = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.5, 10), new THREE.MeshBasicMaterial({ visible: false }));
      prismHit.position.y = 1.25;
      prismPivot.add(prismHit);
      ctx.clickables.push(prismPivot);
      stageGrp.add(prismPivot);
      ctx.rootGroup.add(stageGrp);

      // 3. Framed Optical Projection Screen with Live Smooth Continuous Rainbow Spectrum Canvas!
      const screenGrp = new THREE.Group();
      screenGrp.position.set(4.15, Y, 0.65);
      screenGrp.rotation.y = -0.22;

      const scFoot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 1.45), LabKit3D.matDarkAnodized());
      scFoot.position.y = 0.11;
      screenGrp.add(scFoot);
      const scPole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.55, 14), LabKit3D.matChrome());
      scPole.position.y = 0.42;
      screenGrp.add(scPole);

      const scFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.58, 3.42), LabKit3D.matGunmetal());
      scFrame.position.y = 1.68;
      scFrame.castShadow = true;
      screenGrp.add(scFrame);

      const specTex = LabKit3D.makeCanvasTex(null, 512, 256, () => {});
      const scFace = new THREE.Mesh(
        new THREE.PlaneGeometry(3.26, 2.4),
        new THREE.MeshBasicMaterial({ map: specTex.tex })
      );
      scFace.rotation.y = -Math.PI / 2;
      scFace.position.set(-0.08, 1.68, 0);
      screenGrp.add(scFace);
      ctx.rootGroup.add(screenGrp);

      const raysGroup = new THREE.Group();
      ctx.rootGroup.add(raysGroup);

      ctx.addLabel(1, '精密准直白光源', new THREE.Vector3(-4.15, CY + 0.85, 0));
      ctx.addLabel(2, '高透三棱镜（左右拖转调入射角）', new THREE.Vector3(-0.4, Y + 2.9, 0));
      ctx.addLabel(3, '连续七色光谱屏（380~760 nm）', new THREE.Vector3(4.15, Y + 3.15, 0.65));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({ Y, CY, prismPivot, specTex, raysGroup, state: { ...initState }, dragInit: () => ctx.getExpObjects().state.incDeg });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.raysGroup) return;
      const s = PhysicsCore.solvePrism(st);
      o.state = { ...st, solved: s };

      o.prismPivot.rotation.y = ((st.incDeg - 48) * Math.PI) / 180;

      while (o.raysGroup.children.length) o.raysGroup.remove(o.raysGroup.children[0]);
      const CY = o.CY;
      const pStart = new THREE.Vector3(-3.32, CY, 0);
      const pIn = new THREE.Vector3(-0.88, CY, 0);

      // Core + volumetric soft halo for white incident beam
      const wCore = makeBeam(pStart, pIn, 0xffffff, 0.042, 0.98);
      const wHalo = makeBeam(pStart, pIn, 0xfff3cc, 0.11, 0.24);
      if (wCore) o.raysGroup.add(wCore);
      if (wHalo) o.raysGroup.add(wHalo);

      const endZs = [];
      s.rays.forEach((r, idx) => {
        const zOut = (idx - 3) * 0.038;
        const pOut = new THREE.Vector3(0.12, CY, zOut + 0.06);
        const inner = makeBeam(pIn, pOut, r.color, 0.022, 0.78);
        if (inner) o.raysGroup.add(inner);

        const devRad = ((r.devDeg - 36) * 2.15 * Math.PI) / 180;
        const endZ = pOut.z + Math.tan(devRad) * 3.92 + (idx - 3) * 0.17;
        endZs.push(endZ);
        const pScr = new THREE.Vector3(4.02, CY, endZ);
        const outer = makeBeam(pOut, pScr, r.color, 0.032, 0.96);
        const halo = makeBeam(pOut, pScr, r.color, 0.088, 0.22);
        if (outer) o.raysGroup.add(outer);
        if (halo) o.raysGroup.add(halo);
      });

      // Redraw smooth continuous rainbow spectrum gradient on screen canvas!
      const { ctx: c, canvas, tex } = o.specTex;
      const w = canvas.width, h = canvas.height;
      c.fillStyle = st.darkroom ? '#121822' : '#eef2f6';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = st.darkroom ? 'rgba(255,255,255,0.12)' : 'rgba(36,48,63,0.12)';
      c.lineWidth = 2;
      c.strokeRect(10, 10, w - 20, h - 20);

      // Map red (endZs[0]) to violet (endZs[6]) onto screen X coordinates (screen center Z = 0.65, width = 3.26)
      const zToX = (z) => ((0.65 - z) / 3.26 + 0.5) * w;
      const xRed = Math.max(24, Math.min(w - 24, zToX(endZs[0])));
      const xVio = Math.max(24, Math.min(w - 24, zToX(endZs[6])));
      const xMin = Math.min(xRed, xVio) - 18;
      const xMax = Math.max(xRed, xVio) + 18;
      const grad = c.createLinearGradient(xRed, 0, xVio, 0);
      grad.addColorStop(0.00, '#ff3b30');
      grad.addColorStop(0.18, '#ff9500');
      grad.addColorStop(0.36, '#ffd60a');
      grad.addColorStop(0.54, '#34c759');
      grad.addColorStop(0.72, '#32ade6');
      grad.addColorStop(0.86, '#007aff');
      grad.addColorStop(1.00, '#af52de');
      c.fillStyle = grad;
      c.fillRect(xMin, 48, Math.max(24, xMax - xMin), 152);

      // Wavelength ruler labels
      c.fillStyle = st.darkroom ? '#cbd5e1' : '#334155';
      c.font = 'bold 16px monospace';
      c.textAlign = 'center';
      c.fillText('红 700nm', xRed, 36);
      c.fillText('紫 400nm', xVio, 36);
      c.font = '14px sans-serif';
      c.fillText(`入射角 i = ${s.incDeg}°  |  色散张角 Δδ = ${s.spreadDeg.toFixed(1)}°`, w / 2, 232);
      tex.needsUpdate = true;
    }
  });

  /* ==================== 5. #28 眼睛与视力矫正 (ANATOMICAL EYEBALL & TRIAL-LENS FRAME) ==================== */
  Physics3DEngine.registerScene('eye', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(11.0, 6.0, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;
      const CY = Y + 2.05;

      // Optical bench rail connecting light collimator -> trial lens -> eyeball stand
      const rail = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 0.62), LabKit3D.matDarkAnodized());
      rail.position.set(-0.2, Y + 0.08, 0);
      ctx.rootGroup.add(rail);

      // 1. Distant Parallel Light Emitter on far left
      const srcGrp = new THREE.Group();
      srcGrp.position.set(-4.55, Y, 0);
      const sFoot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.9), LabKit3D.matDarkAnodized());
      sFoot.position.y = 0.16;
      srcGrp.add(sFoot);
      const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.85, 14), LabKit3D.matChrome());
      sPole.position.y = 1.15;
      srcGrp.add(sPole);
      const sHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.48, 0.52), LabKit3D.matGunmetal());
      sHead.position.y = 2.05;
      srcGrp.add(sHead);
      [-0.55, 0, 0.55].forEach((dy) => {
        const diode = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
        diode.rotation.z = Math.PI / 2;
        diode.position.set(0.24, 2.05 + dy, 0);
        srcGrp.add(diode);
      });
      ctx.rootGroup.add(srcGrp);

      // 2. Precision Anatomical Cutaway Eyeball on Brass & Chrome Stand (right side, x = 2.2)
      const eyeStand = new THREE.Group();
      eyeStand.position.set(2.2, Y, 0);
      LabKit3D.addContactShadow(eyeStand, 2.8, 2.2);
      const eFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.22, 32), LabKit3D.matDarkAnodized());
      eFoot.position.y = 0.11;
      eyeStand.add(eFoot);
      const eStem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.55, 16), LabKit3D.matBrass());
      eStem.position.y = 0.44;
      eyeStand.add(eStem);
      const eCup = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.06, 12, 32, Math.PI),
        LabKit3D.matBrass()
      );
      eCup.rotation.z = Math.PI;
      eCup.position.y = 1.28;
      eyeStand.add(eCup);
      ctx.rootGroup.add(eyeStand);

      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(2.2, CY, 0);

      // Painted choroid + vascular retina interior texture
      const retinaTex = LabKit3D.makeCanvasTex('anatomical_retina_tex', 256, 256, (c, w, h) => {
        const g = c.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, 130);
        g.addColorStop(0, '#fb923c');
        g.addColorStop(0.55, '#c2410c');
        g.addColorStop(1, '#7c2d12');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(220, 38, 38, 0.55)';
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(w / 2, h / 2);
          c.quadraticCurveTo(
            w / 2 + Math.cos(a + 0.25) * 65,
            h / 2 + Math.sin(a + 0.25) * 65,
            w / 2 + Math.cos(a) * 125,
            h / 2 + Math.sin(a) * 125
          );
          c.stroke();
        }
        // Yellow macula spot at center
        c.fillStyle = 'rgba(253, 224, 71, 0.65)';
        c.beginPath();
        c.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
        c.fill();
      }).tex;

      // Outer pearlescent cutaway sclera shell (rear hemisphere + open front cutaway)
      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(1.56, 36, 28, -Math.PI * 0.15, Math.PI * 1.3, 0.18, Math.PI - 0.36),
        new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.04, clearcoat: 0.65, side: THREE.DoubleSide })
      );
      sclera.rotation.y = -Math.PI / 2;
      eyeGrp.add(sclera);

      // Inner vascular retina hemisphere
      const retina = new THREE.Mesh(
        new THREE.SphereGeometry(1.46, 32, 24, -Math.PI * 0.45, Math.PI * 0.9, 0.55, Math.PI - 1.1),
        new THREE.MeshStandardMaterial({ map: retinaTex, roughness: 0.5, side: THREE.DoubleSide })
      );
      eyeGrp.add(retina);

      // Optic nerve trunk extending from back of eyeball (+X)
      const opticNerve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.3, 0.72, 18),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 })
      );
      opticNerve.rotation.z = Math.PI / 2;
      opticNerve.position.set(1.78, -0.18, 0);
      eyeGrp.add(opticNerve);

      // Bulging crystal-clear Cornea dome at front (-X)
      const cornea = new THREE.Mesh(
        new THREE.SphereGeometry(0.88, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.46),
        new THREE.MeshPhysicalMaterial({ color: 0xdff7ff, transparent: true, opacity: 0.34, roughness: 0.03, clearcoat: 1.0, side: THREE.DoubleSide })
      );
      cornea.rotation.z = Math.PI / 2;
      cornea.position.set(-1.28, 0, 0);
      eyeGrp.add(cornea);

      // Textured Radial Iris ring + Ciliary Muscle Ring
      const irisTex = LabKit3D.makeCanvasTex('anatomical_iris_tex', 256, 256, (c, w, h) => {
        const cx = w / 2, cy = h / 2;
        const g = c.createRadialGradient(cx, cy, 42, cx, cy, 122);
        g.addColorStop(0, '#451a03');
        g.addColorStop(0.45, '#92400e');
        g.addColorStop(0.85, '#1e3a5f');
        g.addColorStop(1, '#0f172a');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          c.strokeStyle = 'rgba(251, 191, 36, 0.32)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46);
          c.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
          c.stroke();
        }
      }).tex;
      const irisRing = new THREE.Mesh(
        new THREE.RingGeometry(0.44, 0.88, 36),
        new THREE.MeshStandardMaterial({ map: irisTex, roughness: 0.4, side: THREE.DoubleSide })
      );
      irisRing.rotation.y = -Math.PI / 2;
      irisRing.position.set(-1.32, 0, 0);
      eyeGrp.add(irisRing);

      const ciliaryRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.11, 14, 32),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })
      );
      ciliaryRing.rotation.y = Math.PI / 2;
      ciliaryRing.position.set(-1.12, 0, 0);
      eyeGrp.add(ciliaryRing);

      // Crystalline Lens (deforms thickness dynamically!)
      const eyeLens = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 32, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.52, roughness: 0.03, clearcoat: 1.0 })
      );
      eyeLens.position.set(-1.12, 0, 0);
      eyeLens.scale.set(0.38, 1.0, 1.0);
      eyeGrp.add(eyeLens);
      ctx.rootGroup.add(eyeGrp);

      // 3. Optometry Trial-Lens Frame Stand (clickable to cycle glasses in 3D!)
      const trialStand = new THREE.Group();
      trialStand.position.set(-0.45, Y, 0);
      trialStand.userData = { action: 'cycle-glasses' };
      const tFoot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.92), LabKit3D.matDarkAnodized());
      tFoot.position.y = 0.16;
      trialStand.add(tFoot);
      const tPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 14), LabKit3D.matChrome());
      tPole.position.y = 0.72;
      trialStand.add(tPole);

      const glassGrp = new THREE.Group();
      glassGrp.position.y = 2.05;
      const gRim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.065, 16, 40), LabKit3D.matBrass());
      gRim.rotation.y = Math.PI / 2;
      glassGrp.add(gRim);
      const gHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.35, 12), LabKit3D.matBrass());
      gHandle.position.set(0, 1.12, 0);
      glassGrp.add(gHandle);

      // True LatheGeometry Biconcave Lens (thin center, thick rim!)
      const concPts = [
        new THREE.Vector2(0.01, -0.05), new THREE.Vector2(0.45, -0.08),
        new THREE.Vector2(0.88, -0.22), new THREE.Vector2(0.91, -0.22),
        new THREE.Vector2(0.91, 0.22), new THREE.Vector2(0.88, 0.22),
        new THREE.Vector2(0.45, 0.08), new THREE.Vector2(0.01, 0.05)
      ];
      const concGeo = new THREE.LatheGeometry(concPts, 32);
      concGeo.rotateZ(Math.PI / 2);
      const gConcave = new THREE.Mesh(
        concGeo,
        new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.45, roughness: 0.03, clearcoat: 1.0 })
      );
      glassGrp.add(gConcave);

      // True Biconvex Lens (thick center, thin rim!)
      const gConvex = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 32, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xfde047, transparent: true, opacity: 0.42, roughness: 0.03, clearcoat: 1.0 })
      );
      gConvex.scale.set(0.28, 1, 1);
      glassGrp.add(gConvex);

      const tHit = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.6, 10), new THREE.MeshBasicMaterial({ visible: false }));
      tHit.rotation.z = Math.PI / 2;
      glassGrp.add(tHit);
      trialStand.add(glassGrp);
      ctx.clickables.push(trialStand);
      ctx.rootGroup.add(trialStand);

      // Focus glow dot + halo ring
      const focusDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 18, 18),
        new THREE.MeshBasicMaterial({ color: 0x34d399 })
      );
      ctx.rootGroup.add(focusDot);
      const focusRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.025, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.65 })
      );
      focusRing.rotation.y = Math.PI / 2;
      ctx.rootGroup.add(focusRing);

      const raysGroup = new THREE.Group();
      ctx.rootGroup.add(raysGroup);

      ctx.addLabel(1, '验光试镜架（点击切换凹/凸透镜）', new THREE.Vector3(-0.45, CY + 1.38, 0));
      ctx.addLabel(2, '虹膜与晶状体（厚=近视，薄=远视）', new THREE.Vector3(1.08, CY + 1.45, 0));
      ctx.addLabel(3, '视网膜黄斑与视神经', new THREE.Vector3(3.7, CY + 1.25, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({ CY, eyeLens, ciliaryRing, glassGrp, gConcave, gConvex, focusDot, focusRing, raysGroup, state: { ...initState } });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.eyeLens) return;
      const s = PhysicsCore.solveEye(st);
      o.state = { ...st, solved: s };

      o.eyeLens.scale.x = 0.38 * s.lensThickness;
      o.ciliaryRing.scale.setScalar(s.eyeType === 'myopia' ? 0.94 : (s.eyeType === 'hyperopia' ? 1.05 : 1.0));

      o.glassGrp.visible = s.glasses !== 'none';
      o.gConcave.visible = s.glasses === 'concave';
      o.gConvex.visible = s.glasses === 'convex';

      // Retina back wall is at x = 2.2 + 1.46 = 3.66
      const focusX = 3.66 + s.focusShift;
      const col = s.isSharp ? 0x34d399 : 0xef4444;
      o.focusDot.position.set(focusX, o.CY, 0);
      o.focusDot.material.color.setHex(col);
      o.focusRing.position.set(focusX, o.CY, 0);
      o.focusRing.material.color.setHex(col);
      o.focusRing.scale.setScalar(s.isSharp ? 0.75 : 1.55);

      while (o.raysGroup.children.length) o.raysGroup.remove(o.raysGroup.children[0]);
      const CY = o.CY;
      [-0.55, 0, 0.55].forEach((dy) => {
        const p0 = new THREE.Vector3(-4.3, CY + dy, 0);
        const pGlass = new THREE.Vector3(-0.45, CY + dy, 0);
        let dyEye = dy;
        if (s.glasses === 'concave') dyEye = dy * 1.18;
        else if (s.glasses === 'convex') dyEye = dy * 0.82;
        const pEye = new THREE.Vector3(1.08, CY + dyEye, 0);
        const pFocus = new THREE.Vector3(focusX, CY, 0);

        [makeBeam(p0, pGlass, 0xffd60a, 0.028, 0.92),
         makeBeam(pGlass, pEye, 0xffd60a, 0.028, 0.92),
         makeBeam(pEye, pFocus, col, 0.032, 0.96),
         makeBeam(pEye, pFocus, col, 0.08, 0.2)].forEach((m) => { if (m) o.raysGroup.add(m); });
      });
    }
  });

  /* ==================== 6. #39 四冲程内燃机 (MUSEUM CUTAWAY 4-STROKE ENGINE) ==================== */
  Physics3DEngine.registerScene('engine', {
    build(ctx, initState) {
      ctx.clearScene();
      const bench = LabKit3D.createLabBench(9.8, 6.4, 0.36, true);
      ctx.rootGroup.add(bench);
      const Y = 0.39;

      const eng = new THREE.Group();
      eng.position.set(0, Y, 0);
      LabKit3D.addContactShadow(eng, 4.4, 3.2);
      ctx.rootGroup.add(eng);

      // 1. Cast-Iron Engine Mounting Bedplate + Brass Hex Bolts
      const bed = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 2.3), LabKit3D.matDarkAnodized());
      bed.position.y = 0.12;
      bed.castShadow = true;
      eng.add(bed);
      [[-1.55, -0.9], [1.55, -0.9], [-1.55, 0.9], [1.55, 0.9]].forEach(([bx, bz]) => {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 6), LabKit3D.matBrass());
        bolt.position.set(bx, 0.26, bz);
        eng.add(bolt);
      });

      // 2. Cutaway Crankcase + Finned Rear Cylinder Block + Transparent Front Glass Sleeve
      const caseRear = new THREE.Mesh(
        new THREE.CylinderGeometry(1.58, 1.58, 1.25, 36, 1, false, -Math.PI * 0.5, Math.PI),
        LabKit3D.matGunmetal()
      );
      caseRear.rotation.x = Math.PI / 2;
      caseRear.position.set(0, 1.48, 0);
      eng.add(caseRear);

      const caseGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(1.56, 1.56, 1.22, 32, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.22, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide })
      );
      caseGlass.rotation.x = Math.PI / 2;
      caseGlass.position.set(0, 1.48, 0);
      eng.add(caseGlass);

      // Rear half-shell cast cylinder jacket with 7 sculpted cooling fins!
      const jacket = new THREE.Mesh(
        new THREE.CylinderGeometry(1.16, 1.16, 2.48, 32, 1, false, Math.PI * 0.5, Math.PI),
        LabKit3D.matGunmetal()
      );
      jacket.position.set(0, 3.72, 0);
      eng.add(jacket);
      for (let f = 0; f < 7; f++) {
        const fin = new THREE.Mesh(
          new THREE.CylinderGeometry(1.38, 1.38, 0.07, 32, 1, false, Math.PI * 0.5, Math.PI),
          LabKit3D.matDarkAnodized()
        );
        fin.position.set(0, 2.72 + f * 0.32, 0);
        eng.add(fin);
      }

      // Front cutaway crystal-clear glass cylinder sleeve + 4 chrome head studs
      const cylWall = new THREE.Mesh(
        new THREE.CylinderGeometry(1.02, 1.02, 2.55, 36, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.24, roughness: 0.04, clearcoat: 1.0, side: THREE.DoubleSide })
      );
      cylWall.position.set(0, 3.72, 0);
      eng.add(cylWall);
      [[-1.18, 0.72], [1.18, 0.72], [-1.18, -0.72], [1.18, -0.72]].forEach(([sx, sz]) => {
        const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.85, 10), LabKit3D.matChrome());
        stud.position.set(sx, 3.75, sz);
        eng.add(stud);
      });

      // Finned Cylinder Head Cap
      const headCap = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.36, 2.05), LabKit3D.matGunmetal());
      headCap.position.set(0, 5.12, 0);
      headCap.castShadow = true;
      eng.add(headCap);

      // 3. Curved Intake (Blue) & Exhaust (Copper) Manifold Pipes
      const intakeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.56, 4.95, 0),
        new THREE.Vector3(-1.35, 5.02, 0),
        new THREE.Vector3(-2.35, 4.65, 0)
      ]);
      const intakePipe = new THREE.Mesh(
        new THREE.TubeGeometry(intakeCurve, 24, 0.24, 16, false),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.55, roughness: 0.28 })
      );
      eng.add(intakePipe);

      const exhaustCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.56, 4.95, 0),
        new THREE.Vector3(1.35, 5.02, 0),
        new THREE.Vector3(2.35, 4.65, 0)
      ]);
      const exhaustPipe = new THREE.Mesh(
        new THREE.TubeGeometry(exhaustCurve, 24, 0.24, 16, false),
        LabKit3D.matCopper()
      );
      eng.add(exhaustPipe);

      // 4. Poppet Valves + Real Helical Coiled Chrome Valve Springs!
      function makeHelicalSpring() {
        const pts = [];
        const turns = 5;
        for (let i = 0; i <= 50; i++) {
          const t = i / 50;
          const a = t * turns * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * 0.16, t * 0.62, Math.sin(a) * 0.16));
        }
        return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.025, 6, false), LabKit3D.matChrome());
      }
      function makeValve(xPos, col) {
        const v = new THREE.Group();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.05, 12), LabKit3D.matChrome());
        stem.position.y = 0.52;
        v.add(stem);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.09, 22), new THREE.MeshStandardMaterial({ color: col, metalness: 0.65, roughness: 0.25 }));
        v.add(disc);
        const retainer = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), LabKit3D.matBrass());
        retainer.position.y = 1.02;
        v.add(retainer);
        v.position.set(xPos, 4.92, 0);
        const spring = makeHelicalSpring();
        spring.position.set(xPos, 5.3, 0);
        eng.add(spring);
        return { valve: v, spring };
      }
      const intake = makeValve(-0.56, 0x38bdf8);
      const exhaust = makeValve(0.56, 0xf97316);
      eng.add(intake.valve, exhaust.valve);

      // 5. Ribbed Ceramic Spark Plug + Multi-layer Plasma Flash
      const plugGrp = new THREE.Group();
      plugGrp.position.set(0, 5.32, 0);
      const plugHex = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 6), LabKit3D.matChrome());
      plugGrp.add(plugHex);
      const plugCer = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.62, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 }));
      plugCer.position.y = 0.38;
      plugGrp.add(plugCer);
      [0.24, 0.38, 0.52].forEach((ry) => {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.025, 8, 18), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 }));
        rib.rotation.x = Math.PI / 2;
        rib.position.y = ry;
        plugGrp.add(rib);
      });
      const plugTip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 12), LabKit3D.matBrass());
      plugTip.position.y = 0.74;
      plugGrp.add(plugTip);
      eng.add(plugGrp);

      const sparkFlash = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
      );
      sparkFlash.position.set(0, 4.72, 0);
      eng.add(sparkFlash);
      const sparkLight = new THREE.PointLight(0xff9800, 0, 7);
      sparkLight.position.set(0, 4.5, 0.6);
      eng.add(sparkLight);

      // 6. Dynamic Combustion Chamber Gas + Intake/Exhaust Flow Particles
      const gasMat = new THREE.MeshBasicMaterial({ color: 0x5cc8ff, transparent: true, opacity: 0.42 });
      const gasMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.0, 32), gasMat);
      eng.add(gasMesh);

      const flowDots = [];
      const dotGeo = new THREE.SphereGeometry(0.08, 8, 8);
      for (let i = 0; i < 10; i++) {
        const m = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }));
        m.visible = false;
        eng.add(m);
        flowDots.push({ mesh: m, phase: i / 10 });
      }

      // 7. Multi-Part Sculpted Piston with 3 Compression Rings + Bronze Wrist Pin
      const piston = new THREE.Group();
      const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.68, 32), LabKit3D.matChrome());
      pBody.castShadow = true;
      piston.add(pBody);
      [0.24, 0.14, 0.04].forEach((ry) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.022, 8, 32), LabKit3D.matDarkAnodized());
        ring.rotation.x = Math.PI / 2;
        ring.position.y = ry;
        piston.add(ring);
      });
      const wristPin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 16), LabKit3D.matBrass());
      wristPin.rotation.x = Math.PI / 2;
      wristPin.position.y = -0.1;
      piston.add(wristPin);
      eng.add(piston);

      // 8. Tapered I-Beam Brass Connecting Rod
      const conRod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.88, 0.22), LabKit3D.matBrass());
      eng.add(conRod);

      // 9. Counterweighted Crankshaft + 6-Spoke Cast Flywheel (clickable to pause/play!)
      const crankPivot = new THREE.Group();
      crankPivot.position.set(0, 1.48, 0);
      crankPivot.userData = { action: 'toggle-engine' };

      const fwRim = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.14, 16, 40), LabKit3D.matDarkAnodized());
      fwRim.position.z = -0.62;
      crankPivot.add(fwRim);
      const fwTrim = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.035, 10, 40), LabKit3D.matBrass());
      fwTrim.position.z = -0.56;
      crankPivot.add(fwTrim);
      for (let sp = 0; sp < 6; sp++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.32, 0.1), LabKit3D.matGunmetal());
        spoke.rotation.z = (sp * Math.PI) / 6;
        spoke.position.z = -0.62;
        crankPivot.add(spoke);
      }
      // Counterweight web + crankpin
      const web = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.22, 20), LabKit3D.matGunmetal());
      web.rotation.x = Math.PI / 2;
      web.position.set(0, -0.35, 0);
      crankPivot.add(web);
      const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.26), LabKit3D.matGunmetal());
      crankArm.position.y = 0.42;
      crankPivot.add(crankArm);
      const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 16), LabKit3D.matBrass());
      crankPin.rotation.x = Math.PI / 2;
      crankPin.position.y = 0.78;
      crankPivot.add(crankPin);
      const fwHit = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.8, 12), new THREE.MeshBasicMaterial({ visible: false }));
      fwHit.rotation.x = Math.PI / 2;
      crankPivot.add(fwHit);
      ctx.clickables.push(crankPivot);
      eng.add(crankPivot);

      ctx.addLabel(1, '陶瓷火花塞（做功冲程点火）', new THREE.Vector3(0, Y + 6.15, 0));
      ctx.addLabel(2, '进气蓝管 / 排气铜管与气门弹簧', new THREE.Vector3(-1.8, Y + 5.2, 0));
      ctx.addLabel(3, '三环活塞与散热片剖面气缸', new THREE.Vector3(1.65, Y + 3.7, 0));
      ctx.addLabel(4, '六辐飞轮（点击启停运转）', new THREE.Vector3(1.65, Y + 1.48, 0));
      ctx.rebuildLabelDOM();

      ctx.setExpObjects({
        intake, exhaust, intakeCurve, exhaustCurve, flowDots,
        sparkFlash, sparkLight, gasMesh, gasMat, piston, conRod, crankPivot,
        state: { ...initState }
      });
    },

    update(ctx, st) {
      const o = ctx.getExpObjects();
      if (!o.piston) return;
      const s = PhysicsCore.solveEngine(st);
      o.state = { ...st, solved: s };

      o.crankPivot.rotation.z = -s.rad;
      const R = 0.78;
      const L = 1.88;
      const pinX = Math.sin(s.rad) * R;
      const pinY = 1.48 + Math.cos(s.rad) * R;
      const pistY = pinY + Math.sqrt(Math.max(0.1, L * L - pinX * pinX));

      o.piston.position.set(0, pistY, 0);
      o.conRod.position.set(pinX / 2, (pinY + pistY) / 2, 0);
      o.conRod.rotation.z = Math.atan2(pinX, pistY - pinY);

      // Valves open downward AND physically compress their helical chrome springs!
      o.intake.valve.position.y = s.intakeOpen ? 4.6 : 4.92;
      o.intake.spring.scale.y = s.intakeOpen ? 0.58 : 1.0;
      o.exhaust.valve.position.y = s.exhaustOpen ? 4.6 : 4.92;
      o.exhaust.spring.scale.y = s.exhaustOpen ? 0.58 : 1.0;

      // Multi-layer spark plasma flash at TDC of Power Stroke
      o.sparkFlash.material.opacity = s.spark ? 0.96 : 0;
      o.sparkFlash.scale.setScalar(s.spark ? 1.35 : 0.6);
      o.sparkLight.intensity = s.spark ? 5.2 : 0;

      // Chamber gas volume fills space between piston top (pistY + 0.34) and head (4.92)
      const topY = 4.92;
      const botY = pistY + 0.34;
      const h = Math.max(0.18, topY - botY);
      o.gasMesh.scale.y = h;
      o.gasMesh.position.set(0, botY + h / 2, 0);
      o.gasMat.color.setHex(s.gasColor);
      o.gasMat.opacity = s.strokeIdx === 2 ? 0.65 : 0.38;
    },

    animate(ctx, dt) {
      const o = ctx.getExpObjects();
      if (!o.piston || !o.state) return;
      if (o.state.playing) {
        const degPerSec = (o.state.speed || 1) * 150;
        o.state.cycleAngle = (o.state.cycleAngle + dt * degPerSec) % 720;
        this.update(ctx, o.state);
        if (o.state._onTick) o.state._onTick();
      }
      // Animate intake mist or exhaust smoke particles along manifold curves!
      const s = o.state.solved;
      if (s && o.flowDots) {
        const isIn = s.strokeIdx === 0;
        const isEx = s.strokeIdx === 3;
        o.flowDots.forEach((d) => {
          d.mesh.visible = isIn || isEx;
          if (!d.mesh.visible) return;
          d.phase = (d.phase + dt * 1.45) % 1;
          const pt = isIn ? o.intakeCurve.getPoint(1 - d.phase) : o.exhaustCurve.getPoint(d.phase);
          d.mesh.position.copy(pt);
          d.mesh.material.color.setHex(isIn ? 0x38bdf8 : 0x94a3b8);
        });
      }
    }
  });
})();
