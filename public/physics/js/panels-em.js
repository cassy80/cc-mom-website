/* ==================== BATCH 1: 6 EM EXPERIMENTS INQUIRY PANELS & INTERACTIONS ==================== */
window.EMPanels = (function () {
  const states = {
    rheostat: { U: 6, Rmax: 20, Rbulb: 10, pos: 0.5, closed: true, wiring: 'valid' },
    magnet: { mode: 'bar', pairMode: 'attract', dist: 2.8, magX: 0, magZ: 0, compassX: 0, compassZ: 1.8, showLines: true, showFilings: false },
    oersted: { mode: 'oersted', closed: true, dir: 1, I: 2.0, turns: 10 },
    electromagnet: { mode: 'crane', closed: true, I: 2.0, turns: 60, hasCore: true },
    motor: { closed: true, U: 6, currentDir: 1, magnetDir: 1, commutator: true },
    generator: { mode: 'cut', closed: true, magnetDir: 1, rpm: 45, playing: true, rodX: 0, rodY: 0, rodVx: 0, rodVy: 0, phase: 0 }
  };

  function has(expId) {
    return !!states[expId];
  }

  function getState(expId) {
    return states[expId];
  }

  function push3D(expId) {
    Physics3DEngine.updateExperiment3D(expId, states[expId]);
  }

  /* ---------- STEP 2 PANELS ---------- */
  function renderStep2(expId, body, toast) {
    const $ = (s) => body.querySelector(s);

    if (expId === 'rheostat') {
      const st = states.rheostat;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-card-title"><span>⚡ 实时电路读数</span><span style="font-size:11px;color:#2e9e6f">可拖 3D 滑片 P</span></div>
          <div class="readout-grid">
            <div class="readout-box"><small>接入阻值 R变</small><b class="c-rose" id="roRhR"></b></div>
            <div class="readout-box"><small>电路电流 I</small><b class="c-blue" id="roRhI"></b></div>
            <div class="readout-box"><small>灯泡功率 P</small><b class="c-amber" id="roRhP"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>🔌 接线方式对比</span></div>
          <div class="p-btn-row" style="margin-bottom:10px;">
            <button class="chip-sm" style="flex:1" id="wValid">✅ 一上一下</button>
            <button class="chip-sm" style="flex:1" id="wTop">⚠️ 同上(0Ω)</button>
            <button class="chip-sm" style="flex:1" id="wBot">🔒 同下(最大)</button>
          </div>
          <div class="ctrl-group">
            <div class="ctrl-label"><span>滑片 P 位置（左 A → 右 B）</span><span class="ctrl-val" id="lblRhPos"></span></div>
            <input type="range" class="p-range" id="rhPosSl" min="0" max="1" step="0.02" value="${st.pos}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>电源电压 U</span><span class="ctrl-val" id="lblRhU"></span></div>
            <input type="range" class="p-range" id="rhUSl" min="1.5" max="12" step="0.5" value="${st.U}">
          </div>
          <button class="p-btn" id="rhSwBtn"></button>
        </div>
        <div class="p-status" id="rhStatus"></div>
      `;
      const sync = () => {
        const s = PhysicsCore.solveRheostat(st);
        $('#roRhR').textContent = s.R_eff.toFixed(1) + 'Ω';
        $('#roRhI').textContent = s.I.toFixed(2) + 'A';
        $('#roRhP').textContent = s.P_bulb.toFixed(2) + 'W';
        $('#lblRhPos').textContent = Math.round(st.pos * 100) + '%';
        $('#lblRhU').textContent = st.U.toFixed(1) + ' V';
        $('#rhPosSl').value = st.pos;
        $('#rhUSl').value = st.U;
        $('#wValid').className = 'chip-sm ' + (st.wiring === 'valid' ? 'on' : '');
        $('#wTop').className = 'chip-sm ' + (st.wiring === 'top' ? 'off-bulb' : '');
        $('#wBot').className = 'chip-sm ' + (st.wiring === 'bottom' ? 'on' : '');
        const swB = $('#rhSwBtn');
        swB.className = 'p-btn ' + (st.closed ? 'primary' : '');
        swB.textContent = st.closed ? '🔌 开关：闭合（点击断开）' : '⏸ 开关：断开（点击闭合）';
        const sb = $('#rhStatus');
        sb.className = 'p-status ' + (st.wiring === 'top' ? 'warn' : '');
        if (!st.closed) sb.textContent = '⏸ 开关已断开，电路无电流。闭合开关前记得把滑片移到最右端（最大阻值处）！';
        else if (st.wiring === 'top') sb.textContent = '⚠️ 错误接法「同上」：电流直接走上方金属杆，接入阻值恒为 0 Ω，滑片失效且电流极大！';
        else if (st.wiring === 'bottom') sb.textContent = `🔒 错误接法「同下」：整根电阻丝全部接入（恒为 ${st.Rmax} Ω），移动滑片 P 无法改变阻值。`;
        else sb.textContent = `✅ 正确接法「一上一下」：接入左下 A 端，滑片向右移→有效电阻丝变长→R变增大→电流减小、灯泡变暗。`;
      };
      $('#wValid').onclick = () => { st.wiring = 'valid'; AudioFX.playSwitch(true); push3D('rheostat'); sync(); };
      $('#wTop').onclick = () => { st.wiring = 'top'; AudioFX.playSwitch(true); push3D('rheostat'); sync(); toast('⚠️ 同上接法：金属杆短路，接入 0 Ω'); };
      $('#wBot').onclick = () => { st.wiring = 'bottom'; AudioFX.playSwitch(true); push3D('rheostat'); sync(); toast('🔒 同下接法：变成定值电阻，滑片失效'); };
      $('#rhPosSl').oninput = (e) => { st.pos = parseFloat(e.target.value); AudioFX.playSlideTick(0.8 + st.pos * 0.5); push3D('rheostat'); sync(); };
      $('#rhUSl').oninput = (e) => { st.U = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('rheostat'); sync(); };
      $('#rhSwBtn').onclick = () => { st.closed = !st.closed; AudioFX.playSwitch(st.closed); push3D('rheostat'); sync(); };
      body._sync = sync;
      sync();
      return;
    }

    if (expId === 'magnet') {
      const st = states.magnet;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-card-title"><span>🧲 磁体场景切换</span></div>
          <div class="p-btn-row" style="margin-bottom:8px;">
            <button class="chip-sm" style="flex:1" id="mgBar">条形磁铁</button>
            <button class="chip-sm" style="flex:1" id="mgU">蹄形磁铁</button>
            <button class="chip-sm" style="flex:1" id="mgPair">双磁铁互动</button>
          </div>
          <div id="mgPairBox" style="display:none;margin-bottom:8px;">
            <div class="p-btn-row" style="margin-bottom:6px;">
              <button class="p-btn" id="mgAttr">🟢 异名相吸 (N-S)</button>
              <button class="p-btn" id="mgRep">🔴 同名相斥 (N-N)</button>
            </div>
            <div class="ctrl-group" style="margin-bottom:4px;">
              <div class="ctrl-label"><span>两磁铁间距</span><span class="ctrl-val" id="lblMgDist"></span></div>
              <input type="range" class="p-range" id="mgDistSl" min="1.4" max="4.4" step="0.2" value="${st.dist}">
            </div>
          </div>
          <div class="p-btn-row">
            <button class="p-btn" id="mgLinesBtn"></button>
            <button class="p-btn" id="mgFilBtn"></button>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-title"><span>🧭 指南针探测读数</span><span style="font-size:11px;color:#2e9e6f">直接拖动 3D 指南针</span></div>
          <div class="readout-grid">
            <div class="readout-box"><small>磁针方位角</small><b class="c-blue" id="roMgAng"></b></div>
            <div class="readout-box"><small>相对磁感应</small><b class="c-amber" id="roMgB"></b></div>
            <div class="readout-box"><small>相互作用</small><b class="c-rose" id="roMgF"></b></div>
          </div>
        </div>
        <div class="p-status" id="mgStatus"></div>
      `;
      const sync = () => {
        const s = PhysicsCore.solveMagnetField(st);
        $('#mgBar').className = 'chip-sm ' + (st.mode === 'bar' ? 'on' : '');
        $('#mgU').className = 'chip-sm ' + (st.mode === 'horseshoe' ? 'on' : '');
        $('#mgPair').className = 'chip-sm ' + (st.mode === 'pair' ? 'on' : '');
        $('#mgPairBox').style.display = st.mode === 'pair' ? '' : 'none';
        $('#mgAttr').className = 'p-btn ' + (st.pairMode === 'attract' ? 'primary' : '');
        $('#mgRep').className = 'p-btn ' + (st.pairMode === 'repel' ? 'active' : '');
        $('#lblMgDist').textContent = st.dist.toFixed(1) + ' cm';
        $('#mgDistSl').value = st.dist;
        $('#mgLinesBtn').className = 'p-btn ' + (st.showLines ? 'active' : '');
        $('#mgLinesBtn').textContent = st.showLines ? '👁 隐藏 3D 磁感线' : '👁 显示 3D 磁感线';
        $('#mgFilBtn').className = 'p-btn ' + (st.showFilings ? 'active' : '');
        $('#mgFilBtn').textContent = st.showFilings ? '✨ 隐藏 3D 铁屑' : '✨ 撒上 3D 铁屑';
        const deg = Math.round(((s.angle * 180) / Math.PI + 360) % 360);
        $('#roMgAng').textContent = deg + '°';
        $('#roMgB').textContent = Math.min(9.9, s.Bmag * 2.5).toFixed(1) + 'mT';
        $('#roMgF').textContent = st.mode === 'pair' ? (st.pairMode === 'attract' ? '相吸' : '相斥') : '单磁体';
        $('#mgStatus').textContent = st.mode === 'pair'
          ? (st.pairMode === 'attract' ? '🟢 N-S 异名磁极相互吸引，磁感线从左 N 极直奔右 S 极！' : '🔴 N-N 同名磁极相互排斥，中间磁感线彼此排开形成空白区！')
          : '🧭 用鼠标直接拖动桌上的 3D 黄铜指南针，观察红头（N极）永远顺着磁感线箭头方向指向 S 极！';
      };
      $('#mgBar').onclick = () => { st.mode = 'bar'; st.magX = 0; st.magZ = 0; push3D('magnet'); sync(); };
      $('#mgU').onclick = () => { st.mode = 'horseshoe'; st.magX = 0; st.magZ = 0; push3D('magnet'); sync(); };
      $('#mgPair').onclick = () => { st.mode = 'pair'; st.magX = 0; st.magZ = 0; push3D('magnet'); sync(); };
      $('#mgAttr').onclick = () => { st.pairMode = 'attract'; push3D('magnet'); sync(); };
      $('#mgRep').onclick = () => { st.pairMode = 'repel'; push3D('magnet'); sync(); };
      $('#mgDistSl').oninput = (e) => { st.dist = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('magnet'); sync(); };
      $('#mgLinesBtn').onclick = () => { st.showLines = !st.showLines; push3D('magnet'); sync(); };
      $('#mgFilBtn').onclick = () => { st.showFilings = !st.showFilings; push3D('magnet'); sync(); };
      body._sync = sync;
      sync();
      return;
    }

    if (expId === 'oersted') {
      const st = states.oersted;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-btn-row">
            <button class="p-btn" id="oeWireBtn">⚡ 奥斯特直导线</button>
            <button class="p-btn" id="oeSolBtn">🌀 通电螺线管</button>
          </div>
        </div>
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>电流大小</small><b class="c-blue" id="roOeI"></b></div>
            <div class="readout-box"><small>电流方向</small><b class="c-amber" id="roOeDir"></b></div>
            <div class="readout-box"><small id="roOeLbl3">磁针偏角</small><b class="c-rose" id="roOeVal3"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>电源电流 I</span><span class="ctrl-val" id="lblOeI"></span></div>
            <input type="range" class="p-range" id="oeISl" min="0.5" max="4.0" step="0.5" value="${st.I}">
          </div>
          <div class="p-btn-row" style="margin-bottom:7px;">
            <button class="p-btn" id="oeSwBtn"></button>
          </div>
          <div class="p-btn-row">
            <button class="p-btn primary" id="oeRevBtn">🔄 对调电源正负极（反转电流）</button>
          </div>
        </div>
        <div class="p-status" id="oeStatus"></div>
      `;
      const sync = () => {
        const s = PhysicsCore.solveOersted(st);
        $('#oeWireBtn').className = 'p-btn ' + (st.mode === 'oersted' ? 'active' : '');
        $('#oeSolBtn').className = 'p-btn ' + (st.mode === 'solenoid' ? 'active' : '');
        $('#roOeI').textContent = s.I.toFixed(1) + 'A';
        $('#roOeDir').textContent = st.dir === 1 ? '左 → 右' : '右 → 左';
        $('#lblOeI').textContent = st.I.toFixed(1) + ' A';
        $('#oeISl').value = st.I;
        if (st.mode === 'oersted') {
          $('#roOeLbl3').textContent = '磁针偏转';
          $('#roOeVal3').textContent = s.closed ? (s.deflectDeg > 0 ? '+' : '') + Math.round(s.deflectDeg) + '°' : '0°';
        } else {
          $('#roOeLbl3').textContent = '螺线管磁极';
          $('#roOeVal3').textContent = s.closed ? `左${s.leftPole} 右${s.rightPole}` : '无磁';
        }
        const swB = $('#oeSwBtn');
        swB.className = 'p-btn ' + (st.closed ? 'primary' : '');
        swB.textContent = st.closed ? '🔌 开关：已闭合（点我断开）' : '⏸ 开关：已断开（点我闭合）';
        $('#oeStatus').textContent = !st.closed
          ? '⏸ 开关断开：电流为 0，周围磁场消失，小磁针复位！'
          : (st.mode === 'oersted'
            ? `⚡ 奥斯特实验：通电直导线周围产生环形磁场，小磁针偏转 ${Math.round(Math.abs(s.deflectDeg))}°！点击反转电流看磁针反向偏转。`
            : `🌀 安培定则：右手四指顺着线圈电流方向握住螺线管，大拇指指向右端为 ${s.rightPole} 极，左端为 ${s.leftPole} 极！`);
      };
      $('#oeWireBtn').onclick = () => { st.mode = 'oersted'; push3D('oersted'); sync(); };
      $('#oeSolBtn').onclick = () => { st.mode = 'solenoid'; push3D('oersted'); sync(); };
      $('#oeISl').oninput = (e) => { st.I = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('oersted'); sync(); };
      $('#oeSwBtn').onclick = () => { st.closed = !st.closed; AudioFX.playSwitch(st.closed); push3D('oersted'); sync(); };
      $('#oeRevBtn').onclick = () => { st.dir *= -1; AudioFX.playSwitch(true); push3D('oersted'); sync(); toast('🔄 已反转电流方向，观察小磁针翻转！'); };
      body._sync = sync;
      sync();
      return;
    }

    if (expId === 'electromagnet') {
      const st = states.electromagnet;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-btn-row">
            <button class="p-btn" id="emCraneBtn">🏗️ 电磁起重机(吸钉)</button>
            <button class="p-btn" id="emRelayBtn">🔔 电磁继电器</button>
          </div>
        </div>
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>控制电流</small><b class="c-blue" id="roEmI"></b></div>
            <div class="readout-box"><small>磁性强度</small><b class="c-amber" id="roEmB"></b></div>
            <div class="readout-box"><small id="roEmLbl3">吸起铁钉</small><b class="c-rose" id="roEmVal3"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group">
            <div class="ctrl-label"><span>控制电流 I</span><span class="ctrl-val" id="lblEmI"></span></div>
            <input type="range" class="p-range" id="emISl" min="0.5" max="3.0" step="0.25" value="${st.I}">
          </div>
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>线圈匝数 N</span><span class="ctrl-val" id="lblEmN"></span></div>
            <input type="range" class="p-range" id="emNSl" min="20" max="100" step="10" value="${st.turns}">
          </div>
          <div class="p-btn-row" style="margin-bottom:7px;">
            <button class="p-btn" id="emCoreBtn"></button>
            <button class="p-btn" id="emSwBtn"></button>
          </div>
        </div>
        <div class="p-status" id="emStatus"></div>
      `;
      const sync = () => {
        const s = PhysicsCore.solveElectromagnet(st);
        $('#emCraneBtn').className = 'p-btn ' + (st.mode === 'crane' ? 'active' : '');
        $('#emRelayBtn').className = 'p-btn ' + (st.mode === 'relay' ? 'active' : '');
        $('#roEmI').textContent = s.I.toFixed(1) + 'A';
        $('#roEmB').textContent = Math.round(s.strength * 100) + '%';
        $('#lblEmI').textContent = st.I.toFixed(2) + ' A';
        $('#emISl').value = st.I;
        $('#lblEmN').textContent = st.turns + ' 匝';
        if (st.mode === 'crane') {
          $('#roEmLbl3').textContent = '吸起铁钉';
          $('#roEmVal3').textContent = s.nailsLifted + ' / 12';
        } else {
          $('#roEmLbl3').textContent = '高压灯泡';
          $('#roEmVal3').textContent = s.relayClosed ? '💡 点亮' : '熄灭';
        }
        $('#emCoreBtn').className = 'p-btn ' + (st.hasCore ? 'active' : '');
        $('#emCoreBtn').textContent = st.hasCore ? '🔩 软铁芯：已插入' : '⬜ 软铁芯：已拔出';
        $('#emSwBtn').className = 'p-btn ' + (st.closed ? 'primary' : '');
        $('#emSwBtn').textContent = st.closed ? '🔌 通电中' : '⏸ 已断电';
        $('#emStatus').textContent = !st.closed
          ? '⏸ 低压开关断开：电磁铁磁性瞬间消失，铁钉全部跌落（软铁不保留剩磁）！'
          : (st.mode === 'crane'
            ? (st.hasCore ? `🏗️ 已插入软铁芯，当前吸起 ${s.nailsLifted} 枚铁钉！试试拔出铁芯或增减匝数对比。` : `⚠️ 拔出软铁芯后磁性大幅减弱，仅吸起 ${s.nailsLifted} 枚铁钉！`)
            : (s.relayClosed ? '🔔 电磁铁吸下衔铁，动触点闭合，高压工作电路灯泡被安全点亮！' : '⚠️ 当前电磁铁磁性不足以吸合衔铁，请增大电流、匝数或插入铁芯。'));
      };
      $('#emCraneBtn').onclick = () => { st.mode = 'crane'; push3D('electromagnet'); sync(); };
      $('#emRelayBtn').onclick = () => { st.mode = 'relay'; push3D('electromagnet'); sync(); };
      $('#emISl').oninput = (e) => { st.I = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('electromagnet'); sync(); };
      $('#emNSl').oninput = (e) => { st.turns = parseInt(e.target.value, 10); AudioFX.playKnobTick(); push3D('electromagnet'); sync(); };
      $('#emCoreBtn').onclick = () => { st.hasCore = !st.hasCore; AudioFX.playSwitch(st.hasCore); push3D('electromagnet'); sync(); };
      $('#emSwBtn').onclick = () => { st.closed = !st.closed; AudioFX.playSwitch(st.closed); push3D('electromagnet'); sync(); };
      body._sync = sync;
      sync();
      return;
    }

    if (expId === 'motor') {
      const st = states.motor;
      body.innerHTML = `
        <div class="p-card">
          <div class="readout-grid">
            <div class="readout-box"><small>转向</small><b class="c-blue" id="roMtDir"></b></div>
            <div class="readout-box"><small>转速</small><b class="c-amber" id="roMtRpm"></b></div>
            <div class="readout-box"><small>换向器</small><b class="c-rose" id="roMtCom"></b></div>
          </div>
        </div>
        <div class="p-card">
          <div class="ctrl-group" style="margin-bottom:10px;">
            <div class="ctrl-label"><span>电源电压 U（决定安培力大小）</span><span class="ctrl-val" id="lblMtU"></span></div>
            <input type="range" class="p-range" id="mtUSl" min="1.5" max="12" step="0.5" value="${st.U}">
          </div>
          <div class="p-btn-row" style="margin-bottom:7px;">
            <button class="p-btn" id="mtCurBtn">🔄 反转电流</button>
            <button class="p-btn" id="mtMagBtn">🧲 对调 N/S 极</button>
          </div>
          <div class="p-btn-row" style="margin-bottom:7px;">
            <button class="p-btn" id="mtComBtn"></button>
          </div>
          <div class="p-btn-row">
            <button class="p-btn" id="mtSwBtn"></button>
          </div>
        </div>
        <div class="p-status" id="mtStatus"></div>
      `;
      const sync = () => {
        const s = PhysicsCore.solveMotor(st);
        $('#roMtDir').textContent = !s.closed ? '停止' : (!s.commutator ? '来回摆动' : (s.spinDir > 0 ? '逆时针 ↺' : '顺时针 ↻'));
        $('#roMtRpm').textContent = s.commutator ? s.rpm + ' rpm' : '卡死';
        $('#roMtCom').textContent = s.commutator ? '已安装' : '已拆掉';
        $('#lblMtU').textContent = st.U.toFixed(1) + ' V';
        $('#mtComBtn').className = 'p-btn ' + (st.commutator ? 'active' : '');
        $('#mtComBtn').textContent = st.commutator ? '⚙️ 换向器：已安装（点击拆掉对比）' : '⚠️ 换向器：已拆掉（点击装回）';
        $('#mtSwBtn').className = 'p-btn ' + (st.closed ? 'primary' : '');
        $('#mtSwBtn').textContent = st.closed ? '🔌 开关：运行中（点我停止）' : '⏸ 开关：已断开（点我启动）';
        const sb = $('#mtStatus');
        sb.className = 'p-status ' + (!st.commutator ? 'warn' : '');
        if (!st.closed) sb.textContent = '⏸ 开关已断开，无电流通过线圈，安培力为 0。';
        else if (!st.commutator) sb.textContent = '⚠️ 拆掉换向器后，线圈越过平衡位置受力反向，只能停在竖直平面附近来回摆动！';
        else sb.textContent = '✅ 绿色箭头为左右边所受安培力，每转半圈换向器自动切换电流方向，实现持续旋转！可点底部「0.25x 慢放」细看。';
      };
      $('#mtUSl').oninput = (e) => { st.U = parseFloat(e.target.value); AudioFX.playKnobTick(); push3D('motor'); sync(); };
      $('#mtCurBtn').onclick = () => { st.currentDir *= -1; AudioFX.playSwitch(true); push3D('motor'); sync(); toast('🔄 已反转电流方向'); };
      $('#mtMagBtn').onclick = () => { st.magnetDir *= -1; AudioFX.playSwitch(true); push3D('motor'); sync(); toast('🧲 已对调定子 N / S 磁极'); };
      $('#mtComBtn').onclick = () => { st.commutator = !st.commutator; AudioFX.playSwitch(st.commutator); push3D('motor'); sync(); };
      $('#mtSwBtn').onclick = () => { st.closed = !st.closed; AudioFX.playSwitch(st.closed); push3D('motor'); sync(); };
      body._sync = sync;
      sync();
      return;
    }

    if (expId === 'generator') {
      const st = states.generator;
      body.innerHTML = `
        <div class="p-card">
          <div class="p-btn-row">
            <button class="p-btn" id="gnCutBtn">✂️ 切割磁感线</button>
            <button class="p-btn" id="gnAcBtn">⚡ 交流发电机</button>
          </div>
        </div>
        <div class="p-card">
          <div id="gnCutControls">
            <p class="p-desc" style="margin-bottom:8px;">用鼠标直接<b>左右拖动 3D 铜棒 ab</b> 切割竖直磁感线，或点下方演示按钮对比！</p>
            <div class="p-btn-row" style="margin-bottom:7px;">
              <button class="p-btn primary" id="gnSweepLR">↔️ 左右切割（有电流）</button>
              <button class="p-btn" id="gnSweepUD">↕️ 上下移动（无电流）</button>
            </div>
          </div>
          <div id="gnAcControls" style="display:none;">
            <div class="ctrl-group" style="margin-bottom:8px;">
              <div class="ctrl-label"><span>手摇转速</span><span class="ctrl-val" id="lblGnRpm"></span></div>
              <input type="range" class="p-range" id="gnRpmSl" min="15" max="120" step="5" value="${st.rpm}">
            </div>
            <div class="p-btn-row" style="margin-bottom:7px;">
              <button class="p-btn primary" id="gnPlayBtn"></button>
            </div>
            <svg class="mini-graph" id="gnWaveSvg" viewBox="0 0 260 92"></svg>
          </div>
          <div class="p-btn-row" style="margin-top:6px;">
            <button class="p-btn" id="gnMagBtn">🧲 对调磁极 N/S</button>
            <button class="p-btn" id="gnClBtn"></button>
          </div>
        </div>
        <div class="p-status" id="gnStatus"></div>
      `;
      const drawWave = () => {
        const svg = $('#gnWaveSvg');
        if (!svg) return;
        let d = 'M 10 46';
        for (let x = 0; x <= 240; x += 6) {
          const ph = (x / 240) * Math.PI * 4;
          const amp = st.closed && st.playing ? (st.rpm / 120) * 34 : 0;
          const y = 46 - Math.sin(ph) * amp * st.magnetDir;
          d += ` L ${10 + x} ${y.toFixed(1)}`;
        }
        svg.innerHTML = `
          <line x1="10" y1="46" x2="250" y2="46" stroke="#9aa7b5" stroke-dasharray="3 3"/>
          <path d="${d}" fill="none" stroke="#2e9e6f" stroke-width="2.4"/>
          <text x="14" y="16" font-size="10" fill="#5e6d7e">交流电 i-t 正弦波形（每圈变向 2 次）</text>
        `;
      };
      const sync = () => {
        $('#gnCutBtn').className = 'p-btn ' + (st.mode === 'cut' ? 'active' : '');
        $('#gnAcBtn').className = 'p-btn ' + (st.mode === 'ac' ? 'active' : '');
        $('#gnCutControls').style.display = st.mode === 'cut' ? '' : 'none';
        $('#gnAcControls').style.display = st.mode === 'ac' ? '' : 'none';
        $('#lblGnRpm').textContent = st.rpm + ' rpm';
        $('#gnPlayBtn').textContent = st.playing ? '⏸ 暂停摇动线圈' : '▶ 开始手摇发电';
        $('#gnClBtn').className = 'p-btn ' + (st.closed ? 'active' : '');
        $('#gnClBtn').textContent = st.closed ? '🔌 电路闭合' : '⏸ 电路断开';
        drawWave();
        $('#gnStatus').textContent = !st.closed
          ? '⏸ 电路处于断路状态！即使切割磁感线，灵敏电流计 G 读数也为 0！'
          : (st.mode === 'cut'
            ? '✂️ 左右拖动铜棒切割竖直磁感线 → 产生感应电流！上下运动与磁感线平行 → 不产生电流！'
            : '⚡ 线圈持续旋转切割磁感线，灵敏电流计指针左右周期摆动，输出交流电点亮小灯泡！');
      };
      $('#gnCutBtn').onclick = () => { st.mode = 'cut'; st.rodX = 0; st.rodY = 0; st.rodVx = 0; push3D('generator'); sync(); };
      $('#gnAcBtn').onclick = () => { st.mode = 'ac'; push3D('generator'); sync(); };
      $('#gnRpmSl').oninput = (e) => { st.rpm = parseInt(e.target.value, 10); push3D('generator'); sync(); };
      $('#gnPlayBtn').onclick = () => { st.playing = !st.playing; push3D('generator'); sync(); };
      $('#gnMagBtn').onclick = () => { st.magnetDir *= -1; st._rebuild = Date.now(); push3D('generator'); sync(); toast('🧲 已对调磁极，感应电流方向反转！'); };
      $('#gnClBtn').onclick = () => { st.closed = !st.closed; AudioFX.playSwitch(st.closed); push3D('generator'); sync(); };
      $('#gnSweepLR').onclick = () => {
        let step = 0;
        const t = setInterval(() => {
          step++;
          const prevX = st.rodX;
          st.rodX = Math.sin((step / 28) * Math.PI * 2) * 0.95;
          st.rodVx = (st.rodX - prevX) * 8.5;
          if (step >= 28) { clearInterval(t); st.rodX = 0; st.rodVx = 0; }
        }, 35);
      };
      $('#gnSweepUD').onclick = () => {
        let step = 0;
        const t = setInterval(() => {
          step++;
          st.rodY = Math.sin((step / 24) * Math.PI * 2) * 0.55;
          st.rodVx = 0;
          if (step >= 24) { clearInterval(t); st.rodY = 0; }
        }, 35);
        toast('↕️ 上下运动顺着磁感线，未切割磁感线，感应电流 = 0！');
      };
      body._sync = sync;
      sync();
    }
  }

  /* ---------- STEP 3 VERIFICATION SUMMARY ---------- */
  function getStep3Html(expId) {
    if (expId === 'rheostat') {
      const s = PhysicsCore.solveRheostat(states.rheostat);
      return `<div class="p-card"><div class="p-card-title">📐 变阻器实时公式验证</div><div class="formula-box" style="font-size:12.5px;">I = ${s.U.toFixed(1)}V ÷ (${s.R_eff.toFixed(1)}Ω + ${s.Rbulb}Ω) = ${s.I.toFixed(2)} A</div><p class="p-desc" style="margin-top:6px;">当前接线：<b>${s.wiring === 'valid' ? '一上一下（有效调节）' : (s.wiring === 'top' ? '同上（0Ω 短路）' : '同下（最大定值）')}</b>。</p></div>`;
    }
    if (expId === 'magnet') {
      const s = PhysicsCore.solveMagnetField(states.magnet);
      return `<div class="p-card"><div class="p-card-title">📐 偶极子磁场实时验证</div><div class="p-status" style="font-family:var(--mono);font-size:11.5px;">指南针坐标 (${s.cx.toFixed(1)}, ${s.cz.toFixed(1)}) · 切线方向 ${Math.round(((s.angle * 180) / Math.PI + 360) % 360)}°</div></div>`;
    }
    if (expId === 'oersted') {
      const s = PhysicsCore.solveOersted(states.oersted);
      return `<div class="p-card"><div class="p-card-title">📐 电流磁效应规律验证</div><div class="p-status" style="font-size:12px;">${s.mode === 'oersted' ? `电流 I = ${s.I.toFixed(1)} A，小磁针偏转 ${Math.round(s.deflectDeg)}°。` : `右手螺旋定则判定：左端 ${s.leftPole} 极，右端 ${s.rightPole} 极。`}</div></div>`;
    }
    if (expId === 'electromagnet') {
      const s = PhysicsCore.solveElectromagnet(states.electromagnet);
      return `<div class="p-card"><div class="p-card-title">📐 电磁铁磁性定量验证</div><div class="formula-box" style="font-size:12.5px;">N = ${s.turns} 匝 · I = ${s.I.toFixed(1)} A · ${s.hasCore ? '有软铁芯' : '无铁芯'} → 吸起 ${s.nailsLifted} 钉</div></div>`;
    }
    if (expId === 'motor') {
      const s = PhysicsCore.solveMotor(states.motor);
      return `<div class="p-card"><div class="p-card-title">📐 直流电动机规律验证</div><div class="p-status" style="font-size:12px;">能量转化：<b>电能 → 机械能</b>。换向器：${s.commutator ? '每 180° 自动换向，持续转动' : '已拆掉，线圈在平衡位置振荡'}。</div></div>`;
    }
    if (expId === 'generator') {
      return `<div class="p-card"><div class="p-card-title">📐 法拉第电磁感应验证</div><div class="p-status" style="font-size:12px;">能量转化：<b>机械能 → 电能</b>。只有「闭合电路」且「切割磁感线」时才产生感应电流！</div></div>`;
    }
    return '';
  }

  /* ---------- DIRECT 3D INTERACTION ROUTER ---------- */
  function handle3D(expId, action, val, body, toast) {
    if (expId === 'rheostat') {
      const st = states.rheostat;
      if (action === 'drag-slider' && val) {
        st.pos = Math.max(0, Math.min(1, (val.startVal || 0.5) + val.dx * 0.004));
        AudioFX.playSlideTick(0.8 + st.pos * 0.5);
        push3D('rheostat');
        if (body && body._sync) body._sync();
      } else if (action === 'set-voltage') {
        st.U = val;
        AudioFX.playKnobTick();
        push3D('rheostat');
        if (body && body._sync) body._sync();
      } else if (action === 'toggle-switch') {
        st.closed = !st.closed;
        AudioFX.playSwitch(st.closed);
        push3D('rheostat');
        if (body && body._sync) body._sync();
      }
      return;
    }

    if (expId === 'magnet' && val && val.startVal) {
      const st = states.magnet;
      if (action === 'drag-compass') {
        st.compassX = Math.max(-3.6, Math.min(3.6, val.startVal.x + val.dx * 0.018));
        st.compassZ = Math.max(-2.5, Math.min(2.5, val.startVal.z + val.dy * 0.018));
        AudioFX.playCompassGlide();
        push3D('magnet');
        if (body && body._sync) body._sync();
      } else if (action === 'drag-magnet') {
        st.magX = Math.max(-2.5, Math.min(2.5, val.startVal.x + val.dx * 0.018));
        st.magZ = Math.max(-1.5, Math.min(1.5, val.startVal.z + val.dy * 0.018));
        AudioFX.playCompassGlide();
        push3D('magnet');
        if (body && body._sync) body._sync();
      } else if (action === 'drag-magnet-left' || action === 'drag-magnet-right') {
        const sign = action === 'drag-magnet-left' ? -1 : 1;
        st.dist = Math.max(1.2, Math.min(4.8, Math.round((val.startVal.dist + sign * val.dx * 0.024) * 20) / 20));
        st.magZ = Math.max(-1.4, Math.min(1.4, val.startVal.z + val.dy * 0.016));
        AudioFX.playCompassGlide();
        push3D('magnet');
        if (body && body._sync) body._sync();
      }
      return;
    }

    if (expId === 'oersted') {
      if (action === 'toggle-switch') {
        states.oersted.closed = !states.oersted.closed;
        AudioFX.playSwitch(states.oersted.closed);
        push3D('oersted');
        if (body && body._sync) body._sync();
      } else if (action === 'set-voltage') {
        const nextI = Math.max(0.5, Math.min(4.0, Math.round((val / 3) * 2) / 2));
        if (nextI !== states.oersted.I) {
          states.oersted.I = nextI;
          AudioFX.playKnobTick();
          push3D('oersted');
          if (body && body._sync) body._sync();
        }
      }
      return;
    }

    if (expId === 'electromagnet') {
      if (action === 'toggle-switch') {
        states.electromagnet.closed = !states.electromagnet.closed;
        AudioFX.playSwitch(states.electromagnet.closed);
        push3D('electromagnet');
        if (body && body._sync) body._sync();
      } else if (action === 'toggle-core') {
        states.electromagnet.hasCore = !states.electromagnet.hasCore;
        AudioFX.playSwitch(states.electromagnet.hasCore);
        push3D('electromagnet');
        toast(states.electromagnet.hasCore ? '🔩 已插入软铁芯，磁性急剧增强！' : '⬜ 已拔出软铁芯，磁性大幅减弱！');
        if (body && body._sync) body._sync();
      } else if (action === 'set-voltage') {
        const nextI = Math.max(0.5, Math.min(3.0, Math.round((val / 4) * 4) / 4));
        if (nextI !== states.electromagnet.I) {
          states.electromagnet.I = nextI;
          AudioFX.playKnobTick();
          push3D('electromagnet');
          if (body && body._sync) body._sync();
        }
      }
      return;
    }

    if (expId === 'motor' && action === 'toggle-switch') {
      states.motor.closed = !states.motor.closed;
      AudioFX.playSwitch(states.motor.closed);
      push3D('motor');
      if (body && body._sync) body._sync();
      return;
    }

    if (expId === 'generator' && action === 'drag-rod' && val && val.startVal) {
      const st = states.generator;
      const nextX = Math.max(-1.0, Math.min(1.0, val.startVal.x + val.dx * 0.012));
      const nextY = Math.max(-0.65, Math.min(0.65, val.startVal.y - val.dy * 0.01));
      st.rodVx = (nextX - st.rodX) * 14;
      st.rodVy = (nextY - st.rodY) * 14;
      st.rodX = nextX;
      st.rodY = nextY;
      push3D('generator');
    }
  }

  return { has, getState, renderStep2, getStep3Html, handle3D };
})();
