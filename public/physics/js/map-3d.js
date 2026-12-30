/* ==================== REAL THREE.JS 3D MINIATURE PHYSICS WORLD MAP ==================== */
/* 10 interactive miniature 3D dioramas for the 10 Middle School Physics modules */
window.PhysicsMap3D = (function () {
  let container = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let worldGroup = null;
  let raycaster = null;
  let pointer = null;
  let rafId = null;
  let isMounted = false;
  let hoveredKey = null;
  let onSelectModule = null;
  let labelsLayer = null;

  const islands = []; // { key, mod, group, animFn, baseY, labelEl, pos }
  const orbit = {
    theta: 0.32,
    phi: 1.05,
    radius: 11.8,
    targetTheta: 0.32,
    targetPhi: 1.05,
    targetRadius: 11.8,
    dragging: false,
    moved: false,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0
  };

  function createPedestal(colorHex, w = 2.02, d = 1.72) {
    const g = new THREE.Group();
    // Deep matte obsidian-slate museum plinth so metallic & glowing models POP!
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.28, d),
      new THREE.MeshStandardMaterial({ color: 0x1d2733, roughness: 0.42, metalness: 0.35 })
    );
    base.position.y = 0.14;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    // Glowing colored metallic accent trim along the plinth base
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, 0.065, d + 0.08),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.28,
        roughness: 0.25,
        metalness: 0.55
      })
    );
    rim.position.y = 0.035;
    g.add(rim);
    return g;
  }

  function buildModuleMiniature(mod) {
    const color = new THREE.Color(mod.color);
    const g = createPedestal(color.getHex());
    const Y = 0.24;
    let animFn = () => {};

    if (mod.key === 'electricity') {
      // Hero Image-2 inspired miniature: knurled metal socket + crystal glass bulb + glowing filament + double copper coils + color-band resistors!
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.26, 24), LabKit3D.matChrome());
      socket.position.set(0, Y + 0.13, 0);
      socket.castShadow = true;
      g.add(socket);

      // Crystal clear specular glass bulb
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0xfff5e4,
        emissive: 0xff8c24,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 0.38,
        roughness: 0.04,
        metalness: 0.25
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 26, 26), glassMat);
      bulb.position.set(0, Y + 0.54, 0);
      g.add(bulb);

      // Bright glowing golden tungsten filament ring inside!
      const filMat = new THREE.MeshBasicMaterial({ color: 0xffd275 });
      const fil = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 10, 22), filMat);
      fil.position.set(0, Y + 0.52, 0);
      g.add(fil);

      // Warm tungsten point light casting real golden glow onto copper coils!
      const bulbLight = new THREE.PointLight(0xff9a3c, 1.8, 3.6);
      bulbLight.position.set(0, Y + 0.65, 0);
      g.add(bulbLight);

      // Double polished copper coils surrounding the bulb (just like Image 2!)
      [0.52, 0.66].forEach((r) => {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(r, 0.038, 12, 36), LabKit3D.matCopper());
        coil.rotation.x = Math.PI / 2;
        coil.position.set(0, Y + 0.05, 0);
        coil.castShadow = true;
        g.add(coil);
      });

      // Glossy color-band miniature resistors standing & lying beside the bulb
      [[-0.42, 0.22, 0x2a8f6a], [-0.56, -0.18, 0xd99b4e], [0.46, 0.28, 0x2b6e8c]].forEach(([rx, rz, col]) => {
        const res = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.075, 0.28, 14),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.22, metalness: 0.15 })
        );
        res.position.set(rx, Y + 0.18, rz);
        res.castShadow = true;
        g.add(res);
      });

      animFn = (t, boost) => {
        const pulse = 0.85 + Math.sin(t * (boost ? 7 : 2.6)) * 0.22;
        glassMat.emissiveIntensity = (boost ? 0.55 : 0.28) * pulse;
        bulbLight.intensity = (boost ? 2.8 : 1.7) * pulse;
      };
    } else if (mod.key === 'optics') {
      // Transparent 3D prism + rainbow dispersion beams!
      const prism = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.56, 3),
        new THREE.MeshStandardMaterial({ color: 0x99eeff, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.2 })
      );
      prism.position.set(-0.05, Y + 0.3, 0);
      prism.castShadow = true;
      g.add(prism);

      const inRay = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff5cc })
      );
      inRay.rotation.z = Math.PI / 2;
      inRay.position.set(-0.55, Y + 0.32, 0);
      g.add(inRay);

      const rainbowColors = [0xff4d4f, 0xffa940, 0x52c41a, 0x1890ff, 0x722ed1];
      const rays = rainbowColors.map((c, idx) => {
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.75, 8), new THREE.MeshBasicMaterial({ color: c }));
        r.rotation.z = Math.PI / 2 - (idx - 2) * 0.09;
        r.position.set(0.48, Y + 0.32 - (idx - 2) * 0.07, 0);
        g.add(r);
        return r;
      });

      animFn = (t, boost) => {
        prism.rotation.y = Math.sin(t * (boost ? 2.5 : 0.8)) * 0.28;
        rays.forEach((r, i) => { r.scale.x = boost ? 1.35 : 1; });
      };
    } else if (mod.key === 'mechanics') {
      // Spinning 3D gears + mini roller coaster arch
      const gear1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 12), LabKit3D.matBrass());
      gear1.position.set(-0.34, Y + 0.42, 0);
      g.add(gear1);
      const gear2 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 10), LabKit3D.matChrome());
      gear2.position.set(0.22, Y + 0.34, 0.05);
      g.add(gear2);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.3 }));
      ball.position.set(0.55, Y + 0.14, 0.35);
      g.add(ball);

      animFn = (t, boost) => {
        const sp = boost ? 2.6 : 0.8;
        gear1.rotation.z = t * sp;
        gear2.rotation.z = -t * sp * 1.4;
        ball.position.y = Y + 0.14 + Math.abs(Math.sin(t * (boost ? 5 : 2))) * 0.25;
      };
    } else if (mod.key === 'acoustics') {
      // Metallic tuning fork + expanding 3D sound rings!
      const fork = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 12), LabKit3D.matChrome());
      stem.position.y = 0.16;
      fork.add(stem);
      [-0.14, 0.14].forEach((x) => {
        const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 12), LabKit3D.matChrome());
        prong.position.set(x, 0.54, 0);
        fork.add(prong);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.08), LabKit3D.matChrome());
      bridge.position.y = 0.3;
      fork.add(bridge);
      fork.position.set(-0.38, Y, 0);
      g.add(fork);

      const rings = [0, 1, 2].map((i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.18 + i * 0.14, 0.022, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.7 - i * 0.18 })
        );
        ring.rotation.y = Math.PI / 2;
        ring.position.set(0.1 + i * 0.22, Y + 0.52, 0);
        g.add(ring);
        return ring;
      });
      animFn = (t, boost) => {
        fork.rotation.z = Math.sin(t * (boost ? 28 : 10)) * (boost ? 0.09 : 0.03);
        rings.forEach((r, i) => {
          const p = (t * (boost ? 1.8 : 0.7) + i * 0.33) % 1;
          r.position.x = -0.1 + p * 0.85;
          r.scale.setScalar(0.6 + p * 0.9);
          r.material.opacity = (1 - p) * 0.85;
        });
      };
    } else if (mod.key === 'thermal') {
      // Glass beaker + glowing water + rising 3D steam spheres!
      const beaker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.34, 0.58, 22, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.42, roughness: 0.08, side: THREE.DoubleSide })
      );
      beaker.position.set(0, Y + 0.3, 0);
      g.add(beaker);
      const liquid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.32, 0.3, 20),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.72, roughness: 0.15 })
      );
      liquid.position.set(0, Y + 0.16, 0);
      g.add(liquid);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.24, 12),
        new THREE.MeshBasicMaterial({ color: 0xff7a22 })
      );
      flame.position.set(0.58, Y + 0.14, 0.25);
      g.add(flame);

      const puffs = [0, 1, 2, 3].map((i) => {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
        );
        s.position.set((i - 1.5) * 0.12, Y + 0.65, 0);
        g.add(s);
        return s;
      });
      animFn = (t, boost) => {
        puffs.forEach((p, i) => {
          const prog = (t * (boost ? 1.2 : 0.45) + i * 0.25) % 1;
          p.position.y = Y + 0.52 + prog * 0.62;
          p.scale.setScalar(0.6 + prog * 0.8);
          p.material.opacity = (1 - prog) * 0.7;
        });
      };
    } else if (mod.key === 'magnetism') {
      // Red/Blue U-magnet + rotating 3D magnetic field rings
      const magL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.22), new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.3 }));
      magL.position.set(-0.28, Y + 0.3, 0);
      const magR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 0.22), new THREE.MeshStandardMaterial({ color: 0x2f7de1, roughness: 0.3 }));
      magR.position.set(0.28, Y + 0.3, 0);
      const magB = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.22), LabKit3D.matChrome());
      magB.position.set(0, Y + 0.09, 0);
      g.add(magL, magR, magB);

      const field = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.02, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      field.position.set(0, Y + 0.52, 0);
      g.add(field);
      animFn = (t, boost) => {
        field.rotation.y = t * (boost ? 3.2 : 1.0);
      };
    } else if (mod.key === 'pressure') {
      // Clear water tank + bobbing buoyant submarine block!
      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.58, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, roughness: 0.1 })
      );
      tank.position.set(0, Y + 0.3, 0);
      g.add(tank);
      const sub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.56, 16),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
      );
      sub.rotation.z = Math.PI / 2;
      sub.position.set(0, Y + 0.38, 0);
      g.add(sub);
      animFn = (t, boost) => {
        sub.position.y = Y + 0.36 + Math.sin(t * (boost ? 4.5 : 1.8)) * 0.12;
      };
    } else if (mod.key === 'density') {
      // Classic rocking balance scale with brass pans
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.62, 14), LabKit3D.matBrass());
      pillar.position.set(0, Y + 0.31, 0);
      g.add(pillar);
      const beam = new THREE.Group();
      beam.position.set(0, Y + 0.6, 0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.06), LabKit3D.matBrass());
      beam.add(bar);
      [-0.48, 0.48].forEach((x) => {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.06, 16), LabKit3D.matChrome());
        pan.position.set(x, -0.22, 0);
        beam.add(pan);
      });
      g.add(beam);
      animFn = (t, boost) => {
        beam.rotation.z = Math.sin(t * (boost ? 4.2 : 1.5)) * (boost ? 0.22 : 0.1);
      };
    } else if (mod.key === 'force') {
      // Sliding block + spring + green force arrow
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.34, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 })
      );
      block.position.set(-0.32, Y + 0.17, 0);
      block.castShadow = true;
      g.add(block);
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 12), new THREE.MeshStandardMaterial({ color: 0x2e9e6f }));
      arrow.rotation.z = -Math.PI / 2;
      arrow.position.set(0.45, Y + 0.2, 0);
      g.add(arrow);
      animFn = (t, boost) => {
        const dx = Math.sin(t * (boost ? 5 : 1.8)) * 0.16;
        block.position.x = -0.32 + dx;
        arrow.position.x = 0.45 + dx * 0.8;
      };
    } else {
      // Motion & measurement: rolling lab cart on track
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.5), LabKit3D.matChrome());
      rail.position.set(0, Y + 0.03, 0);
      g.add(rail);
      const car = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.24, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 })
      );
      car.position.set(0, Y + 0.2, 0);
      car.castShadow = true;
      g.add(car);
      animFn = (t, boost) => {
        car.position.x = Math.sin(t * (boost ? 4.5 : 1.6)) * 0.45;
      };
    }

    // Live badge glowing pillar for modules that already have live 3D experiments!
    if (mod.live > 0) {
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14),
        new THREE.MeshStandardMaterial({ color: 0x2e9e6f, emissive: 0x2e9e6f, emissiveIntensity: 0.65, roughness: 0.15 })
      );
      gem.position.set(0.75, Y + 0.68, -0.62);
      g.add(gem);
    }

    return { group: g, animFn };
  }

  function mount(containerEl, selectCallback) {
    unmount();
    container = containerEl;
    onSelectModule = selectCallback;
    isMounted = true;

    const w = container.clientWidth || 440;
    const h = container.clientHeight || 380;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    labelsLayer = document.createElement('div');
    labelsLayer.className = 'map3d-labels';
    container.appendChild(labelsLayer);

    scene = new THREE.Scene();
    scene.environment = LabKit3D.createStudioEnvMap(renderer);
    camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 80);

    // Cinematic warm-key + cool-cyan-rim lighting (Image 2 chiaroscuro depth!)
    const hemi = new THREE.HemisphereLight(0x9bd2ff, 0x3b2614, 0.34);
    scene.add(hemi);

    const warmKey = new THREE.DirectionalLight(0xffdfad, 1.45);
    warmKey.position.set(9, 12, 8);
    warmKey.castShadow = true;
    warmKey.shadow.mapSize.set(1024, 1024);
    warmKey.shadow.bias = -0.0008;
    scene.add(warmKey);

    const coolRim = new THREE.DirectionalLight(0x5ec8ff, 0.85);
    coolRim.position.set(-10, 7, -8);
    scene.add(coolRim);

    worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Rich dark oiled-walnut museum table beneath the 10 islands
    const mapBase = LabKit3D.createLabBench(12.2, 6.2, 0.32, true);
    mapBase.position.y = -0.32;
    worldGroup.add(mapBase);

    // Lay out all 10 modules in a 5 x 2 3D museum archipelago!
    islands.length = 0;
    const mods = window.PHYSICS_MODULES || [];
    mods.forEach((mod, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = (col - 2) * 2.3;
      const z = (row - 0.5) * 2.45;
      const { group, animFn } = buildModuleMiniature(mod);
      group.position.set(x, 0.04, z);
      group.userData = { modKey: mod.key };
      worldGroup.add(group);

      const lbl = document.createElement('div');
      lbl.className = 'map3d-pin' + (mod.live > 0 ? ' has-live' : '');
      const shortName = mod.name.length > 5 ? mod.name.slice(0, 4) : mod.name;
      lbl.innerHTML = `<span>${mod.icon} ${shortName}</span>${mod.live > 0 ? `<small>✓${mod.live}</small>` : ''}`;
      lbl.title = `${mod.name}（共 ${mod.total} 个实验）`;
      lbl.onclick = () => { if (onSelectModule) onSelectModule(mod.key); };
      labelsLayer.appendChild(lbl);

      islands.push({
        key: mod.key,
        mod,
        group,
        animFn,
        baseY: 0.04,
        labelEl: lbl,
        anchor: new THREE.Vector3(x, 1.05, z)
      });
    });

    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    bindMapEvents();

    const loop = (now) => {
      if (!isMounted) return;
      rafId = requestAnimationFrame(loop);
      const t = now * 0.001;

      orbit.theta += (orbit.targetTheta - orbit.theta) * 0.16;
      orbit.phi += (orbit.targetPhi - orbit.phi) * 0.16;
      orbit.radius += (orbit.targetRadius - orbit.radius) * 0.18;

      camera.position.set(
        orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta),
        orbit.radius * Math.cos(orbit.phi),
        orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta)
      );
      camera.lookAt(0, 0.2, 0);

      const cw = container.clientWidth || 440;
      const ch = container.clientHeight || 380;
      const proj = new THREE.Vector3();

      islands.forEach((isl) => {
        const isHover = isl.key === hoveredKey;
        const targetY = isl.baseY + (isHover ? 0.34 : 0);
        isl.group.position.y += (targetY - isl.group.position.y) * 0.18;
        isl.animFn(t, isHover);

        proj.copy(isl.anchor);
        proj.y += (isl.group.position.y - isl.baseY);
        proj.project(camera);
        if (proj.z > 1) {
          isl.labelEl.style.opacity = '0';
        } else {
          isl.labelEl.style.left = (proj.x * 0.5 + 0.5) * cw + 'px';
          isl.labelEl.style.top = (-proj.y * 0.5 + 0.5) * ch + 'px';
          isl.labelEl.style.opacity = '1';
          isl.labelEl.classList.toggle('hovered', isHover);
        }
      });

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);
  }

  function bindMapEvents() {
    const dom = renderer.domElement;
    const hitKey = (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(islands.map((i) => i.group), true);
      if (!hits.length) return null;
      let o = hits[0].object;
      while (o && !o.userData.modKey) o = o.parent;
      return o ? o.userData.modKey : null;
    };

    dom.addEventListener('pointerdown', (e) => {
      orbit.dragging = true;
      orbit.moved = false;
      orbit.downX = orbit.lastX = e.clientX;
      orbit.downY = orbit.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener('pointermove', (e) => {
      if (!orbit.dragging) {
        hoveredKey = hitKey(e);
        dom.style.cursor = hoveredKey ? 'pointer' : 'grab';
        return;
      }
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      if (Math.hypot(e.clientX - orbit.downX, e.clientY - orbit.downY) > 5) orbit.moved = true;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.targetTheta -= dx * 0.008;
      orbit.targetPhi = Math.max(0.28, Math.min(1.38, orbit.targetPhi - dy * 0.007));
    });
    dom.addEventListener('pointerup', (e) => {
      orbit.dragging = false;
      if (!orbit.moved) {
        const k = hitKey(e);
        if (k && onSelectModule) onSelectModule(k);
      }
    });
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = Math.sign(e.deltaY) * Math.min(1.5, Math.max(0.45, Math.abs(e.deltaY) * 0.016));
      orbit.targetRadius = Math.max(7.2, Math.min(20, orbit.targetRadius + step));
    }, { passive: false });
  }

  function resize() {
    if (!isMounted || !container || !renderer) return;
    const w = container.clientWidth || 440;
    const h = container.clientHeight || 380;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function unmount() {
    isMounted = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (renderer) { renderer.dispose(); renderer = null; }
    islands.length = 0;
    hoveredKey = null;
  }

  return { mount, unmount, resize };
})();
