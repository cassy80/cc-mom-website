/* ==================== BATCH 5: 6 PRECISION OPTICS INQUIRY PANELS ==================== */
window.Batch5Panels = (function () {
  const states = {
    pinhole: { objDistCm: 24, screenDistCm: 24, holeMm: 2, holeShape: 'round' },
    reflection: { incDeg: 40, foldDeg: 0, showNormal: true },
    plane_mirror: { objDistCm: 10, probeDistCm: 14, candleHeightCm: 7, showAux: true },
    refraction: { incDeg: 40, medium: 'water', direction: 'air2med' },
    color_mix: { rPct: 100, gPct: 100, bPct: 100, overlapPct: 72 },
    optical_instruments: { inst: 'camera', objDistCm: 32, focalCm: 10, cutaway: true }
  };

  function has(expId) { return !!states[expId]; }
  function getState(expId) { return states[expId]; }
  function push3D(expId) { Physics3DEngine.updateExperiment3D(expId, states[expId]); }

  function renderStep2(expId, body, toast) {
    const $ = (s) => body.querySelector(s);

    /* ---------- 1. #17 小孔成像 ---------- */
    if (expId === 'pinhole') {
      const st = states.pinhole;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>物距 u</small><b class="c-blue" id="roPhU"></b></div>
            <div class="readout-box"><small>像距 v</small><b class="c-amber" id="roPhV"></b></div>
            <div class="readout-box"><small>放大率 M</small><b class="c-rose" id="roPhM"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>物距 u（也可左右拖动 3D 蜡烛）</span><span class="ctrl-val" id="lblPhU"></span></div>
            <input type="range" class="p-range" id="phUSl" min="10" max="40" step="2" value="${st.objDistCm}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>像距 v（也可左右拖动 3D 光屏）</span><span class="ctrl-val" id="lblPhV"></span></div>
            <input type="range" class="p-range" id="phVSl" min="10" max="40" step="2" value="${st.screenDistCm}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>小孔直径 d（观察清晰度与光斑）</span><span class="ctrl-val" id="lblPhD"></span></div>
            <input type="range" class="p-range" id="phDSl" min="1" max="16" step="1" value="${st.holeMm}">
          </div>
          <div class="p-card-title"><span>⭕ 切换小孔形状（对比小孔成像 vs 大孔光斑）</span></div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="phRound">● 圆形孔</button>
            <button class="chip-sm" style="flex:1" id="phTri">▲ 三角孔</button>
            <button class="chip-sm" style="flex:1" id="phSq">■ 方形孔</button>
          </div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="phSmallBtn">🔬 小孔清晰 (2mm)</button>
            <button class="chip-sm" style="flex:1" id="phBigBtn">💡 大孔光斑 (14mm)</button>
          </div>
        </div>
        <div class="p-status" id="phStatus"></div>
      `;
      const sync = () => {
        if (!$('#roPhU')) return;
        const s = PhysicsCore.solvePinhole(st);
        $('#roPhU').textContent = s.objDistCm + ' cm';
        $('#roPhV').textContent = s.screenDistCm + ' cm';
        $('#roPhM').textContent = s.magnification.toFixed(2) + '×';
        $('#lblPhU').textContent = s.objDistCm + ' cm';
        $('#lblPhV').textContent = s.screenDistCm + ' cm';
        $('#lblPhD').textContent = s.holeMm + ' mm';
        $('#phUSl').value = st.objDistCm;
        $('#phVSl').value = st.screenDistCm;
        $('#phDSl').value = st.holeMm;
        $('#phRound').className = 'chip-sm ' + (st.holeShape === 'round' ? 'on' : '');
        $('#phTri').className = 'chip-sm ' + (st.holeShape === 'triangle' ? 'on' : '');
        $('#phSq').className = 'chip-sm ' + (st.holeShape === 'square' ? 'on' : '');
        $('#phSmallBtn').className = 'chip-sm ' + (st.holeMm <= 4 ? 'on' : '');
        $('#phBigBtn').className = 'chip-sm ' + (st.holeMm >= 11 ? 'on' : '');
        const box = $('#phStatus');
        box.className = 'p-status ' + (s.isLightSpot ? 'warn' : '');
        box.textContent = s.statusText;
      };
      st._sync = sync;
      $('#phUSl').oninput = (e) => { st.objDistCm = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.75 + (st.objDistCm / 40) * 0.5); push3D('pinhole'); sync(); };
      $('#phVSl').oninput = (e) => { st.screenDistCm = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.75 + (st.screenDistCm / 40) * 0.5); push3D('pinhole'); sync(); };
      $('#phDSl').oninput = (e) => { st.holeMm = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('pinhole'); sync(); };
      [['#phRound', 'round'], ['#phTri', 'triangle'], ['#phSq', 'square']].forEach(([sel, sh]) => {
        $(sel).onclick = () => { st.holeShape = sh; AudioFX.playSwitch(true); push3D('pinhole'); sync(); };
      });
      $('#phSmallBtn').onclick = () => { st.holeMm = 2; AudioFX.playChime(); push3D('pinhole'); sync(); toast('🔬 切换至 2 mm 小孔：成清晰倒立烛焰像，与孔形无关！'); };
      $('#phBigBtn').onclick = () => { st.holeMm = 14; AudioFX.playSwitch(false); push3D('pinhole'); sync(); toast('💡 切换至 14 mm 大孔：光束展宽，光屏呈现与孔同形的光斑！'); };
      sync();
      return;
    }

    /* ---------- 2. #19 光的反射定律 ---------- */
    if (expId === 'reflection') {
      const st = states.reflection;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>入射角 ∠i</small><b class="c-rose" id="roRfI"></b></div>
            <div class="readout-box"><small>反射角 ∠r</small><b class="c-blue" id="roRfR"></b></div>
            <div class="readout-box"><small>两线夹角</small><b class="c-amber" id="roRfT"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>入射角 i（也可拖动 3D 激光器）</span><span class="ctrl-val" id="lblRfI"></span></div>
            <input type="range" class="p-range" id="rfISl" min="0" max="80" step="5" value="${st.incDeg}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>右纸板 F 向后翻折角（验证三线共面）</span><span class="ctrl-val" id="lblRfF"></span></div>
            <input type="range" class="p-range" id="rfFSl" min="0" max="70" step="5" value="${st.foldDeg}">
          </div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="rfFoldBtn">📄 翻折/展开纸板 F</button>
            <button class="chip-sm" style="flex:1" id="rfNormBtn">📏 显示法线 ON</button>
          </div>
        </div>
        <div class="p-status" id="rfStatus"></div>
      `;
      const sync = () => {
        if (!$('#roRfI')) return;
        const s = PhysicsCore.solveReflection(st);
        $('#roRfI').textContent = s.incDeg + '°';
        $('#roRfR').textContent = s.refDeg + '°';
        $('#roRfT').textContent = s.totalAngleDeg + '°';
        $('#lblRfI').textContent = s.incDeg + '°（与镜面夹角 ' + s.grazingDeg + '°）';
        $('#lblRfF').textContent = s.foldDeg + '°';
        $('#rfISl').value = st.incDeg;
        $('#rfFSl').value = st.foldDeg;
        $('#rfFoldBtn').className = 'chip-sm ' + (st.foldDeg > 0 ? 'on' : '');
        $('#rfNormBtn').className = 'chip-sm ' + (st.showNormal ? 'on' : '');
        const box = $('#rfStatus');
        box.className = 'p-status ' + (!s.visibleOnBoard ? 'warn' : '');
        box.textContent = s.statusText;
      };
      st._sync = sync;
      $('#rfISl').oninput = (e) => { st.incDeg = parseInt(e.target.value, 10); AudioFX.playCompassGlide(); push3D('reflection'); sync(); };
      $('#rfFSl').oninput = (e) => { st.foldDeg = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('reflection'); sync(); };
      $('#rfFoldBtn').onclick = () => {
        st.foldDeg = st.foldDeg > 0 ? 0 : 45;
        AudioFX.playSwitch(st.foldDeg === 0);
        push3D('reflection');
        sync();
      };
      $('#rfNormBtn').onclick = () => {
        st.showNormal = !st.showNormal;
        AudioFX.playSwitch(st.showNormal);
        push3D('reflection');
        sync();
      };
      sync();
      return;
    }

    /* ---------- 3. #21 平面镜成像 ---------- */
    if (expId === 'plane_mirror') {
      const st = states.plane_mirror;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>物距 u</small><b class="c-amber" id="roPmU"></b></div>
            <div class="readout-box"><small>像距 v</small><b class="c-blue" id="roPmV"></b></div>
            <div class="readout-box"><small>物像间距</small><b class="c-green" id="roPmD"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>蜡烛 A 物距 u（可拖 3D 蜡烛 A）</span><span class="ctrl-val" id="lblPmU"></span></div>
            <input type="range" class="p-range" id="pmUSl" min="4" max="20" step="0.5" value="${st.objDistCm}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>验证蜡烛 B 位置（可拖 3D 蜡烛 B）</span><span class="ctrl-val" id="lblPmB"></span></div>
            <input type="range" class="p-range" id="pmBSl" min="4" max="20" step="0.5" value="${st.probeDistCm}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>蜡烛高度 h（验证等大）</span><span class="ctrl-val" id="lblPmH"></span></div>
            <input type="range" class="p-range" id="pmHSl" min="4" max="10" step="1" value="${st.candleHeightCm}">
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="pmMatchBtn">✨ 一键对齐验证重合</button>
            <button class="chip-sm" id="pmAuxBtn">📐 对称光路</button>
          </div>
        </div>
        <div class="p-status" id="pmStatus"></div>
      `;
      const sync = () => {
        if (!$('#roPmU')) return;
        const s = PhysicsCore.solvePlaneMirror(st);
        $('#roPmU').textContent = s.objDistCm.toFixed(1) + ' cm';
        $('#roPmV').textContent = s.imgDistCm.toFixed(1) + ' cm';
        $('#roPmD').textContent = s.objImgDistCm.toFixed(1) + ' cm';
        $('#lblPmU').textContent = s.objDistCm.toFixed(1) + ' cm';
        $('#lblPmB').textContent = s.probeDistCm.toFixed(1) + ' cm';
        $('#lblPmH').textContent = s.candleHeightCm.toFixed(0) + ' cm';
        $('#pmUSl').value = st.objDistCm;
        $('#pmBSl').value = st.probeDistCm;
        $('#pmHSl').value = st.candleHeightCm;
        $('#pmAuxBtn').className = 'chip-sm ' + (st.showAux ? 'on' : '');
        $('#pmStatus').textContent = s.statusText;
      };
      st._sync = sync;
      $('#pmUSl').oninput = (e) => { st.objDistCm = parseFloat(e.target.value); AudioFX.playSlideTick(0.75 + (st.objDistCm / 20) * 0.5); push3D('plane_mirror'); sync(); };
      $('#pmBSl').oninput = (e) => {
        const prevMatch = PhysicsCore.solvePlaneMirror(st).isCoincident;
        st.probeDistCm = parseFloat(e.target.value);
        const nowMatch = PhysicsCore.solvePlaneMirror(st).isCoincident;
        if (nowMatch && !prevMatch) AudioFX.playChime();
        else AudioFX.playSlideTick(0.75 + (st.probeDistCm / 20) * 0.5);
        push3D('plane_mirror');
        sync();
      };
      $('#pmHSl').oninput = (e) => { st.candleHeightCm = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('plane_mirror'); sync(); };
      $('#pmMatchBtn').onclick = () => {
        st.probeDistCm = st.objDistCm;
        AudioFX.playChime();
        push3D('plane_mirror');
        sync();
        toast('✨ 蜡烛 B 与虚像 A\' 完全重合！验证等大、等距、对称！');
      };
      $('#pmAuxBtn').onclick = () => { st.showAux = !st.showAux; AudioFX.playSwitch(st.showAux); push3D('plane_mirror'); sync(); };
      sync();
      return;
    }

    /* ---------- 4. #22 光的折射 ---------- */
    if (expId === 'refraction') {
      const st = states.refraction;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>入射角 i</small><b class="c-green" id="roRrI"></b></div>
            <div class="readout-box"><small>折射角 r</small><b class="c-blue" id="roRrR"></b></div>
            <div class="readout-box"><small>折射率 n</small><b class="c-amber" id="roRrN"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>入射角 i（也可拖动 3D 激光器）</span><span class="ctrl-val" id="lblRrI"></span></div>
            <input type="range" class="p-range" id="rrISl" min="0" max="80" step="2" value="${st.incDeg}">
          </div>
          <div class="p-card-title"><span>💎 切换折射介质（也可点击 3D 半圆块）</span></div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="rrWater">💧 清水 1.33</button>
            <button class="chip-sm" style="flex:1" id="rrGlass">🪟 玻璃 1.50</button>
            <button class="chip-sm" style="flex:1" id="rrDiam">💎 金刚石 2.42</button>
          </div>
          <div class="p-card-title"><span>🔄 切换光路入射方向</span></div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="rrA2M">空气 → 介质</button>
            <button class="chip-sm" style="flex:1" id="rrM2A">介质 → 空气（可全反射）</button>
          </div>
        </div>
        <div class="p-status" id="rrStatus"></div>
      `;
      const sync = () => {
        if (!$('#roRrI')) return;
        const s = PhysicsCore.solveRefraction(st);
        $('#roRrI').textContent = s.incDeg + '°';
        $('#roRrR').textContent = s.isTIR ? '全反射!' : s.refDeg.toFixed(1) + '°';
        $('#roRrN').textContent = s.nMed.toFixed(2);
        $('#lblRrI').textContent = s.incDeg + '°' + (s.critDeg ? `（临界角 ${s.critDeg.toFixed(1)}°）` : '');
        $('#rrISl').value = st.incDeg;
        $('#rrWater').className = 'chip-sm ' + (st.medium === 'water' ? 'on' : '');
        $('#rrGlass').className = 'chip-sm ' + (st.medium === 'glass' ? 'on' : '');
        $('#rrDiam').className = 'chip-sm ' + (st.medium === 'diamond' ? 'on' : '');
        $('#rrA2M').className = 'chip-sm ' + (st.direction === 'air2med' ? 'on' : '');
        $('#rrM2A').className = 'chip-sm ' + (st.direction === 'med2air' ? 'on' : '');
        const box = $('#rrStatus');
        box.className = 'p-status ' + (s.isTIR ? 'warn' : '');
        box.textContent = s.statusText;
      };
      st._sync = sync;
      $('#rrISl').oninput = (e) => { st.incDeg = parseInt(e.target.value, 10); AudioFX.playCompassGlide(); push3D('refraction'); sync(); };
      [['#rrWater', 'water'], ['#rrGlass', 'glass'], ['#rrDiam', 'diamond']].forEach(([sel, m]) => {
        $(sel).onclick = () => { st.medium = m; AudioFX.playSwitch(true); push3D('refraction'); sync(); };
      });
      $('#rrA2M').onclick = () => { st.direction = 'air2med'; AudioFX.playSwitch(true); push3D('refraction'); sync(); };
      $('#rrM2A').onclick = () => { st.direction = 'med2air'; AudioFX.playSwitch(false); push3D('refraction'); sync(); };
      sync();
      return;
    }

    /* ---------- 5. #25 色光的混合 ---------- */
    if (expId === 'color_mix') {
      const st = states.color_mix;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>红光 R</small><b class="c-rose" id="roCmR"></b></div>
            <div class="readout-box"><small>绿光 G</small><b class="c-green" id="roCmG"></b></div>
            <div class="readout-box"><small>蓝光 B</small><b class="c-blue" id="roCmB"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>🔴 红光亮度 R（也可点击 3D 红灯）</span><span class="ctrl-val" id="lblCmR"></span></div>
            <input type="range" class="p-range" id="cmRSl" min="0" max="100" step="5" value="${st.rPct}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>🟢 绿光亮度 G（也可点击 3D 绿灯）</span><span class="ctrl-val" id="lblCmG"></span></div>
            <input type="range" class="p-range" id="cmGSl" min="0" max="100" step="5" value="${st.gPct}">
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>🔵 蓝光亮度 B（也可点击 3D 蓝灯）</span><span class="ctrl-val" id="lblCmB"></span></div>
            <input type="range" class="p-range" id="cmBSl" min="0" max="100" step="5" value="${st.bPct}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>🎯 光斑重合度（也可拖屏顶旋钮）</span><span class="ctrl-val" id="lblCmO"></span></div>
            <input type="range" class="p-range" id="cmOSl" min="0" max="100" step="4" value="${st.overlapPct}">
          </div>
          <div class="p-card-title"><span>✨ 一键经典混色预设</span></div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="cmWhite">⚪ 白光</button>
            <button class="chip-sm" style="flex:1" id="cmYel">🟡 黄光</button>
            <button class="chip-sm" style="flex:1" id="cmCyan">🩵 青光</button>
            <button class="chip-sm" style="flex:1" id="cmMag">🟣 品红</button>
          </div>
        </div>
        <div class="p-status" id="cmStatus"></div>
      `;
      const sync = () => {
        if (!$('#roCmR')) return;
        const s = PhysicsCore.solveColorMix(st);
        $('#roCmR').textContent = s.rPct + '%';
        $('#roCmG').textContent = s.gPct + '%';
        $('#roCmB').textContent = s.bPct + '%';
        $('#lblCmR').textContent = `${s.rPct}% (${s.R})`;
        $('#lblCmG').textContent = `${s.gPct}% (${s.G})`;
        $('#lblCmB').textContent = `${s.bPct}% (${s.B})`;
        $('#lblCmO').textContent = s.overlapPct + '%';
        $('#cmRSl').value = st.rPct;
        $('#cmGSl').value = st.gPct;
        $('#cmBSl').value = st.bPct;
        $('#cmOSl').value = st.overlapPct;
        $('#cmStatus').textContent = s.statusText;
      };
      st._sync = sync;
      $('#cmRSl').oninput = (e) => { st.rPct = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('color_mix'); sync(); };
      $('#cmGSl').oninput = (e) => { st.gPct = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('color_mix'); sync(); };
      $('#cmBSl').oninput = (e) => { st.bPct = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('color_mix'); sync(); };
      $('#cmOSl').oninput = (e) => { st.overlapPct = parseInt(e.target.value, 10); AudioFX.playSlideTick(0.75 + (st.overlapPct / 100) * 0.55); push3D('color_mix'); sync(); };
      $('#cmWhite').onclick = () => { st.rPct = 100; st.gPct = 100; st.bPct = 100; st.overlapPct = 78; AudioFX.playChime(); push3D('color_mix'); sync(); };
      $('#cmYel').onclick = () => { st.rPct = 100; st.gPct = 100; st.bPct = 0; st.overlapPct = 82; AudioFX.playChime(); push3D('color_mix'); sync(); };
      $('#cmCyan').onclick = () => { st.rPct = 0; st.gPct = 100; st.bPct = 100; st.overlapPct = 82; AudioFX.playChime(); push3D('color_mix'); sync(); };
      $('#cmMag').onclick = () => { st.rPct = 100; st.gPct = 0; st.bPct = 100; st.overlapPct = 82; AudioFX.playChime(); push3D('color_mix'); sync(); };
      sync();
      return;
    }

    /* ---------- 6. #27 光学仪器原理 ---------- */
    if (expId === 'optical_instruments') {
      const st = states.optical_instruments;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>物距 u</small><b class="c-amber" id="roOiU"></b></div>
            <div class="readout-box"><small>像距 v</small><b class="c-blue" id="roOiV"></b></div>
            <div class="readout-box"><small>放大率</small><b class="c-green" id="roOiM"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>🔭 切换经典光学仪器</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="oiCam">📷 照相机</button>
            <button class="chip-sm" style="flex:1" id="oiProj">📽️ 投影仪</button>
            <button class="chip-sm" style="flex:1" id="oiMag">🔍 放大镜</button>
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>物距 u（也可左右拖动 3D 物体）</span><span class="ctrl-val" id="lblOiU"></span></div>
            <input type="range" class="p-range" id="oiUSl" min="22" max="46" step="1" value="${st.objDistCm}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>凸透镜焦距 f</span><span class="ctrl-val" id="lblOiF"></span></div>
            <input type="range" class="p-range" id="oiFSl" min="8" max="12" step="1" value="${st.focalCm}">
          </div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="oiCutBtn">👁️ 切换机身透视剖面</button>
          </div>
        </div>
        <div class="p-status" id="oiStatus"></div>
      `;
      const sync = () => {
        if (!$('#roOiU')) return;
        const s = PhysicsCore.solveOpticalInstruments(st);
        st.objDistCm = s.objDistCm;
        const uSl = $('#oiUSl');
        uSl.min = s.minU;
        uSl.max = s.maxU;
        uSl.value = s.objDistCm;
        $('#roOiU').textContent = s.objDistCm.toFixed(0) + ' cm';
        $('#roOiV').textContent = (s.isVirtual ? '虚 ' : '') + s.absV.toFixed(1) + ' cm';
        $('#roOiM').textContent = s.mag.toFixed(2) + '×';
        $('#lblOiU').textContent = `${s.objDistCm.toFixed(0)} cm（${s.rule.split('→')[0].trim()}）`;
        $('#lblOiF').textContent = s.focalCm + ' cm';
        $('#oiFSl').value = st.focalCm;
        $('#oiCam').className = 'chip-sm ' + (st.inst === 'camera' ? 'on' : '');
        $('#oiProj').className = 'chip-sm ' + (st.inst === 'projector' ? 'on' : '');
        $('#oiMag').className = 'chip-sm ' + (st.inst === 'magnifier' ? 'on' : '');
        $('#oiCutBtn').className = 'chip-sm ' + (st.cutaway ? 'on' : '');
        $('#oiCutBtn').textContent = st.cutaway ? '👁️ 透视剖面：开（点击闭合外壳）' : '📷 透视剖面：关（点击透视内部）';
        $('#oiStatus').textContent = `🔭 ${s.instName}：${s.natureText}`;
      };
      st._sync = sync;
      const switchInst = (key, defU) => {
        st.inst = key;
        st.objDistCm = defU;
        AudioFX.playChime();
        push3D('optical_instruments');
        sync();
      };
      $('#oiCam').onclick = () => switchInst('camera', 32);
      $('#oiProj').onclick = () => switchInst('projector', 15);
      $('#oiMag').onclick = () => switchInst('magnifier', 6);
      $('#oiUSl').oninput = (e) => { st.objDistCm = parseFloat(e.target.value); AudioFX.playSlideTick(0.75 + ((st.objDistCm - 3) / 43) * 0.55); push3D('optical_instruments'); sync(); };
      $('#oiFSl').oninput = (e) => { st.focalCm = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('optical_instruments'); sync(); };
      $('#oiCutBtn').onclick = () => { st.cutaway = !st.cutaway; AudioFX.playSwitch(st.cutaway); push3D('optical_instruments'); sync(); };
      sync();
    }
  }

  function getStep3Html(expId) {
    if (expId === 'pinhole') {
      const s = PhysicsCore.solvePinhole(states.pinhole);
      return `<div class="p-card"><div class="p-card-title">📐 小孔成像比例规律验证</div><div class="formula-box" style="font-size:12.5px;">M = v / u = ${s.screenDistCm} / ${s.objDistCm} = ${s.magnification.toFixed(2)}× &nbsp;|&nbsp; 像高 ${s.imgHeightCm.toFixed(1)} cm</div><div class="p-status" style="font-size:12px;">${s.statusText}</div></div>`;
    }
    if (expId === 'reflection') {
      const s = PhysicsCore.solveReflection(states.reflection);
      return `<div class="p-card"><div class="p-card-title">📐 光的反射定律验证</div><div class="formula-box" style="font-size:12.5px;">∠r = ∠i = ${s.incDeg}° &nbsp;|&nbsp; 两线夹角 ${s.totalAngleDeg}° &nbsp;|&nbsp; 折角 ${s.foldDeg}°</div><div class="p-status" style="font-size:12px;">${s.statusText}</div></div>`;
    }
    if (expId === 'plane_mirror') {
      const s = PhysicsCore.solvePlaneMirror(states.plane_mirror);
      return `<div class="p-card"><div class="p-card-title">📐 平面镜成像对称性验证</div><div class="formula-box" style="font-size:12.5px;">物距 u = 像距 v = ${s.objDistCm.toFixed(1)} cm &nbsp;|&nbsp; 物像距 ${s.objImgDistCm.toFixed(1)} cm</div><div class="p-status" style="font-size:12px;">平面镜成正立、等大、等距、对称的虚像，用半透玻璃板与等大蜡烛 B 实现等效替代验证。</div></div>`;
    }
    if (expId === 'refraction') {
      const s = PhysicsCore.solveRefraction(states.refraction);
      const rTxt = s.isTIR ? '全反射（无折射光）' : `${s.refDeg.toFixed(1)}°`;
      return `<div class="p-card"><div class="p-card-title">📐 斯涅尔折射定律验证</div><div class="formula-box" style="font-size:12.5px;">n₁ sin(${s.incDeg}°) = n₂ sin(r) &nbsp;→&nbsp; r = ${rTxt}</div><div class="p-status" style="font-size:12px;">${s.statusText}</div></div>`;
    }
    if (expId === 'color_mix') {
      const s = PhysicsCore.solveColorMix(states.color_mix);
      return `<div class="p-card"><div class="p-card-title">📐 色光三原色加色规律验证</div><div class="formula-box" style="font-size:12.5px;">RGB(${s.R}, ${s.G}, ${s.B}) = ${s.mixName}</div><div class="p-status" style="font-size:12px;">红、绿、蓝为色光三原色：R+G=黄、G+B=青、R+B=品红、R+G+B=白。</div></div>`;
    }
    if (expId === 'optical_instruments') {
      const s = PhysicsCore.solveOpticalInstruments(states.optical_instruments);
      return `<div class="p-card"><div class="p-card-title">📐 凸透镜成像方程验证</div><div class="formula-box" style="font-size:12.5px;">1/${s.objDistCm} + 1/(${s.imgDistCm.toFixed(1)}) = 1/${s.focalCm} &nbsp;|&nbsp; ${s.instName}</div><div class="p-status" style="font-size:12px;">${s.rule}：${s.natureText}</div></div>`;
    }
    return '';
  }

  function handle3D(expId, action, val, body, toast) {
    if (expId === 'pinhole') {
      const st = states.pinhole;
      if (action === 'cycle-shape') {
        const order = ['round', 'triangle', 'square'];
        st.holeShape = order[(order.indexOf(st.holeShape) + 1) % order.length];
        const names = { round: '圆形小孔', triangle: '三角形小孔', square: '方形小孔' };
        AudioFX.playSwitch(true);
        push3D('pinhole');
        if (st._sync) st._sync();
        toast(`⭕ 已切换为「${names[st.holeShape]}」，观察光屏上倒立烛焰形状是否变化！`);
      } else if (action === 'drag-candle' && val) {
        const nextU = Math.max(10, Math.min(40, Math.round((val.startVal - val.dx * 0.14) / 2) * 2));
        if (nextU !== st.objDistCm) {
          st.objDistCm = nextU;
          AudioFX.playSlideTick(0.75 + (nextU / 40) * 0.5);
          push3D('pinhole');
          if (st._sync) st._sync();
        }
      } else if (action === 'drag-screen' && val) {
        const nextV = Math.max(10, Math.min(40, Math.round((val.startVal + val.dx * 0.14) / 2) * 2));
        if (nextV !== st.screenDistCm) {
          st.screenDistCm = nextV;
          AudioFX.playSlideTick(0.75 + (nextV / 40) * 0.5);
          push3D('pinhole');
          if (st._sync) st._sync();
        }
      }
    } else if (expId === 'reflection') {
      const st = states.reflection;
      if (action === 'drag-laser' && val) {
        const nextI = Math.max(0, Math.min(80, Math.round((val.startVal - val.dx * 0.35) / 5) * 5));
        if (nextI !== st.incDeg) {
          st.incDeg = nextI;
          AudioFX.playCompassGlide();
          push3D('reflection');
          if (st._sync) st._sync();
        }
      } else if (action === 'toggle-fold') {
        st.foldDeg = st.foldDeg > 0 ? 0 : 45;
        AudioFX.playSwitch(st.foldDeg === 0);
        push3D('reflection');
        if (st._sync) st._sync();
        toast(st.foldDeg > 0 ? '📄 右纸板 F 已向后翻折 45°：纸板上不再显示反射光（验证三线共面）！' : '📄 右纸板 F 已展开复位，三线共面清晰可见！');
      }
    } else if (expId === 'plane_mirror') {
      const st = states.plane_mirror;
      if (action === 'drag-candleA' && val) {
        const nextU = Math.max(4, Math.min(20, Math.round((val.startVal - val.dx * 0.08) * 2) / 2));
        if (nextU !== st.objDistCm) {
          st.objDistCm = nextU;
          AudioFX.playSlideTick(0.75 + (nextU / 20) * 0.5);
          push3D('plane_mirror');
          if (st._sync) st._sync();
        }
      } else if (action === 'drag-candleB' && val) {
        const prevMatch = PhysicsCore.solvePlaneMirror(st).isCoincident;
        const nextB = Math.max(4, Math.min(20, Math.round((val.startVal + val.dx * 0.08) * 2) / 2));
        if (nextB !== st.probeDistCm) {
          st.probeDistCm = nextB;
          const nowMatch = PhysicsCore.solvePlaneMirror(st).isCoincident;
          if (nowMatch && !prevMatch) {
            AudioFX.playChime();
            toast('✨ 完美重合！验证像距 v = 物距 u，像与物等大对称！');
          } else {
            AudioFX.playSlideTick(0.75 + (nextB / 20) * 0.5);
          }
          push3D('plane_mirror');
          if (st._sync) st._sync();
        }
      }
    } else if (expId === 'refraction') {
      const st = states.refraction;
      if (action === 'drag-laser' && val) {
        const nextI = Math.max(0, Math.min(80, Math.round((val.startVal - val.dx * 0.32) / 2) * 2));
        if (nextI !== st.incDeg) {
          st.incDeg = nextI;
          AudioFX.playCompassGlide();
          push3D('refraction');
          if (st._sync) st._sync();
        }
      } else if (action === 'cycle-medium') {
        const order = ['water', 'glass', 'diamond'];
        st.medium = order[(order.indexOf(st.medium) + 1) % order.length];
        const names = { water: '清水 (n=1.33)', glass: '光学玻璃 (n=1.50)', diamond: '金刚石 (n=2.42)' };
        AudioFX.playSwitch(true);
        push3D('refraction');
        if (st._sync) st._sync();
        toast(`💎 已切换介质为：${names[st.medium]}`);
      }
    } else if (expId === 'color_mix') {
      const st = states.color_mix;
      if (action === 'toggle-r') {
        st.rPct = st.rPct > 0 ? 0 : 100;
        AudioFX.playSwitch(st.rPct > 0);
        push3D('color_mix');
        if (st._sync) st._sync();
      } else if (action === 'toggle-g') {
        st.gPct = st.gPct > 0 ? 0 : 100;
        AudioFX.playSwitch(st.gPct > 0);
        push3D('color_mix');
        if (st._sync) st._sync();
      } else if (action === 'toggle-b') {
        st.bPct = st.bPct > 0 ? 0 : 100;
        AudioFX.playSwitch(st.bPct > 0);
        push3D('color_mix');
        if (st._sync) st._sync();
      } else if (action === 'drag-overlap' && val) {
        const nextO = Math.max(0, Math.min(100, Math.round((val.startVal + val.dx * 0.42) / 4) * 4));
        if (nextO !== st.overlapPct) {
          st.overlapPct = nextO;
          AudioFX.playSlideTick(0.75 + (nextO / 100) * 0.55);
          push3D('color_mix');
          if (st._sync) st._sync();
        }
      }
    } else if (expId === 'optical_instruments') {
      const st = states.optical_instruments;
      if (action === 'toggle-cutaway') {
        st.cutaway = !st.cutaway;
        AudioFX.playSwitch(st.cutaway);
        push3D('optical_instruments');
        if (st._sync) st._sync();
        toast(st.cutaway ? '👁️ 已开启仪器透视剖面，清晰观察内部凸透镜与光路！' : '📷 已闭合仪器外壳');
      } else if (action === 'drag-focus' && val) {
        const s = PhysicsCore.solveOpticalInstruments(st);
        const nextU = Math.max(s.minU, Math.min(s.maxU, Math.round(val.startVal - val.dx * 0.12)));
        if (nextU !== st.objDistCm) {
          st.objDistCm = nextU;
          AudioFX.playSlideTick(0.75 + ((nextU - 3) / 43) * 0.55);
          push3D('optical_instruments');
          if (st._sync) st._sync();
        }
      }
    }
  }

  return { has, getState, renderStep2, getStep3Html, handle3D };
})();
