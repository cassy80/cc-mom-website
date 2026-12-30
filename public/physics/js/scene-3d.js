/* ==================== THREE.JS V2.0 MUSEUM-GRADE 3D POP-UP ENGINE ==================== */
window.Physics3DEngine = (function () {
  let container, labelsEl;
  let renderer, scene, camera, rootGroup;
  let hemiLight, keyLight, rimLight;
  let raycaster, pointer;
  let isActive = false;
  let currentExp = null;
  let showLabels = true;
  let viewMode = 'real'; // 'real' | 'micro' | 'law'
  let darkroom = false;
  let timeScale = 1.0;   // 1 = normal, 0.25 = slow-mo, 0 = paused
  let lastTime = performance.now();

  // Pop-up unfold animation state
  let popProgress = 0;
  let popTarget = 0;
  let onFoldComplete = null;

  // Custom smooth orbit + direct 3D knob drag state
  const orbit = {
    theta: 0,
    phi: 0.92,
    radius: 12.2,
    targetTheta: 0,
    targetPhi: 0.92,
    targetRadius: 12.2,
    lookAt: new THREE.Vector3(0, 0.5, 0),
    targetLookAt: new THREE.Vector3(0, 0.5, 0),
    dragging: false,
    draggingKnob: false,
    draggingCandle: false,
    draggingCustom: null,
    dragStartX: 0,
    dragStartY: 0,
    dragStartVal: null,
    knobStartX: 0,
    knobStartU: 6,
    candleStartX: 0,
    candleStartU: 300,
    downX: 0,
    downY: 0,
    moved: false,
    lastX: 0,
    lastY: 0
  };

  let clickables = [];
  let labelAnchors = [];
  let onInteractCallback = null;
  let expObjects = {};
  const externalScenes = {};

  function registerScene(expId, def) {
    externalScenes[expId] = def;
  }

  function getContext() {
    return {
      scene,
      rootGroup,
      get clickables() { return clickables; },
      get labelAnchors() { return labelAnchors; },
      clearScene,
      addLabel,
      rebuildLabelDOM,
      createCurrentParticles,
      setCameraPreset,
      getExpObjects: () => expObjects,
      setExpObjects: (o) => { expObjects = o; }
    };
  }

  function init(containerEl, labelsContainerEl, onInteract) {
    container = containerEl;
    labelsEl = labelsContainerEl;
    onInteractCallback = onInteract;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    // Procedural Studio Environment Map for authentic chrome/brass/glass reflections!
    scene.environment = LabKit3D.createStudioEnvMap(renderer);

    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    // Museum studio chiaroscuro three-point lighting (matching electricity.jpg & optics.jpg!)
    hemiLight = new THREE.HemisphereLight(0xd9eeff, 0x4f3620, 0.44);
    hemiLight.position.set(0, 15, 0);
    scene.add(hemiLight);

    keyLight = new THREE.DirectionalLight(0xffe6bc, 1.38);
    keyLight.position.set(9, 13, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 38;
    const d = 9.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    rimLight = new THREE.DirectionalLight(0x6ad0ff, 0.72);
    rimLight.position.set(-10, 7, -8);
    scene.add(rimLight);

    rootGroup = new THREE.Group();
    scene.add(rootGroup);

    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();

    bindEvents();
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(animate);
  }

  function resize() {
    if (!container || !renderer) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 480;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function getHitAction(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables.filter((c) => c && c.visible !== false), true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj && !obj.userData.action) obj = obj.parent;
    return obj ? obj.userData : null;
  }

  function bindEvents() {
    const dom = renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      if (!isActive) return;
      const hit = getHitAction(e);
      if (hit && hit.action === 'drag-knob') {
        orbit.draggingKnob = true;
        orbit.knobStartX = e.clientX;
        orbit.knobStartU = (expObjects.state && expObjects.state.U) || 6;
        dom.style.cursor = 'ew-resize';
        dom.setPointerCapture(e.pointerId);
        return;
      }
      if (hit && hit.action === 'drag-candle') {
        orbit.draggingCandle = true;
        orbit.candleStartX = e.clientX;
        orbit.candleStartU = expObjects.lastLensU || 300;
        dom.style.cursor = 'ew-resize';
        dom.setPointerCapture(e.pointerId);
        return;
      }
      if (hit && hit.action && hit.action.startsWith('drag-')) {
        orbit.draggingCustom = hit.action;
        orbit.dragStartX = e.clientX;
        orbit.dragStartY = e.clientY;
        orbit.dragStartVal = expObjects.dragInit ? expObjects.dragInit(hit.action) : null;
        dom.style.cursor = (hit.action === 'drag-compass' || hit.action.startsWith('drag-magnet') || hit.action === 'drag-moon') ? 'move' : 'ew-resize';
        dom.setPointerCapture(e.pointerId);
        return;
      }
      orbit.dragging = true;
      orbit.moved = false;
      orbit.downX = orbit.lastX = e.clientX;
      orbit.downY = orbit.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener('pointermove', (e) => {
      if (orbit.draggingKnob) {
        const dx = e.clientX - orbit.knobStartX;
        const rawU = orbit.knobStartU + dx * 0.04;
        const steppedU = Math.max(0, Math.min(12, Math.round(rawU * 2) / 2));
        if (onInteractCallback) onInteractCallback('set-voltage', steppedU);
        return;
      }
      if (orbit.draggingCandle) {
        const dx = e.clientX - orbit.candleStartX;
        // Dragging right moves candle closer to lens (smaller u)
        const nextU = Math.max(35, Math.min(460, Math.round(orbit.candleStartU - dx * 0.9)));
        if (onInteractCallback) onInteractCallback('set-lens-u', nextU);
        return;
      }
      if (orbit.draggingCustom) {
        const dx = e.clientX - orbit.dragStartX;
        const dy = e.clientY - orbit.dragStartY;
        if (onInteractCallback) {
          onInteractCallback(orbit.draggingCustom, { dx, dy, startVal: orbit.dragStartVal });
        }
        return;
      }
      if (!orbit.dragging) {
        if (isActive) {
          const hit = getHitAction(e);
          dom.style.cursor = hit ? (hit.action && hit.action.startsWith('drag-') ? ((hit.action === 'drag-compass' || hit.action.startsWith('drag-magnet') || hit.action === 'drag-moon') ? 'move' : 'ew-resize') : 'pointer') : 'grab';
        }
        return;
      }
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      if (Math.hypot(e.clientX - orbit.downX, e.clientY - orbit.downY) > 5) {
        orbit.moved = true;
      }
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.targetTheta -= dx * 0.008;
      orbit.targetPhi = Math.max(0.18, Math.min(1.48, orbit.targetPhi - dy * 0.007));
    });

    dom.addEventListener('pointerup', (e) => {
      if (orbit.draggingKnob || orbit.draggingCandle || orbit.draggingCustom) {
        if (orbit.draggingCustom && onInteractCallback) {
          onInteractCallback(orbit.draggingCustom + '-end', null);
        }
        orbit.draggingKnob = false;
        orbit.draggingCandle = false;
        orbit.draggingCustom = null;
        dom.style.cursor = 'grab';
        return;
      }
      orbit.dragging = false;
      if (!orbit.moved && isActive) {
        const hit = getHitAction(e);
        if (hit && hit.action !== 'drag-knob' && hit.action !== 'drag-candle' && onInteractCallback) {
          onInteractCallback(hit.action, hit.index);
        }
      }
    });

    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = Math.sign(e.deltaY) * Math.min(1.6, Math.max(0.45, Math.abs(e.deltaY) * 0.018));
      orbit.targetRadius = Math.max(5.2, Math.min(20, orbit.targetRadius + step));
    }, { passive: false });
  }

  function setCameraPreset(pos, target) {
    const t = new THREE.Vector3(target[0], target[1], target[2]);
    const p = new THREE.Vector3(pos[0], pos[1], pos[2]).sub(t);
    const r = p.length();
    orbit.targetRadius = r;
    orbit.targetPhi = Math.acos(Math.max(-1, Math.min(1, p.y / r)));
    orbit.targetTheta = Math.atan2(p.x, p.z);
    orbit.targetLookAt.copy(t);
  }

  function clearScene() {
    while (rootGroup.children.length > 0) rootGroup.remove(rootGroup.children[0]);
    if (scene) {
      scene.background = null;
      scene.fog = null;
    }
    clickables.length = 0;
    labelAnchors.length = 0;
    expObjects = {};
    if (labelsEl) labelsEl.innerHTML = '';
  }

  function setShowLabels(flag) {
    showLabels = flag;
    if (labelsEl) labelsEl.style.display = flag ? '' : 'none';
  }

  function setTimeScale(scale) {
    timeScale = scale;
  }

  function setDarkroom(flag) {
    darkroom = !!flag;
    if (!hemiLight) return;
    hemiLight.intensity = darkroom ? 0.12 : 0.44;
    keyLight.intensity = darkroom ? 0.25 : 1.38;
    rimLight.intensity = darkroom ? 0.32 : 0.72;
  }

  function setViewMode(mode) {
    viewMode = mode;
    if (currentExp === 'ohm' && expObjects.resistor) {
      const isMicro = mode === 'micro';
      expObjects.mainWire.mat.opacity = isMicro ? 0.26 : 1.0;
      expObjects.resistor.bodyMat.opacity = isMicro ? 0.32 : 1.0;
      expObjects.resistor.microGroup.visible = isMicro;
      if (mode === 'micro') {
        setCameraPreset([0, 5.2, 8.2], [0, 0.7, -0.8]);
      } else if (mode === 'law') {
        setCameraPreset([0, 9.2, 10.0], [0, 0.4, 0]);
      } else {
        setCameraPreset([0.4, 7.2, 10.2], [0, 0.55, 0]);
      }
    }
  }

  function createCurrentParticles(curve, count = 28, color = 0x38e8ff) {
    const geo = new THREE.SphereGeometry(0.088, 12, 12);
    const mat = new THREE.MeshBasicMaterial({ color });
    const dots = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      rootGroup.add(m);
      dots.push({ mesh: m, t: i / count });
    }
    return { curve, dots };
  }

  function addLabel(num, text, posVec3) {
    labelAnchors.push({ num, text, pos: posVec3.clone(), el: null });
  }

  function rebuildLabelDOM() {
    labelsEl.innerHTML = '';
    labelAnchors.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'label-pin';
      el.innerHTML = `<span class="pin-num">${item.num}</span><span>${item.text}</span>`;
      el.onclick = () => {
        orbit.targetLookAt.copy(item.pos).multiplyScalar(0.55);
        orbit.targetRadius = Math.min(orbit.targetRadius, 8.6);
      };
      labelsEl.appendChild(el);
      item.el = el;
    });
  }

  /* ==================== SCENE 1: OHM'S LAW V2.0 FLAGSHIP ==================== */
  function buildOhmScene() {
    clearScene();
    const bench = LabKit3D.createLabBench(9.8, 6.6, 0.36, true);
    rootGroup.add(bench);
    const Y = 0.39;

    // 1. Precision DC Power Supply with draggable 3D knob (left)
    const psu = LabKit3D.createDCPowerSupply(clickables);
    psu.group.position.set(-3.25, Y, 0.25);
    psu.group.rotation.y = 0.22;
    rootGroup.add(psu.group);

    // 2. Ceramic Color-Band Resistor with Joule heating & micro lattice (back center)
    const resistor = LabKit3D.createCeramicResistor();
    resistor.group.position.set(0, Y, -1.78);
    rootGroup.add(resistor.group);

    // 3. Round Chrome Glass-Domed Voltmeter (center, matching electricity.jpg!)
    const volt = LabKit3D.createRoundChromeMeter('V', '#d9822b', 12, 'V');
    volt.group.position.set(0, Y, -0.05);
    volt.group.scale.setScalar(0.86);
    rootGroup.add(volt.group);

    // 4. Round Chrome Glass-Domed Ammeter (right)
    const amm = LabKit3D.createRoundChromeMeter('A', '#2f7de1', 3.0, 'A');
    amm.group.position.set(3.25, Y, 0.15);
    amm.group.rotation.y = -0.28;
    rootGroup.add(amm.group);

    // 5. Precision Brass Knife Switch (front center)
    const sw = LabKit3D.createPrecisionSwitch(clickables);
    sw.group.position.set(0, Y, 2.02);
    rootGroup.add(sw.group);

    // Main loop curved gleaming copper wire
    const loopPts = [
      new THREE.Vector3(-3.35, Y + 0.42, 1.0),
      new THREE.Vector3(-3.55, Y + 0.16, -1.78),
      new THREE.Vector3(-1.02, Y + 0.36, -1.78),
      new THREE.Vector3(1.02, Y + 0.36, -1.78),
      new THREE.Vector3(3.35, Y + 0.16, -1.78),
      new THREE.Vector3(3.35, Y + 0.26, 0.15),
      new THREE.Vector3(3.35, Y + 0.16, 2.02),
      new THREE.Vector3(0.56, Y + 0.36, 2.02),
      new THREE.Vector3(-0.56, Y + 0.36, 2.02),
      new THREE.Vector3(-3.15, Y + 0.16, 2.02),
      new THREE.Vector3(-3.05, Y + 0.42, 1.05)
    ];
    const mainWire = LabKit3D.createBentWire(loopPts, 0xd4784a, 0.062);
    rootGroup.add(mainWire.mesh);

    // Voltmeter leads Group A: wired across RESISTOR (default)
    const vWiresResistor = new THREE.Group();
    vWiresResistor.add(
      LabKit3D.createBentWire([
        new THREE.Vector3(-1.02, Y + 0.34, -1.78),
        new THREE.Vector3(-1.25, Y + 0.22, -0.7),
        new THREE.Vector3(-0.37, Y + 0.18, 0.42)
      ], 0xe08a2e, 0.036).mesh,
      LabKit3D.createBentWire([
        new THREE.Vector3(1.02, Y + 0.34, -1.78),
        new THREE.Vector3(1.25, Y + 0.22, -0.7),
        new THREE.Vector3(0.37, Y + 0.18, 0.42)
      ], 0xe08a2e, 0.036).mesh
    );
    rootGroup.add(vWiresResistor);

    // Voltmeter leads Group B: wired across POWER SOURCE (toggleable to prove open-circuit physics!)
    const vWiresSource = new THREE.Group();
    vWiresSource.visible = false;
    vWiresSource.add(
      LabKit3D.createBentWire([
        new THREE.Vector3(-3.35, Y + 0.42, 1.0),
        new THREE.Vector3(-1.9, Y + 0.22, 0.9),
        new THREE.Vector3(-0.37, Y + 0.18, 0.42)
      ], 0x2e9e6f, 0.036).mesh,
      LabKit3D.createBentWire([
        new THREE.Vector3(-3.05, Y + 0.42, 1.05),
        new THREE.Vector3(-1.6, Y + 0.18, 1.15),
        new THREE.Vector3(0.37, Y + 0.18, 0.42)
      ], 0x2e9e6f, 0.036).mesh
    );
    rootGroup.add(vWiresSource);

    const flow = createCurrentParticles(mainWire.curve, 32, 0x3ef0ff);

    addLabel(1, '稳压电源（拖转 3D 旋钮）', new THREE.Vector3(-3.25, Y + 1.85, 0.25));
    addLabel(2, '定值电阻 R（焦耳发热）', new THREE.Vector3(0, Y + 1.25, -1.78));
    addLabel(3, '电压表 V（可切换接线）', new THREE.Vector3(0, Y + 1.48, -0.05));
    addLabel(4, '电流表 A（串联）', new THREE.Vector3(3.25, Y + 1.72, 0.15));
    addLabel(5, '刀开关 S（点我通断）', new THREE.Vector3(0, Y + 0.92, 2.02));
    rebuildLabelDOM();

    expObjects = {
      psu,
      resistor,
      volt,
      amm,
      sw,
      mainWire,
      vWiresResistor,
      vWiresSource,
      flow,
      state: { U: 6, R: 10, closed: true, vMode: 'resistor', I: 0.6, heatNorm: 0.15 }
    };
    setViewMode(viewMode);
  }

  function updateOhm3D(state, solved) {
    if (currentExp !== 'ohm' || !expObjects.psu) return;
    const s = solved || PhysicsCore.solveOhm(state);
    expObjects.state = { ...state, I: s.I, heatNorm: s.heatNorm };
    expObjects.psu.update(s.U_source, s.closed);
    expObjects.volt.update(s.V_meter, s.vMode === 'source' ? '测电源两端' : '测电阻两端');
    expObjects.amm.update(s.I, '串联干路');
    expObjects.sw.targetAngle = s.closed ? 0 : 0.65;

    // Show matching voltmeter wiring!
    expObjects.vWiresResistor.visible = s.vMode === 'resistor';
    expObjects.vWiresSource.visible = s.vMode === 'source';

    // Joule heating visual
    expObjects.resistor.bodyMat.emissiveIntensity = s.heatNorm * 1.65;
    expObjects.resistor.heatLight.intensity = s.heatNorm * 2.8;
    expObjects.resistor.atomMat.emissiveIntensity = 0.25 + s.heatNorm * 1.8;
  }

  /* ==================== SCENE 2: CIRCUIT V2.0 (SCULPTED EDISON BULBS + COPPER COILS + ROUND CHROME METER) ==================== */
  function buildCircuitScene(mode) {
    clearScene();
    const bench = LabKit3D.createLabBench(10.0, 6.8, 0.36, true);
    rootGroup.add(bench);
    const Y = 0.39;

    const batGroup = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 2.3), LabKit3D.matDarkAnodized());
    tray.position.y = 0.125;
    tray.castShadow = true;
    batGroup.add(tray);
    const cellsGroup = new THREE.Group();
    batGroup.add(cellsGroup);
    batGroup.position.set(-3.55, Y, 0.1);
    rootGroup.add(batGroup);

    const sw = LabKit3D.createPrecisionSwitch(clickables);
    sw.group.position.set(-1.1, Y, 2.15);
    rootGroup.add(sw.group);

    const amm = LabKit3D.createRoundChromeMeter('A', '#2f7de1', 4.0, 'A');
    amm.group.position.set(1.6, Y, 2.1);
    amm.group.scale.setScalar(0.84);
    rootGroup.add(amm.group);

    const bulbs = [0, 1, 2].map((i) => LabKit3D.createEdisonBulb3D(i, clickables));
    const flows = [];

    if (mode === 'series') {
      const xs = [-1.9, 0.5, 2.9];
      bulbs.forEach((b, i) => { b.group.position.set(xs[i], Y, -1.45); rootGroup.add(b.group); });
      const wire = LabKit3D.createBentWire([
        new THREE.Vector3(-3.55, Y + 0.2, -1.0),
        new THREE.Vector3(-3.55, Y + 0.14, -1.45),
        new THREE.Vector3(3.6, Y + 0.14, -1.45),
        new THREE.Vector3(3.6, Y + 0.14, 2.15),
        new THREE.Vector3(-3.55, Y + 0.14, 2.15),
        new THREE.Vector3(-3.55, Y + 0.2, 1.2)
      ], 0xd4784a, 0.058);
      rootGroup.add(wire.mesh);
      flows.push({ flow: createCurrentParticles(wire.curve, 26), branchIdx: -1 });
      addLabel(1, '干电池组', new THREE.Vector3(-3.55, Y + 1.0, 0.1));
      addLabel(2, '刀开关 S（点我）', new THREE.Vector3(-1.1, Y + 0.8, 2.15));
      addLabel(3, '镀铬电流表 A', new THREE.Vector3(1.6, Y + 1.55, 2.1));
      addLabel(4, '爱迪生灯泡 L1（点我拧下）', new THREE.Vector3(-1.9, Y + 1.65, -1.45));
      addLabel(5, '爱迪生灯泡 L2（点我拧下）', new THREE.Vector3(0.5, Y + 1.65, -1.45));
      addLabel(6, '爱迪生灯泡 L3（点我拧下）', new THREE.Vector3(2.9, Y + 1.65, -1.45));
    } else {
      const zs = [-2.05, -0.55, 0.95];
      bulbs.forEach((b, i) => { b.group.position.set(0.9, Y, zs[i]); rootGroup.add(b.group); });
      rootGroup.add(
        LabKit3D.createBentWire([
          new THREE.Vector3(-3.55, Y + 0.2, -1.0),
          new THREE.Vector3(-3.55, Y + 0.14, -2.05),
          new THREE.Vector3(-1.4, Y + 0.14, -2.05),
          new THREE.Vector3(-1.4, Y + 0.14, 0.95)
        ], 0xd4784a, 0.058).mesh,
        LabKit3D.createBentWire([
          new THREE.Vector3(3.3, Y + 0.14, -2.05),
          new THREE.Vector3(3.3, Y + 0.14, 2.15),
          new THREE.Vector3(-3.55, Y + 0.14, 2.15),
          new THREE.Vector3(-3.55, Y + 0.2, 1.2)
        ], 0xd4784a, 0.058).mesh
      );
      zs.forEach((z, i) => {
        const bw = LabKit3D.createBentWire([
          new THREE.Vector3(-1.4, Y + 0.14, z),
          new THREE.Vector3(0.9, Y + 0.14, z),
          new THREE.Vector3(3.3, Y + 0.14, z)
        ], 0xe09658, 0.05);
        rootGroup.add(bw.mesh);
        flows.push({ flow: createCurrentParticles(bw.curve, 10), branchIdx: i });
      });
      addLabel(1, '干电池组', new THREE.Vector3(-3.55, Y + 1.0, 0.1));
      addLabel(2, '干路开关 S', new THREE.Vector3(-1.1, Y + 0.8, 2.15));
      addLabel(3, '干路电流表 A', new THREE.Vector3(1.6, Y + 1.55, 2.1));
      addLabel(4, '支路灯泡 L1', new THREE.Vector3(0.9, Y + 1.65, -2.05));
      addLabel(5, '支路灯泡 L2', new THREE.Vector3(0.9, Y + 1.65, -0.55));
      addLabel(6, '支路灯泡 L3', new THREE.Vector3(0.9, Y + 1.65, 0.95));
    }

    rebuildLabelDOM();
    expObjects = { mode, cellsGroup, sw, amm, bulbs, flows, res: null };
  }

  function updateCircuit3D(cirState, solved) {
    if (currentExp !== 'circuit') return;
    if (expObjects.mode !== cirState.mode) buildCircuitScene(cirState.mode);
    expObjects.res = solved;
    expObjects.sw.targetAngle = cirState.closed ? 0 : 0.65;
    expObjects.amm.update(solved.I, cirState.mode === 'series' ? '串联总电流' : '干路总电流');

    const count = Math.max(1, Math.min(8, Math.round(cirState.U / 1.5)));
    if (expObjects.cellsGroup.userData.count !== count) {
      expObjects.cellsGroup.userData.count = count;
      while (expObjects.cellsGroup.children.length) expObjects.cellsGroup.remove(expObjects.cellsGroup.children[0]);
      for (let i = 0; i < count; i++) {
        const col = i % 2, row = Math.floor(i / 2);
        const cellGrp = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.19, 0.84, 20),
          new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x1a3048 : 0x26374a, roughness: 0.28, metalness: 0.55 })
        );
        body.rotation.z = Math.PI / 2;
        body.castShadow = true;
        cellGrp.add(body);
        const brassBand = new THREE.Mesh(new THREE.CylinderGeometry(0.194, 0.194, 0.18, 20), LabKit3D.matBrass());
        brassBand.rotation.z = Math.PI / 2;
        brassBand.position.x = 0.28;
        cellGrp.add(brassBand);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 14), LabKit3D.matBrass());
        cap.rotation.z = Math.PI / 2;
        cap.position.x = 0.44;
        cellGrp.add(cap);
        cellGrp.position.set(0, 0.44 + col * 0.38, -0.78 + row * 0.52);
        expObjects.cellsGroup.add(cellGrp);
      }
    }

    cirState.bulbs.forEach((b, i) => {
      const b3 = expObjects.bulbs[i];
      b3.on = b.on;
      const power = solved.b[i].P;
      const br = b.on && power > 0.01 ? Math.min(1, Math.max(0.32, Math.pow(power / 3.8, 0.42))) : 0;
      b3.glassMat.emissiveIntensity = br > 0 ? 0.14 + br * 0.65 : 0.02;
      b3.glassMat.opacity = b.on ? 0.34 + br * 0.22 : 0.18;
      b3.filMat.emissiveIntensity = br > 0 ? 1.2 + br * 3.2 : 0.05;
      b3.filMat.color.setHex(br > 0.02 ? 0xfff5c4 : 0x5c6670);
      b3.glowMat.opacity = br > 0 ? 0.28 + br * 0.65 : 0;
      b3.light.intensity = br * 3.8;
    });
  }

  /* ==================== SCENE 3: CONVEX LENS (PRESERVED & UPGRADED WITH PBR BENCH) ==================== */
  function buildLensScene() {
    clearScene();
    const bench = LabKit3D.createLabBench(11.6, 4.4, 0.36, true);
    rootGroup.add(bench);
    const Y = 0.39;

    const rulerTex = LabKit3D.makeCanvasTex('lens_ruler', 1024, 96, (ctx, w, h) => {
      ctx.fillStyle = '#dde3ea';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4a5a6a';
      ctx.fillStyle = '#24303f';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      for (let cm = -50; cm <= 50; cm += 2) {
        const x = ((cm + 50) / 100) * w;
        const major = cm % 10 === 0;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, major ? 34 : 18);
        ctx.lineWidth = major ? 3 : 1.5;
        ctx.stroke();
        if (major) ctx.fillText(Math.abs(cm) + '', x, 64);
      }
    });
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.24, 0.85),
      [
        LabKit3D.matChrome(), LabKit3D.matChrome(),
        new THREE.MeshStandardMaterial({ map: rulerTex.tex, roughness: 0.35, metalness: 0.2 }),
        LabKit3D.matChrome(), LabKit3D.matChrome(), LabKit3D.matChrome()
      ]
    );
    rail.position.set(0, Y + 0.12, 0);
    rail.receiveShadow = true;
    rail.castShadow = true;
    rootGroup.add(rail);

    const AX_Y = Y + 1.65;
    const axisLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-5.2, AX_Y, 0), new THREE.Vector3(5.2, AX_Y, 0)]),
      new THREE.LineDashedMaterial({ color: 0x6f7f91, dashSize: 0.2, gapSize: 0.14 })
    );
    axisLine.computeLineDistances();
    rootGroup.add(axisLine);

    const fMarkers = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 16), LabKit3D.matBrass());
      m.position.y = Y + 0.38;
      rootGroup.add(m);
      fMarkers.push(m);
    }

    const lensStand = new THREE.Group();
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 1.0), LabKit3D.matDarkAnodized());
    standBase.position.y = Y + 0.34;
    standBase.castShadow = true;
    lensStand.add(standBase);
    // Brass locking thumbscrew on lens carriage
    const thumbL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 16), LabKit3D.matBrass());
    thumbL.rotation.x = Math.PI / 2;
    thumbL.position.set(0, Y + 0.34, 0.56);
    lensStand.add(thumbL);
    // Stainless steel vertical pillar
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.65, 16), LabKit3D.matChrome());
    pillar.position.y = Y + 0.72;
    lensStand.add(pillar);
    // Precision brushed steel lens ring + top brass screw (matches optics.jpg & reference 6!)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.072, 18, 56), LabKit3D.matChrome());
    rim.rotation.y = Math.PI / 2;
    rim.position.y = AX_Y;
    lensStand.add(rim);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 16), LabKit3D.matBrass());
    topCap.position.y = AX_Y + 1.24;
    lensStand.add(topCap);
    // High-clarity MeshPhysicalMaterial biconvex optical glass lens!
    const glassLens = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 36, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0xc2f2ff,
        transparent: true,
        opacity: 0.36,
        roughness: 0.03,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        reflectivity: 1.0
      })
    );
    glassLens.scale.set(0.22, 1, 1);
    glassLens.position.y = AX_Y;
    lensStand.add(glassLens);
    rootGroup.add(lensStand);

    function makeCandleMesh(isVirtual = false) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.13, 0.85, 18),
        new THREE.MeshStandardMaterial({ color: 0xfff3d6, transparent: isVirtual, opacity: isVirtual ? 0.45 : 1, roughness: 0.48 })
      );
      body.position.y = 0.425;
      body.castShadow = !isVirtual;
      g.add(body);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.32, 14),
        new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: isVirtual, opacity: isVirtual ? 0.55 : 0.95 })
      );
      flame.position.y = 1.02;
      g.add(flame);
      const innerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.05, 0.18, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff8cc, transparent: isVirtual, opacity: isVirtual ? 0.5 : 1 })
      );
      innerFlame.position.y = 0.96;
      g.add(innerFlame);
      return { group: g, flame };
    }

    const objCarriage = new THREE.Group();
    objCarriage.userData = { action: 'drag-candle' };
    const objFoot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.96), LabKit3D.matDarkAnodized());
    objFoot.position.y = Y + 0.34;
    objCarriage.add(objFoot);
    const objPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.1, 16), LabKit3D.matChrome());
    objPillar.position.y = Y + 1.02;
    objCarriage.add(objPillar);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.16, 20), LabKit3D.matBrass());
    cup.position.y = AX_Y - 0.08;
    objCarriage.add(cup);
    const objCandle = makeCandleMesh(false);
    objCandle.group.position.y = AX_Y - 0.05;
    objCarriage.add(objCandle.group);
    const candleHit = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 10), new THREE.MeshBasicMaterial({ visible: false }));
    candleHit.position.y = AX_Y + 0.4;
    objCarriage.add(candleHit);
    clickables.push(objCarriage);
    const candleLight = new THREE.PointLight(0xffaa33, 2.0, 5.5);
    candleLight.position.set(0, AX_Y + 1.0, 0.3);
    objCarriage.add(candleLight);
    rootGroup.add(objCarriage);

    const screenGrp = new THREE.Group();
    const scFoot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.95), new THREE.MeshStandardMaterial({ color: 0x24303e }));
    scFoot.position.y = Y + 0.32;
    screenGrp.add(scFoot);
    const scTex = LabKit3D.makeCanvasTex(null, 256, 256, () => {});
    const scPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.3, 1.8),
      [
        new THREE.MeshStandardMaterial({ color: 0x435466 }),
        new THREE.MeshBasicMaterial({ map: scTex.tex }),
        new THREE.MeshStandardMaterial({ color: 0x435466 }),
        new THREE.MeshStandardMaterial({ color: 0x435466 }),
        new THREE.MeshStandardMaterial({ color: 0x435466 }),
        new THREE.MeshStandardMaterial({ color: 0x435466 })
      ]
    );
    scPlate.position.y = AX_Y;
    scPlate.castShadow = true;
    screenGrp.add(scPlate);
    rootGroup.add(screenGrp);

    const virtCandle = makeCandleMesh(true);
    virtCandle.group.position.y = AX_Y - 0.05;
    virtCandle.group.visible = false;
    rootGroup.add(virtCandle.group);

    const raysGroup = new THREE.Group();
    rootGroup.add(raysGroup);

    addLabel(1, '蜡烛（物体）', new THREE.Vector3(-3.0, AX_Y + 1.35, 0));
    addLabel(2, '焦点 F 刻度', new THREE.Vector3(-1.0, Y + 0.8, 0.5));
    addLabel(3, '凸透镜（光心 O）', new THREE.Vector3(0, AX_Y + 1.3, 0));
    addLabel(4, '光屏与成像', new THREE.Vector3(2.2, AX_Y + 1.35, 0));
    rebuildLabelDOM();

    expObjects = { AX_Y, Y, fMarkers, glassLens, objCarriage, objCandle, screenGrp, scTex, virtCandle, raysGroup };
  }

  function updateLens3D(lensState) {
    if (currentExp !== 'lens' || !expObjects.objCarriage) return;
    const { AX_Y, fMarkers, glassLens, objCarriage, screenGrp, scTex, virtCandle, raysGroup } = expObjects;
    const S = 0.0105;
    const u = lensState.u * S;
    const f = lensState.f * S;
    const objH = 1.12;

    objCarriage.position.x = -u;
    [-2, -1, 1, 2].forEach((k, i) => { fMarkers[i].position.x = k * f; });
    glassLens.scale.x = 0.16 + ((150 - lensState.f) / 90) * 0.14;
    if (labelAnchors[0]) labelAnchors[0].pos.set(-u, AX_Y + 1.35, 0);
    if (labelAnchors[1]) labelAnchors[1].pos.set(-f, expObjects.Y + 0.75, 0.45);

    const isEqF = Math.abs(lensState.u - lensState.f) < 1;
    let v = null, m = null;
    if (!isEqF) { v = (u * f) / (u - f); m = -v / u; }
    const isReal = v !== null && v > 0;

    if (lensState.screen && isReal && v < 5.3) {
      screenGrp.visible = true;
      screenGrp.position.x = v;
      if (labelAnchors[3]) labelAnchors[3].pos.set(v, AX_Y + 1.35, 0);
      const { ctx, canvas, tex } = scTex;
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#f8f9fb';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ccd6e0';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      const scale = Math.min(2.2, Math.abs(m));
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(scale, -scale);
      ctx.fillStyle = '#e8d8b5';
      ctx.fillRect(-10, -45, 20, 45);
      const grad = ctx.createRadialGradient(0, -65, 2, 0, -65, 28);
      grad.addColorStop(0, '#fff7cc');
      grad.addColorStop(0.5, '#ffa733');
      grad.addColorStop(1, 'rgba(255,100,30,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -65, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      tex.needsUpdate = true;
    } else {
      screenGrp.visible = false;
    }

    if (!isEqF && !isReal && Math.abs(v) < 6.0) {
      virtCandle.group.visible = true;
      virtCandle.group.position.x = v;
      const sc = Math.min(2.6, Math.abs(m));
      virtCandle.group.scale.set(sc, sc, sc);
      if (labelAnchors[3]) labelAnchors[3].pos.set(v, AX_Y + 1.35 * sc, 0);
    } else {
      virtCandle.group.visible = false;
    }

    expObjects.lastLensU = lensState.u;
    while (raysGroup.children.length) raysGroup.remove(raysGroup.children[0]);
    if (lensState.rays) {
      const topY = AX_Y + objH;
      const addRay = (pts, color, dashed = false) => {
        if (dashed) {
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color, dashSize: 0.16, gapSize: 0.12, transparent: true, opacity: 0.72 }));
          line.computeLineDistances();
          raysGroup.add(line);
          return;
        }
        // Luminous 3D cylindrical light beams (matching reference image 6!)
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dir = new THREE.Vector3().subVectors(b, a);
          const len = dir.length();
          if (len < 0.02) continue;
          const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.022, len, 8),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })
          );
          beam.position.copy(a).addScaledVector(dir, 0.5);
          beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
          raysGroup.add(beam);
        }
      };
      const endX = isReal && v < 5.2 ? v : 5.2;
      addRay([new THREE.Vector3(-u, topY, 0), new THREE.Vector3(0, topY, 0), new THREE.Vector3(endX, topY - (endX / f) * objH, 0)], 0xffbe55);
      addRay([new THREE.Vector3(-u, topY, 0), new THREE.Vector3(endX, topY - ((endX + u) / u) * objH, 0)], 0x4de1ff);
      if (!isEqF) {
        const y3Lens = AX_Y + m * objH;
        if (Math.abs(y3Lens - AX_Y) < 2.6) {
          addRay([new THREE.Vector3(-u, topY, 0), new THREE.Vector3(0, y3Lens, 0), new THREE.Vector3(endX, y3Lens, 0)], 0xff7eb3);
        }
        if (!isReal && Math.abs(v) < 6.0) {
          const imgTopY = AX_Y + m * objH;
          addRay([new THREE.Vector3(0, topY, 0), new THREE.Vector3(v, imgTopY, 0)], 0xffbe55, true);
          addRay([new THREE.Vector3(-u, topY, 0), new THREE.Vector3(v, imgTopY, 0)], 0x4de1ff, true);
        }
      }
    }
  }

  /* ==================== OPEN / CLOSE POP-UP ==================== */
  function openExperiment(expId, preset, initialState) {
    currentExp = expId;
    isActive = true;
    onFoldComplete = null;
    viewMode = 'real';
    setDarkroom(false);
    timeScale = 1.0;
    resize();

    if (expId === 'ohm') {
      buildOhmScene();
      updateOhm3D(initialState, PhysicsCore.solveOhm(initialState));
    } else if (expId === 'circuit') {
      buildCircuitScene(initialState.mode);
      updateCircuit3D(initialState, initialState._solved);
    } else if (expId === 'lens') {
      buildLensScene();
      updateLens3D(initialState);
    } else if (externalScenes[expId]) {
      const ctx = getContext();
      externalScenes[expId].build(ctx, initialState);
      externalScenes[expId].update(ctx, initialState);
    }

    if (preset) {
      // Start camera slightly wider so it glides smoothly in to hero focus!
      setCameraPreset([preset.pos[0], preset.pos[1] + 2.4, preset.pos[2] + 3.2], preset.target);
      orbit.theta = orbit.targetTheta;
      orbit.phi = orbit.targetPhi;
      orbit.radius = orbit.targetRadius;
      orbit.lookAt.copy(orbit.targetLookAt);
      setTimeout(() => setCameraPreset(preset.pos, preset.target), 80);
    }

    popProgress = 0.02;
    popTarget = 1;
  }

  function closeExperiment(callback) {
    popTarget = 0;
    onFoldComplete = () => {
      isActive = false;
      clearScene();
      if (callback) callback();
    };
  }

  function updateLabelsProjection() {
    if (!showLabels || !isActive || popProgress < 0.78) {
      labelAnchors.forEach((a) => { if (a.el) a.el.style.opacity = '0'; });
      return;
    }
    const w = container.clientWidth;
    const h = container.clientHeight;
    const v = new THREE.Vector3();
    labelAnchors.forEach((a) => {
      if (!a.el) return;
      v.copy(a.pos).applyMatrix4(rootGroup.matrixWorld);
      v.project(camera);
      if (v.z > 1) { a.el.style.opacity = '0'; return; }
      a.el.style.left = (v.x * 0.5 + 0.5) * w + 'px';
      a.el.style.top = (-v.y * 0.5 + 0.5) * h + 'px';
      a.el.style.opacity = '1';
    });
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const dt = rawDt * timeScale;

    if (!isActive && popProgress <= 0.001) return;

    const speed = popTarget === 1 ? 3.8 : 5.2;
    popProgress += (popTarget - popProgress) * Math.min(1, rawDt * speed);
    if (popTarget === 0 && popProgress < 0.03) {
      popProgress = 0;
      if (onFoldComplete) { const cb = onFoldComplete; onFoldComplete = null; cb(); }
      return;
    }

    const ease = Math.max(0.01, popProgress);
    rootGroup.scale.set(0.8 + 0.2 * ease, ease, 0.8 + 0.2 * ease);
    rootGroup.rotation.x = (1 - ease) * 0.42;
    rootGroup.position.y = (1 - ease) * -0.95;

    orbit.theta += (orbit.targetTheta - orbit.theta) * 0.2;
    orbit.phi += (orbit.targetPhi - orbit.phi) * 0.2;
    orbit.radius += (orbit.targetRadius - orbit.radius) * 0.22;
    orbit.lookAt.lerp(orbit.targetLookAt, 0.2);

    camera.position.set(
      orbit.lookAt.x + orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta),
      orbit.lookAt.y + orbit.radius * Math.cos(orbit.phi),
      orbit.lookAt.z + orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta)
    );
    camera.lookAt(orbit.lookAt);

    if (currentExp === 'ohm' && expObjects.sw) {
      expObjects.sw.pivot.rotation.z += (expObjects.sw.targetAngle - expObjects.sw.pivot.rotation.z) * 0.2;
      const I = expObjects.state.I || 0;
      const isMicro = viewMode === 'micro';
      expObjects.flow.dots.forEach((d) => {
        d.mesh.visible = I > 0.005;
        d.mesh.scale.setScalar(isMicro ? 1.25 : 0.82);
        if (I > 0.005) {
          d.t = (d.t + dt * Math.min(0.65, I * 0.16)) % 1;
          expObjects.flow.curve.getPointAt(d.t, d.mesh.position);
        }
      });
      // Animate atomic thermal lattice vibration in Microscopic view!
      if (isMicro && expObjects.resistor.atoms) {
        const amp = 0.012 + (expObjects.state.heatNorm || 0) * 0.055;
        const freq = 0.008 + (expObjects.state.heatNorm || 0) * 0.025;
        expObjects.resistor.atoms.forEach((a) => {
          const ph = a.userData.phase;
          a.position.x = a.userData.bx + Math.sin(now * freq + ph) * amp;
          a.position.y = a.userData.by + Math.cos(now * freq * 1.3 + ph) * amp;
        });
      }
    }

    if (currentExp === 'circuit' && expObjects.sw) {
      expObjects.sw.pivot.rotation.z += (expObjects.sw.targetAngle - expObjects.sw.pivot.rotation.z) * 0.2;
      expObjects.bulbs.forEach((b3) => {
        const targetY = b3.on ? 0 : 0.72;
        b3.bulbHead.position.y += (targetY - b3.bulbHead.position.y) * 0.16;
      });
      if (expObjects.res) {
        expObjects.flows.forEach(({ flow, branchIdx }) => {
          const I = branchIdx === -1 ? expObjects.res.I : expObjects.res.b[branchIdx].I;
          flow.dots.forEach((d) => {
            d.mesh.visible = I > 0.005;
            if (I > 0.005) {
              d.t = (d.t + dt * Math.min(0.85, I * 0.22)) % 1;
              flow.curve.getPointAt(d.t, d.mesh.position);
            }
          });
        });
      }
    }

    if (currentExp === 'lens' && expObjects.objCandle) {
      const flicker = 1 + Math.sin(now * 0.015) * 0.07 + Math.cos(now * 0.023) * 0.05;
      expObjects.objCandle.flame.scale.set(1, flicker, 1);
    }

    if (externalScenes[currentExp] && externalScenes[currentExp].animate) {
      externalScenes[currentExp].animate(getContext(), dt, now, viewMode);
    }

    renderer.render(scene, camera);
    updateLabelsProjection();
  }

  function updateExperiment3D(expId, state) {
    if (currentExp !== expId || !externalScenes[expId]) return;
    externalScenes[expId].update(getContext(), state);
  }

  return {
    init,
    resize,
    registerScene,
    openExperiment,
    closeExperiment,
    setCameraPreset,
    setShowLabels,
    setViewMode,
    setDarkroom,
    setTimeScale,
    updateOhm3D,
    updateCircuit3D,
    updateLens3D,
    updateExperiment3D
  };
})();
