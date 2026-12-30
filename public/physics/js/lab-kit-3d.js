/* ==================== MUSEUM-GRADE PBR 3D LAB KIT LIBRARY ==================== */
/* Reusable high-precision apparatus library shared across all 100 physics experiments */
window.LabKit3D = (function () {
  const texCache = {};

  function makeCanvasTex(key, w, h, drawFn) {
    if (key && texCache[key]) return texCache[key];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    const res = { tex, canvas, ctx };
    if (key) texCache[key] = res;
    return res;
  }

  /**
   * High-Contrast Photography Studio Softbox Environment Map (PMREM)
   * Dark studio surround + crisp warm/cool light strips gives chrome, copper,
   * brass & glass authentic photographic specular reflections (Image 2 aesthetic!)
   */
  function createStudioEnvMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x16202c);

    // Warm golden key softbox (right-front, creates warm copper/glass reflections)
    const warmBox = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 9),
      new THREE.MeshBasicMaterial({ color: 0xffe4b5, side: THREE.DoubleSide })
    );
    warmBox.position.set(11, 7, 9);
    warmBox.lookAt(0, 0, 0);
    envScene.add(warmBox);

    // Cool cyan-blue rim softbox (left-back, creates crisp photographic edge highlights!)
    const coolBox = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 8),
      new THREE.MeshBasicMaterial({ color: 0x80d8ff, side: THREE.DoubleSide })
    );
    coolBox.position.set(-12, 8, -7);
    coolBox.lookAt(0, 0, 0);
    envScene.add(coolBox);

    // Crisp overhead white specular strip (creates glass bulb top highlight!)
    const topStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 4.5),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    topStrip.position.set(0, 14, 2);
    topStrip.rotation.x = Math.PI / 2;
    envScene.add(topStrip);

    // Rich dark walnut desk bounce
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 38),
      new THREE.MeshBasicMaterial({ color: 0x4d341d, side: THREE.DoubleSide })
    );
    floor.position.set(0, -6, 0);
    floor.rotation.x = -Math.PI / 2;
    envScene.add(floor);

    const envRT = pmrem.fromScene(envScene, 0.035);
    pmrem.dispose();
    return envRT.texture;
  }

  function getWoodTexture() {
    return makeCanvasTex('dark_walnut_wood', 512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#6a4728');
      g.addColorStop(0.5, '#52341b');
      g.addColorStop(1, '#3d2512');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(18,8,2,0.22)' : 'rgba(220,175,120,0.08)';
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        const y = (i / 140) * h;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + Math.sin(i) * 5, w * 0.66, y - Math.cos(i) * 5, w, y);
        ctx.stroke();
      }
    }).tex;
  }

  function getGlowSpriteTexture() {
    return makeCanvasTex('warm_bloom_sprite', 128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255, 245, 200, 1)');
      g.addColorStop(0.22, 'rgba(255, 186, 76, 0.75)');
      g.addColorStop(0.55, 'rgba(255, 120, 32, 0.22)');
      g.addColorStop(1, 'rgba(255, 90, 10, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }).tex;
  }

  function getGridMatTexture(dark) {
    return makeCanvasTex(dark ? 'mat_espresso_walnut' : 'mat_light', 512, 512, (ctx, w, h) => {
      if (dark) {
        // Rich dark oiled walnut tabletop surface matching electricity.jpg!
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#3a2819');
        g.addColorStop(0.5, '#2c1e13');
        g.addColorStop(1, '#20150d');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 110; i++) {
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(12,6,2,0.22)' : 'rgba(220,175,115,0.06)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const y = (i / 110) * h;
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(226,190,118,0.28)';
        ctx.lineWidth = 5;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        return;
      }
      ctx.fillStyle = '#ebe6dc';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(60,80,105,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(180,145,85,0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    }).tex;
  }

  function getContactShadowTexture() {
    return makeCanvasTex('contact_shadow', 128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(12,18,28,0.42)');
      g.addColorStop(0.55, 'rgba(12,18,28,0.16)');
      g.addColorStop(1, 'rgba(12,18,28,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }).tex;
  }

  function addContactShadow(parent, w, d, y = 0.006) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: getContactShadowTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    parent.add(m);
    return m;
  }

  // Reusable PBR materials
  function matBrass() {
    return new THREE.MeshStandardMaterial({ color: 0xdcb25a, metalness: 0.88, roughness: 0.22 });
  }
  function matChrome() {
    return new THREE.MeshStandardMaterial({ color: 0xdde4ec, metalness: 0.92, roughness: 0.16 });
  }
  function matCopper() {
    return new THREE.MeshStandardMaterial({ color: 0xd4784a, metalness: 0.85, roughness: 0.24 });
  }
  function matDarkAnodized() {
    return new THREE.MeshStandardMaterial({ color: 0x18202a, metalness: 0.68, roughness: 0.32 });
  }
  function matGunmetal() {
    return new THREE.MeshStandardMaterial({ color: 0x26313e, metalness: 0.82, roughness: 0.26 });
  }

  // Precision knurled binding post (brass stem + colored knurled nut)
  function createBindingPost(colorHex = 0xd93e3e) {
    const g = new THREE.Group();
    const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 18), matBrass());
    washer.position.y = 0.02;
    g.add(washer);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 16), matBrass());
    stem.position.y = 0.11;
    g.add(stem);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.13, 18),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.15 })
    );
    cap.position.y = 0.22;
    cap.castShadow = true;
    g.add(cap);
    return g;
  }

  /**
   * 1. Museum-Grade Lab Bench Base (oak frame + brass corner accents + precision grid mat)
   */
  function createLabBench(w, d, h = 0.36, darkMat = false) {
    const grp = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({
      map: getWoodTexture(),
      roughness: 0.52,
      metalness: 0.06
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
    base.position.y = h / 2;
    base.receiveShadow = true;
    base.castShadow = true;
    grp.add(base);

    // Lower chamfer trim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, 0.06, d + 0.08),
      new THREE.MeshStandardMaterial({ color: 0x9c7648, roughness: 0.55 })
    );
    trim.position.y = 0.03;
    trim.receiveShadow = true;
    grp.add(trim);

    // Inset precision lab mat
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.46, 0.035, d - 0.46),
      new THREE.MeshStandardMaterial({
        map: getGridMatTexture(darkMat),
        roughness: darkMat ? 0.68 : 0.78,
        metalness: 0.05
      })
    );
    mat.position.y = h + 0.018;
    mat.receiveShadow = true;
    grp.add(mat);

    // 4 Brass corner screws
    const screwGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.025, 14);
    const bMat = matBrass();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const sc = new THREE.Mesh(screwGeo, bMat);
      sc.position.set(sx * (w / 2 - 0.14), h + 0.012, sz * (d / 2 - 0.14));
      grp.add(sc);
    });

    return grp;
  }

  /**
   * 2. Precision DC Power Supply with DIRECTLY DRAGGABLE 3D Rotary Knob!
   */
  function createDCPowerSupply(clickables) {
    const grp = new THREE.Group();
    addContactShadow(grp, 2.3, 2.1);

    // Main anodized housing
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 1.65), matDarkAnodized());
    body.position.y = 0.78;
    body.castShadow = true;
    body.receiveShadow = true;
    grp.add(body);

    // Brushed aluminum front bezel
    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 1.4, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xcbd4de, metalness: 0.78, roughness: 0.28 })
    );
    bezel.position.set(0, 0.78, 0.82);
    grp.add(bezel);

    // Rubber feet
    const footGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.06, 14);
    const footMat = new THREE.MeshStandardMaterial({ color: 0x11161c, roughness: 0.9 });
    [[-0.75, -0.62], [0.75, -0.62], [-0.75, 0.62], [0.75, 0.62]].forEach(([x, z]) => {
      const f = new THREE.Mesh(footGeo, footMat);
      f.position.set(x, 0.03, z);
      grp.add(f);
    });

    // OLED Digital Screen (upper front)
    const lcd = makeCanvasTex(null, 260, 120, () => {});
    const lcdMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 0.68),
      new THREE.MeshBasicMaterial({ map: lcd.tex })
    );
    lcdMesh.position.set(0, 1.06, 0.86);
    grp.add(lcdMesh);

    // Interactive 3D Rotary Voltage Knob (lower-right front)
    const knobPivot = new THREE.Group();
    knobPivot.position.set(0.45, 0.42, 0.87);
    knobPivot.userData = { action: 'drag-knob' };

    const knobRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.06, 28), matBrass());
    knobRing.rotation.x = Math.PI / 2;
    knobPivot.add(knobRing);

    const knobCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.24, 28), matChrome());
    knobCyl.rotation.x = Math.PI / 2;
    knobCyl.position.z = 0.12;
    knobCyl.castShadow = true;
    knobPivot.add(knobCyl);

    // Indicator notch on knob
    const notch = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.14, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xe54d42, roughness: 0.3 })
    );
    notch.position.set(0, 0.11, 0.24);
    knobPivot.add(notch);

    // Generous hit box for easy mouse dragging
    const knobHit = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    knobHit.position.z = 0.12;
    knobPivot.add(knobHit);
    grp.add(knobPivot);
    if (clickables) clickables.push(knobPivot);

    // Red (+) & Black (-) knurled binding posts on lower-left front
    const postPos = createBindingPost(0xd93e3e);
    postPos.rotation.x = Math.PI / 2;
    postPos.position.set(-0.56, 0.42, 0.84);
    grp.add(postPos);

    const postNeg = createBindingPost(0x1f2833);
    postNeg.rotation.x = Math.PI / 2;
    postNeg.position.set(-0.16, 0.42, 0.84);
    grp.add(postNeg);

    let lastKey = '';
    function update(U, closed) {
      const key = `${U.toFixed(1)}_${closed}`;
      if (key !== lastKey) {
        lastKey = key;
        const { ctx, canvas, tex } = lcd;
        ctx.fillStyle = '#0e1822';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#334d66';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
        ctx.fillStyle = '#7fa6c7';
        ctx.font = 'bold 17px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('DC 稳压电源', 16, 30);
        ctx.fillStyle = closed ? '#3ae396' : '#f59e0b';
        ctx.textAlign = 'right';
        ctx.fillText(closed ? '● 通路' : '○ 断路', canvas.width - 16, 30);
        ctx.fillStyle = '#ffc14d';
        ctx.font = 'bold 46px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(U.toFixed(1) + ' V', canvas.width / 2, 92);
        tex.needsUpdate = true;
      }
      // Rotate knob smoothly from -135deg (0V) to +135deg (12V)
      knobPivot.rotation.z = -((U / 12) * 270 - 135) * (Math.PI / 180);
    }

    update(6, true);
    return { group: grp, knobPivot, update };
  }

  /**
   * 3. Chrome-Bezel Glass-Covered Lab Analog/Digital Meter (inspired by reference image 5!)
   */
  function createPrecisionMeter(letter, accentColor, maxVal, unit) {
    const grp = new THREE.Group();
    addContactShadow(grp, 2.0, 1.5);

    // Chrome chamfered body
    const shell = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.44, 1.08), matChrome());
    shell.position.y = 0.74;
    shell.castShadow = true;
    shell.receiveShadow = true;
    grp.add(shell);

    const innerBody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.34, 1.1), matDarkAnodized());
    innerBody.position.y = 0.74;
    grp.add(innerBody);

    // High-res dial face
    const dial = makeCanvasTex(null, 320, 260, () => {});
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 1.16),
      new THREE.MeshBasicMaterial({ map: dial.tex })
    );
    face.position.set(0, 0.78, 0.56);
    grp.add(face);

    // Transparent glossy glass lens cover over the meter face!
    const glassCover = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 1.18),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        metalness: 0.25
      })
    );
    glassCover.position.set(0, 0.78, 0.585);
    grp.add(glassCover);

    // Center brass zero-adjust screw
    const zeroScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 16), matBrass());
    zeroScrew.rotation.x = Math.PI / 2;
    zeroScrew.position.set(0, 0.44, 0.59);
    grp.add(zeroScrew);

    // Binding posts at bottom front
    const pRed = createBindingPost(0xd93e3e);
    pRed.rotation.x = Math.PI / 2;
    pRed.position.set(-0.44, 0.14, 0.55);
    grp.add(pRed);

    const pBlk = createBindingPost(0x1f2833);
    pBlk.rotation.x = Math.PI / 2;
    pBlk.position.set(0.44, 0.14, 0.55);
    grp.add(pBlk);

    let lastKey = null;
    function update(val, subLabel = '') {
      const dec = unit === 'A' ? 2 : 1;
      const key = val.toFixed(dec) + '|' + subLabel;
      if (key === lastKey) return;
      lastKey = key;

      const { ctx, canvas, tex } = dial;
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#fcfbf6';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, w - 10, h - 10);

      // Multi-color precision scale arc (matching reference image 5!)
      const cx = w / 2, cy = h * 0.74, r = 104;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 1.14, Math.PI * 1.62);
      ctx.strokeStyle = '#2e9e6f';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 1.62, Math.PI * 1.86);
      ctx.strokeStyle = '#e54d42';
      ctx.stroke();

      // Fine ticks & scale numbers
      ctx.font = 'bold 15px monospace';
      ctx.fillStyle = '#334254';
      ctx.textAlign = 'center';
      for (let i = 0; i <= 12; i++) {
        const major = i % 2 === 0;
        const a = Math.PI * (1.14 + (0.72 * i) / 12);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (major ? 16 : 9)), cy + Math.sin(a) * (r - (major ? 16 : 9)));
        ctx.lineTo(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5));
        ctx.strokeStyle = major ? '#1e2c3a' : '#7b8a99';
        ctx.lineWidth = major ? 2.6 : 1.5;
        ctx.stroke();
        if (major) {
          const tickVal = ((maxVal * i) / 12).toFixed(maxVal <= 3 ? 1 : 0);
          ctx.fillText(tickVal, cx + Math.cos(a) * (r - 28), cy + Math.sin(a) * (r - 28) + 5);
        }
      }

      // Pointer needle
      const ratio = Math.max(0, Math.min(1.03, val / maxVal));
      const ang = Math.PI * (1.14 + 0.72 * ratio);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + Math.sin(ang) * (r - 12));
      ctx.strokeStyle = '#e53935';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Letter & sublabel
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(letter, cx, 50);
      if (subLabel) {
        ctx.fillStyle = '#6c7b8a';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(subLabel, cx, 72);
      }

      // Digital LED readout window
      ctx.fillStyle = '#121d29';
      ctx.fillRect(58, h - 54, w - 116, 40);
      ctx.fillStyle = '#52f2a6';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(val.toFixed(dec) + ' ' + unit, cx, h - 25);

      tex.needsUpdate = true;
    }

    update(0);
    return { group: grp, update };
  }

  /**
   * 4. Ceramic Color-Band Resistor with Joule Heating + Microscopic Lattice View
   */
  function createCeramicResistor() {
    const grp = new THREE.Group();
    addContactShadow(grp, 2.7, 1.3);

    // Porcelain cradle base
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.24, 0.96),
      new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.35, metalness: 0.08 })
    );
    base.position.y = 0.12;
    base.castShadow = true;
    base.receiveShadow = true;
    grp.add(base);

    // Brass binding posts at both ends
    const postL = createBindingPost(0x2f7de1);
    postL.position.set(-1.02, 0.24, 0);
    grp.add(postL);
    const postR = createBindingPost(0x2f7de1);
    postR.position.set(1.02, 0.24, 0);
    grp.add(postR);

    // Copper lead rods
    const leadGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.6, 12);
    [-0.95, 0.95].forEach((x) => {
      const rod = new THREE.Mesh(leadGeo, matCopper());
      rod.position.set(x, 0.44, 0);
      grp.add(rod);
    });

    // Glossy ceramic body (turns semi-transparent in Microscopic view!)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xd99b6c,
      emissive: 0xff3b00,
      emissiveIntensity: 0,
      roughness: 0.26,
      metalness: 0.08,
      transparent: true,
      opacity: 1
    });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 1.56, 28), bodyMat);
    cyl.rotation.z = Math.PI / 2;
    cyl.position.y = 0.68;
    cyl.castShadow = true;
    grp.add(cyl);

    // Metallic end caps
    [-0.78, 0.78].forEach((x) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.14, 24), matChrome());
      cap.rotation.z = Math.PI / 2;
      cap.position.set(x, 0.68, 0);
      grp.add(cap);
    });

    // 4 Color bands
    const bandColors = [0x8b4513, 0x1a202c, 0xd93838, 0xd9a74a];
    [-0.45, -0.15, 0.15, 0.45].forEach((x, idx) => {
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.302, 0.302, 0.11, 24),
        new THREE.MeshStandardMaterial({ color: bandColors[idx], roughness: 0.3 })
      );
      band.rotation.z = Math.PI / 2;
      band.position.set(x, 0.68, 0);
      grp.add(band);
    });

    // Microscopic atomic lattice inside resistor (visible in Microscopic view!)
    const microGroup = new THREE.Group();
    microGroup.visible = false;
    const atomGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const atomMat = new THREE.MeshStandardMaterial({
      color: 0xff9b54,
      emissive: 0xff4500,
      emissiveIntensity: 0.4,
      roughness: 0.3
    });
    const atoms = [];
    for (let ix = -3; ix <= 3; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        const a = new THREE.Mesh(atomGeo, atomMat);
        const bx = ix * 0.2;
        const by = 0.68 + iy * 0.14;
        const bz = ((ix + iy) % 2) * 0.1 - 0.05;
        a.position.set(bx, by, bz);
        a.userData = { bx, by, bz, phase: Math.random() * Math.PI * 2 };
        microGroup.add(a);
        atoms.push(a);
      }
    }
    grp.add(microGroup);

    const heatLight = new THREE.PointLight(0xff4e1a, 0, 5.2);
    heatLight.position.set(0, 1.0, 0);
    grp.add(heatLight);

    return { group: grp, bodyMat, heatLight, microGroup, atoms, atomMat };
  }

  /**
   * 5. Precision Brass Knife Switch (clickable in 3D!)
   */
  function createPrecisionSwitch(clickables) {
    const grp = new THREE.Group();
    grp.userData = { action: 'toggle-switch' };
    addContactShadow(grp, 1.9, 1.1);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.22, 0.86),
      new THREE.MeshStandardMaterial({ color: 0x263240, roughness: 0.42, metalness: 0.18 })
    );
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    grp.add(base);

    const postL = createBindingPost(0x1f2833);
    postL.position.set(-0.56, 0.22, 0);
    grp.add(postL);
    const postR = createBindingPost(0xd93e3e);
    postR.position.set(0.56, 0.22, 0);
    grp.add(postR);

    const pivot = new THREE.Group();
    pivot.position.set(-0.56, 0.36, 0);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.11), matCopper());
    blade.position.x = 0.58;
    blade.castShadow = true;
    pivot.add(blade);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.115, 0.42, 18),
      new THREE.MeshStandardMaterial({ color: 0xd93e3e, roughness: 0.32, metalness: 0.1 })
    );
    handle.rotation.z = Math.PI / 2;
    handle.position.set(1.22, 0.06, 0);
    handle.castShadow = true;
    pivot.add(handle);
    grp.add(pivot);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.2, 1.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 0.55;
    grp.add(hit);
    if (clickables) clickables.push(grp);

    return { group: grp, pivot, targetAngle: 0 };
  }

  /**
   * 6. Natural Bent 3D Copper/Insulated Wire (supports transparent jacket in Microscopic mode!)
   */
  function createBentWire(points, color = 0x2f7de1, radius = 0.056) {
    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.12);
    const geo = new THREE.TubeGeometry(curve, Math.max(32, points.length * 12), radius, 12, false);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.34,
      metalness: 0.25,
      transparent: true,
      opacity: 1
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return { mesh, curve, mat };
  }

  /**
   * 7. Museum-Grade Sculpted Edison Glass Light Bulb (matches electricity.jpg!)
   * Uses LatheGeometry pear-shaped glass bulb + knurled metallic socket + internal glass stem + coiled tungsten filament!
   */
  function createEdisonBulb3D(idx, clickables) {
    const grp = new THREE.Group();
    grp.userData = { action: 'toggle-bulb', index: idx };
    addContactShadow(grp, 1.45, 1.45);

    // Dark walnut/porcelain pedestal ring
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.56, 0.2, 28),
      new THREE.MeshStandardMaterial({ color: 0x222c38, roughness: 0.42, metalness: 0.3 })
    );
    base.position.y = 0.1;
    base.castShadow = true;
    base.receiveShadow = true;
    grp.add(base);

    // Brass binding posts on base
    const pL = createBindingPost(0xd93e3e);
    pL.scale.setScalar(0.72);
    pL.position.set(-0.42, 0.2, 0);
    grp.add(pL);
    const pR = createBindingPost(0x1f2833);
    pR.scale.setScalar(0.72);
    pR.position.set(0.42, 0.2, 0);
    grp.add(pR);

    // Dark gunmetal knurled screw collar (directly matches electricity.jpg!)
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.31, 0.36, 36),
      matGunmetal()
    );
    collar.position.y = 0.34;
    collar.castShadow = true;
    grp.add(collar);

    // Subtle dark machined knurl ribs
    [0.24, 0.31, 0.38, 0.44].forEach((ry) => {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.298, 0.014, 8, 32), matDarkAnodized());
      rib.rotation.x = Math.PI / 2;
      rib.position.y = ry;
      grp.add(rib);
    });

    // Removable bulb head (lifts cleanly when unscrewed!)
    const bulbHead = new THREE.Group();

    // Brass screw neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 24), matBrass());
    neck.position.y = 0.52;
    bulbHead.add(neck);

    // Internal glass support stem
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.06, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.45, roughness: 0.08 })
    );
    stem.position.y = 0.72;
    bulbHead.add(stem);

    // Internal tungsten lead posts
    const leadGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8);
    const leadL = new THREE.Mesh(leadGeo, matChrome());
    leadL.position.set(-0.08, 0.82, 0);
    leadL.rotation.z = 0.18;
    const leadR = new THREE.Mesh(leadGeo, matChrome());
    leadR.position.set(0.08, 0.82, 0);
    leadR.rotation.z = -0.18;
    bulbHead.add(leadL, leadR);

    // Sculpted zig-zag / arched glowing tungsten filament (TubeGeometry!)
    const filCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.94, 0),
      new THREE.Vector3(-0.08, 1.09, 0.02),
      new THREE.Vector3(-0.03, 0.99, -0.02),
      new THREE.Vector3(0.0, 1.12, 0.02),
      new THREE.Vector3(0.03, 0.99, -0.02),
      new THREE.Vector3(0.08, 1.09, 0.02),
      new THREE.Vector3(0.11, 0.94, 0)
    ]);
    const filMat = new THREE.MeshStandardMaterial({
      color: 0xffd275,
      emissive: 0xff9a24,
      emissiveIntensity: 0.2,
      roughness: 0.2
    });
    const filament = new THREE.Mesh(new THREE.TubeGeometry(filCurve, 32, 0.014, 8, false), filMat);
    bulbHead.add(filament);

    // True Pear-Shaped Edison Glass Envelope via LatheGeometry!
    const profile = [
      new THREE.Vector2(0.21, 0.56),
      new THREE.Vector2(0.24, 0.68),
      new THREE.Vector2(0.36, 0.84),
      new THREE.Vector2(0.45, 1.02),
      new THREE.Vector2(0.44, 1.18),
      new THREE.Vector2(0.35, 1.32),
      new THREE.Vector2(0.19, 1.42),
      new THREE.Vector2(0.0, 1.46)
    ];
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8ed,
      emissive: 0xff7a1a,
      emissiveIntensity: 0.06,
      transparent: true,
      opacity: 0.34,
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0
    });
    const glass = new THREE.Mesh(new THREE.LatheGeometry(profile, 36), glassMat);
    bulbHead.add(glass);

    // True cinematic Bloom-like additive radial glow sprite around the tungsten filament!
    const glowMat = new THREE.SpriteMaterial({
      map: getGlowSpriteTexture(),
      color: 0xffb347,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glow = new THREE.Sprite(glowMat);
    glow.position.y = 1.04;
    glow.scale.set(1.55, 1.55, 1);
    bulbHead.add(glow);

    const light = new THREE.PointLight(0xff9b38, 0, 5.5);
    light.position.y = 1.12;
    bulbHead.add(light);

    grp.add(bulbHead);

    // Generous click hit volume
    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 1.55, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 0.78;
    grp.add(hit);
    if (clickables) clickables.push(grp);

    return { group: grp, bulbHead, glassMat, filMat, glowMat, light, on: true };
  }

  /**
   * 8. Museum-Grade Round Chrome Analog Meter (matches electricity.jpg!)
   */
  function createRoundChromeMeter(letter, accentColor, maxVal, unit) {
    const grp = new THREE.Group();
    addContactShadow(grp, 1.9, 1.6);

    // Machined dark stand foot
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.22, 1.05),
      matDarkAnodized()
    );
    stand.position.y = 0.11;
    stand.castShadow = true;
    grp.add(stand);

    const pRed = createBindingPost(0xd93e3e);
    pRed.position.set(-0.42, 0.22, 0.32);
    pRed.scale.setScalar(0.8);
    grp.add(pRed);
    const pBlk = createBindingPost(0x1f2833);
    pBlk.position.set(0.42, 0.22, 0.32);
    pBlk.scale.setScalar(0.8);
    grp.add(pBlk);

    // Tilted chrome round housing
    const head = new THREE.Group();
    head.position.set(0, 0.92, -0.05);
    head.rotation.x = -0.26;

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.44, 36), matChrome());
    drum.rotation.x = Math.PI / 2;
    drum.castShadow = true;
    head.add(drum);

    const bezelLip = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 16, 40), matChrome());
    bezelLip.position.z = 0.22;
    head.add(bezelLip);

    const dial = makeCanvasTex(null, 320, 320, () => {});
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.72, 36), new THREE.MeshBasicMaterial({ map: dial.tex }));
    face.position.z = 0.23;
    head.add(face);

    // Glossy curved glass cover
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.24),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.18,
        roughness: 0.03,
        metalness: 0.1,
        clearcoat: 1.0
      })
    );
    dome.rotation.x = Math.PI / 2;
    dome.position.z = -0.32;
    head.add(dome);

    grp.add(head);

    let lastKey = null;
    function update(val, subLabel = '') {
      const dec = unit === 'A' ? 2 : 1;
      const key = val.toFixed(dec) + '|' + subLabel;
      if (key === lastKey) return;
      lastKey = key;

      const { ctx, canvas, tex } = dial;
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
      ctx.fillStyle = '#faf7ef';
      ctx.fillRect(0, 0, w, h);

      // Subtle inner brass ring
      ctx.beginPath();
      ctx.arc(cx, cy, 146, 0, Math.PI * 2);
      ctx.strokeStyle = '#d4c8b0';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Multi-color precision arc
      const r = 112;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(cx, cy + 22, r, Math.PI * 1.15, Math.PI * 1.62);
      ctx.strokeStyle = '#2e9e6f';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 22, r, Math.PI * 1.62, Math.PI * 1.85);
      ctx.strokeStyle = '#e54d42';
      ctx.stroke();

      // Scale ticks
      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = '#24303f';
      ctx.textAlign = 'center';
      for (let i = 0; i <= 12; i++) {
        const major = i % 2 === 0;
        const a = Math.PI * (1.15 + (0.7 * i) / 12);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (major ? 16 : 9)), cy + 22 + Math.sin(a) * (r - (major ? 16 : 9)));
        ctx.lineTo(cx + Math.cos(a) * (r + 5), cy + 22 + Math.sin(a) * (r + 5));
        ctx.strokeStyle = major ? '#1b2735' : '#8592a0';
        ctx.lineWidth = major ? 2.6 : 1.5;
        ctx.stroke();
        if (major) {
          const tv = ((maxVal * i) / 12).toFixed(maxVal <= 3 ? 1 : 0);
          ctx.fillText(tv, cx + Math.cos(a) * (r - 30), cy + 22 + Math.sin(a) * (r - 30) + 5);
        }
      }

      // Needle
      const ratio = Math.max(0, Math.min(1.03, val / maxVal));
      const ang = Math.PI * (1.15 + 0.7 * ratio);
      ctx.beginPath();
      ctx.moveTo(cx, cy + 22);
      ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + 22 + Math.sin(ang) * (r - 12));
      ctx.strokeStyle = '#e53935';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Center brass pivot cap
      ctx.beginPath();
      ctx.arc(cx, cy + 22, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#c89e48';
      ctx.fill();

      // Letter & digital readout
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(letter, cx, cy - 16);
      if (subLabel) {
        ctx.fillStyle = '#6c7b8a';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(subLabel, cx, cy + 2);
      }

      ctx.fillStyle = '#121d29';
      ctx.fillRect(cx - 62, cy + 56, 124, 38);
      ctx.fillStyle = '#52f2a6';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(val.toFixed(dec) + ' ' + unit, cx, cy + 84);

      tex.needsUpdate = true;
    }

    update(0);
    return { group: grp, update };
  }

  /**
   * 9. Center-Zero Sensitive Galvanometer (for Electromagnetic Induction & Generator!)
   */
  function createCenterZeroMeter(letter = 'G', accentColor = '#2e9e6f', maxVal = 3.0, unit = 'mA') {
    const grp = new THREE.Group();
    addContactShadow(grp, 1.9, 1.6);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.05), matDarkAnodized());
    stand.position.y = 0.11;
    stand.castShadow = true;
    grp.add(stand);

    const pRed = createBindingPost(0xd93e3e);
    pRed.position.set(-0.42, 0.22, 0.32);
    pRed.scale.setScalar(0.8);
    grp.add(pRed);
    const pBlk = createBindingPost(0x1f2833);
    pBlk.position.set(0.42, 0.22, 0.32);
    pBlk.scale.setScalar(0.8);
    grp.add(pBlk);

    const head = new THREE.Group();
    head.position.set(0, 0.92, -0.05);
    head.rotation.x = -0.26;

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.44, 36), matChrome());
    drum.rotation.x = Math.PI / 2;
    drum.castShadow = true;
    head.add(drum);

    const bezelLip = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 16, 40), matChrome());
    bezelLip.position.z = 0.22;
    head.add(bezelLip);

    const dial = makeCanvasTex(null, 320, 320, () => {});
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.72, 36), new THREE.MeshBasicMaterial({ map: dial.tex }));
    face.position.z = 0.23;
    head.add(face);

    grp.add(head);

    let lastKey = null;
    function update(val, subLabel = '灵敏电流计') {
      const clamped = Math.max(-maxVal, Math.min(maxVal, val));
      const key = clamped.toFixed(2) + '|' + subLabel;
      if (key === lastKey) return;
      lastKey = key;

      const { ctx, canvas, tex } = dial;
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
      ctx.fillStyle = '#faf7ef';
      ctx.fillRect(0, 0, w, h);

      ctx.beginPath();
      ctx.arc(cx, cy, 146, 0, Math.PI * 2);
      ctx.strokeStyle = '#d4c8b0';
      ctx.lineWidth = 4;
      ctx.stroke();

      const r = 112;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy + 22, r, Math.PI * 1.15, Math.PI * 1.5);
      ctx.strokeStyle = '#2f7de1';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 22, r, Math.PI * 1.5, Math.PI * 1.85);
      ctx.strokeStyle = '#e54d42';
      ctx.stroke();

      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = '#24303f';
      ctx.textAlign = 'center';
      for (let i = -6; i <= 6; i++) {
        const major = i % 2 === 0;
        const a = Math.PI * (1.5 + (0.35 * i) / 6);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (major ? 16 : 9)), cy + 22 + Math.sin(a) * (r - (major ? 16 : 9)));
        ctx.lineTo(cx + Math.cos(a) * (r + 5), cy + 22 + Math.sin(a) * (r + 5));
        ctx.strokeStyle = i === 0 ? '#2e9e6f' : (major ? '#1b2735' : '#8592a0');
        ctx.lineWidth = major ? 2.6 : 1.5;
        ctx.stroke();
        if (major) {
          const tv = ((maxVal * i) / 6).toFixed(0);
          ctx.fillText(i > 0 ? '+' + tv : tv, cx + Math.cos(a) * (r - 30), cy + 22 + Math.sin(a) * (r - 30) + 5);
        }
      }

      const ratio = clamped / maxVal;
      const ang = Math.PI * (1.5 + 0.35 * ratio);
      ctx.beginPath();
      ctx.moveTo(cx, cy + 22);
      ctx.lineTo(cx + Math.cos(ang) * (r - 12), cy + 22 + Math.sin(ang) * (r - 12));
      ctx.strokeStyle = '#e53935';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy + 22, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#c89e48';
      ctx.fill();

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(letter, cx, cy - 16);
      ctx.fillStyle = '#6c7b8a';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(subLabel, cx, cy + 2);

      ctx.fillStyle = '#121d29';
      ctx.fillRect(cx - 66, cy + 56, 132, 38);
      ctx.fillStyle = Math.abs(clamped) < 0.05 ? '#8ca0b3' : (clamped > 0 ? '#ff8a65' : '#52f2a6');
      ctx.font = 'bold 24px monospace';
      ctx.fillText((clamped >= 0 ? '+' : '') + clamped.toFixed(2) + ' ' + unit, cx, cy + 84);

      tex.needsUpdate = true;
    }

    update(0);
    return { group: grp, update };
  }

  /**
   * 10. Museum-Grade Painted Metallic Bar Magnet (Red N / Blue S with crisp engraved letters)
   */
  function createBarMagnet(len = 3.2, w = 0.72, h = 0.42, flip = false) {
    const grp = new THREE.Group();
    addContactShadow(grp, len + 0.4, w + 0.4);

    const nMat = new THREE.MeshStandardMaterial({ color: 0xd63636, metalness: 0.45, roughness: 0.28 });
    const sMat = new THREE.MeshStandardMaterial({ color: 0x2563c9, metalness: 0.45, roughness: 0.28 });

    const leftHalf = new THREE.Mesh(new THREE.BoxGeometry(len / 2, h, w), flip ? sMat : nMat);
    leftHalf.position.set(-len / 4, h / 2, 0);
    leftHalf.castShadow = true;
    leftHalf.receiveShadow = true;
    grp.add(leftHalf);

    const rightHalf = new THREE.Mesh(new THREE.BoxGeometry(len / 2, h, w), flip ? nMat : sMat);
    rightHalf.position.set(len / 4, h / 2, 0);
    rightHalf.castShadow = true;
    rightHalf.receiveShadow = true;
    grp.add(rightHalf);

    // Center brushed steel seam ring
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.02, w + 0.02), matChrome());
    seam.position.y = h / 2;
    grp.add(seam);

    // Top N / S labels
    function makePoleLabel(ch, bg) {
      const t = makeCanvasTex('pole_' + ch + '_' + bg, 128, 128, (ctx) => {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 84px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, 64, 68);
      });
      return new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.46),
        new THREE.MeshBasicMaterial({ map: t.tex })
      );
    }
    const lblL = makePoleLabel(flip ? 'S' : 'N', flip ? '#2563c9' : '#d63636');
    lblL.rotation.x = -Math.PI / 2;
    lblL.position.set(-len * 0.34, h + 0.008, 0);
    grp.add(lblL);

    const lblR = makePoleLabel(flip ? 'N' : 'S', flip ? '#d63636' : '#2563c9');
    lblR.rotation.x = -Math.PI / 2;
    lblR.position.set(len * 0.34, h + 0.008, 0);
    grp.add(lblR);

    return grp;
  }

  /**
   * 11. Precision Brass Magnetic Compass (Red N tip, Silver S tail, glass dome)
   */
  function createCompass3D(scale = 1.0, clickables = null, action = null) {
    const grp = new THREE.Group();
    if (action) grp.userData = { action };
    addContactShadow(grp, 1.3 * scale, 1.3 * scale);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.18, 32), matBrass());
    rim.position.y = 0.09;
    rim.castShadow = true;
    grp.add(rim);

    const dialTex = makeCanvasTex('compass_dial_v2', 256, 256, (ctx) => {
      ctx.fillStyle = '#faf6ec';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#9b865c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(128, 128, 114, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 36; i++) {
        const a = (i * Math.PI * 2) / 36;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * (i % 3 === 0 ? 96 : 104), 128 + Math.sin(a) * (i % 3 === 0 ? 96 : 104));
        ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
        ctx.strokeStyle = i % 9 === 0 ? '#1b2735' : '#8a96a3';
        ctx.lineWidth = i % 9 === 0 ? 3 : 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#c83434';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('N', 128, 42);
      ctx.fillStyle = '#334455';
      ctx.fillText('S', 128, 232);
      ctx.fillText('E', 222, 136);
      ctx.fillText('W', 34, 136);
    });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.51, 32), new THREE.MeshBasicMaterial({ map: dialTex.tex }));
    dial.rotation.x = -Math.PI / 2;
    dial.position.y = 0.185;
    grp.add(dial);

    // Rotating needle pivot (+X is N pole direction when rotation.y = 0)
    const needlePivot = new THREE.Group();
    needlePivot.position.y = 0.23;

    const nCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.42, 4),
      new THREE.MeshStandardMaterial({ color: 0xe03535, metalness: 0.4, roughness: 0.25 })
    );
    nCone.rotation.z = -Math.PI / 2;
    nCone.position.x = 0.21;
    needlePivot.add(nCone);

    const sCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.42, 4),
      new THREE.MeshStandardMaterial({ color: 0x3b6db8, metalness: 0.4, roughness: 0.25 })
    );
    sCone.rotation.z = Math.PI / 2;
    sCone.position.x = -0.21;
    needlePivot.add(sCone);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), matBrass());
    needlePivot.add(cap);
    grp.add(needlePivot);

    // Subtle glass top
    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 28),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1 })
    );
    glass.rotation.x = -Math.PI / 2;
    glass.position.y = 0.28;
    grp.add(glass);

    if (action && clickables) {
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.5, 12), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.25;
      grp.add(hit);
      clickables.push(grp);
    }

    grp.scale.setScalar(scale);
    return { group: grp, needlePivot };
  }

  /**
   * Scheme B Extension Interface: Drop-in external GLB/GLTF 3D model loader hook.
   * Place high-poly AI-generated .glb files (from Tripo3D / Meshy / Rodin) into assets/models/
   * and register them here to seamlessly replace any procedural apparatus mesh!
   */
  const GLB_SLOTS = {
    edison_bulb: './assets/models/edison_bulb.glb',
    chrome_meter: './assets/models/chrome_meter.glb',
    knife_switch: './assets/models/knife_switch.glb',
    dc_power: './assets/models/dc_power.glb',
    convex_lens: './assets/models/convex_lens.glb'
  };

  function tryAttachExternalGLB(slotName, targetGroup, options = {}) {
    if (!window.THREE || !THREE.GLTFLoader || !GLB_SLOTS[slotName]) return Promise.resolve(false);
    const loader = new THREE.GLTFLoader();
    return new Promise((resolve) => {
      loader.load(
        GLB_SLOTS[slotName],
        (gltf) => {
          const model = gltf.scene;
          if (options.scale) model.scale.setScalar(options.scale);
          if (options.hideProcedural && targetGroup) {
            targetGroup.children.forEach((c) => { c.visible = false; });
          }
          model.traverse((n) => {
            if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; }
          });
          targetGroup.add(model);
          resolve(true);
        },
        undefined,
        () => resolve(false)
      );
    });
  }

  return {
    createStudioEnvMap,
    createLabBench,
    createDCPowerSupply,
    createPrecisionMeter,
    createRoundChromeMeter,
    createCenterZeroMeter,
    createBarMagnet,
    createCompass3D,
    createEdisonBulb3D,
    createCeramicResistor,
    createPrecisionSwitch,
    createBentWire,
    createBindingPost,
    addContactShadow,
    matBrass,
    matChrome,
    matCopper,
    matDarkAnodized,
    matGunmetal,
    makeCanvasTex,
    getGlowSpriteTexture,
    GLB_SLOTS,
    tryAttachExternalGLB
  };
})();
