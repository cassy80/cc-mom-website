/* ==================== PURE PHYSICS COMPUTATION & VERIFICATION LAYER ==================== */
/* Strictly separated from visual rendering so all meters, rays, and charts derive from physics */
window.PhysicsCore = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Ohm's Law Solver (Ideal DC Source, Ideal Ammeter R_A=0, Ideal Voltmeter R_V=∞)
   * Explicitly distinguishes:
   *   - U_source: power supply voltage (V)
   *   - U_resistor: voltage drop across the tested resistor (0 V when circuit is open!)
   *   - V_meter: reading of voltmeter depending on wiring ('resistor' vs 'source')
   */
  function solveOhm(state) {
    const U_source = clamp(Number(state.U) || 0, 0, 12);
    const R = clamp(Number(state.R) || 10, 2, 40);
    const closed = !!state.closed;
    const vMode = state.vMode === 'source' ? 'source' : 'resistor';

    const I = closed ? U_source / R : 0;
    const U_resistor = closed ? I * R : 0;
    const V_meter = vMode === 'source' ? U_source : U_resistor;
    const P = U_resistor * I; // Joule heating power P = I^2 * R (W)
    const heatNorm = clamp(P / 24, 0, 1);

    return {
      U_source,
      R,
      closed,
      vMode,
      I,
      U_resistor,
      V_meter,
      P,
      heatNorm,
      assumptions: '理想直流电源（内阻 r=0）、理想电流表（内阻=0）、理想电压表（内阻=∞）、定值电阻阻值不随温度显著变化'
    };
  }

  /**
   * Control-Variable Law Discovery Detector for Ohm's Law records
   */
  function analyzeOhmRecords(records) {
    const byR = {};
    const byU = {};
    records.forEach((r) => {
      if (r.U <= 0) return;
      (byR[r.R] = byR[r.R] || new Set()).add(r.U.toFixed(1));
      (byU[r.U.toFixed(1)] = byU[r.U.toFixed(1)] || new Set()).add(r.R);
    });
    const propEntry = Object.entries(byR).find(([, s]) => s.size >= 3);
    const invEntry = Object.entries(byU).find(([, s]) => s.size >= 3);
    return {
      foundProportional: !!propEntry,
      propR: propEntry ? Number(propEntry[0]) : null,
      foundInverse: !!invEntry,
      invU: invEntry ? Number(invEntry[0]) : null,
      badgeUnlocked: !!(propEntry && invEntry)
    };
  }

  /**
   * Series / Parallel Circuit Solver with safe finite short-circuit protection
   */
  function solveCircuit(cir) {
    const b = cir.bulbs;
    const r = {
      I: 0,
      Rt: Infinity,
      broken: false,
      shortCircuit: false,
      b: b.map(() => ({ U: 0, I: 0, P: 0 }))
    };
    if (cir.mode === 'series') {
      r.Rt = b.reduce((s, x) => s + x.R, 0);
      r.broken = !b.every((x) => x.on);
      if (cir.closed && !r.broken) {
        r.I = cir.U / r.Rt;
        b.forEach((x, i) => {
          r.b[i] = { I: r.I, U: r.I * x.R, P: r.I * r.I * x.R };
        });
      }
    } else {
      let G = 0;
      b.forEach((x, i) => {
        if (!x.on) return;
        G += 1 / x.R;
        if (cir.closed) {
          const I = cir.U / x.R;
          r.b[i] = { I, U: cir.U, P: cir.U * I };
          r.I += I;
        }
      });
      r.Rt = G ? 1 / G : Infinity;
    }
    return r;
  }

  /**
   * Thin Convex Lens Equation Solver: 1/u + 1/v = 1/f
   */
  function solveLens(lens) {
    const u = Number(lens.u);
    const f = Number(lens.f);
    const isEqF = Math.abs(u - f) < 1;
    const isEq2F = Math.abs(u - 2 * f) < 1;
    let code = 'far';
    if (isEqF) code = 'eqf';
    else if (u < f) code = 'inf';
    else if (isEq2F) code = 'eq2f';
    else if (u < 2 * f) code = 'mid';

    const map = {
      far: { range: 'u > 2f', props: '倒立 · 缩小 · 实像', app: '📷 照相机 / 人眼' },
      eq2f: { range: 'u = 2f', props: '倒立 · 等大 · 实像', app: '🎯 测量焦距' },
      mid: { range: 'f < u < 2f', props: '倒立 · 放大 · 实像', app: '📽️ 投影仪 / 幻灯机' },
      eqf: { range: 'u = f', props: '平行射出 · 不成像', app: '✨ 获得平行光' },
      inf: { range: 'u < f', props: '正立 · 放大 · 虚像', app: '🔍 放大镜' }
    };
    const v = isEqF ? null : (u * f) / (u - f);
    const m = isEqF ? null : -v / u;
    return { code, ...map[code], v, m, isReal: v !== null && v > 0 };
  }

  /**
   * 4. Sliding Rheostat Solver (#89 滑动变阻器)
   * wiring: 'valid' (一上一下), 'top' (同上=0Ω), 'bottom' (同下=Rmax)
   */
  function solveRheostat(st) {
    const U = clamp(Number(st.U) || 6, 0, 12);
    const Rmax = clamp(Number(st.Rmax) || 20, 10, 50);
    const Rbulb = clamp(Number(st.Rbulb) || 10, 4, 20);
    const pos = clamp(Number(st.pos), 0, 1); // 0 = left (A), 1 = right (B)
    const closed = !!st.closed;
    const wiring = st.wiring || 'valid'; // 'valid' | 'top' | 'bottom'

    let R_eff = 0;
    if (wiring === 'valid') R_eff = pos * Rmax;
    else if (wiring === 'top') R_eff = 0;
    else R_eff = Rmax;

    const R_total = R_eff + Rbulb;
    const I = closed ? U / R_total : 0;
    const U_bulb = I * Rbulb;
    const U_rheo = I * R_eff;
    const P_bulb = U_bulb * I;
    return { U, Rmax, Rbulb, pos, closed, wiring, R_eff, R_total, I, U_bulb, U_rheo, P_bulb };
  }

  /**
   * 5. Magnetic Field Solver (#94 磁场与磁极)
   * Computes exact 2D/3D dipole magnetic field vector at (x, z)
   */
  function solveMagnetField(st) {
    const mode = st.mode || 'bar'; // 'bar' | 'horseshoe' | 'pair'
    const pairMode = st.pairMode || 'attract'; // 'attract' (N-S) | 'repel' (N-N)
    const dist = clamp(Number(st.dist) || 2.8, 1.2, 4.8);
    const cx = clamp(Number(st.compassX) || 0, -3.6, 3.6);
    const cz = clamp(Number(st.compassZ) || 1.8, -2.5, 2.5);
    const magX = clamp(Number(st.magX) || 0, -2.5, 2.5);
    const magZ = clamp(Number(st.magZ) || 0, -1.5, 1.5);

    // Local poles (relative to magnet center) for rigid field-line translation + world poles for compass & iron filings
    const localPoles = [];
    if (mode === 'bar') {
      localPoles.push({ x: -1.45, z: 0, q: 1 }, { x: 1.45, z: 0, q: -1 });
    } else if (mode === 'horseshoe') {
      localPoles.push({ x: -0.95, z: 0.9, q: 1 }, { x: 0.95, z: 0.9, q: -1 });
    } else {
      const half = dist / 2;
      // Left magnet: S at left, N at right (facing center)
      localPoles.push({ x: -half - 1.6, z: 0, q: -1 }, { x: -half, z: 0, q: 1 });
      // Right magnet: S facing center if attract, N facing center if repel
      if (pairMode === 'attract') {
        localPoles.push({ x: half, z: 0, q: -1 }, { x: half + 1.6, z: 0, q: 1 });
      } else {
        localPoles.push({ x: half, z: 0, q: 1 }, { x: half + 1.6, z: 0, q: -1 });
      }
    }
    const poles = localPoles.map((p) => ({ x: p.x + magX, z: p.z + magZ, q: p.q }));

    let bx = 0, bz = 0;
    poles.forEach((p) => {
      const dx = cx - p.x;
      const dz = cz - p.z;
      const r2 = dx * dx + dz * dz + 0.18;
      const r3 = Math.pow(r2, 1.5);
      bx += (p.q * dx) / r3;
      bz += (p.q * dz) / r3;
    });
    const Bmag = Math.hypot(bx, bz);
    const angle = Math.atan2(bz, bx); // radians in XZ plane
    const pairForce = mode === 'pair' ? (pairMode === 'attract' ? -1 : 1) * (12 / (dist * dist)) : 0;
    return { mode, pairMode, dist, cx, cz, magX, magZ, bx, bz, Bmag, angle, pairForce, poles, localPoles };
  }

  /**
   * 6. Oersted & Solenoid Solver (#95 电流的磁效应)
   */
  function solveOersted(st) {
    const mode = st.mode || 'oersted'; // 'oersted' | 'solenoid'
    const closed = !!st.closed;
    const dir = st.dir === -1 ? -1 : 1; // +1 forward, -1 reverse
    const I = closed ? clamp(Number(st.I) || 2.0, 0.5, 4.0) : 0;
    const turns = clamp(Number(st.turns) || 10, 6, 16);

    // Compass deflection in Oersted experiment: tan(theta) = B_wire / B_earth
    const B_earth = 0.8;
    const B_wire = I * 1.15 * dir;
    const deflectRad = Math.atan2(B_wire, B_earth);
    const deflectDeg = (deflectRad * 180) / Math.PI;

    // Solenoid poles by right-hand screw rule
    const rightPole = dir === 1 ? 'N' : 'S';
    const leftPole = dir === 1 ? 'S' : 'N';
    const B_solenoid = closed ? (I * turns) / 10 : 0;

    return { mode, closed, dir, I, turns, deflectRad, deflectDeg, leftPole, rightPole, B_solenoid };
  }

  /**
   * 7. Electromagnet & Relay Solver (#96 电磁铁与继电器)
   */
  function solveElectromagnet(st) {
    const mode = st.mode || 'crane'; // 'crane' | 'relay'
    const closed = !!st.closed;
    const I = closed ? clamp(Number(st.I) || 2.0, 0.5, 3.0) : 0;
    const turns = clamp(Number(st.turns) || 60, 20, 100);
    const hasCore = !!st.hasCore;

    const coreMult = hasCore ? 1.0 : 0.22;
    const strength = closed ? clamp((I / 3.0) * (turns / 100) * coreMult * 1.35, 0, 1) : 0;
    const nailsLifted = closed ? Math.round(strength * 12) : 0;
    const relayClosed = closed && strength >= 0.28;

    return { mode, closed, I, turns, hasCore, strength, nailsLifted, relayClosed };
  }

  /**
   * 8. DC Motor Solver (#97 电动机工作原理)
   */
  function solveMotor(st) {
    const closed = !!st.closed;
    const U = clamp(Number(st.U) || 6, 1.5, 12);
    const currentDir = st.currentDir === -1 ? -1 : 1;
    const magnetDir = st.magnetDir === -1 ? -1 : 1; // +1: N-left/S-right, -1: S-left/N-right
    const commutator = st.commutator !== false;

    const I = closed ? U / 6 : 0;
    const spinDir = currentDir * magnetDir; // Left-hand rule!
    const omega = closed ? spinDir * (1.2 + I * 2.2) : 0; // rad/s
    const rpm = Math.round(Math.abs(omega) * (60 / (2 * Math.PI)));
    const forceNorm = closed ? clamp(I / 2.0, 0, 1) : 0;

    return { closed, U, I, currentDir, magnetDir, commutator, spinDir, omega, rpm, forceNorm };
  }

  /**
   * 9. Electromagnetic Induction & Generator Solver (#98 电磁感应与发电机)
   */
  function solveGenerator(st) {
    const mode = st.mode || 'cut'; // 'cut' (切割磁感线) | 'ac' (交流发电机)
    const closed = st.closed !== false;
    const magnetDir = st.magnetDir === -1 ? -1 : 1;
    const rpm = clamp(Number(st.rpm) || 45, 0, 120);
    const playing = !!st.playing;
    const rodVx = Number(st.rodVx) || 0; // velocity cutting B lines
    const rodVy = Number(st.rodVy) || 0; // parallel to B lines (produces 0!)
    const phase = Number(st.phase) || 0;

    let emf = 0;
    let cutting = false;
    if (mode === 'cut') {
      // Only horizontal motion cuts vertical B lines!
      emf = closed ? clamp(rodVx * magnetDir * 2.4, -3, 3) : 0;
      cutting = Math.abs(rodVx) > 0.04;
    } else {
      const omega = playing ? (rpm / 60) * 2 * Math.PI : 0;
      emf = closed && playing ? clamp((rpm / 45) * 2.2 * magnetDir * Math.sin(phase), -3, 3) : 0;
      cutting = playing && rpm > 0;
    }
    const I = emf; // normalized galvanometer deflection (-3 to +3 mA)
    return { mode, closed, magnetDir, rpm, playing, rodVx, rodVy, phase, emf, I, cutting };
  }

  /**
   * 10. Vacuum Sound Propagation Solver (#10 真空不能传声)
   * airPct: 100% (1 atm) down to 0% (near vacuum)
   */
  function solveVacuum(st) {
    const airPct = clamp(Number(st.airPct ?? 100), 0, 100);
    const ringing = st.ringing !== false;
    const pressureKPa = (airPct / 100) * 101.3;
    const loudness = ringing ? Math.pow(airPct / 100, 0.85) : 0; // 0..1
    const db = ringing && airPct > 0 ? Math.round(18 + loudness * 62) : 0;
    const airParticles = Math.round((airPct / 100) * 48);
    return { airPct, ringing, pressureKPa, loudness, db, airParticles };
  }

  /**
   * 11. Sonar Echo Ranging Solver (#14 回声与超声波)
   * s = 0.5 * v * t
   */
  function solveSonar(st) {
    const depth = clamp(Number(st.depth) || 600, 150, 1500); // meters
    const medium = st.medium || 'seawater'; // 'seawater' (1500m/s) | 'air' (340m/s)
    const speed = medium === 'air' ? 340 : 1500;
    const echoTime = (2 * depth) / speed; // seconds
    return { depth, medium, speed, echoTime };
  }

  /**
   * 12. Solar & Lunar Eclipse Solver (#18 日食与月食)
   * moonAngle (deg): 0° = Solar Eclipse (Sun-Moon-Earth), 180° = Lunar Eclipse (Sun-Earth-Moon)
   */
  function solveEclipse(st) {
    const angleDeg = ((Number(st.angleDeg) || 0) % 360 + 360) % 360;
    const tiltDeg = clamp(Number(st.tiltDeg) || 0, -10, 10);
    const distSolar = Math.min(angleDeg, 360 - angleDeg);
    const distLunar = Math.abs(angleDeg - 180);

    let phenomenon = '日常运行（无食相）';
    let code = 'none';
    if (distSolar < 10 && Math.abs(tiltDeg) < 3.5) {
      phenomenon = distSolar < 4.5 && Math.abs(tiltDeg) < 1.8 ? '🌑 日全食（本影落地球）' : '🌘 日偏食（半影落地球）';
      code = 'solar';
    } else if (distLunar < 12 && Math.abs(tiltDeg) < 4.0) {
      phenomenon = distLunar < 5.5 && Math.abs(tiltDeg) < 2.0 ? '🔴 月全食（月球全入地球本影）' : '🌗 月偏食（月球部分入本影）';
      code = 'lunar';
    }
    return { angleDeg, tiltDeg, phenomenon, code };
  }

  /**
   * 13. Prism Light Dispersion Solver (#24 三棱镜光的色散)
   * Exact Snell's law through an equilateral glass prism (apex A = 60°)
   */
  function solvePrism(st) {
    const incDeg = clamp(Number(st.incDeg) || 48, 25, 72);
    const apexDeg = 60;
    const A = (apexDeg * Math.PI) / 180;
    const i1 = (incDeg * Math.PI) / 180;

    // 7 visible spectrum wavelengths with realistic crown glass refractive indices (Cauchy dispersion)
    const spectrum = [
      { name: '红', hex: '#ff3b30', color: 0xff3b30, n: 1.512 },
      { name: '橙', hex: '#ff9500', color: 0xff9500, n: 1.517 },
      { name: '黄', hex: '#ffd60a', color: 0xffd60a, n: 1.522 },
      { name: '绿', hex: '#34c759', color: 0x34c759, n: 1.528 },
      { name: '青', hex: '#32ade6', color: 0x32ade6, n: 1.535 },
      { name: '蓝', hex: '#007aff', color: 0x007aff, n: 1.542 },
      { name: '紫', hex: '#af52de', color: 0xaf52de, n: 1.552 }
    ];

    const rays = spectrum.map((c) => {
      const r1 = Math.asin(clamp(Math.sin(i1) / c.n, -0.99, 0.99));
      const r2 = A - r1;
      const sinI2 = c.n * Math.sin(r2);
      const tir = sinI2 >= 0.995;
      const i2 = tir ? Math.PI / 2 : Math.asin(clamp(sinI2, -0.99, 0.99));
      const devDeg = ((i1 + i2 - A) * 180) / Math.PI;
      return { ...c, r1, r2, i2, devDeg, tir };
    });

    const spreadDeg = rays[rays.length - 1].devDeg - rays[0].devDeg;
    return { incDeg, apexDeg, rays, spreadDeg };
  }

  /**
   * 14. Eye & Vision Correction Solver (#28 眼睛与视力矫正)
   * eyeType: 'normal' | 'myopia' (近视) | 'hyperopia' (远视)
   * glasses: 'none' | 'concave' (凹透镜) | 'convex' (凸透镜)
   */
  function solveEye(st) {
    const eyeType = st.eyeType || 'myopia';
    const glasses = st.glasses || 'none';
    const objDist = clamp(Number(st.objDist) || 5.0, 2.0, 8.0);

    // Base focal error relative to retina (0 = sharp on retina, <0 = in front of retina, >0 = behind retina)
    let baseShift = 0;
    if (eyeType === 'myopia') baseShift = -0.82;
    else if (eyeType === 'hyperopia') baseShift = +0.82;

    // Corrective lens shift
    let lensShift = 0;
    if (glasses === 'concave') lensShift = +0.82;
    else if (glasses === 'convex') lensShift = -0.82;

    const focusShift = baseShift + lensShift;
    const isSharp = Math.abs(focusShift) < 0.12;
    let statusText = '清晰成像在视网膜上';
    if (focusShift < -0.12) statusText = '像成在视网膜前方（看远处模糊）';
    else if (focusShift > 0.12) statusText = '像成在视网膜后方（看近处模糊）';

    const lensThickness = eyeType === 'myopia' ? 1.28 : (eyeType === 'hyperopia' ? 0.78 : 1.0);
    return { eyeType, glasses, objDist, focusShift, isSharp, statusText, lensThickness };
  }

  /**
   * 15. Four-Stroke Internal Combustion Engine Solver (#39 四冲程内燃机)
   * cycleAngle in [0, 720) degrees = 2 crankshaft revolutions = 4 strokes!
   */
  function solveEngine(st) {
    const deg = ((Number(st.cycleAngle) || 0) % 720 + 720) % 720;
    const rad = (deg * Math.PI) / 180;
    // Piston displacement: 0 at BDC (bottom), 1 at TDC (top)
    const pistonNorm = 0.5 * (1 + Math.cos(rad));

    let strokeIdx = 0;
    let strokeName = '吸气冲程';
    let energy = '无能量转化（吸入汽油与空气混合物）';
    let intakeOpen = false;
    let exhaustOpen = false;
    let spark = false;
    let gasColor = 0x5cc8ff;

    if (deg < 180) {
      strokeIdx = 0;
      strokeName = '吸气冲程';
      energy = '进气门打开，活塞下行，吸入燃料空气混合物';
      intakeOpen = true;
      gasColor = 0x5cc8ff;
    } else if (deg < 360) {
      strokeIdx = 1;
      strokeName = '压缩冲程';
      energy = '机械能 → 内能（两气门关闭，活塞上行压缩升温）';
      gasColor = 0xffae42;
    } else if (deg < 540) {
      strokeIdx = 2;
      strokeName = '做功冲程';
      energy = '内能 → 机械能（火花塞点火，燃气膨胀推动活塞下行）';
      spark = deg >= 360 && deg < 388;
      gasColor = 0xff451a;
    } else {
      strokeIdx = 3;
      strokeName = '排气冲程';
      energy = '排气门打开，活塞上行排出废气';
      exhaustOpen = true;
      gasColor = 0x8e99a6;
    }

    return { deg, rad, pistonNorm, strokeIdx, strokeName, energy, intakeOpen, exhaustOpen, spark, gasColor };
  }

  /**
   * 16. Liquid Pressure & Side-Jet Solver (#61 液体压强)
   * p = rho * g * h (g = 10 N/kg), Torricelli jet velocity v = sqrt(2gh)
   */
  function solveLiquidPressure(st) {
    const g = 10;
    const liquids = {
      water: { name: '清水', rho: 1000, color: 0x38bdf8 },
      saltwater: { name: '浓盐水', rho: 1200, color: 0x2dd4bf },
      kerosene: { name: '煤油', rho: 800, color: 0xfbbf24 }
    };
    const liqKey = liquids[st.liquid] ? st.liquid : 'water';
    const liq = liquids[liqKey];
    const waterHeight = clamp(Number(st.waterHeight ?? 0.50), 0.20, 0.60); // meters
    const holesOpen = Array.isArray(st.holesOpen) ? st.holesOpen : [true, true, true];
    const holeHeights = [0.36, 0.23, 0.10]; // height from tank bottom (m)
    const pedestalH = 0.25; // tank elevation above bench (m)

    const holes = holeHeights.map((yBottom, idx) => {
      const open = holesOpen[idx] !== false;
      const depth = Math.max(0, waterHeight - yBottom);
      const pressurePa = liq.rho * g * depth;
      const pressureKPa = pressurePa / 1000;
      const speed = depth > 0 ? Math.sqrt(2 * g * depth) : 0;
      const fallH = yBottom + pedestalH;
      const rangeM = open && depth > 0 ? 2 * Math.sqrt(depth * fallH) : 0;
      return { idx, yBottom, depth, open, pressurePa, pressureKPa, speed, rangeM };
    });

    const bottomPressurePa = liq.rho * g * waterHeight;
    const bottomPressureKPa = bottomPressurePa / 1000;
    return { liquid: liqKey, liquidName: liq.name, rho: liq.rho, color: liq.color, waterHeight, holes, bottomPressurePa, bottomPressureKPa };
  }

  /**
   * 17. Atmospheric Pressure & Magdeburg Hemispheres Solver (#64 大气压强)
   * F_hold = (p_atm - p_in) * pi * r^2
   */
  function solveAtmPressure(st) {
    const airPct = clamp(Number(st.airPct ?? 15), 0, 100);
    const radiusCm = clamp(Number(st.radiusCm ?? 10), 6, 12);
    const pullForceN = clamp(Number(st.pullForceN ?? 1200), 0, 4800);
    const altitudeKm = clamp(Number(st.altitudeKm ?? 0), 0, 8);

    const pAtmKPa = 101.3 * Math.exp(-altitudeKm / 8.5);
    const pInKPa = pAtmKPa * (airPct / 100);
    const deltaPKPa = Math.max(0, pAtmKPa - pInKPa);
    const rM = radiusCm / 100;
    const areaM2 = Math.PI * rM * rM;
    const holdForceN = deltaPKPa * 1000 * areaM2;
    const isOpened = pullForceN >= holdForceN || deltaPKPa < 0.5;
    const horsesPerSide = Math.max(0, Math.ceil(holdForceN / 400));

    return { airPct, radiusCm, pullForceN, altitudeKm, pAtmKPa, pInKPa, deltaPKPa, areaM2, holdForceN, isOpened, horsesPerSide };
  }

  /**
   * 18. Hydraulic Press & Pascal's Principle Solver (#66 液压传动)
   * p = F1 / S1 = F2 / S2, V = S1 * h1 = S2 * h2
   */
  function solveHydraulic(st) {
    const g = 10;
    const F1 = clamp(Number(st.F1 ?? 50), 10, 200);          // N
    const S1 = clamp(Number(st.S1 ?? 10), 5, 30);            // cm^2
    const S2 = clamp(Number(st.S2 ?? 100), 40, 200);         // cm^2
    const pushDepthCm = clamp(Number(st.pushDepthCm ?? 10), 0, 20); // cm

    const ratio = S2 / S1;
    const pPa = F1 / (S1 * 1e-4);
    const pKPa = pPa / 1000;
    const F2 = F1 * ratio;
    const liftMassKg = F2 / g;
    const liftHeightCm = pushDepthCm / ratio;
    const workJ = F1 * (pushDepthCm / 100);

    return { F1, S1, S2, pushDepthCm, ratio, pPa, pKPa, F2, liftMassKg, liftHeightCm, workJ };
  }

  /**
   * 19. Fluid Pressure & Flow Speed Solver (#67 流体压强与流速)
   * Continuity: S1*v1 = S2*v2, Bernoulli: p + 0.5*rho*v^2 = const
   */
  function solveBernoulli(st) {
    const mode = st.mode === 'airfoil' ? 'airfoil' : 'venturi';
    const flowSpeed = clamp(Number(st.flowSpeed ?? 4.0), 1.0, 10.0); // m/s
    const throatRatio = clamp(Number(st.throatRatio ?? 0.50), 0.35, 0.85); // S2 / S1
    const rhoAir = 1.29; // kg/m^3

    const v1 = flowSpeed;
    const v2 = v1 / throatRatio;
    const v3 = v1;
    const p1Pa = 101300;
    const dpPa = 0.5 * rhoAir * (v2 * v2 - v1 * v1);
    const p2Pa = p1Pa - dpPa;
    const p3Pa = p1Pa;

    // Normalized piezometer water column heights (0.15..1.0)
    const colH1 = 0.92;
    const colH2 = clamp(0.92 - dpPa / 420, 0.14, 0.90);
    const colH3 = 0.89;

    // Airfoil mode: faster air over curved upper wing surface
    const vTop = v1 * (1 + 0.35 / throatRatio);
    const vBot = v1 * 0.94;
    const liftDpPa = 0.5 * rhoAir * (vTop * vTop - vBot * vBot);
    const liftForceN = liftDpPa * 0.35; // 0.35 m^2 model wing

    return { mode, flowSpeed, throatRatio, v1, v2, v3, p1Pa, p2Pa, p3Pa, dpPa, colH1, colH2, colH3, vTop, vBot, liftDpPa, liftForceN };
  }

  /**
   * 20. Archimedes' Principle Solver (#69 阿基米德原理)
   * F_buoy = rho_liq * g * V_disp = G_disp, F_pull = G - F_buoy
   */
  function solveArchimedes(st) {
    const g = 10;
    const materials = {
      iron: { name: '铁块', rho: 7900, color: 0x64748b },
      aluminum: { name: '铝块', rho: 2700, color: 0xcbd5e1 },
      stone: { name: '石块', rho: 2500, color: 0x9ca3af }
    };
    const liquids = {
      water: { name: '清水', rho: 1000, color: 0x38bdf8 },
      saltwater: { name: '浓盐水', rho: 1200, color: 0x2dd4bf },
      alcohol: { name: '酒精', rho: 800, color: 0xc084fc }
    };
    const matKey = materials[st.objMaterial] ? st.objMaterial : 'aluminum';
    const liqKey = liquids[st.liquid] ? st.liquid : 'water';
    const mat = materials[matKey];
    const liq = liquids[liqKey];

    const objVolumeCm3 = clamp(Number(st.objVolumeCm3 ?? 200), 100, 500);
    const submergedPct = clamp(Number(st.submergedPct ?? 60), 0, 100);

    const vObjM3 = objVolumeCm3 * 1e-6;
    const G = mat.rho * vObjM3 * g;
    const vDispCm3 = objVolumeCm3 * (submergedPct / 100);
    const vDispM3 = vDispCm3 * 1e-6;
    const F_buoy = liq.rho * g * vDispM3;
    const G_disp = F_buoy;
    const F_pull = Math.max(0, G - F_buoy);

    return {
      objMaterial: matKey, objName: mat.name, rhoObj: mat.rho, objColor: mat.color,
      liquid: liqKey, liquidName: liq.name, rhoLiq: liq.rho, liqColor: liq.color,
      objVolumeCm3, submergedPct, vDispCm3, G, F_buoy, G_disp, F_pull
    };
  }

  /**
   * 21. Submarine & Buoyancy Application Solver (#71 浮力的实际应用)
   * F_buoy = rho * g * V_sub (constant when submerged), G = G_hull + G_ballast
   */
  function solveSubmarine(st) {
    const g = 10;
    const liquids = {
      seawater: { name: '海水', rho: 1030, color: 0x0ea5e9 },
      freshwater: { name: '淡水', rho: 1000, color: 0x38bdf8 }
    };
    const liqKey = liquids[st.liquid] ? st.liquid : 'seawater';
    const liq = liquids[liqKey];
    const ballastPct = clamp(Number(st.ballastPct ?? 50), 0, 100);

    const V_sub = 1.0; // m^3 model submarine
    const F_buoyFull = liq.rho * g * V_sub; // 10300 N in seawater, 10000 N in freshwater
    const G_hull = 7800; // N
    const G_ballastMax = 5000; // N
    const G_ballast = (ballastPct / 100) * G_ballastMax;
    const G_total = G_hull + G_ballast;
    const F_net = F_buoyFull - G_total;

    let stateCode = 'suspended';
    let stateText = '⚖️ 悬浮（F浮 = G，停在水中任意深度）';
    let targetDepthNorm = 0.5;
    if (F_net > 150) {
      stateCode = 'floating';
      stateText = '⬆️ 上浮并漂浮（排水减重，F浮 > G）';
      targetDepthNorm = 0.08;
    } else if (F_net < -150) {
      stateCode = 'sinking';
      stateText = '⬇️ 下沉（注水增重，F浮 < G）';
      targetDepthNorm = 0.90;
    }

    return {
      liquid: liqKey, liquidName: liq.name, rhoLiq: liq.rho, liqColor: liq.color,
      ballastPct, F_buoyFull, G_hull, G_ballast, G_total, F_net, stateCode, stateText, targetDepthNorm
    };
  }

  /**
   * 22. Molecular Thermal Motion & Diffusion Solver (#35 分子热运动)
   * Higher temperature -> higher average kinetic energy & faster diffusion
   */
  function solveMolecules(st) {
    const tempC = clamp(Number(st.tempC ?? 25), 0, 100);
    const medium = st.medium === 'gas' ? 'gas' : 'water';
    const inkDropped = st.inkDropped !== false;
    const tempK = tempC + 273.15;
    const baseSpeed = medium === 'gas' ? 2.4 : 1.0;
    const speedFactor = baseSpeed * Math.sqrt(tempK / 293.15) * (1 + (tempC / 100) * 1.15);
    // Relative diffusion rate (1.0 at 20°C water)
    const diffRate = medium === 'gas'
      ? 3.8 * Math.pow(tempK / 293.15, 1.5)
      : 0.45 + 2.6 * Math.pow(tempC / 100, 1.35);
    const kineticRel = tempK / 273.15;
    let stateLabel = '低温缓慢扩散';
    if (tempC >= 70) stateLabel = '高温剧烈热运动 · 极速扩散';
    else if (tempC >= 35) stateLabel = '中温活跃扩散';
    return {
      tempC, tempK, medium, mediumName: medium === 'gas' ? '空气（气体扩散）' : '清水（液体扩散）',
      inkDropped, speedFactor, diffRate, kineticRel, stateLabel
    };
  }

  /**
   * 23. Gravity & Planetary g Solver (#53 重力)
   * G = m * g
   */
  function solveGravity(st) {
    const planets = {
      earth: { name: '地球', g: 9.8, sky: 0x6ec3f4, ground: 0x4b7f52, desc: '标准重力场 g = 9.8 N/kg' },
      moon: { name: '月球', g: 1.63, sky: 0x060b16, ground: 0x7c828c, desc: '约地球的 1/6，宇航员轻盈漫步' },
      mars: { name: '火星', g: 3.72, sky: 0x9b4d34, ground: 0xa64e32, desc: '约地球的 38%，红色荒漠' },
      jupiter: { name: '木星', g: 24.8, sky: 0x8f6038, ground: 0xb88652, desc: '约地球的 2.5 倍，超强重力' },
      space: { name: '空间站（失重）', g: 0.0, sky: 0x030712, ground: 0x1e293b, desc: '微重力失重环境，测力计示数为 0' }
    };
    const key = planets[st.planet] ? st.planet : 'earth';
    const p = planets[key];
    const massKg = clamp(Number(st.massKg ?? 2.0), 0.5, 5.0);
    const tiltDeg = clamp(Number(st.tiltDeg ?? 0), -28, 28);
    const G = massKg * p.g;
    const maxScaleN = 130;
    const springStretchNorm = clamp(G / maxScaleN, 0, 1);
    return {
      planet: key, planetName: p.name, g: p.g, sky: p.sky, ground: p.ground, desc: p.desc,
      massKg, tiltDeg, G, springStretchNorm
    };
  }

  /**
   * 24. Inertia & Emergency Braking Solver (#57 惯性现象)
   * Stopping distance s = v^2 / (2a); inertia depends ONLY on mass
   */
  function solveInertia(st) {
    const speedMs = clamp(Number(st.speedMs ?? 15), 5, 30); // m/s (18..108 km/h)
    const massKg = clamp(Number(st.massKg ?? 1200), 800, 2400);
    const seatbelt = st.seatbelt !== false;
    const braking = !!st.braking;

    const speedKmh = speedMs * 3.6;
    const decelMs2 = 7.5; // m/s^2 emergency brake deceleration
    const stopTimeS = speedMs / decelMs2;
    const stopDistM = (speedMs * speedMs) / (2 * decelMs2);
    const momentum = massKg * speedMs;
    const passengerMass = 65;
    const inertiaForceN = passengerMass * decelMs2 * (speedMs / 15);
    const lungeDeg = braking ? (seatbelt ? Math.min(18, speedMs * 0.55) : Math.min(68, 22 + speedMs * 1.55)) : 0;

    return {
      speedMs, speedKmh, massKg, seatbelt, braking, decelMs2,
      stopTimeS, stopDistM, momentum, inertiaForceN, lungeDeg
    };
  }

  /**
   * 25. Mechanical Energy Conservation & Rollercoaster Solver (#77 机械能转化)
   * Ep = mgh, Ek = 0.5*m*v^2, E_mech = Ep + Ek = E0 - E_loss
   */
  function solveRollercoaster(st) {
    const g = 10;
    const startHeightM = clamp(Number(st.startHeightM ?? 8.0), 3.0, 10.0);
    const massKg = clamp(Number(st.massKg ?? 2.0), 1.0, 5.0);
    const friction = clamp(Number(st.friction ?? 0.0), 0.0, 0.12);
    const s = clamp(Number(st.trackPos ?? 0.0), 0.0, 1.0);

    // Smooth coaster elevation profile normalized by startHeightM
    function heightAt(u) {
      const t = clamp(u, 0, 1);
      if (t <= 0.36) {
        const k = t / 0.36;
        return 0.08 + 0.92 * (0.5 + 0.5 * Math.cos(Math.PI * k));
      } else if (t <= 0.68) {
        const k = (t - 0.36) / 0.32;
        return 0.08 + 0.58 * (0.5 - 0.5 * Math.cos(Math.PI * k));
      } else {
        const k = (t - 0.68) / 0.32;
        return 0.66 - 0.44 * (0.5 - 0.5 * Math.cos(Math.PI * k));
      }
    }

    const hM = startHeightM * heightAt(s);
    const E0 = massKg * g * startHeightM;
    const Ep = massKg * g * hM;
    const dist = Math.max(0, Number(st.travelDist ?? s));
    const E_loss = Math.min(Math.max(0, E0 - Ep), E0 * friction * dist * 5.2);
    const Ek = Math.max(0, E0 - Ep - Math.max(0, E_loss));
    const E_mech = Ep + Ek;
    const vMs = Math.sqrt((2 * Ek) / massKg);
    const conserved = friction < 0.001;

    return {
      startHeightM, massKg, friction, trackPos: s, travelDist: dist, hM,
      E0, Ep, Ek, E_loss: Math.max(0, E_loss), E_mech, vMs, conserved, heightAt
    };
  }

  /**
   * 26. Lever Equilibrium Solver (#78 杠杆平衡)
   * F1 * L1 = F2 * L2
   */
  function solveLever(st) {
    const F1 = clamp(Number(st.F1 ?? 4), 1, 10); // N (left)
    const L1 = clamp(Number(st.L1 ?? 3), 1, 5);  // grid units (10 cm each)
    const F2 = clamp(Number(st.F2 ?? 6), 1, 10); // N (right)
    const L2 = clamp(Number(st.L2 ?? 2), 1, 5);  // grid units (10 cm each)

    const M1 = F1 * L1;
    const M2 = F2 * L2;
    const diff = M2 - M1; // positive -> tilts right (clockwise)
    const isBalanced = Math.abs(diff) < 1e-6;
    const tiltRad = isBalanced ? 0 : clamp((diff / 18) * 0.38, -0.36, 0.36);

    let leverType = '等臂杠杆（L₁ = L₂）';
    if (L1 > L2) leverType = '省力杠杆（L₁ > L₂，费距离）';
    else if (L1 < L2) leverType = '费力杠杆（L₁ < L₂，省距离）';

    let statusText = '⚖️ 杠杆水平平衡！满足 F₁·L₁ = F₂·L₂';
    if (diff < -1e-6) statusText = `↙️ 左侧下沉（左力矩 ${M1} > 右力矩 ${M2}）`;
    else if (diff > 1e-6) statusText = `↘️ 右侧下沉（右力矩 ${M2} > 左力矩 ${M1}）`;

    return { F1, L1, F2, L2, M1, M2, diff, isBalanced, tiltRad, leverType, statusText };
  }

  /**
   * 27. Pulley & Pulley Block Solver (#79 滑轮与滑轮组)
   * F = (G_load + G_pulley) / n, s = n * h, eta = W_useful / W_total
   */
  function solvePulley(st) {
    const modes = {
      fixed: { name: '定滑轮（n=1）', n: 1, hasMovable: false, desc: '不省力，但可改变施力方向' },
      movable: { name: '动滑轮（n=2）', n: 2, hasMovable: true, desc: '省一半力，但费一倍距离' },
      block2: { name: '滑轮组（n=2）', n: 2, hasMovable: true, desc: '1 定 1 动，向下拉，省力且改向' },
      block3: { name: '滑轮组（n=3）', n: 3, hasMovable: true, desc: '1 定 1 动，向上拉，3 段绳承重' }
    };
    const modeKey = modes[st.mode] ? st.mode : 'block2';
    const m = modes[modeKey];
    const loadN = clamp(Number(st.loadN ?? 30), 10, 60);
    const pulleyWeightN = clamp(Number(st.pulleyWeightN ?? 4), 0, 12);
    const liftHeightCm = clamp(Number(st.liftHeightCm ?? 15), 0, 40);

    const effPulleyG = m.hasMovable ? pulleyWeightN : 0;
    const F_pull = (loadN + effPulleyG) / m.n;
    const ropePullCm = liftHeightCm * m.n;
    const W_useful = loadN * (liftHeightCm / 100);
    const W_total = F_pull * (ropePullCm / 100);
    const efficiencyPct = loadN > 0 ? (loadN / (loadN + effPulleyG)) * 100 : 100;

    return {
      mode: modeKey, modeName: m.name, n: m.n, hasMovable: m.hasMovable, desc: m.desc,
      loadN, pulleyWeightN: effPulleyG, liftHeightCm, F_pull, ropePullCm,
      W_useful, W_total, efficiencyPct
    };
  }

  /**
   * 28. Pinhole Imaging Solver (#17 小孔成像)
   * Straight-line light propagation: inverted real image, M = v / u
   */
  function solvePinhole(st) {
    const objDistCm = clamp(Number(st.objDistCm ?? 24), 10, 40);
    const screenDistCm = clamp(Number(st.screenDistCm ?? 24), 10, 40);
    const holeMm = clamp(Number(st.holeMm ?? 2), 1, 16);
    const validShapes = ['round', 'triangle', 'square'];
    const holeShape = validShapes.includes(st.holeShape) ? st.holeShape : 'round';
    const shapeNames = { round: '圆形小孔', triangle: '三角形小孔', square: '方形小孔' };

    const objHeightCm = 6.0;
    const magnification = screenDistCm / objDistCm;
    const imgHeightCm = objHeightCm * magnification;
    // Geometric blur circle diameter on screen: d_blur = d_hole * (1 + v / u)
    const blurMm = holeMm * (1 + magnification);
    // Sharpness 0..1 (crisp when holeMm <= 3, transitions to hole-shaped light spot when >= 10)
    const sharpness = clamp(1 - (blurMm - 3.5) / 22, 0.05, 1.0);
    const isLightSpot = holeMm >= 11;
    const brightness = clamp((holeMm * holeMm) / (screenDistCm * 0.45), 0.18, 1.0);

    let sizeType = '倒立、等大的实像';
    if (magnification > 1.04) sizeType = '倒立、放大的实像';
    else if (magnification < 0.96) sizeType = '倒立、缩小的实像';

    let statusText = `🕯️ ${sizeType}（像高 ${imgHeightCm.toFixed(1)} cm）：像的形状只与物体有关，与${shapeNames[holeShape]}无关！`;
    if (isLightSpot) {
      statusText = `⚠️ 孔径过大（${holeMm} mm），不再成清晰烛焰像，屏上变成与${shapeNames[holeShape]}同形的光斑！`;
    } else if (holeMm >= 6) {
      statusText = `🔎 孔径偏大（${holeMm} mm），像变亮但边缘开始模糊（弥散圆 ${blurMm.toFixed(1)} mm）。`;
    }

    return {
      objDistCm, screenDistCm, holeMm, holeShape, shapeName: shapeNames[holeShape],
      objHeightCm, magnification, imgHeightCm, blurMm, sharpness, isLightSpot,
      brightness, sizeType, statusText
    };
  }

  /**
   * 29. Law of Reflection Solver (#19 光的反射定律)
   * r = i, coplanarity tested by folding right board back by foldDeg
   */
  function solveReflection(st) {
    const incDeg = clamp(Number(st.incDeg ?? 40), 0, 80);
    const foldDeg = clamp(Number(st.foldDeg ?? 0), 0, 70);
    const showNormal = st.showNormal !== false;

    const refDeg = incDeg;
    const totalAngleDeg = incDeg + refDeg;
    const grazingDeg = 90 - incDeg;
    const visibleOnBoard = foldDeg < 3;

    let statusText = '';
    if (incDeg === 0) {
      statusText = '垂直入射：入射角 = 反射角 = 0°，反射光线沿原路返回！';
    } else if (!visibleOnBoard) {
      statusText = `📄 右侧纸板向后翻折了 ${foldDeg}°，反射光线仍留在入射平面内，纸板上不再出现光迹（验证三线共面）！`;
    } else {
      statusText = `✅ 反射角 r = 入射角 i = ${incDeg}°（夹角 ${totalAngleDeg}°，三线共面、法线居中）`;
    }

    return { incDeg, refDeg, totalAngleDeg, grazingDeg, foldDeg, showNormal, visibleOnBoard, statusText };
  }

  /**
   * 30. Plane Mirror Imaging Solver (#21 平面镜成像)
   * Virtual image: equal size, equal distance (v = u), symmetric across mirror plane
   */
  function solvePlaneMirror(st) {
    const objDistCm = clamp(Number(st.objDistCm ?? 10), 4, 20);
    const probeDistCm = clamp(Number(st.probeDistCm ?? 14), 4, 20);
    const candleHeightCm = clamp(Number(st.candleHeightCm ?? 7), 4, 10);
    const showAux = st.showAux !== false;

    const imgDistCm = objDistCm;
    const imgHeightCm = candleHeightCm;
    const objImgDistCm = objDistCm + imgDistCm;
    const diffCm = Math.abs(probeDistCm - imgDistCm);
    const isCoincident = diffCm <= 0.55;

    const statusText = isCoincident
      ? `✨ 完全重合！像距 v = 物距 u = ${objDistCm.toFixed(1)} cm，像与物等大（${imgHeightCm.toFixed(1)} cm）、对称！`
      : `🔎 拖动后方蜡烛 B 至 ${imgDistCm.toFixed(1)} cm 处（当前偏差 ${diffCm.toFixed(1)} cm），验证像物完全重合！`;

    return {
      objDistCm, imgDistCm, probeDistCm, candleHeightCm, imgHeightCm,
      objImgDistCm, diffCm, isCoincident, showAux, statusText
    };
  }

  /**
   * 31. Law of Refraction Solver (#22 光的折射)
   * Snell's Law: n1 * sin(i) = n2 * sin(r), supports air->medium & medium->air + TIR
   */
  function solveRefraction(st) {
    const media = {
      water: { name: '清水', n: 1.33, color: 0x38bdf8, tint: '#38bdf8' },
      glass: { name: '光学玻璃', n: 1.50, color: 0x34d399, tint: '#34d399' },
      diamond: { name: '金刚石', n: 2.42, color: 0xe0f2fe, tint: '#93c5fd' }
    };
    const medKey = media[st.medium] ? st.medium : 'water';
    const med = media[medKey];
    const direction = st.direction === 'med2air' ? 'med2air' : 'air2med';
    const incDeg = clamp(Number(st.incDeg ?? 40), 0, 80);

    const n1 = direction === 'air2med' ? 1.0 : med.n;
    const n2 = direction === 'air2med' ? med.n : 1.0;
    const incRad = (incDeg * Math.PI) / 180;
    const sinR = (n1 / n2) * Math.sin(incRad);
    const critDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

    let isTIR = false;
    let refDeg = 0;
    if (sinR >= 1 - 1e-6) {
      isTIR = true;
      refDeg = null;
    } else {
      refDeg = (Math.asin(sinR) * 180) / Math.PI;
    }

    // Approximate partial reflection intensity (increases at grazing angles, 1.0 on TIR)
    const reflIntensity = isTIR ? 1.0 : clamp(0.15 + 0.55 * Math.pow(incDeg / 90, 2.2), 0.15, 0.72);
    const refrIntensity = isTIR ? 0.0 : clamp(1.0 - reflIntensity * 0.45, 0.35, 0.96);

    let statusText = '';
    if (incDeg === 0) {
      statusText = '垂直入射（i = 0°）：传播方向不改变，折射角 r = 0°！';
    } else if (isTIR) {
      statusText = `⚡ 发生全反射！入射角 ${incDeg}° ≥ 临界角 ${critDeg.toFixed(1)}°，折射光消失，光全部反射回${med.name}！`;
    } else if (direction === 'air2med') {
      statusText = `🌊 空气 → ${med.name}（n=${med.n}）：折射角 ${refDeg.toFixed(1)}° < 入射角 ${incDeg}°，折射光线向法线偏折！`;
    } else {
      statusText = `💎 ${med.name} → 空气（临界角 ${critDeg.toFixed(1)}°）：折射角 ${refDeg.toFixed(1)}° > 入射角 ${incDeg}°，远离法线偏折！`;
    }

    return {
      medium: medKey, mediumName: med.name, nMed: med.n, medColor: med.color,
      direction, dirLabel: direction === 'air2med' ? `空气 → ${med.name}` : `${med.name} → 空气`,
      n1, n2, incDeg, refDeg, critDeg, isTIR, reflIntensity, refrIntensity, statusText
    };
  }

  /**
   * 32. Additive Color Mixing Solver (#25 色光的混合)
   * RGB additive mixing: R+G=Yellow, G+B=Cyan, R+B=Magenta, R+G+B=White
   */
  function solveColorMix(st) {
    const rPct = clamp(Number(st.rPct ?? 100), 0, 100);
    const gPct = clamp(Number(st.gPct ?? 100), 0, 100);
    const bPct = clamp(Number(st.bPct ?? 100), 0, 100);
    const overlapPct = clamp(Number(st.overlapPct ?? 72), 0, 100);

    const R = Math.round(rPct * 2.55);
    const G = Math.round(gPct * 2.55);
    const B = Math.round(bPct * 2.55);
    const toHex = (v) => v.toString(16).padStart(2, '0');
    const hex = `#${toHex(R)}${toHex(G)}${toHex(B)}`;

    const rOn = rPct >= 45;
    const gOn = gPct >= 45;
    const bOn = bPct >= 45;

    let mixName = '暗黑（无光）';
    if (rPct < 8 && gPct < 8 && bPct < 8) mixName = '暗黑（无光）';
    else if (rOn && gOn && bOn && Math.abs(rPct - gPct) <= 25 && Math.abs(gPct - bPct) <= 25) mixName = '纯白色（R+G+B）';
    else if (rOn && gOn && !bOn) mixName = '明亮黄色（红+绿）';
    else if (!rOn && gOn && bOn) mixName = '青色（绿+蓝）';
    else if (rOn && !gOn && bOn) mixName = '品红色（红+蓝）';
    else if (rOn && !gOn && !bOn) mixName = '纯红色（R）';
    else if (!rOn && gOn && !bOn) mixName = '纯绿色（G）';
    else if (!rOn && !gOn && bOn) mixName = '纯蓝色（B）';
    else mixName = '复合色光';

    const statusText = overlapPct < 15
      ? '🔦 三束光斑已分离，拖动「光斑重合度」滑块让三原色叠加混合！'
      : `🎨 中心叠加区域：${mixName}（RGB: ${R}, ${G}, ${B}）`;

    return { rPct, gPct, bPct, overlapPct, R, G, B, hex, mixName, statusText };
  }

  /**
   * 33. Optical Instruments Solver (#27 光学仪器原理)
   * Camera (u > 2f), Projector (f < u < 2f), Magnifier (u < f)
   * Dynamic u bounds strictly enforce each instrument's physical domain for any focalCm (8..12 cm)
   */
  function solveOpticalInstruments(st) {
    const focalCm = clamp(Number(st.focalCm ?? 10), 8, 12);
    const configs = {
      camera: {
        name: '照相机',
        minU: Math.ceil(focalCm * 2.2),
        maxU: Math.round(focalCm * 4.2),
        defU: Math.round(focalCm * 3.0),
        rule: 'u > 2f → 倒立、缩小、实像'
      },
      projector: {
        name: '投影仪',
        minU: Math.ceil(focalCm * 1.32),
        maxU: Math.floor(focalCm * 1.85),
        defU: Math.round(focalCm * 1.5),
        rule: 'f < u < 2f → 倒立、放大、实像'
      },
      magnifier: {
        name: '放大镜',
        minU: Math.max(3, Math.round(focalCm * 0.35)),
        maxU: Math.floor(focalCm * 0.78),
        defU: Math.round(focalCm * 0.6),
        rule: 'u < f → 正立、放大、虚像'
      }
    };
    const inst = configs[st.inst] ? st.inst : 'camera';
    const cfg = configs[inst];
    const objDistCm = clamp(Number(st.objDistCm ?? cfg.defU), cfg.minU, cfg.maxU);
    const cutaway = st.cutaway !== false;

    const imgDistCm = (objDistCm * focalCm) / (objDistCm - focalCm);
    const isVirtual = imgDistCm < 0;
    const absV = Math.abs(imgDistCm);
    const mag = absV / objDistCm;
    const isInverted = !isVirtual;

    let natureText = '';
    if (inst === 'camera') natureText = `倒立、缩小实像（像距 v = ${absV.toFixed(1)} cm，放大率 ${mag.toFixed(2)}×）`;
    else if (inst === 'projector') natureText = `倒立、放大实像（像距 v = ${absV.toFixed(1)} cm，放大率 ${mag.toFixed(2)}×，投影片需倒放）`;
    else natureText = `正立、放大虚像（同侧虚像距 ${absV.toFixed(1)} cm，放大率 ${mag.toFixed(2)}×）`;

    return {
      inst, instName: cfg.name, rule: cfg.rule, minU: cfg.minU, maxU: cfg.maxU,
      focalCm, objDistCm, imgDistCm, absV, mag, isVirtual, isInverted, cutaway, natureText
    };
  }

  return {
    solveOhm,
    analyzeOhmRecords,
    solveCircuit,
    solveLens,
    solveRheostat,
    solveMagnetField,
    solveOersted,
    solveElectromagnet,
    solveMotor,
    solveGenerator,
    solveVacuum,
    solveSonar,
    solveEclipse,
    solvePrism,
    solveEye,
    solveEngine,
    solveLiquidPressure,
    solveAtmPressure,
    solveHydraulic,
    solveBernoulli,
    solveArchimedes,
    solveSubmarine,
    solveMolecules,
    solveGravity,
    solveInertia,
    solveRollercoaster,
    solveLever,
    solvePulley,
    solvePinhole,
    solveReflection,
    solvePlaneMirror,
    solveRefraction,
    solveColorMix,
    solveOpticalInstruments
  };
})();
