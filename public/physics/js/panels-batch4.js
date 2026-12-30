/* ==================== BATCH 4: 6 MECHANICS & THERMAL INQUIRY PANELS ==================== */
window.Batch4Panels = (function () {
  const states = {
    molecules: { tempC: 25, medium: 'water', inkDropped: true, resetNonce: 0 },
    gravity: { planet: 'earth', massKg: 2.0, tiltDeg: 0 },
    inertia: { speedMs: 16, massKg: 1200, seatbelt: true, braking: false },
    rollercoaster: { startHeightM: 8.0, massKg: 2.0, friction: 0.0, trackPos: 0.0, travelDist: 0.0, playing: false, stopReason: '' },
    lever: { F1: 4, L1: 3, F2: 6, L2: 2 },
    pulley: { mode: 'block2', loadN: 30, pulleyWeightN: 4, liftHeightCm: 15 }
  };

  function has(expId) { return !!states[expId]; }
  function getState(expId) { return states[expId]; }
  function push3D(expId) { Physics3DEngine.updateExperiment3D(expId, states[expId]); }

  function renderStep2(expId, body, toast) {
    const $ = (s) => body.querySelector(s);

    /* ---------- 1. #35 分子热运动 ---------- */
    if (expId === 'molecules') {
      const st = states.molecules;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>当前温度</small><b class="c-rose" id="roMolT"></b></div>
            <div class="readout-box"><small>热运动速率</small><b class="c-amber" id="roMolV"></b></div>
            <div class="readout-box"><small>扩散速率</small><b class="c-blue" id="roMolD"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>加热台温度 T（可拖 3D 旋钮）</span><span class="ctrl-val" id="lblMolT" style="white-space:nowrap;"></span></div>
            <input type="range" class="p-range" id="molTSl" min="0" max="100" step="5" value="${st.tempC}">
          </div>
          <div class="p-card-title"><span>🧪 切换扩散介质</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="molWat">💧 清水（液体）</button>
            <button class="chip-sm" style="flex:1" id="molGas">💨 空气（气体）</button>
          </div>
          <div class="p-card-title"><span>🌡️ 快速对比温度（点击一键切换）</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="molIceBtn">🧊 冰水 5°C</button>
            <button class="chip-sm" style="flex:1" id="molRoomBtn">🌡️ 常温 25°C</button>
            <button class="chip-sm" style="flex:1" id="molHotBtn">🔥 热水 90°C</button>
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="molDropBtn">🔴 重新滴入品红（对比扩散）</button>
          </div>
        </div>
        <div class="p-status" id="molStatus"></div>
      `;
      const sync = () => {
        if (!$('#roMolT')) return;
        const s = PhysicsCore.solveMolecules(st);
        $('#roMolT').textContent = s.tempC.toFixed(0) + '°C';
        $('#roMolV').textContent = '×' + s.speedFactor.toFixed(2);
        $('#roMolD').textContent = '×' + s.diffRate.toFixed(2);
        $('#lblMolT').textContent = `${s.tempC.toFixed(0)}°C (${s.tempK.toFixed(0)}K)`;
        $('#molTSl').value = st.tempC;
        $('#molWat').className = 'chip-sm ' + (st.medium === 'water' ? 'on' : '');
        $('#molGas').className = 'chip-sm ' + (st.medium === 'gas' ? 'on' : '');
        $('#molIceBtn').className = 'chip-sm ' + (st.tempC <= 10 ? 'on' : '');
        $('#molRoomBtn').className = 'chip-sm ' + (st.tempC > 10 && st.tempC < 65 ? 'on' : '');
        $('#molHotBtn').className = 'chip-sm ' + (st.tempC >= 65 ? 'on' : '');
        $('#molStatus').textContent = `🌡️ ${s.mediumName} · ${s.stateLabel}（温度越高，分子无规则热运动越剧烈！）`;
      };
      st._sync = sync;
      $('#molTSl').oninput = (e) => { st.tempC = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('molecules'); sync(); };
      $('#molWat').onclick = () => { st.medium = 'water'; AudioFX.playSwitch(true); push3D('molecules'); sync(); };
      $('#molGas').onclick = () => { st.medium = 'gas'; AudioFX.playSwitch(false); push3D('molecules'); sync(); };
      $('#molDropBtn').onclick = () => { st.resetNonce += 1; AudioFX.playChime(); push3D('molecules'); sync(); toast('🔴 已重新滴入一滴品红，观察扩散速度！'); };
      $('#molIceBtn').onclick = () => { st.tempC = 5; st.resetNonce += 1; AudioFX.playSwitch(false); push3D('molecules'); sync(); toast('🧊 切换至 5°C 冰水：烧杯浮起冰块，分子热运动极其缓慢！'); };
      $('#molRoomBtn').onclick = () => { st.tempC = 25; st.resetNonce += 1; AudioFX.playSwitch(true); push3D('molecules'); sync(); toast('🌡️ 切换至 25°C 常温水：分子中等速度扩散！'); };
      $('#molHotBtn').onclick = () => { st.tempC = 90; st.resetNonce += 1; AudioFX.playSwitch(true); push3D('molecules'); sync(); toast('🔥 切换至 90°C 热水：蒸汽升腾，分子剧烈热运动、瞬间扩散！'); };
      sync();
      return;
    }

    /* ---------- 2. #53 重力 ---------- */
    if (expId === 'gravity') {
      const st = states.gravity;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>物体质量 m</small><b class="c-blue" id="roGrM"></b></div>
            <div class="readout-box"><small>重力常量 g</small><b class="c-amber" id="roGrG0"></b></div>
            <div class="readout-box"><small>所受重力 G</small><b class="c-rose" id="roGrG"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>🪐 切换星球环境（质量 m 不变，重力 G 变！）</span></div>
          <div class="p-btn-row" style="margin-bottom:6px;">
            <button class="chip-sm" style="flex:1" id="grEarth">🌍 地球</button>
            <button class="chip-sm" style="flex:1" id="grMoon">🌙 月球</button>
            <button class="chip-sm" style="flex:1" id="grMars">🔴 火星</button>
          </div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="grJup">🟠 木星</button>
            <button class="chip-sm" style="flex:1" id="grSpace">🚀 空间站(失重)</button>
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>砝码质量 m（也可上下拖动 3D 砝码）</span><span class="ctrl-val" id="lblGrM"></span></div>
            <input type="range" class="p-range" id="grMSl" min="0.5" max="5.0" step="0.5" value="${st.massKg}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>倾斜重垂线底座（验证竖直向下）</span><span class="ctrl-val" id="lblGrTilt"></span></div>
            <input type="range" class="p-range" id="grTiltSl" min="-25" max="25" step="5" value="${st.tiltDeg}">
          </div>
        </div>
        <div class="p-status" id="grStatus"></div>
      `;
      const sync = () => {
        if (!$('#roGrM')) return;
        const s = PhysicsCore.solveGravity(st);
        $('#roGrM').textContent = s.massKg.toFixed(1) + ' kg';
        $('#roGrG0').textContent = s.g.toFixed(2) + ' N/kg';
        $('#roGrG').textContent = s.G.toFixed(1) + ' N';
        $('#lblGrM').textContent = s.massKg.toFixed(1) + ' kg';
        $('#lblGrTilt').textContent = (s.tiltDeg >= 0 ? '+' : '') + s.tiltDeg + '°';
        $('#grMSl').value = st.massKg;
        $('#grTiltSl').value = st.tiltDeg;
        const map = { earth: '#grEarth', moon: '#grMoon', mars: '#grMars', jupiter: '#grJup', space: '#grSpace' };
        Object.entries(map).forEach(([k, sel]) => { $(sel).className = 'chip-sm ' + (st.planet === k ? 'on' : ''); });
        $('#grStatus').textContent = `🪐 ${s.planetName}（${s.desc}）：G = ${s.massKg.toFixed(1)} × ${s.g.toFixed(2)} = ${s.G.toFixed(1)} N`;
      };
      st._sync = sync;
      [['#grEarth', 'earth'], ['#grMoon', 'moon'], ['#grMars', 'mars'], ['#grJup', 'jupiter'], ['#grSpace', 'space']].forEach(([sel, key]) => {
        $(sel).onclick = () => { st.planet = key; AudioFX.playChime(); push3D('gravity'); sync(); };
      });
      $('#grMSl').oninput = (e) => { st.massKg = parseFloat(e.target.value); AudioFX.playSlideTick(0.75 + (st.massKg / 5) * 0.6); push3D('gravity'); sync(); };
      $('#grTiltSl').oninput = (e) => { st.tiltDeg = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('gravity'); sync(); };
      sync();
      return;
    }

    /* ---------- 3. #57 惯性现象 ---------- */
    if (expId === 'inertia') {
      const st = states.inertia;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>当前车速</small><b class="c-blue" id="roInV"></b></div>
            <div class="readout-box"><small>刹车滑行</small><b class="c-amber" id="roInS"></b></div>
            <div class="readout-box"><small>乘客前倾</small><b class="c-rose" id="roInL"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>汽车初速度 v</span><span class="ctrl-val" id="lblInV"></span></div>
            <input type="range" class="p-range" id="inVSl" min="6" max="30" step="2" value="${st.speedMs}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>汽车质量 m（惯性只与质量有关）</span><span class="ctrl-val" id="lblInM"></span></div>
            <input type="range" class="p-range" id="inMSl" min="800" max="2400" step="200" value="${st.massKg}">
          </div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="inBeltBtn">🔒 安全带</button>
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="inBrakeBtn">🛑 一键急刹车</button>
            <button class="p-btn" id="inDriveBtn">🚗 恢复匀速行驶</button>
          </div>
        </div>
        <div class="p-status" id="inStatus"></div>
      `;
      const sync = () => {
        if (!$('#roInV')) return;
        const s = PhysicsCore.solveInertia(st);
        $('#roInV').textContent = Math.round(s.speedKmh) + ' km/h';
        $('#roInS').textContent = s.stopDistM.toFixed(1) + ' m';
        $('#roInL').textContent = Math.round(s.lungeDeg) + '°';
        $('#lblInV').textContent = `${s.speedMs} m/s (${Math.round(s.speedKmh)} km/h)`;
        $('#lblInM').textContent = `${s.massKg} kg`;
        $('#inVSl').value = st.speedMs;
        $('#inMSl').value = st.massKg;
        $('#inBeltBtn').className = 'chip-sm ' + (st.seatbelt ? 'on' : '');
        $('#inBeltBtn').textContent = st.seatbelt ? '🔒 已系安全带（点击可解开）' : '⚠️ 未系安全带（高危！点击系上）';
        const box = $('#inStatus');
        box.className = 'p-status ' + (st.braking && !st.seatbelt ? 'warn' : '');
        box.textContent = st.braking
          ? (st.seatbelt
            ? `✅ 急刹车！乘客上半身因惯性前倾 ${Math.round(s.lungeDeg)}°，被安全带稳稳拉住！`
            : `⚠️ 危险！未系安全带，急刹车时乘客因惯性猛烈前冲 ${Math.round(s.lungeDeg)}°，车顶木块滑出！`)
          : `🚗 车辆以 ${s.speedMs} m/s 匀速行驶，点击 3D 车身或下方按钮体验急刹车！`;
      };
      st._sync = sync;
      $('#inVSl').oninput = (e) => { st.speedMs = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('inertia'); sync(); };
      $('#inMSl').oninput = (e) => { st.massKg = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('inertia'); sync(); };
      $('#inBeltBtn').onclick = () => { st.seatbelt = !st.seatbelt; AudioFX.playSwitch(st.seatbelt); push3D('inertia'); sync(); };
      $('#inBrakeBtn').onclick = () => { st.braking = true; AudioFX.playSwitch(false); push3D('inertia'); sync(); toast('🛑 紧急制动！观察乘客与车顶木块的惯性前冲！'); };
      $('#inDriveBtn').onclick = () => { st.braking = false; AudioFX.playChime(); push3D('inertia'); sync(); };
      sync();
      return;
    }

    /* ---------- 4. #77 机械能转化 ---------- */
    if (expId === 'rollercoaster') {
      const st = states.rollercoaster;
      st._onTick = (pos, dist) => {
        st.trackPos = pos;
        st.travelDist = dist ?? pos;
        push3D('rollercoaster');
        if (st._sync) st._sync();
      };
      st._onStop = (reason) => {
        st.playing = false;
        st.stopReason = reason;
        AudioFX.playChime();
        push3D('rollercoaster');
        if (st._sync) st._sync();
        if (reason === 'finished') toast('🏁 过山车已抵达终点刹车区并停稳！（不会违背物理规律自己倒爬回起点）');
        else if (reason === 'stalled') toast('🛑 摩擦损耗过大！机械能不足以翻过第二座山峰，最终倒溜停在谷底！');
      };
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>重力势能 Ep</small><b class="c-blue" id="roRcEp"></b></div>
            <div class="readout-box"><small>动能 Ek</small><b class="c-amber" id="roRcEk"></b></div>
            <div class="readout-box"><small>小车速度 v</small><b class="c-rose" id="roRcV"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>起点高度 H₀</span><span class="ctrl-val" id="lblRcH"></span></div>
            <input type="range" class="p-range" id="rcHSl" min="4" max="10" step="0.5" value="${st.startHeightM}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>轨道摩擦系数 μ（0=机械能守恒）</span><span class="ctrl-val" id="lblRcF"></span></div>
            <input type="range" class="p-range" id="rcFSl" min="0" max="0.12" step="0.02" value="${st.friction}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>轨道位置（也可直接拖动 3D 小车）</span><span class="ctrl-val" id="lblRcP"></span></div>
            <input type="range" class="p-range" id="rcPSl" min="0" max="1" step="0.02" value="${st.trackPos}">
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="rcPlayBtn">▶ 释放运行</button>
            <button class="p-btn" id="rcResetBtn">↺ 回到起点</button>
          </div>
        </div>
        <div class="p-status" id="rcStatus"></div>
      `;
      const sync = () => {
        if (!$('#roRcEp')) return;
        const s = PhysicsCore.solveRollercoaster(st);
        $('#roRcEp').textContent = s.Ep.toFixed(0) + ' J';
        $('#roRcEk').textContent = s.Ek.toFixed(0) + ' J';
        $('#roRcV').textContent = s.vMs.toFixed(1) + ' m/s';
        $('#lblRcH').textContent = s.startHeightM.toFixed(1) + ' m';
        $('#lblRcF').textContent = s.friction.toFixed(2);
        $('#lblRcP').textContent = Math.round(s.trackPos * 100) + '%';
        $('#rcHSl').value = st.startHeightM;
        $('#rcFSl').value = st.friction;
        $('#rcPSl').value = st.trackPos;
        $('#rcPlayBtn').textContent = st.playing ? '⏸ 暂停运行' : (st.trackPos >= 0.98 || st.stopReason === 'stalled' ? '▶ 重新释放' : '▶ 释放运行');
        if (st.stopReason === 'stalled') {
          $('#rcStatus').textContent = `🛑 摩擦损耗 ${s.E_loss.toFixed(0)} J，机械能不足以翻过中坡，倒溜回谷底停下！`;
        } else if (st.stopReason === 'finished') {
          $('#rcStatus').textContent = `🏁 已冲过中坡抵达终点站！共转化为内能 ${s.E_loss.toFixed(0)} J。`;
        } else {
          $('#rcStatus').textContent = s.conserved
            ? `✅ 理想无摩擦：机械能 Ep + Ek = ${s.E_mech.toFixed(0)} J 严格守恒！低谷速度最快！`
            : `🔥 存在摩擦损耗：机械能减少，${s.E_loss.toFixed(0)} J 转化为内能（热能）！`;
        }
      };
      st._sync = sync;
      $('#rcHSl').oninput = (e) => { st.startHeightM = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('rollercoaster'); sync(); };
      $('#rcFSl').oninput = (e) => { st.friction = parseFloat(e.target.value); st.stopReason = ''; AudioFX.playKnobTick(); push3D('rollercoaster'); sync(); };
      $('#rcPSl').oninput = (e) => { st.playing = false; st.stopReason = ''; st.trackPos = parseFloat(e.target.value); st.travelDist = st.trackPos; AudioFX.playSlideTick(0.8 + st.trackPos * 0.5); push3D('rollercoaster'); sync(); };
      $('#rcPlayBtn').onclick = () => {
        if (!st.playing && (st.trackPos >= 0.98 || st.stopReason === 'stalled')) {
          st.trackPos = 0;
          st.travelDist = 0;
        }
        st.stopReason = '';
        st.playing = !st.playing;
        AudioFX.playSwitch(st.playing);
        push3D('rollercoaster');
        sync();
      };
      $('#rcResetBtn').onclick = () => { st.playing = false; st.stopReason = ''; st.trackPos = 0; st.travelDist = 0; AudioFX.playChime(); push3D('rollercoaster'); sync(); };
      sync();
      return;
    }

    /* ---------- 5. #78 杠杆平衡 ---------- */
    if (expId === 'lever') {
      const st = states.lever;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>左力矩 F₁L₁</small><b class="c-blue" id="roLvM1"></b></div>
            <div class="readout-box"><small>右力矩 F₂L₂</small><b class="c-amber" id="roLvM2"></b></div>
            <div class="readout-box"><small>平衡状态</small><b class="c-rose" id="roLvEq"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>左钩码重力 F₁（蓝色）</span><span class="ctrl-val" id="lblLvF1"></span></div>
            <input type="range" class="p-range" id="lvF1Sl" min="1" max="10" step="1" value="${st.F1}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>左力臂 L₁（也可左右拖动 3D 蓝钩码）</span><span class="ctrl-val" id="lblLvL1"></span></div>
            <input type="range" class="p-range" id="lvL1Sl" min="1" max="5" step="1" value="${st.L1}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>右钩码重力 F₂（橙色）</span><span class="ctrl-val" id="lblLvF2"></span></div>
            <input type="range" class="p-range" id="lvF2Sl" min="1" max="10" step="1" value="${st.F2}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>右力臂 L₂（也可左右拖动 3D 橙钩码）</span><span class="ctrl-val" id="lblLvL2"></span></div>
            <input type="range" class="p-range" id="lvL2Sl" min="1" max="5" step="1" value="${st.L2}">
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="lvAutoBtn">⚖️ 一键调平</button>
          </div>
        </div>
        <div class="p-status" id="lvStatus"></div>
      `;
      const sync = () => {
        if (!$('#roLvM1')) return;
        const s = PhysicsCore.solveLever(st);
        $('#roLvM1').textContent = s.M1 + ' N·格';
        $('#roLvM2').textContent = s.M2 + ' N·格';
        $('#roLvEq').textContent = s.isBalanced ? '水平平衡' : '倾斜';
        $('#lblLvF1').textContent = s.F1 + ' N';
        $('#lblLvL1').textContent = s.L1 + ' 格';
        $('#lblLvF2').textContent = s.F2 + ' N';
        $('#lblLvL2').textContent = s.L2 + ' 格';
        $('#lvF1Sl').value = st.F1;
        $('#lvL1Sl').value = st.L1;
        $('#lvF2Sl').value = st.F2;
        $('#lvL2Sl').value = st.L2;
        const box = $('#lvStatus');
        box.className = 'p-status ' + (s.isBalanced ? '' : 'warn');
        box.textContent = `${s.statusText} · ${s.leverType}`;
      };
      st._sync = sync;
      $('#lvF1Sl').oninput = (e) => { st.F1 = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('lever'); sync(); };
      $('#lvL1Sl').oninput = (e) => { st.L1 = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.8 + st.L1 * 0.1); push3D('lever'); sync(); };
      $('#lvF2Sl').oninput = (e) => { st.F2 = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('lever'); sync(); };
      $('#lvL2Sl').oninput = (e) => { st.L2 = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.8 + st.L2 * 0.1); push3D('lever'); sync(); };
      $('#lvAutoBtn').onclick = () => {
        // Find clean balanced combo keeping F1/L1
        const target = st.F1 * st.L1;
        let found = false;
        for (let l2 = 1; l2 <= 5; l2++) {
          if (target % l2 === 0 && target / l2 <= 10) { st.L2 = l2; st.F2 = target / l2; found = true; break; }
        }
        if (!found) { st.F1 = 4; st.L1 = 3; st.F2 = 6; st.L2 = 2; }
        AudioFX.playChime();
        push3D('lever');
        sync();
        toast('⚖️ 已调至水平平衡：F₁·L₁ = F₂·L₂！');
      };
      sync();
      return;
    }

    /* ---------- 6. #79 滑轮与滑轮组 ---------- */
    if (expId === 'pulley') {
      const st = states.pulley;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>拉力 F拉</small><b class="c-blue" id="roPlF"></b></div>
            <div class="readout-box"><small>承重绳段 n</small><b class="c-amber" id="roPlN"></b></div>
            <div class="readout-box"><small>绳端移动 s</small><b class="c-rose" id="roPlS"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>⚙️ 切换滑轮组装配方式</span></div>
          <div class="p-btn-row" style="margin-bottom:6px;">
            <button class="chip-sm" style="flex:1" id="plFixed">定滑轮 (n=1)</button>
            <button class="chip-sm" style="flex:1" id="plMov">动滑轮 (n=2)</button>
          </div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="plB2">滑轮组 (n=2)</button>
            <button class="chip-sm" style="flex:1" id="plB3">滑轮组 (n=3)</button>
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>提升高度 h（也可拖动 3D 红色测力计）</span><span class="ctrl-val" id="lblPlH"></span></div>
            <input type="range" class="p-range" id="plHSl" min="0" max="40" step="2" value="${st.liftHeightCm}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>重物重力 G物</span><span class="ctrl-val" id="lblPlG"></span></div>
            <input type="range" class="p-range" id="plGSl" min="10" max="60" step="5" value="${st.loadN}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>动滑轮自重 G动</span><span class="ctrl-val" id="lblPlP"></span></div>
            <input type="range" class="p-range" id="plPSl" min="0" max="12" step="2" value="${st.pulleyWeightN}">
          </div>
        </div>
        <div class="p-status" id="plStatus"></div>
      `;
      const sync = () => {
        if (!$('#roPlF')) return;
        const s = PhysicsCore.solvePulley(st);
        $('#roPlF').textContent = s.F_pull.toFixed(1) + ' N';
        $('#roPlN').textContent = s.n + ' 段';
        $('#roPlS').textContent = s.ropePullCm.toFixed(0) + ' cm';
        $('#lblPlH').textContent = s.liftHeightCm + ' cm';
        $('#lblPlG').textContent = s.loadN + ' N';
        $('#lblPlP').textContent = s.pulleyWeightN + ' N';
        $('#plHSl').value = st.liftHeightCm;
        $('#plGSl').value = st.loadN;
        $('#plPSl').value = st.pulleyWeightN;
        const mMap = { fixed: '#plFixed', movable: '#plMov', block2: '#plB2', block3: '#plB3' };
        Object.entries(mMap).forEach(([k, sel]) => { $(sel).className = 'chip-sm ' + (st.mode === k ? 'on' : ''); });
        $('#plStatus').textContent = `⚙️ ${s.modeName}（${s.desc}）：机械效率 η = ${s.efficiencyPct.toFixed(1)}%`;
      };
      st._sync = sync;
      [['#plFixed', 'fixed'], ['#plMov', 'movable'], ['#plB2', 'block2'], ['#plB3', 'block3']].forEach(([sel, key]) => {
        $(sel).onclick = () => { st.mode = key; AudioFX.playSwitch(true); push3D('pulley'); sync(); };
      });
      $('#plHSl').oninput = (e) => { st.liftHeightCm = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.75 + (st.liftHeightCm / 40) * 0.6); push3D('pulley'); sync(); };
      $('#plGSl').oninput = (e) => { st.loadN = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('pulley'); sync(); };
      $('#plPSl').oninput = (e) => { st.pulleyWeightN = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('pulley'); sync(); };
      sync();
    }
  }

  function getStep3Html(expId) {
    if (expId === 'molecules') {
      const s = PhysicsCore.solveMolecules(states.molecules);
      return `<div class="p-card"><div class="p-card-title">📐 分子热运动规律验证</div><div class="p-status" style="font-size:12px;">当前 ${s.tempC.toFixed(0)}°C（${s.tempK.toFixed(1)} K）：一切物质的分子都在不停地做无规则运动，<b>温度越高，分子热运动越剧烈</b>，扩散越快！</div></div>`;
    }
    if (expId === 'gravity') {
      const s = PhysicsCore.solveGravity(states.gravity);
      return `<div class="p-card"><div class="p-card-title">📐 重力公式验证</div><div class="formula-box" style="font-size:12.5px;">G = m × g = ${s.massKg.toFixed(1)} × ${s.g.toFixed(2)} = ${s.G.toFixed(1)} N</div><div class="p-status" style="font-size:12px;">物体质量 m 不随位置改变，但重力 G 与所处星球的 g 成正比，方向始终竖直向下。</div></div>`;
    }
    if (expId === 'inertia') {
      const s = PhysicsCore.solveInertia(states.inertia);
      return `<div class="p-card"><div class="p-card-title">📐 惯性规律验证</div><div class="p-status" style="font-size:12px;">惯性是物体保持原有运动状态的固有属性，<b>大小只与质量有关</b>（与速度无关！速度越快只是刹车滑行距离 s = v²/(2a) = ${s.stopDistM.toFixed(1)} m 更长）。</div></div>`;
    }
    if (expId === 'rollercoaster') {
      const s = PhysicsCore.solveRollercoaster(states.rollercoaster);
      return `<div class="p-card"><div class="p-card-title">📐 机械能转化与守恒验证</div><div class="formula-box" style="font-size:12.5px;">Ep(${s.Ep.toFixed(0)}J) + Ek(${s.Ek.toFixed(0)}J) + Q(${s.E_loss.toFixed(0)}J) = ${s.E0.toFixed(0)}J</div><div class="p-status" style="font-size:12px;">只有重力做功（无摩擦）时，动能与重力势能相互转化，机械能总量严格守恒！</div></div>`;
    }
    if (expId === 'lever') {
      const s = PhysicsCore.solveLever(states.lever);
      return `<div class="p-card"><div class="p-card-title">📐 杠杆平衡条件验证</div><div class="formula-box" style="font-size:12.5px;">F₁·L₁ = ${s.F1}×${s.L1} = ${s.M1} &nbsp;|&nbsp; F₂·L₂ = ${s.F2}×${s.L2} = ${s.M2}</div><div class="p-status" style="font-size:12px;">${s.statusText}（${s.leverType}）</div></div>`;
    }
    if (expId === 'pulley') {
      const s = PhysicsCore.solvePulley(states.pulley);
      return `<div class="p-card"><div class="p-card-title">📐 滑轮组省力与功守恒验证</div><div class="formula-box" style="font-size:12.5px;">F = (${s.loadN} + ${s.pulleyWeightN}) / ${s.n} = ${s.F_pull.toFixed(1)} N &nbsp;|&nbsp; s = ${s.n}h = ${s.ropePullCm} cm</div><div class="p-status" style="font-size:12px;">W有用 = ${s.W_useful.toFixed(2)} J，W总 = ${s.W_total.toFixed(2)} J，机械效率 η = ${s.efficiencyPct.toFixed(1)}%。</div></div>`;
    }
    return '';
  }

  function handle3D(expId, action, val, body, toast) {
    if (expId === 'molecules') {
      const st = states.molecules;
      if (action === 'drop-ink') {
        st.resetNonce += 1;
        AudioFX.playChime();
        push3D('molecules');
        if (st._sync) st._sync();
        toast('🔴 已滴入品红液滴，观察不同温度下的分子扩散！');
      } else if (action === 'drag-temp' && val) {
        const nextT = Math.max(0, Math.min(100, Math.round((val.startVal + val.dx * 0.45) / 5) * 5));
        if (nextT !== st.tempC) {
          st.tempC = nextT;
          AudioFX.playKnobTick();
          push3D('molecules');
          if (st._sync) st._sync();
        }
      }
    } else if (expId === 'gravity' && action === 'drag-mass' && val) {
      const st = states.gravity;
      const nextM = Math.max(0.5, Math.min(5.0, Math.round((val.startVal + val.dy * 0.02) * 2) / 2));
      if (nextM !== st.massKg) {
        st.massKg = nextM;
        AudioFX.playSlideTick(0.75 + (nextM / 5) * 0.6);
        push3D('gravity');
        if (st._sync) st._sync();
      }
    } else if (expId === 'inertia') {
      const st = states.inertia;
      if (action === 'toggle-seatbelt') {
        st.seatbelt = !st.seatbelt;
        AudioFX.playSwitch(st.seatbelt);
        push3D('inertia');
        if (st._sync) st._sync();
        toast(st.seatbelt ? '🔒 已系上安全带！' : '⚠️ 已解开安全带，急刹车非常危险！');
      } else if (action === 'trigger-brake') {
        st.braking = !st.braking;
        AudioFX.playSwitch(!st.braking);
        push3D('inertia');
        if (st._sync) st._sync();
        toast(st.braking ? '🛑 急刹车！观察乘客与车顶木块的惯性现象！' : '🚗 已恢复匀速行驶');
      }
    } else if (expId === 'rollercoaster' && action === 'drag-cart' && val) {
      const st = states.rollercoaster;
      st.playing = false;
      st.stopReason = '';
      const nextP = Math.max(0, Math.min(1, Math.round((val.startVal + val.dx * 0.003) * 50) / 50));
      if (nextP !== st.trackPos) {
        st.trackPos = nextP;
        st.travelDist = nextP;
        AudioFX.playSlideTick(0.8 + nextP * 0.5);
        push3D('rollercoaster');
        if (st._sync) st._sync();
      }
    } else if (expId === 'lever' && (action === 'drag-l1' || action === 'drag-l2') && val) {
      const st = states.lever;
      if (action === 'drag-l1') {
        const nextL1 = Math.max(1, Math.min(5, Math.round(val.startVal - val.dx * 0.025)));
        if (nextL1 !== st.L1) {
          st.L1 = nextL1;
          AudioFX.playSlideTick(0.8 + nextL1 * 0.1);
          push3D('lever');
          if (st._sync) st._sync();
        }
      } else {
        const nextL2 = Math.max(1, Math.min(5, Math.round(val.startVal + val.dx * 0.025)));
        if (nextL2 !== st.L2) {
          st.L2 = nextL2;
          AudioFX.playSlideTick(0.8 + nextL2 * 0.1);
          push3D('lever');
          if (st._sync) st._sync();
        }
      }
    } else if (expId === 'pulley' && action === 'drag-rope' && val) {
      const st = states.pulley;
      const dirSign = (st.mode === 'movable' || st.mode === 'block3') ? -1 : 1;
      const nextH = Math.max(0, Math.min(40, Math.round((val.startVal + val.dy * dirSign * 0.22) / 2) * 2));
      if (nextH !== st.liftHeightCm) {
        st.liftHeightCm = nextH;
        AudioFX.playSlideTick(0.75 + (nextH / 40) * 0.6);
        push3D('pulley');
        if (st._sync) st._sync();
      }
    }
  }

  return { has, getState, renderStep2, getStep3Html, handle3D };
})();
