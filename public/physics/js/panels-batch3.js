/* ==================== BATCH 3: 6 PRESSURE & BUOYANCY INQUIRY PANELS ==================== */
window.Batch3Panels = (function () {
  const states = {
    liquid_pressure: { liquid: 'water', waterHeight: 0.50, holesOpen: [true, true, true] },
    atm_pressure: { airPct: 15, radiusCm: 10, pullForceN: 1200, altitudeKm: 0 },
    hydraulic: { F1: 50, S1: 10, S2: 100, pushDepthCm: 10 },
    bernoulli: { mode: 'venturi', flowSpeed: 4.5, throatRatio: 0.50 },
    archimedes: { objMaterial: 'aluminum', liquid: 'water', objVolumeCm3: 200, submergedPct: 60 },
    submarine: { ballastPct: 50, liquid: 'seawater' }
  };

  function has(expId) { return !!states[expId]; }
  function getState(expId) { return states[expId]; }
  function push3D(expId) { Physics3DEngine.updateExperiment3D(expId, states[expId]); }

  function renderStep2(expId, body, toast) {
    const $ = (s) => body.querySelector(s);

    if (expId === 'liquid_pressure') {
      const st = states.liquid_pressure;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>底压 p底</small><b class="c-blue" id="roLpBot"></b></div>
            <div class="readout-box"><small>上孔压强</small><b class="c-amber" id="roLpH0"></b></div>
            <div class="readout-box"><small>下孔压强</small><b class="c-rose" id="roLpH2"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>🧪 切换液体密度 ρ</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="lpKero">煤油 0.8</button>
            <button class="chip-sm" style="flex:1" id="lpWat">清水 1.0</button>
            <button class="chip-sm" style="flex:1" id="lpSalt">盐水 1.2</button>
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>液面高度 H</span><span class="ctrl-val" id="lblLpH"></span></div>
            <input type="range" class="p-range" id="lpHSl" min="0.20" max="0.60" step="0.02" value="${st.waterHeight}">
          </div>
          <div class="p-card-title"><span>🔴 开关侧壁 3 个小孔（也可直接点 3D 红塞）</span></div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="lpB0">上孔</button>
            <button class="chip-sm" style="flex:1" id="lpB1">中孔</button>
            <button class="chip-sm" style="flex:1" id="lpB2">下孔</button>
          </div>
        </div>
        <div class="p-status" id="lpStatus"></div>
      `;
      const sync = () => {
        if (!$('#roLpBot')) return;
        const s = PhysicsCore.solveLiquidPressure(st);
        $('#roLpBot').textContent = s.bottomPressureKPa.toFixed(2) + 'kPa';
        $('#roLpH0').textContent = s.holes[0].pressureKPa.toFixed(2) + 'kPa';
        $('#roLpH2').textContent = s.holes[2].pressureKPa.toFixed(2) + 'kPa';
        $('#lblLpH').textContent = Math.round(s.waterHeight * 100) + ' cm';
        $('#lpHSl').value = st.waterHeight;
        $('#lpKero').className = 'chip-sm ' + (st.liquid === 'kerosene' ? 'on' : '');
        $('#lpWat').className = 'chip-sm ' + (st.liquid === 'water' ? 'on' : '');
        $('#lpSalt').className = 'chip-sm ' + (st.liquid === 'saltwater' ? 'on' : '');
        [0, 1, 2].forEach((i) => {
          const btn = $('#lpB' + i);
          btn.className = 'chip-sm ' + (st.holesOpen[i] ? 'on' : '');
          btn.textContent = (st.holesOpen[i] ? '💧 ' : '🔴 ') + ['上孔', '中孔', '下孔'][i];
        });
        $('#lpStatus').textContent = `💧 ${s.liquidName}（ρ=${s.rho} kg/m³）：下孔深度 ${Math.round(s.holes[2].depth * 100)} cm，射程 ${(s.holes[2].rangeM * 100).toFixed(0)} cm > 上孔射程 ${(s.holes[0].rangeM * 100).toFixed(0)} cm！`;
      };
      st._sync = sync;
      $('#lpKero').onclick = () => { st.liquid = 'kerosene'; AudioFX.playSwitch(true); push3D('liquid_pressure'); sync(); };
      $('#lpWat').onclick = () => { st.liquid = 'water'; AudioFX.playSwitch(true); push3D('liquid_pressure'); sync(); };
      $('#lpSalt').onclick = () => { st.liquid = 'saltwater'; AudioFX.playSwitch(true); push3D('liquid_pressure'); sync(); };
      $('#lpHSl').oninput = (e) => { st.waterHeight = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('liquid_pressure'); sync(); };
      [0, 1, 2].forEach((i) => {
        $('#lpB' + i).onclick = () => {
          st.holesOpen[i] = !st.holesOpen[i];
          AudioFX.playSwitch(st.holesOpen[i]);
          push3D('liquid_pressure');
          sync();
        };
      });
      sync();
      return;
    }

    if (expId === 'atm_pressure') {
      const st = states.atm_pressure;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>球内气压</small><b class="c-blue" id="roAtmIn"></b></div>
            <div class="readout-box"><small>大气压合力</small><b class="c-rose" id="roAtmHold"></b></div>
            <div class="readout-box"><small>当前拉力</small><b class="c-amber" id="roAtmPull"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>球内剩余空气（抽气机）</span><span class="ctrl-val" id="lblAtmAir"></span></div>
            <input type="range" class="p-range" id="atmAirSl" min="0" max="100" step="5" value="${st.airPct}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>两侧施加拉力 F拉</span><span class="ctrl-val" id="lblAtmPull"></span></div>
            <input type="range" class="p-range" id="atmPullSl" min="0" max="4800" step="100" value="${st.pullForceN}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>铜半球半径 r</span><span class="ctrl-val" id="lblAtmR"></span></div>
            <input type="range" class="p-range" id="atmRSl" min="6" max="12" step="1" value="${st.radiusCm}">
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="atmVacBtn">💨 抽成真空</button>
            <button class="p-btn" id="atmValveBtn">🔓 打开放气阀</button>
          </div>
        </div>
        <div class="p-status" id="atmStatus"></div>
      `;
      const sync = () => {
        if (!$('#roAtmIn')) return;
        const s = PhysicsCore.solveAtmPressure(st);
        $('#roAtmIn').textContent = s.pInKPa.toFixed(1) + 'kPa';
        $('#roAtmHold').textContent = Math.round(s.holdForceN) + ' N';
        $('#roAtmPull').textContent = Math.round(s.pullForceN) + ' N';
        $('#lblAtmAir').textContent = s.airPct + '%';
        $('#lblAtmPull').textContent = Math.round(s.pullForceN) + ' N';
        $('#lblAtmR').textContent = s.radiusCm + ' cm';
        $('#atmAirSl').value = st.airPct;
        $('#atmPullSl').value = st.pullForceN;
        $('#atmRSl').value = st.radiusCm;
        const box = $('#atmStatus');
        box.className = 'p-status ' + (s.isOpened ? '' : 'warn');
        box.textContent = s.isOpened
          ? `✅ 半球已成功拉开！（压紧力 ${Math.round(s.holdForceN)} N ≤ 拉力 ${Math.round(s.pullForceN)} N）`
          : `🔒 纹丝不动！大气压压紧力高达 ${Math.round(s.holdForceN)} N（约需每侧 ${s.horsesPerSide} 匹马拉开），或点击 3D 红色放气阀！`;
      };
      st._sync = sync;
      $('#atmAirSl').oninput = (e) => { st.airPct = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('atm_pressure'); sync(); };
      $('#atmPullSl').oninput = (e) => { st.pullForceN = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.75 + (st.pullForceN / 4800) * 0.7); push3D('atm_pressure'); sync(); };
      $('#atmRSl').oninput = (e) => { st.radiusCm = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('atm_pressure'); sync(); };
      $('#atmVacBtn').onclick = () => { st.airPct = 0; st.pullForceN = 1200; AudioFX.playSwitch(false); push3D('atm_pressure'); sync(); toast('💨 已抽成真空，大气压将半球死死压紧！'); };
      $('#atmValveBtn').onclick = () => { st.airPct = 100; AudioFX.playChime(); push3D('atm_pressure'); sync(); toast('🔓 放气阀已打开，内外气压相等，半球轻松分开！'); };
      sync();
      return;
    }

    if (expId === 'hydraulic') {
      const st = states.hydraulic;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>液体压强 p</small><b class="c-amber" id="roHyP"></b></div>
            <div class="readout-box"><small>举起力 F₂</small><b class="c-blue" id="roHyF2"></b></div>
            <div class="readout-box"><small>可举质量</small><b class="c-rose" id="roHyM"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>小活塞压力 F₁</span><span class="ctrl-val" id="lblHyF1"></span></div>
            <input type="range" class="p-range" id="hyF1Sl" min="10" max="200" step="10" value="${st.F1}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>小活塞面积 S₁</span><span class="ctrl-val" id="lblHyS1"></span></div>
            <input type="range" class="p-range" id="hyS1Sl" min="5" max="30" step="5" value="${st.S1}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>大活塞面积 S₂</span><span class="ctrl-val" id="lblHyS2"></span></div>
            <input type="range" class="p-range" id="hyS2Sl" min="40" max="200" step="20" value="${st.S2}">
          </div>
          <div class="ctrl-group" style="margin-bottom:4px;">
            <div class="ctrl-label"><span>小活塞下压深度 h₁（可拖 3D 活塞）</span><span class="ctrl-val" id="lblHyH1"></span></div>
            <input type="range" class="p-range" id="hyH1Sl" min="0" max="20" step="1" value="${st.pushDepthCm}">
          </div>
        </div>
        <div class="p-status" id="hyStatus"></div>
      `;
      const sync = () => {
        if (!$('#roHyP')) return;
        const s = PhysicsCore.solveHydraulic(st);
        $('#roHyP').textContent = s.pKPa.toFixed(1) + 'kPa';
        $('#roHyF2').textContent = Math.round(s.F2) + ' N';
        $('#roHyM').textContent = Math.round(s.liftMassKg) + ' kg';
        $('#lblHyF1').textContent = s.F1 + ' N';
        $('#lblHyS1').textContent = s.S1 + ' cm²';
        $('#lblHyS2').textContent = s.S2 + ' cm²';
        $('#lblHyH1').textContent = s.pushDepthCm.toFixed(1) + ' cm';
        $('#hyH1Sl').value = st.pushDepthCm;
        $('#hyStatus').textContent = `⚙️ 省力 ${s.ratio.toFixed(1)} 倍！小活塞下压 ${s.pushDepthCm.toFixed(1)} cm → 大活塞仅上升 ${s.liftHeightCm.toFixed(2)} cm（做功均为 ${s.workJ.toFixed(1)} J，省力不省功）。`;
      };
      st._sync = sync;
      $('#hyF1Sl').oninput = (e) => { st.F1 = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('hydraulic'); sync(); };
      $('#hyS1Sl').oninput = (e) => { st.S1 = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('hydraulic'); sync(); };
      $('#hyS2Sl').oninput = (e) => { st.S2 = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('hydraulic'); sync(); };
      $('#hyH1Sl').oninput = (e) => { st.pushDepthCm = parseFloat(e.target.value); AudioFX.playSlideTick(0.8 + (st.pushDepthCm / 20) * 0.5); push3D('hydraulic'); sync(); };
      sync();
      return;
    }

    if (expId === 'bernoulli') {
      const st = states.bernoulli;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-card-title"><span>💨 切换流体实验装置</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="bnVent">🧪 文丘里变截面管</button>
            <button class="chip-sm" style="flex:1" id="bnWing">✈️ 飞机机翼升力</button>
          </div>
          <div class="readout-grid">
            <div class="readout-box"><small id="lblBn1">粗管流速 v₁</small><b class="c-blue" id="roBn1"></b></div>
            <div class="readout-box"><small id="lblBn2">细管流速 v₂</small><b class="c-amber" id="roBn2"></b></div>
            <div class="readout-box"><small id="lblBn3">压强差 Δp</small><b class="c-rose" id="roBn3"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>鼓风机风速 v₁（可点 3D 风机）</span><span class="ctrl-val" id="lblBnV"></span></div>
            <input type="range" class="p-range" id="bnVSl" min="1.0" max="10.0" step="0.5" value="${st.flowSpeed}">
          </div>
          <div class="ctrl-group" style="margin-bottom:4px;">
            <div class="ctrl-label"><span>细管截面积比 S₂/S₁</span><span class="ctrl-val" id="lblBnR"></span></div>
            <input type="range" class="p-range" id="bnRSl" min="0.35" max="0.85" step="0.05" value="${st.throatRatio}">
          </div>
        </div>
        <div class="p-status" id="bnStatus"></div>
      `;
      const sync = () => {
        if (!$('#roBn1')) return;
        const s = PhysicsCore.solveBernoulli(st);
        $('#bnVent').className = 'chip-sm ' + (s.mode === 'venturi' ? 'on' : '');
        $('#bnWing').className = 'chip-sm ' + (s.mode === 'airfoil' ? 'on' : '');
        $('#lblBnV').textContent = s.flowSpeed.toFixed(1) + ' m/s';
        $('#lblBnR').textContent = Math.round(s.throatRatio * 100) + '%';
        $('#bnVSl').value = st.flowSpeed;
        if (s.mode === 'venturi') {
          $('#lblBn1').textContent = '粗管流速 v₁';
          $('#lblBn2').textContent = '细管流速 v₂';
          $('#lblBn3').textContent = '压降 Δp';
          $('#roBn1').textContent = s.v1.toFixed(1) + 'm/s';
          $('#roBn2').textContent = s.v2.toFixed(1) + 'm/s';
          $('#roBn3').textContent = s.dpPa.toFixed(0) + ' Pa';
          $('#bnStatus').textContent = `🌊 细管流速 (${s.v2.toFixed(1)} m/s) 远大于粗管 (${s.v1.toFixed(1)} m/s)，压强骤降 ${s.dpPa.toFixed(0)} Pa，中间测压水柱明显更低！`;
        } else {
          $('#lblBn1').textContent = '上表面流速';
          $('#lblBn2').textContent = '下表面流速';
          $('#lblBn3').textContent = '向上升力';
          $('#roBn1').textContent = s.vTop.toFixed(1) + 'm/s';
          $('#roBn2').textContent = s.vBot.toFixed(1) + 'm/s';
          $('#roBn3').textContent = s.liftForceN.toFixed(1) + ' N';
          $('#bnStatus').textContent = `✈️ 机翼上凸下平：上方气流更快（${s.vTop.toFixed(1)} m/s）压强更小，产生 ${s.liftForceN.toFixed(1)} N 向上升力托起机翼！`;
        }
      };
      st._sync = sync;
      $('#bnVent').onclick = () => { st.mode = 'venturi'; AudioFX.playSwitch(true); push3D('bernoulli'); sync(); };
      $('#bnWing').onclick = () => { st.mode = 'airfoil'; AudioFX.playSwitch(true); push3D('bernoulli'); sync(); };
      $('#bnVSl').oninput = (e) => { st.flowSpeed = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('bernoulli'); sync(); };
      $('#bnRSl').oninput = (e) => { st.throatRatio = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('bernoulli'); sync(); };
      sync();
      return;
    }

    if (expId === 'archimedes') {
      const st = states.archimedes;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>测力计 F拉</small><b class="c-blue" id="roArF"></b></div>
            <div class="readout-box"><small>浮力 F浮</small><b class="c-amber" id="roArFb"></b></div>
            <div class="readout-box"><small>排液重 G排</small><b class="c-rose" id="roArGd"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>浸入体积比例（可上下拖 3D 重物）</span><span class="ctrl-val" id="lblArSub"></span></div>
            <input type="range" class="p-range" id="arSubSl" min="0" max="100" step="2" value="${st.submergedPct}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>重物体积 V物</span><span class="ctrl-val" id="lblArVol"></span></div>
            <input type="range" class="p-range" id="arVolSl" min="100" max="500" step="50" value="${st.objVolumeCm3}">
          </div>
          <div class="p-btn-row" style="margin-bottom:7px;">
            <button class="chip-sm" style="flex:1" id="arAl">铝块</button>
            <button class="chip-sm" style="flex:1" id="arFe">铁块</button>
            <button class="chip-sm" style="flex:1" id="arSt">石块</button>
          </div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="arAlc">酒精 0.8</button>
            <button class="chip-sm" style="flex:1" id="arWat">清水 1.0</button>
            <button class="chip-sm" style="flex:1" id="arSlt">盐水 1.2</button>
          </div>
        </div>
        <div class="p-status" id="arStatus"></div>
      `;
      const sync = () => {
        if (!$('#roArF')) return;
        const s = PhysicsCore.solveArchimedes(st);
        $('#roArF').textContent = s.F_pull.toFixed(2) + ' N';
        $('#roArFb').textContent = s.F_buoy.toFixed(2) + ' N';
        $('#roArGd').textContent = s.G_disp.toFixed(2) + ' N';
        $('#lblArSub').textContent = `${s.submergedPct}% (${Math.round(s.vDispCm3)} cm³)`;
        $('#lblArVol').textContent = s.objVolumeCm3 + ' cm³';
        $('#arSubSl').value = st.submergedPct;
        $('#arAl').className = 'chip-sm ' + (st.objMaterial === 'aluminum' ? 'on' : '');
        $('#arFe').className = 'chip-sm ' + (st.objMaterial === 'iron' ? 'on' : '');
        $('#arSt').className = 'chip-sm ' + (st.objMaterial === 'stone' ? 'on' : '');
        $('#arAlc').className = 'chip-sm ' + (st.liquid === 'alcohol' ? 'on' : '');
        $('#arWat').className = 'chip-sm ' + (st.liquid === 'water' ? 'on' : '');
        $('#arSlt').className = 'chip-sm ' + (st.liquid === 'saltwater' ? 'on' : '');
        $('#arStatus').textContent = `⚖️ ${s.objName}重 G=${s.G.toFixed(2)} N：F浮 = G - F拉 = ${s.F_buoy.toFixed(2)} N，恰好等于接水杯排液重 G排 = ${s.G_disp.toFixed(2)} N！`;
      };
      st._sync = sync;
      $('#arSubSl').oninput = (e) => { st.submergedPct = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.8 + (st.submergedPct / 100) * 0.5); push3D('archimedes'); sync(); };
      $('#arVolSl').oninput = (e) => { st.objVolumeCm3 = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('archimedes'); sync(); };
      $('#arAl').onclick = () => { st.objMaterial = 'aluminum'; AudioFX.playSwitch(true); push3D('archimedes'); sync(); };
      $('#arFe').onclick = () => { st.objMaterial = 'iron'; AudioFX.playSwitch(true); push3D('archimedes'); sync(); };
      $('#arSt').onclick = () => { st.objMaterial = 'stone'; AudioFX.playSwitch(true); push3D('archimedes'); sync(); };
      $('#arAlc').onclick = () => { st.liquid = 'alcohol'; AudioFX.playSwitch(true); push3D('archimedes'); sync(); };
      $('#arWat').onclick = () => { st.liquid = 'water'; AudioFX.playSwitch(true); push3D('archimedes'); sync(); };
      $('#arSlt').onclick = () => { st.liquid = 'saltwater'; AudioFX.playSwitch(true); push3D('archimedes'); sync(); };
      sync();
      return;
    }

    if (expId === 'submarine') {
      const st = states.submarine;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>浮力 F浮</small><b class="c-blue" id="roSbF"></b></div>
            <div class="readout-box"><small>总重力 G</small><b class="c-rose" id="roSbG"></b></div>
            <div class="readout-box"><small>压载水量</small><b class="c-amber" id="roSbB"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>压载水舱注水比例</span><span class="ctrl-val" id="lblSbB"></span></div>
            <input type="range" class="p-range" id="sbBSl" min="0" max="100" step="2" value="${st.ballastPct}">
          </div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="sbUp">⬆️ 排水上浮</button>
            <button class="chip-sm" style="flex:1" id="sbMid">⚖️ 悬浮</button>
            <button class="chip-sm" style="flex:1" id="sbDn">⬇️ 注水下潜</button>
          </div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="sbSea">🌊 海水 (1030)</button>
            <button class="chip-sm" style="flex:1" id="sbFresh">💧 淡水 (1000)</button>
          </div>
        </div>
        <div class="p-status" id="sbStatus"></div>
      `;
      const sync = () => {
        if (!$('#roSbF')) return;
        const s = PhysicsCore.solveSubmarine(st);
        $('#roSbF').textContent = (s.F_buoyFull / 1000).toFixed(2) + 'kN';
        $('#roSbG').textContent = (s.G_total / 1000).toFixed(2) + 'kN';
        $('#roSbB').textContent = s.ballastPct + '%';
        $('#lblSbB').textContent = s.ballastPct + '% 压载水';
        $('#sbBSl').value = st.ballastPct;
        $('#sbSea').className = 'chip-sm ' + (st.liquid === 'seawater' ? 'on' : '');
        $('#sbFresh').className = 'chip-sm ' + (st.liquid === 'freshwater' ? 'on' : '');
        $('#sbStatus').textContent = s.stateText;
      };
      st._sync = sync;
      $('#sbBSl').oninput = (e) => { st.ballastPct = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('submarine'); sync(); };
      $('#sbUp').onclick = () => { st.ballastPct = 10; AudioFX.playChime(); push3D('submarine'); sync(); toast('⬆️ 压缩空气排水减重，潜艇上浮！'); };
      $('#sbMid').onclick = () => { st.ballastPct = st.liquid === 'seawater' ? 50 : 44; AudioFX.playSwitch(true); push3D('submarine'); sync(); toast('⚖️ 调至 F浮 = G，潜艇稳稳悬浮！'); };
      $('#sbDn').onclick = () => { st.ballastPct = 90; AudioFX.playSwitch(false); push3D('submarine'); sync(); toast('⬇️ 压载水舱注水增重，潜艇下潜！'); };
      $('#sbSea').onclick = () => { st.liquid = 'seawater'; AudioFX.playSwitch(true); push3D('submarine'); sync(); };
      $('#sbFresh').onclick = () => { st.liquid = 'freshwater'; AudioFX.playSwitch(true); push3D('submarine'); sync(); };
      sync();
    }
  }

  function getStep3Html(expId) {
    if (expId === 'liquid_pressure') {
      const s = PhysicsCore.solveLiquidPressure(states.liquid_pressure);
      return `<div class="p-card"><div class="p-card-title">📐 液体压强公式验证</div><div class="formula-box" style="font-size:12.5px;">p底 = ${s.rho} × 10 × ${s.waterHeight.toFixed(2)} = ${s.bottomPressurePa.toFixed(0)} Pa</div><div class="p-status" style="font-size:12px;">同种液体中深度越大、压强越大；同深度处密度越大、压强越大。</div></div>`;
    }
    if (expId === 'atm_pressure') {
      const s = PhysicsCore.solveAtmPressure(states.atm_pressure);
      return `<div class="p-card"><div class="p-card-title">📐 马德堡半球受力验证</div><div class="p-status" style="font-size:12px;">内外压强差 Δp = ${s.deltaPKPa.toFixed(1)} kPa，截面面积 ${(s.areaM2 * 1e4).toFixed(0)} cm²，大气压紧力 F = ${Math.round(s.holdForceN)} N。</div></div>`;
    }
    if (expId === 'hydraulic') {
      const s = PhysicsCore.solveHydraulic(states.hydraulic);
      return `<div class="p-card"><div class="p-card-title">📐 帕斯卡原理验证</div><div class="formula-box" style="font-size:12.5px;">F₁/S₁ = ${s.F1}/${s.S1} = F₂/S₂ = ${Math.round(s.F2)}/${s.S2} = ${s.pKPa.toFixed(1)} kPa</div><div class="p-status" style="font-size:12px;">力放大 ${s.ratio.toFixed(1)} 倍，移动距离缩小 ${s.ratio.toFixed(1)} 倍，做功守恒（${s.workJ.toFixed(1)} J）。</div></div>`;
    }
    if (expId === 'bernoulli') {
      const s = PhysicsCore.solveBernoulli(states.bernoulli);
      return `<div class="p-card"><div class="p-card-title">📐 伯努利规律验证</div><div class="p-status" style="font-size:12px;">当前风速 ${s.flowSpeed.toFixed(1)} m/s：流体流速越大的位置压强越小（喉部压降 ${s.dpPa.toFixed(0)} Pa / 机翼升力 ${s.liftForceN.toFixed(1)} N）。</div></div>`;
    }
    if (expId === 'archimedes') {
      const s = PhysicsCore.solveArchimedes(states.archimedes);
      return `<div class="p-card"><div class="p-card-title">📐 阿基米德原理验证</div><div class="formula-box" style="font-size:12.5px;">F浮 = G - F拉 = ${s.F_buoy.toFixed(2)} N = G排</div><div class="p-status" style="font-size:12px;">${s.liquidName}中排开 ${Math.round(s.vDispCm3)} cm³，浮力严格等于排开液体所受重力！</div></div>`;
    }
    if (expId === 'submarine') {
      const s = PhysicsCore.solveSubmarine(states.submarine);
      return `<div class="p-card"><div class="p-card-title">📐 潜艇浮沉条件验证</div><div class="p-status" style="font-size:12px;">当前 F浮 = ${(s.F_buoyFull / 1000).toFixed(2)} kN，总重力 G = ${(s.G_total / 1000).toFixed(2)} kN → <b>${s.stateText}</b></div></div>`;
    }
    return '';
  }

  function handle3D(expId, action, val, body, toast) {
    if (expId === 'liquid_pressure' && action === 'toggle-hole') {
      const st = states.liquid_pressure;
      st.holesOpen[val] = !st.holesOpen[val];
      AudioFX.playSwitch(st.holesOpen[val]);
      push3D('liquid_pressure');
      if (st._sync) st._sync();
      toast(`${st.holesOpen[val] ? '💧 拔掉' : '🔴 塞紧'}了${['上', '中', '下'][val]}侧孔橡胶塞`);
    } else if (expId === 'atm_pressure') {
      const st = states.atm_pressure;
      if (action === 'toggle-valve') {
        st.airPct = st.airPct > 50 ? 10 : 100;
        AudioFX.playSwitch(st.airPct === 100);
        push3D('atm_pressure');
        if (st._sync) st._sync();
        toast(st.airPct === 100 ? '🔓 放气阀已打开，空气进入球内，半球轻松分开！' : '💨 已关闭阀门并抽气！');
      } else if (action === 'pull-test') {
        const s = PhysicsCore.solveAtmPressure(st);
        AudioFX.playSwitch(s.isOpened);
        toast(s.isOpened ? '✅ 半球已拉开！' : `🔒 拉不开！需克服 ${Math.round(s.holdForceN)} N 大气压，试试加大拉力或点红色放气阀！`);
      }
    } else if (expId === 'hydraulic' && action === 'drag-piston' && val) {
      const st = states.hydraulic;
      const nextH = Math.max(0, Math.min(20, Math.round((val.startVal + val.dy * 0.12) * 2) / 2));
      if (nextH !== st.pushDepthCm) {
        st.pushDepthCm = nextH;
        AudioFX.playSlideTick(0.8 + (nextH / 20) * 0.5);
        push3D('hydraulic');
        if (st._sync) st._sync();
      }
    } else if (expId === 'bernoulli' && action === 'boost-wind') {
      const st = states.bernoulli;
      st.flowSpeed = st.flowSpeed >= 9.0 ? 2.5 : Math.min(10.0, st.flowSpeed + 2.5);
      AudioFX.playChime();
      push3D('bernoulli');
      if (st._sync) st._sync();
      toast(`💨 鼓风机风速切换至 ${st.flowSpeed.toFixed(1)} m/s`);
    } else if (expId === 'archimedes' && action === 'drag-submerge' && val) {
      const st = states.archimedes;
      const nextSub = Math.max(0, Math.min(100, Math.round(val.startVal + val.dy * 0.55)));
      if (nextSub !== st.submergedPct) {
        st.submergedPct = nextSub;
        AudioFX.playSlideTick(0.8 + (nextSub / 100) * 0.5);
        push3D('archimedes');
        if (st._sync) st._sync();
      }
    } else if (expId === 'submarine' && action === 'toggle-dive') {
      const st = states.submarine;
      st.ballastPct = st.ballastPct >= 65 ? 10 : 90;
      AudioFX.playSwitch(st.ballastPct === 90);
      push3D('submarine');
      if (st._sync) st._sync();
      toast(st.ballastPct === 90 ? '⬇️ 压载水舱注水增重，潜艇下潜！' : '⬆️ 压载水舱排水减重，潜艇上浮！');
    }
  }

  return { has, getState, renderStep2, getStep3Html, handle3D };
})();
