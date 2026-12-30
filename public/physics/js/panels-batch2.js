/* ==================== BATCH 2: 6 ACOUSTICS, OPTICS & THERMAL PANELS ==================== */
window.Batch2Panels = (function () {
  const states = {
    vacuum: { airPct: 100, ringing: true },
    sonar: { depth: 600, medium: 'seawater', _pingId: 0, logs: [] },
    eclipse: { angleDeg: 0, tiltDeg: 0, autoOrbit: false },
    prism: { incDeg: 48, darkroom: false },
    eye: { eyeType: 'myopia', glasses: 'none', objDist: 5.0 },
    engine: { cycleAngle: 370, playing: true, speed: 1.0 }
  };

  function has(expId) { return !!states[expId]; }
  function getState(expId) { return states[expId]; }
  function push3D(expId) { Physics3DEngine.updateExperiment3D(expId, states[expId]); }

  function renderStep2(expId, body, toast) {
    const $ = (s) => body.querySelector(s);

    if (expId === 'vacuum') {
      const st = states.vacuum;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>罩内气压</small><b class="c-blue" id="roVacP"></b></div>
            <div class="readout-box"><small>空气残余</small><b class="c-amber" id="roVacAir"></b></div>
            <div class="readout-box"><small>听觉响度</small><b class="c-rose" id="roVacDb"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>抽气机抽气（罩内空气含量）</span><span class="ctrl-val" id="lblVacAir"></span></div>
            <input type="range" class="p-range" id="vacAirSl" min="0" max="100" step="2" value="${st.airPct}">
          </div>
          <div class="p-btn-row" style="margin-bottom:7px;">
            <button class="p-btn primary" id="vacPumpBtn">💨 一键抽至接近真空</button>
            <button class="p-btn" id="vacFillBtn">🌬️ 放气恢复</button>
          </div>
          <div class="p-btn-row">
            <button class="p-btn" id="vacRingBtn"></button>
          </div>
        </div>
        <div class="p-status" id="vacStatus"></div>
      `;
      const sync = () => {
        const s = PhysicsCore.solveVacuum(st);
        $('#roVacP').textContent = s.pressureKPa.toFixed(1) + 'kPa';
        $('#roVacAir').textContent = s.airPct + '%';
        $('#roVacDb').textContent = s.db + ' dB';
        $('#lblVacAir').textContent = s.airPct + '% 空气';
        $('#vacAirSl').value = st.airPct;
        const rB = $('#vacRingBtn');
        rB.className = 'p-btn ' + (st.ringing ? 'active' : '');
        rB.textContent = st.ringing ? '🔔 闹钟：正在响铃振动' : '🔕 闹钟：已停止振动';
        $('#vacStatus').textContent = s.airPct <= 4
          ? '🌌 接近真空！看闹钟小锤仍在剧烈敲击，但没有空气介质，声波无法传出，响度降为 0 dB！'
          : `🔊 罩内剩余 ${s.airPct}% 空气，声波可借空气分子向外传播（响度约 ${s.db} dB）。`;
      };
      $('#vacAirSl').oninput = (e) => { st.airPct = parseInt(e.target.value, 10); push3D('vacuum'); sync(); };
      $('#vacPumpBtn').onclick = () => { st.airPct = 0; push3D('vacuum'); sync(); toast('💨 已抽至接近真空：小锤仍在振动，但听不到声音！'); };
      $('#vacFillBtn').onclick = () => { st.airPct = 100; push3D('vacuum'); sync(); toast('🌬️ 已重新放入空气，声音恢复清晰！'); };
      $('#vacRingBtn').onclick = () => { st.ringing = !st.ringing; push3D('vacuum'); sync(); };
      sync();
      return;
    }

    if (expId === 'sonar') {
      const st = states.sonar;
      body.innerHTML = `
        <div class="p-card">
          <div class="cinema-hero-metric">
            <div><span class="big-num" id="roSnHero">600</span><span class="big-unit">m</span></div>
            <span class="zone-tag" id="roSnZone">中层弱光带</span>
          </div>
          <div class="readout-grid">
            <div class="readout-box"><small>海底深度 s</small><b class="c-blue" id="roSnD"></b></div>
            <div class="readout-box"><small>传播声速 v</small><b class="c-amber" id="roSnV"></b></div>
            <div class="readout-box"><small>回波时间 t</small><b class="c-rose" id="roSnT"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>🌊 深海海域快速定位</span></div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="snD150">150m</button>
            <button class="chip-sm" style="flex:1" id="snD600">600m</button>
            <button class="chip-sm" style="flex:1" id="snD1000">1000m</button>
            <button class="chip-sm" style="flex:1" id="snD1500">1500m</button>
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>精细调节海深 s</span><span class="ctrl-val" id="lblSnD"></span></div>
            <input type="range" class="p-range" id="snDSl" min="150" max="1500" step="50" value="${st.depth}">
          </div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="snSea">🌊 海水 (1500 m/s)</button>
            <button class="chip-sm" style="flex:1" id="snAir">💨 空气 (340 m/s)</button>
          </div>
          <button class="p-btn primary" id="snPingBtn">📡 发射超声波脉冲（点 3D 深潜器也可）</button>
        </div>
        <div class="p-card">
          <div class="p-card-title">
            <span>📋 声呐测量记录表</span>
            <button class="chip-sm" id="snClrLog">清空</button>
          </div>
          <table class="cinema-data-table">
            <thead><tr><th>介质</th><th>深度 s</th><th>回波 t</th></tr></thead>
            <tbody id="snLogBody"></tbody>
          </table>
        </div>
        <div class="p-status" id="snStatus"></div>
      `;
      const sync = () => {
        if (!$('#roSnD')) return;
        const s = PhysicsCore.solveSonar(st);
        $('#roSnHero').textContent = s.depth;
        $('#roSnZone').textContent = s.depth <= 350 ? '浅海透光带' : (s.depth <= 950 ? '中层弱光带' : '深渊无光带');
        $('#roSnD').textContent = s.depth + 'm';
        $('#roSnV').textContent = s.speed + 'm/s';
        $('#roSnT').textContent = s.echoTime.toFixed(2) + 's';
        $('#lblSnD').textContent = s.depth + ' m';
        $('#snDSl').value = st.depth;
        [150, 600, 1000, 1500].forEach((d) => {
          $('#snD' + d).className = 'chip-sm ' + (st.depth === d ? 'on' : '');
        });
        $('#snSea').className = 'chip-sm ' + (st.medium === 'seawater' ? 'on' : '');
        $('#snAir').className = 'chip-sm ' + (st.medium === 'air' ? 'on' : '');
        const tb = $('#snLogBody');
        tb.innerHTML = st.logs.length
          ? st.logs.slice(-4).reverse().map((r) => `<tr><td>${r.med}</td><td>${r.d} m</td><td>${r.t} s</td></tr>`).join('')
          : `<tr><td colspan="3" style="color:#64748b;text-align:center;">发射声呐脉冲后自动记录数据</td></tr>`;
        $('#snStatus').textContent = `📐 回声测距验证：s = ½ × ${s.speed} m/s × ${s.echoTime.toFixed(2)} s = ${s.depth} m（青色下潜波 → 海底闪光 → 金色回波）。`;
      };
      const firePing = () => {
        st._pingId = Date.now();
        AudioFX.playKnobTick();
        const s = PhysicsCore.solveSonar(st);
        st.logs.push({ med: st.medium === 'air' ? '空气' : '海水', d: s.depth, t: s.echoTime.toFixed(2) });
        push3D('sonar');
        sync();
        toast(`📡 发射超声波！预计 ${s.echoTime.toFixed(2)} s 后收到海底回波`);
      };
      st._sync = sync;
      st._firePing = firePing;
      [150, 600, 1000, 1500].forEach((d) => {
        $('#snD' + d).onclick = () => { st.depth = d; AudioFX.playKnobTick(); push3D('sonar'); sync(); };
      });
      $('#snDSl').oninput = (e) => { st.depth = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('sonar'); sync(); };
      $('#snSea').onclick = () => { st.medium = 'seawater'; AudioFX.playSwitch(true); push3D('sonar'); sync(); };
      $('#snAir').onclick = () => { st.medium = 'air'; AudioFX.playSwitch(true); push3D('sonar'); sync(); };
      $('#snPingBtn').onclick = firePing;
      $('#snClrLog').onclick = () => { st.logs = []; sync(); };
      sync();
      return;
    }

    if (expId === 'eclipse') {
      const st = states.eclipse;
      body.innerHTML = `
        <div class="p-card">
          <div class="cinema-hero-metric">
            <div><span class="big-num" id="roEcDeg">0</span><span class="big-unit">°</span></div>
            <span class="zone-tag" id="roEcTag">日全食</span>
          </div>
          <div style="font-size:13.5px;font-weight:700;color:#f1f5f9;margin-bottom:8px;" id="roEcPhen"></div>
          <div class="p-btn-row" style="margin-bottom:6px;">
            <button class="chip-sm" style="flex:1" id="ecSolar">🌑 日全食</button>
            <button class="chip-sm" style="flex:1" id="ecSolarP">🌘 日偏食</button>
            <button class="chip-sm" style="flex:1" id="ecLunar">🔴 月全食</button>
          </div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="ecLunarP">🌗 月偏食</button>
            <button class="chip-sm" style="flex:1" id="ecAuto"></button>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>月球公转角（可直接拖转 3D 月球）</span><span class="ctrl-val" id="lblEcAng"></span></div>
            <input type="range" class="p-range" id="ecAngSl" min="0" max="360" step="1" value="${st.angleDeg}">
          </div>
          <div class="ctrl-group" style="margin-bottom:4px;">
            <div class="ctrl-label"><span>白道轨道倾角（为什么非每月食）</span><span class="ctrl-val" id="lblEcTilt"></span></div>
            <input type="range" class="p-range" id="ecTiltSl" min="-8" max="8" step="0.5" value="${st.tiltDeg}">
          </div>
        </div>
        <div class="p-status" id="ecStatus"></div>
      `;
      const sync = () => {
        if (!$('#roEcPhen')) return;
        const s = PhysicsCore.solveEclipse(st);
        $('#roEcDeg').textContent = Math.round(s.angleDeg);
        $('#roEcTag').textContent = s.code === 'solar' ? '日食天象' : (s.code === 'lunar' ? '月食天象' : '常规公转');
        $('#roEcPhen').textContent = s.phenomenon;
        $('#lblEcAng').textContent = Math.round(s.angleDeg) + '°';
        $('#lblEcTilt').textContent = st.tiltDeg.toFixed(1) + '°';
        $('#ecAngSl').value = Math.round(s.angleDeg);
        $('#ecAuto').textContent = st.autoOrbit ? '⏸ 暂停公转' : '▶ 自动公转';
        $('#ecAuto').className = 'chip-sm ' + (st.autoOrbit ? 'on' : '');
        $('#ecStatus').textContent = s.code === 'solar'
          ? '🌑 日食成因：月球转到太阳和地球之间，月球本影直接投射到地球表面形成黑影！'
          : (s.code === 'lunar'
            ? '🔴 月食成因：地球挡在太阳和月球之间，月球进入地球本影区，经大气瑞利散射呈现暗红血月！'
            : '✨ 提示：直接用鼠标拖转 3D 月球，或一键定位 0° 看日食、180° 看血月！');
      };
      st._sync = sync;
      $('#ecSolar').onclick = () => { st.autoOrbit = false; st.angleDeg = 0; st.tiltDeg = 0; AudioFX.playChime(); push3D('eclipse'); sync(); };
      $('#ecSolarP').onclick = () => { st.autoOrbit = false; st.angleDeg = 7; st.tiltDeg = 1.5; AudioFX.playKnobTick(); push3D('eclipse'); sync(); };
      $('#ecLunar').onclick = () => { st.autoOrbit = false; st.angleDeg = 180; st.tiltDeg = 0; AudioFX.playChime(); push3D('eclipse'); sync(); };
      $('#ecLunarP').onclick = () => { st.autoOrbit = false; st.angleDeg = 171; st.tiltDeg = 1.5; AudioFX.playKnobTick(); push3D('eclipse'); sync(); };
      $('#ecAuto').onclick = () => { st.autoOrbit = !st.autoOrbit; AudioFX.playSwitch(st.autoOrbit); push3D('eclipse'); sync(); };
      $('#ecAngSl').oninput = (e) => { st.autoOrbit = false; st.angleDeg = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('eclipse'); sync(); };
      $('#ecTiltSl').oninput = (e) => { st.tiltDeg = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('eclipse'); sync(); };
      sync();
      return;
    }

    if (expId === 'prism') {
      const st = states.prism;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>入射角 i</small><b class="c-amber" id="roPrI"></b></div>
            <div class="readout-box"><small>红光偏折</small><b class="c-rose" id="roPrR"></b></div>
            <div class="readout-box"><small>紫光偏折</small><b class="c-blue" id="roPrV"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>旋转三棱镜（入射角 i）</span><span class="ctrl-val" id="lblPrI"></span></div>
            <input type="range" class="p-range" id="prISl" min="30" max="68" step="1" value="${st.incDeg}">
          </div>
          <div class="p-btn-row">
            <button class="p-btn" id="prDarkBtn"></button>
          </div>
        </div>
        <div class="p-status">🌈 规律：玻璃对<b>红光</b>折射率最小（偏折最小），对<b>紫光</b>折射率最大（偏折最大），白光因此分解为红橙黄绿青蓝紫七色光！</div>
      `;
      const sync = () => {
        if (!$('#roPrI')) return;
        const s = PhysicsCore.solvePrism(st);
        $('#roPrI').textContent = s.incDeg + '°';
        $('#roPrR').textContent = s.rays[0].devDeg.toFixed(1) + '°';
        $('#roPrV').textContent = s.rays[6].devDeg.toFixed(1) + '°';
        $('#lblPrI').textContent = s.incDeg + '°';
        $('#prISl').value = st.incDeg;
        const dB = $('#prDarkBtn');
        dB.className = 'p-btn ' + (st.darkroom ? 'active' : '');
        dB.textContent = st.darkroom ? '☀️ 退出暗室光谱模式' : '🌙 开启暗室光谱演示';
      };
      st._sync = sync;
      $('#prISl').oninput = (e) => { st.incDeg = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('prism'); sync(); };
      $('#prDarkBtn').onclick = () => { st.darkroom = !st.darkroom; AudioFX.playSwitch(st.darkroom); Physics3DEngine.setDarkroom(st.darkroom); push3D('prism'); sync(); };
      sync();
      return;
    }

    if (expId === 'eye') {
      const st = states.eye;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-card-title"><span>👁️ 选择眼球视力状态</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="eyNorm">正常眼</button>
            <button class="chip-sm" style="flex:1" id="eyMyo">近视眼</button>
            <button class="chip-sm" style="flex:1" id="eyHyp">远视眼</button>
          </div>
          <div class="p-card-title"><span>👓 试戴矫正眼镜</span></div>
          <div class="p-btn-row">
            <button class="chip-sm" style="flex:1" id="glNone">不戴眼镜</button>
            <button class="chip-sm" style="flex:1" id="glConc">凹透镜</button>
            <button class="chip-sm" style="flex:1" id="glConv">凸透镜</button>
          </div>
        </div>
        <div class="p-status" id="eyStatus"></div>
      `;
      const sync = () => {
        if (!$('#eyNorm')) return;
        const s = PhysicsCore.solveEye(st);
        $('#eyNorm').className = 'chip-sm ' + (st.eyeType === 'normal' ? 'on' : '');
        $('#eyMyo').className = 'chip-sm ' + (st.eyeType === 'myopia' ? 'on' : '');
        $('#eyHyp').className = 'chip-sm ' + (st.eyeType === 'hyperopia' ? 'on' : '');
        $('#glNone').className = 'chip-sm ' + (st.glasses === 'none' ? 'on' : '');
        $('#glConc').className = 'chip-sm ' + (st.glasses === 'concave' ? 'on' : '');
        $('#glConv').className = 'chip-sm ' + (st.glasses === 'convex' ? 'on' : '');
        const sb = $('#eyStatus');
        sb.className = 'p-status ' + (s.isSharp ? '' : 'warn');
        sb.textContent = (s.isSharp ? '✅ 视力清晰！' : '⚠️ 成像模糊：') + s.statusText + '。';
      };
      st._sync = sync;
      $('#eyNorm').onclick = () => { st.eyeType = 'normal'; st.glasses = 'none'; AudioFX.playSwitch(true); push3D('eye'); sync(); };
      $('#eyMyo').onclick = () => { st.eyeType = 'myopia'; st.glasses = 'none'; AudioFX.playSwitch(true); push3D('eye'); sync(); };
      $('#eyHyp').onclick = () => { st.eyeType = 'hyperopia'; st.glasses = 'none'; AudioFX.playSwitch(true); push3D('eye'); sync(); };
      $('#glNone').onclick = () => { st.glasses = 'none'; AudioFX.playSwitch(false); push3D('eye'); sync(); };
      $('#glConc').onclick = () => { st.glasses = 'concave'; AudioFX.playSwitch(true); push3D('eye'); sync(); };
      $('#glConv').onclick = () => { st.glasses = 'convex'; AudioFX.playSwitch(true); push3D('eye'); sync(); };
      sync();
      return;
    }

    if (expId === 'engine') {
      const st = states.engine;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-card-title"><span>🔥 当前运行冲程</span><span style="font-family:var(--mono);color:#2e9e6f" id="roEnDeg"></span></div>
          <div style="font-size:16px;font-weight:800;color:#1c2c3d;margin-bottom:4px;" id="roEnName"></div>
          <div style="font-size:12px;color:#5e6d7e;" id="roEnEnergy"></div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>⚙️ 单步定位四冲程</span></div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="enS0">1.吸气</button>
            <button class="chip-sm" style="flex:1" id="enS1">2.压缩</button>
            <button class="chip-sm" style="flex:1" id="enS2">3.做功</button>
            <button class="chip-sm" style="flex:1" id="enS3">4.排气</button>
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>手动旋转曲轴（0° ~ 720° = 2 圈）</span><span class="ctrl-val" id="lblEnDeg"></span></div>
            <input type="range" class="p-range" id="enDegSl" min="0" max="719" step="2" value="${Math.round(st.cycleAngle)}">
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="enPlayBtn"></button>
          </div>
        </div>
        <div class="p-status">💡 提示：点击底部「🐢 0.25x 慢放」可慢动作细看火花塞点火与进排气门交替开合！</div>
      `;
      const sync = () => {
        if (!$('#roEnName')) return;
        const s = PhysicsCore.solveEngine(st);
        $('#roEnName').textContent = `${s.strokeIdx + 1}. ${s.strokeName}`;
        $('#roEnEnergy').textContent = s.energy;
        $('#roEnDeg').textContent = `${Math.round(s.deg)}° / 720°`;
        $('#lblEnDeg').textContent = `${Math.round(s.deg)}°`;
        $('#enDegSl').value = Math.round(s.deg);
        [0, 1, 2, 3].forEach((idx) => {
          $('#enS' + idx).className = 'chip-sm ' + (s.strokeIdx === idx ? 'on' : '');
        });
        $('#enPlayBtn').textContent = st.playing ? '⏸ 暂停运转（手动拆解）' : '▶ 启动四冲程连续运转';
      };
      st._onTick = sync;
      [0, 1, 2, 3].forEach((idx) => {
        $('#enS' + idx).onclick = () => {
          st.playing = false;
          st.cycleAngle = idx * 180 + (idx === 2 ? 12 : 90);
          push3D('engine');
          sync();
        };
      });
      $('#enDegSl').oninput = (e) => { st.playing = false; st.cycleAngle = parseFloat(e.target.value); push3D('engine'); sync(); };
      $('#enPlayBtn').onclick = () => { st.playing = !st.playing; push3D('engine'); sync(); };
      sync();
    }
  }

  function getStep3Html(expId) {
    if (expId === 'vacuum') {
      const s = PhysicsCore.solveVacuum(states.vacuum);
      return `<div class="p-card"><div class="p-card-title">📐 声学介质规律验证</div><div class="p-status" style="font-size:12px;">当前空气残余 ${s.airPct}%（${s.pressureKPa.toFixed(1)} kPa），响度 ${s.db} dB。结论：声音靠介质传播，真空不能传声。</div></div>`;
    }
    if (expId === 'sonar') {
      const s = PhysicsCore.solveSonar(states.sonar);
      return `<div class="p-card"><div class="p-card-title">📐 回声测距公式验证</div><div class="formula-box" style="font-size:12.5px;">s = ½ × ${s.speed} × ${s.echoTime.toFixed(2)} = ${s.depth} m</div></div>`;
    }
    if (expId === 'eclipse') {
      const s = PhysicsCore.solveEclipse(states.eclipse);
      return `<div class="p-card"><div class="p-card-title">📐 光的直线传播验证</div><div class="p-status" style="font-size:12px;">当前状态：<b>${s.phenomenon}</b>（月球公转角 ${Math.round(s.angleDeg)}°）。</div></div>`;
    }
    if (expId === 'prism') {
      const s = PhysicsCore.solvePrism(states.prism);
      return `<div class="p-card"><div class="p-card-title">📐 斯涅尔折射色散验证</div><div class="p-status" style="font-size:12px;">入射角 ${s.incDeg}° 时，红光偏折 ${s.rays[0].devDeg.toFixed(1)}°，紫光偏折 ${s.rays[6].devDeg.toFixed(1)}°，色散张角 ${s.spreadDeg.toFixed(1)}°。</div></div>`;
    }
    if (expId === 'eye') {
      const s = PhysicsCore.solveEye(states.eye);
      return `<div class="p-card"><div class="p-card-title">📐 视力矫正结论验证</div><div class="p-status" style="font-size:12px;">${s.statusText}。口诀：<b>近视戴凹透镜，远视戴凸透镜</b>。</div></div>`;
    }
    if (expId === 'engine') {
      const s = PhysicsCore.solveEngine(states.engine);
      return `<div class="p-card"><div class="p-card-title">📐 四冲程内燃机验证</div><div class="p-status" style="font-size:12px;">当前：<b>${s.strokeName}</b>。完整周期 720°（曲轴 2 圈），对外做功 1 次。</div></div>`;
    }
    return '';
  }

  function handle3D(expId, action, val, body, toast) {
    if (expId === 'sonar' && action === 'fire-ping') {
      if (states.sonar._firePing) states.sonar._firePing();
      return;
    }
    if (expId === 'eclipse' && action === 'drag-moon' && val) {
      const st = states.eclipse;
      st.autoOrbit = false;
      st.angleDeg = (((val.startVal || 0) + val.dx * 0.75) % 360 + 360) % 360;
      if (window.AudioFX) AudioFX.playCompassGlide();
      push3D('eclipse');
      if (st._sync) st._sync();
      return;
    }
    if (expId === 'prism' && action === 'drag-prism' && val) {
      const st = states.prism;
      st.incDeg = Math.max(30, Math.min(68, Math.round((val.startVal || 48) + val.dx * 0.25)));
      if (window.AudioFX) AudioFX.playKnobTick();
      push3D('prism');
      if (st._sync) st._sync();
      return;
    }
    if (expId === 'eye' && action === 'cycle-glasses') {
      const st = states.eye;
      const order = ['none', 'concave', 'convex'];
      st.glasses = order[(order.indexOf(st.glasses) + 1) % order.length];
      if (window.AudioFX) AudioFX.playSwitch(st.glasses !== 'none');
      push3D('eye');
      if (st._sync) st._sync();
      if (toast) toast('👓 已切换镜片：' + (st.glasses === 'none' ? '不戴眼镜' : (st.glasses === 'concave' ? '凹透镜（矫正近视）' : '凸透镜（矫正远视）')));
      return;
    }
    if (expId === 'engine' && action === 'toggle-engine') {
      const st = states.engine;
      st.playing = !st.playing;
      if (window.AudioFX) AudioFX.playSwitch(st.playing);
      push3D('engine');
      if (st._onTick) st._onTick();
      if (toast) toast(st.playing ? '▶ 发动机已启动运转' : '⏸ 发动机已暂停，可手动拆解四冲程');
    }
  }

  return { has, getState, renderStep2, getStep3Html, handle3D };
})();
