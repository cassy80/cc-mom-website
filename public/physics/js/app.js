/* ==================== 3D POP-UP PHYSICS TEXTBOOK V2.0 CONTROLLER ==================== */
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // App navigation state
  let mode = 'desk'; // 'desk' | 'opening' | 'book' | 'popup'
  let pageIdx = 0;   // 0: TOC, 1: Ohm, 2: Circuit, 3: Lens
  let activeStep = 2;
  let labelsVisible = true;
  let livestreamMode = false;
  let activePersp = 'real'; // 'real' | 'micro' | 'law'
  let speedMode = 0;        // 0: 1x, 1: 0.25x, 2: paused
  let openTimer = null;

  // 100-Experiment Directory state
  let tocViewMode = 'map';     // 'map' (10-module 2x5 cards) | 'sandbox' (360° Three.js Map) | 'list' | 'recent'
  let tocQuickTab = 'hot';     // 'hot' | 'recent' | 'guide'
  let activeModKey = 'all';
  let tocSearchText = '';
  const votedTopics = new Set();

  function getLiveExperiments() {
    if (!window.PHYSICS_EXPERIMENTS_100) return [];
    return window.PHYSICS_EXPERIMENTS_100.filter((e) => e.status === 'live');
  }

  function getRecentExperiments(limit = 6) {
    return [...getLiveExperiments()]
      .sort((a, b) => (b.pageIdx || 0) - (a.pageIdx || 0))
      .slice(0, limit);
  }

  function syncUrlState(params) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('exp');
      url.searchParams.delete('page');
      if (params && params.exp) url.searchParams.set('exp', params.exp);
      else if (params && params.page !== undefined) url.searchParams.set('page', String(params.page));
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {}
  }

  function updateCoverLiveStats() {
    const liveCount = getLiveExperiments().length;
    const totalCount = (window.PHYSICS_EXPERIMENTS_100 || []).length || 100;
    const pill = $('#coverLivePill');
    if (pill) pill.textContent = `已上线 ${liveCount} / ${totalCount} 个 3D 实验 · 持续更新`;
  }

  // Physics states
  const ohm = { U: 6, R: 10, closed: true, vMode: 'resistor', records: [], badgeShown: false };
  const cir = {
    mode: 'series',
    U: 6,
    closed: true,
    bulbs: [{ R: 10, on: true }, { R: 10, on: true }, { R: 10, on: true }]
  };
  const lens = { u: 300, f: 100, rays: true, screen: true, darkroom: false, demo: false, demoTimer: null };
  const quizAnswers = { ohm: {}, circuit: {}, lens: {} };

  function getExtPanel(expId) {
    if (window.EMPanels && EMPanels.has(expId)) return EMPanels;
    if (window.Batch2Panels && Batch2Panels.has(expId)) return Batch2Panels;
    if (window.Batch3Panels && Batch3Panels.has(expId)) return Batch3Panels;
    if (window.Batch4Panels && Batch4Panels.has(expId)) return Batch4Panels;
    if (window.Batch5Panels && Batch5Panels.has(expId)) return Batch5Panels;
    return null;
  }

  function toast(msg) {
    const box = $('#toast-box');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'all 0.3s';
    }, 2400);
    setTimeout(() => el.remove(), 2750);
  }

  /* ==================== MAGIC GOLDEN PARTICLES ON BOOK OPEN ==================== */
  function spawnMagicParticles() {
    const layer = $('#magicParticles');
    if (!layer) return;
    layer.innerHTML = '';
    const symbols = ['✦', 'Ω', 'I=U/R', '⚡', 'λ', 'F=ma', '✦', '1/f', '✧', 'P=UI'];
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement('span');
      sp.className = 'magic-spark';
      sp.textContent = symbols[i % symbols.length];
      sp.style.left = (36 + Math.random() * 28) + '%';
      sp.style.top = (38 + Math.random() * 26) + '%';
      sp.style.fontSize = (12 + Math.random() * 10) + 'px';
      sp.style.setProperty('--dx', ((Math.random() - 0.5) * 180).toFixed(0) + 'px');
      sp.style.animationDelay = (i * 0.08) + 's';
      layer.appendChild(sp);
    }
    setTimeout(() => { layer.innerHTML = ''; }, 2400);
  }

  /* ==================== MINI DIORAMA ILLUSTRATIONS FOR 10 MODULES ==================== */
  function getDioramaSvg(key) {
    const svgs = {
      electricity: `<svg viewBox="0 0 180 54"><rect x="16" y="20" width="28" height="16" rx="3" fill="#2f7de1"/><rect x="44" y="24" width="4" height="8" fill="#e2be76"/><path d="M48 28 H82 M106 28 H148" stroke="#d4784a" stroke-width="2.5"/><circle cx="94" cy="24" r="14" fill="#ffb74d" opacity="0.35"/><circle cx="94" cy="24" r="8" fill="#ff7a33" stroke="#fff" stroke-width="1.5"/><rect x="136" y="18" width="26" height="18" rx="3" fill="#263547"/><path d="M142 29 A8 8 0 0 1 156 29" fill="none" stroke="#52f2a6" stroke-width="2"/></svg>`,
      optics: `<svg viewBox="0 0 180 54"><line x1="12" y1="30" x2="68" y2="26" stroke="#fff3c4" stroke-width="3"/><polygon points="88,8 62,46 114,46" fill="rgba(140,232,255,0.45)" stroke="#06b6d4" stroke-width="2"/><line x1="102" y1="24" x2="168" y2="14" stroke="#ef4444" stroke-width="2"/><line x1="104" y1="28" x2="168" y2="26" stroke="#22c55e" stroke-width="2"/><line x1="106" y1="32" x2="168" y2="38" stroke="#3b82f6" stroke-width="2"/></svg>`,
      mechanics: `<svg viewBox="0 0 180 54"><path d="M12 42 Q50 4 92 34 T168 20" fill="none" stroke="#eab308" stroke-width="3.5"/><circle cx="62" cy="20" r="6" fill="#e54d42"/><circle cx="132" cy="36" r="11" fill="none" stroke="#475569" stroke-width="3" stroke-dasharray="4 3"/></svg>`,
      acoustics: `<svg viewBox="0 0 180 54"><path d="M44 10 V30 Q44 38 52 38 Q60 38 60 30 V10 M52 38 V48" fill="none" stroke="#8b5cf6" stroke-width="3.5" stroke-linecap="round"/><path d="M78 27 Q88 12 98 27 T118 27 T138 27 T158 27" fill="none" stroke="#a78bfa" stroke-width="2.5"/></svg>`,
      thermal: `<svg viewBox="0 0 180 54"><rect x="64" y="18" width="44" height="28" rx="4" fill="rgba(255,255,255,0.65)" stroke="#f97316" stroke-width="2"/><rect x="66" y="30" width="40" height="14" rx="2" fill="#60a5fa" opacity="0.65"/><path d="M76 14 Q79 8 76 4 M88 14 Q91 7 88 3 M100 14 Q103 8 100 4" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>`,
      magnetism: `<svg viewBox="0 0 180 54"><path d="M56 14 H88 A14 14 0 0 1 88 42 H56" fill="none" stroke="#ef4444" stroke-width="7"/><path d="M56 14 H70 M56 42 H70" stroke="#3b82f6" stroke-width="7"/><ellipse cx="122" cy="28" rx="26" ry="14" fill="none" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.8"/></svg>`,
      pressure: `<svg viewBox="0 0 180 54"><rect x="40" y="12" width="48" height="34" rx="3" fill="rgba(2,132,199,0.22)" stroke="#0284c7" stroke-width="2"/><path d="M88 24 Q120 24 136 46 M88 36 Q132 36 154 46" fill="none" stroke="#38bdf8" stroke-width="2.5"/></svg>`,
      force: `<svg viewBox="0 0 180 54"><rect x="30" y="22" width="38" height="22" rx="4" fill="#ec4899" opacity="0.8"/><path d="M68 33 L80 27 L92 39 L104 27 L116 33 H146" fill="none" stroke="#475569" stroke-width="2.2"/><polygon points="154,33 142,27 142,39" fill="#2e9e6f"/></svg>`,
      density: `<svg viewBox="0 0 180 54"><line x1="90" y1="14" x2="90" y2="46" stroke="#14b8a6" stroke-width="3"/><line x1="48" y1="20" x2="132" y2="20" stroke="#0f766e" stroke-width="3"/><path d="M40 36 H58 L54 42 H44 Z M122 36 H140 L136 42 H126 Z" fill="#14b8a6"/></svg>`,
      motion: `<svg viewBox="0 0 180 54"><line x1="16" y1="42" x2="164" y2="42" stroke="#94a3b8" stroke-width="2"/><rect x="34" y="24" width="34" height="14" rx="4" fill="#3b82f6"/><circle cx="42" cy="40" r="4" fill="#1e293b"/><circle cx="60" cy="40" r="4" fill="#1e293b"/><line x1="82" y1="31" x2="136" y2="31" stroke="#3b82f6" stroke-width="2.5" stroke-dasharray="5 3"/></svg>`
    };
    return svgs[key] || svgs.electricity;
  }

  /* ==================== LAB DESK & HARDCOVER JOURNAL NAVIGATION ==================== */
  function showDesk() {
    stopLensDemo();
    if (openTimer) { clearTimeout(openTimer); openTimer = null; }
    if (mode === 'popup') closePopup(true);
    mode = 'desk';
    const journal = $('#journalCover');
    journal.classList.remove('opening');
    journal.style.transform = '';
    $('#deskScene').classList.remove('hidden');
    $('#bookScene').classList.remove('active');
    $('#bookDock').classList.add('hidden');
    $('#backDeskBtn').style.display = 'none';
    $('#breadcrumbText').textContent = '物理实验桌 · 点击精装手账封面直接翻开';
  }

  function openBook(targetPage = 0, skipAnim = false) {
    if (mode === 'opening' && !skipAnim) return;
    pageIdx = targetPage;

    if (skipAnim) {
      if (openTimer) { clearTimeout(openTimer); openTimer = null; }
      mode = 'book';
      $('#deskScene').classList.add('hidden');
      $('#bookScene').classList.add('active');
      $('#bookDock').classList.remove('hidden');
      $('#backDeskBtn').style.display = '';
      renderBookPage(false);
      return;
    }

    mode = 'opening';
    const journal = $('#journalCover');
    journal.style.transform = '';
    journal.classList.add('opening');
    spawnMagicParticles();
    AudioFX.playPageFlip();
    setTimeout(() => AudioFX.playPageFlip(), 620);
    setTimeout(() => AudioFX.playPageFlip(), 1080);

    openTimer = setTimeout(() => {
      openTimer = null;
      mode = 'book';
      $('#deskScene').classList.add('hidden');
      $('#bookScene').classList.add('active');
      $('#bookDock').classList.remove('hidden');
      $('#backDeskBtn').style.display = '';
      renderBookPage(false);
    }, 2050);
  }

  function gotoPage(newIdx) {
    if (newIdx < 0 || newIdx >= BOOK_PAGES.length || newIdx === pageIdx) return;
    const dir = newIdx > pageIdx ? 'next' : 'prev';
    pageIdx = newIdx;
    AudioFX.playPageFlip();
    renderBookPage(true, dir);
  }

  function renderBookPage(animateFlip, dir = 'next') {
    const pg = BOOK_PAGES[pageIdx];
    $('#breadcrumbText').textContent = pg.breadcrumb;

    const applyContent = () => {
      if (window.PhysicsMap3D) PhysicsMap3D.unmount();
      $('#leftPage').innerHTML = pg.leftHtml;
      $('#rightPage').innerHTML = pg.rightHtml;
      initTocControls();
    };

    if (animateFlip) {
      const flipper = $('#pageFlipper');
      flipper.className = 'page-flipper';
      void flipper.offsetWidth;
      flipper.classList.add(dir === 'next' ? 'flip-next' : 'flip-prev');
      setTimeout(applyContent, 240);
      setTimeout(() => { flipper.className = 'page-flipper'; }, 600);
    } else {
      applyContent();
    }

    $('#prevPageBtn').disabled = pageIdx === 0;
    $('#nextPageBtn').disabled = pageIdx === BOOK_PAGES.length - 1;
    $$('.dock-tab').forEach((b) => b.classList.toggle('active', Number(b.dataset.page) === pageIdx));
    const dockSel = $('#dockPageSelect');
    if (dockSel) dockSel.value = String(pageIdx);
    const open3dBtn = $('#dockOpen3DBtn');
    if (pg.type === 'experiment') {
      open3dBtn.style.display = '';
      open3dBtn.dataset.exp = pg.id;
    } else {
      open3dBtn.style.display = 'none';
    }
  }

  /* ==================== 100-EXPERIMENT DIRECTORY & 10-MODULE MINI-3D MAP ==================== */
  function renderTocLeftQuickPanel() {
    const panel = $('#tocQuickPanel');
    if (!panel) return;
    if (tocQuickTab === 'guide') {
      panel.innerHTML = `
        <div class="toc-guide-mini">
          <div><b>🖱️ 3D 交互：</b>拖拽旋转视角、滚轮缩放，直接点击或拖动实验器材。</div>
          <div><b>📐 三步探究：</b>先猜一猜 → 动手调参数 → 查看物理公式规律。</div>
          <div><b>📺 纯净展示：</b>进入实验后点击底部「直播全屏」可隐藏侧栏。</div>
        </div>
      `;
      return;
    }
    let items = [];
    if (tocQuickTab === 'recent') {
      items = getRecentExperiments(6);
    } else {
      const hotIds = ['submarine', 'ohm', 'lens', 'rollercoaster', 'engine', 'eclipse'];
      const liveMap = new Map(getLiveExperiments().map((e) => [e.expId, e]));
      items = hotIds.map((id) => liveMap.get(id)).filter(Boolean);
    }
    panel.innerHTML = `<div class="toc-quick-grid">${items.map((e) => `
      <button class="toc-quick-chip" data-open-3d="${e.expId}" title="${e.module} · ${e.title}">
        <span class="tq-num">#${String(e.id).padStart(2, '0')}</span>
        <span class="tq-name">${e.title}</span>
      </button>
    `).join('')}</div>`;
  }

  function initTocControls() {
    const modTabs = $('#tocModuleTabs');
    if (!modTabs || !window.PHYSICS_MODULES) return;

    // Auto-compute live progress on TOC left page from experiment registry
    const liveExps = getLiveExperiments();
    const liveTotal = liveExps.length;
    const totalCount = (window.PHYSICS_EXPERIMENTS_100 || []).length || 100;
    const countEl = $('#tocLiveCountText');
    const barEl = $('#tocLiveBar');
    if (countEl) countEl.textContent = `${liveTotal} / ${totalCount}`;
    if (barEl) barEl.style.width = `${Math.round((liveTotal / totalCount) * 100)}%`;

    // Left page quick tabs (Hot / Recent / Guide)
    const quickTabs = $('#tocQuickTabs');
    if (quickTabs) {
      quickTabs.querySelectorAll('button').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.qtab === tocQuickTab);
        btn.onclick = () => {
          tocQuickTab = btn.dataset.qtab;
          quickTabs.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
          renderTocLeftQuickPanel();
        };
      });
      renderTocLeftQuickPanel();
    }

    const searchInput = $('#tocSearchInput');
    if (searchInput) {
      searchInput.value = tocSearchText;
      searchInput.oninput = (e) => {
        tocSearchText = e.target.value.trim();
        if (tocSearchText) tocViewMode = 'list';
        syncTocViewButtons();
        renderTocContent();
      };
    }

    const viewToggle = $('#tocViewToggle');
    if (viewToggle) {
      viewToggle.querySelectorAll('button').forEach((btn) => {
        btn.onclick = () => {
          tocViewMode = btn.dataset.view;
          if (tocViewMode === 'map') activeModKey = 'all';
          syncTocViewButtons();
          renderTocContent();
        };
      });
    }

    // Dynamic live count in module filter tabs
    modTabs.innerHTML = `<button class="mod-tab ${activeModKey === 'all' ? 'active' : ''}" data-mod="all">全部 (${totalCount})</button>` +
      `<button class="mod-tab ${activeModKey === 'live' ? 'active' : ''}" data-mod="live">✅ 已上线 (${liveTotal})</button>` +
      window.PHYSICS_MODULES.map((m) =>
        `<button class="mod-tab ${activeModKey === m.key ? 'active' : ''}" data-mod="${m.key}">${m.icon} ${m.name}</button>`
      ).join('');

    modTabs.querySelectorAll('.mod-tab').forEach((tab) => {
      tab.onclick = () => {
        activeModKey = tab.dataset.mod;
        if (activeModKey !== 'all') tocViewMode = 'list';
        modTabs.querySelectorAll('.mod-tab').forEach((t) => t.classList.toggle('active', t === tab));
        syncTocViewButtons();
        renderTocContent();
      };
    });

    syncTocViewButtons();
    renderTocContent();
  }

  function syncTocViewButtons() {
    const viewToggle = $('#tocViewToggle');
    if (!viewToggle) return;
    viewToggle.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.view === tocViewMode));
  }

  function renderTocContent() {
    const box = $('#tocListContainer');
    if (!box) return;

    const liveByMod = {};
    getLiveExperiments().forEach((e) => { liveByMod[e.moduleKey] = (liveByMod[e.moduleKey] || 0) + 1; });

    if (tocViewMode === 'map' && !tocSearchText) {
      if (window.PhysicsMap3D) PhysicsMap3D.unmount();
      // Keep canonical 10-module order in a clean 2x5 museum grid!
      const mods = window.PHYSICS_MODULES;
      box.innerHTML = `
        <div class="museum-map-bar">
          <span>✨ 点击模块卡片浏览实验 · 移动鼠标感受立体光影</span>
          <button class="museum-mode-chip" id="switchSandboxBtn">🌐 360° 沙盘</button>
        </div>
        <div class="museum-grid museum-grid-compact" id="museumGrid">
          ${mods.map((m) => {
            const mLive = liveByMod[m.key] || 0;
            return `
            <button class="museum-card ${mLive > 0 ? 'is-live' : ''}" data-pick-mod="${m.key}">
              <img class="museum-card-img" src="./assets/modules/${m.key}.jpg" alt="${m.name}" loading="lazy" />
              <div class="museum-card-glare"></div>
              <span class="museum-card-badge">${mLive > 0 ? `已上线 ${mLive}/${m.total}` : '即将上线'}</span>
              <div class="museum-card-info">
                <div class="museum-card-title"><span>${m.icon}</span><span>${m.name}</span></div>
              </div>
            </button>
          `;
          }).join('')}
        </div>
      `;

      $('#switchSandboxBtn').onclick = () => {
        tocViewMode = 'sandbox';
        renderTocContent();
      };

      // Interactive 3D perspective tilt + specular glass glare on every photorealistic card!
      box.querySelectorAll('.museum-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const rx = (0.5 - py) * 12;
          const ry = (px - 0.5) * 14;
          card.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) translateY(-3px) scale(1.02)`;
          card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        });
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
        card.onclick = () => {
          activeModKey = card.dataset.pickMod;
          tocViewMode = 'list';
          AudioFX.playPageFlip();
          initTocControls();
        };
      });
      return;
    }

    if (tocViewMode === 'sandbox' && !tocSearchText) {
      box.innerHTML = `
        <div class="museum-map-bar">
          <span>🌐 360° 交互沙盘模式</span>
          <button class="museum-mode-chip" id="backPhotoMapBtn">🖼️ 返回模块图鉴</button>
        </div>
        <div class="map3d-shell" id="map3dShell">
          <div class="map3d-canvas-wrap" id="map3dCanvasWrap"></div>
          <div class="map3d-hud">
            <span class="map3d-tip">🖱️ 360° 拖拽旋转 · 滚轮缩放 · 点击 3D 岛屿</span>
            <button class="map3d-expand-btn" id="map3dExpandBtn">⛶ 放大全屏立体地图</button>
          </div>
        </div>
      `;
      $('#backPhotoMapBtn').onclick = () => {
        tocViewMode = 'map';
        renderTocContent();
      };
      const canvasWrap = $('#map3dCanvasWrap');
      const shell = $('#map3dShell');
      const expandBtn = $('#map3dExpandBtn');

      if (window.PhysicsMap3D) {
        PhysicsMap3D.mount(canvasWrap, (modKey) => {
          shell.classList.remove('expanded');
          PhysicsMap3D.unmount();
          activeModKey = modKey;
          tocViewMode = 'list';
          AudioFX.playPageFlip();
          initTocControls();
        });
      }

      expandBtn.onclick = () => {
        const exp = shell.classList.toggle('expanded');
        expandBtn.textContent = exp ? '✕ 退出全屏地图' : '⛶ 放大全屏立体地图';
        setTimeout(() => { if (window.PhysicsMap3D) PhysicsMap3D.resize(); }, 60);
      };
      return;
    }

    if (window.PhysicsMap3D) PhysicsMap3D.unmount();

    // Recent updates view
    if (tocViewMode === 'recent' && !tocSearchText) {
      const recent = getRecentExperiments(12);
      box.innerHTML = `
        <div class="museum-map-bar">
          <span>✨ 最近新增上线的 3D 互动实验（点击直接体验）</span>
          <button class="museum-mode-chip" id="backFromRecentBtn">🗺️ 返回模块</button>
        </div>
        <div class="toc-list">${recent.map((item) => `
          <button class="toc-item" data-goto="${item.pageIdx}">
            <span class="toc-num">#${String(item.id).padStart(2, '0')}</span>
            <div class="toc-info">
              <b>${item.title}</b>
              <small>${item.module} · ${item.scene}</small>
            </div>
            <span class="toc-tag">3D 可体验 →</span>
          </button>
        `).join('')}</div>
      `;
      $('#backFromRecentBtn').onclick = () => {
        tocViewMode = 'map';
        syncTocViewButtons();
        renderTocContent();
      };
      return;
    }

    // List mode (filter by module, status, or search keyword)
    let list = window.PHYSICS_EXPERIMENTS_100;
    if (activeModKey === 'live') list = list.filter((e) => e.status === 'live');
    else if (activeModKey !== 'all') list = list.filter((e) => e.moduleKey === activeModKey);

    if (tocSearchText) {
      const q = tocSearchText.toLowerCase();
      list = list.filter((e) =>
        e.title.toLowerCase().includes(q) ||
        e.module.toLowerCase().includes(q) ||
        e.law.toLowerCase().includes(q) ||
        String(e.id) === q
      );
    }

    // Sort live experiments first for instant access
    const sorted = [...list].sort((a, b) => (a.status === 'live' ? -1 : 1) - (b.status === 'live' ? -1 : 1));
    if (!sorted.length) {
      box.innerHTML = `<div style="padding:28px;text-align:center;color:#8a97a6;font-size:13px;">未找到匹配「${tocSearchText}」的实验，换个关键词试试～</div>`;
      return;
    }

    box.innerHTML = `<div class="toc-list">${sorted.map((item) => {
      if (item.status === 'live') {
        return `
          <button class="toc-item" data-goto="${item.pageIdx}">
            <span class="toc-num">#${String(item.id).padStart(2, '0')}</span>
            <div class="toc-info">
              <b>${item.title}</b>
              <small>${item.module} · ${item.scene}</small>
            </div>
            <span class="toc-tag">${item.badge || '3D 可体验 →'}</span>
          </button>
        `;
      }
      return `
        <button class="toc-item upcoming" data-vote="${item.id}" data-title="${item.title}">
          <span class="toc-num">#${String(item.id).padStart(2, '0')}</span>
          <div class="toc-info">
            <b>${item.title}</b>
            <small>${item.module} · ${item.law}</small>
          </div>
          <span class="toc-vote">即将上线</span>
        </button>
      `;
    }).join('')}</div>`;
  }

  /* ==================== 3D POP-UP STAGE & LIVESTREAM MODE ==================== */
  function openPopup(expId) {
    const pg = BOOK_PAGES.find((p) => p.id === expId);
    if (!pg) return;
    pageIdx = BOOK_PAGES.indexOf(pg);
    syncUrlState({ exp: expId });
    mode = 'popup';
    activeStep = 2;
    activePersp = 'real';
    speedMode = 0;
    livestreamMode = false;

    $('#popupOverlay').classList.remove('livestream-mode', 'flagship-cinema', 'cinema-ocean', 'cinema-space');
    $('#livestreamBtn').textContent = '📺 直播全屏';
    $('#slowMoBtn').textContent = '▶ 正常';

    $('#bookScene').classList.add('popup-open');
    $('#bookDock').classList.add('hidden');
    $('#popupOverlay').classList.add('active');

    $('#panelTitle').textContent = pg.panelTitle;
    $('#panelSub').textContent = pg.panelSub;

    // Show 3-Perspective Switcher Bar for Ohm's Law V2.0 Flagship
    const pBar = $('#perspectiveBar');
    pBar.style.display = expId === 'ohm' ? 'flex' : 'none';
    updatePerspectiveUI();

    const presetsBox = $('#cameraPresets');
    presetsBox.innerHTML = pg.presets
      .map((p, idx) => `<button class="dock-btn ${idx === 0 ? 'active' : ''}" data-preset="${idx}">${p.label}</button>`)
      .join('');
    presetsBox.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        presetsBox.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const pr = pg.presets[Number(b.dataset.preset)];
        Physics3DEngine.setCameraPreset(pr.pos, pr.target);
      };
    });

    const extP = getExtPanel(expId);
    const initState = expId === 'ohm'
      ? ohm
      : expId === 'circuit'
        ? { ...cir, _solved: PhysicsCore.solveCircuit(cir) }
        : expId === 'lens'
          ? lens
          : (extP ? extP.getState(expId) : {});

    const isFlagshipCinema = expId === 'sonar' || expId === 'eclipse';
    $('#popupOverlay').classList.toggle('flagship-cinema', isFlagshipCinema);
    $('#popupOverlay').classList.toggle('cinema-ocean', expId === 'sonar');
    $('#popupOverlay').classList.toggle('cinema-space', expId === 'eclipse');

    Physics3DEngine.openExperiment(expId, pg.presets[0], initState);
    Physics3DEngine.setShowLabels(labelsVisible);

    renderStepTabs();
    renderPanelContent();
  }

  function closePopup(immediate = false) {
    stopLensDemo();
    livestreamMode = false;
    $('#popupOverlay').classList.remove('livestream-mode', 'flagship-cinema', 'cinema-ocean', 'cinema-space');
    const finish = () => {
      mode = 'book';
      $('#popupOverlay').classList.remove('active');
      $('#bookScene').classList.remove('popup-open');
      if (!$('#deskScene').classList.contains('hidden')) return;
      $('#bookDock').classList.remove('hidden');
    };
    if (immediate) {
      Physics3DEngine.closeExperiment();
      finish();
    } else {
      AudioFX.playPageFlip();
      Physics3DEngine.closeExperiment(finish);
    }
  }

  function updatePerspectiveUI() {
    $$('#perspectiveBar .persp-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.persp === activePersp);
    });
    $('#microNotePill').classList.toggle('show', activePersp === 'micro' && !livestreamMode);
    const hud = $('#lawHudCard');
    hud.classList.toggle('show', activePersp === 'law' && !livestreamMode);
    if (activePersp === 'law') renderOhmLawHud();
  }

  function renderOhmLawHud() {
    const hud = $('#lawHudCard');
    if (!hud) return;
    const s = PhysicsCore.solveOhm(ohm);
    hud.innerHTML = `
      <h4>📐 标准电路图 & 实时公式</h4>
      <svg viewBox="0 0 220 120" style="width:100%;height:112px;background:#f8fafb;border-radius:8px;border:1px solid rgba(36,48,63,0.08);">
        <rect x="24" y="34" width="172" height="66" fill="none" stroke="#2f7de1" stroke-width="2.2"/>
        <!-- Power source on left -->
        <rect x="19" y="58" width="10" height="16" fill="#f8fafb"/>
        <line x1="12" y1="62" x2="36" y2="62" stroke="#1b314a" stroke-width="2.5"/>
        <line x1="18" y1="70" x2="30" y2="70" stroke="#1b314a" stroke-width="4"/>
        <text x="8" y="54" font-size="9" fill="#d9822b" font-weight="700">${s.U_source.toFixed(1)}V</text>
        <!-- Resistor on top -->
        <rect x="84" y="26" width="52" height="16" rx="3" fill="#fff" stroke="#d94e84" stroke-width="2"/>
        <text x="110" y="37" font-size="9.5" text-anchor="middle" fill="#1b314a" font-weight="700">${s.R}Ω</text>
        <!-- Voltmeter -->
        <circle cx="110" cy="12" r="9" fill="#fff" stroke="#d9822b" stroke-width="1.8"/>
        <text x="110" y="15.5" font-size="9" text-anchor="middle" fill="#d9822b" font-weight="800">V</text>
        <path d="${s.vMode === 'resistor' ? 'M76 34 V12 H101 M119 12 H144 V34' : 'M24 34 V12 H101 M119 12 H152 V100'}" fill="none" stroke="#d9822b" stroke-width="1.4" stroke-dasharray="3 2"/>
        <!-- Ammeter on right -->
        <circle cx="196" cy="66" r="10" fill="#fff" stroke="#2f7de1" stroke-width="1.8"/>
        <text x="196" y="70" font-size="9.5" text-anchor="middle" fill="#2f7de1" font-weight="800">A</text>
        <!-- Switch on bottom -->
        <rect x="94" y="96" width="32" height="8" fill="#f8fafb"/>
        <line x1="94" y1="100" x2="124" y2="${s.closed ? 100 : 88}" stroke="#1b314a" stroke-width="2.5"/>
        <text x="110" y="115" font-size="9" text-anchor="middle" fill="#5e6d7e">${s.closed ? 'S 闭合' : 'S 断开'}</text>
      </svg>
      <div style="font-family:var(--mono);font-size:12px;margin-top:8px;color:#1b314a;line-height:1.6;">
        <b>I = ${s.I.toFixed(2)} A</b> = ${s.U_resistor.toFixed(1)} V ÷ ${s.R} Ω<br/>
        <span style="color:#d9822b">V 读数（${s.vMode === 'source' ? '电源端' : '电阻端'}）：<b>${s.V_meter.toFixed(1)} V</b></span>
      </div>
      <div style="font-size:10.5px;color:#7a8896;margin-top:5px;">理想条件：电源内阻为 0，电流表内阻为 0，电压表内阻无穷大。</div>
    `;
  }

  /* ==================== LEFT 3-STEP INQUIRY PANEL ==================== */
  function renderStepTabs() {
    $$('.step-tab').forEach((t) => t.classList.toggle('active', Number(t.dataset.step) === activeStep));
  }

  function renderPanelContent() {
    const pg = BOOK_PAGES[pageIdx];
    if (!pg || pg.type !== 'experiment') return;
    const body = $('#panelBody');
    if (activeStep === 1) renderStep1Quiz(body, pg);
    else if (activeStep === 2) {
      const extP = getExtPanel(pg.id);
      if (pg.id === 'ohm') renderOhmStep2(body);
      else if (pg.id === 'circuit') renderCircuitStep2(body);
      else if (pg.id === 'lens') renderLensStep2(body);
      else if (extP) extP.renderStep2(pg.id, body, toast);
    } else renderStep3Verify(body, pg);
  }

  function renderStep1Quiz(body, pg) {
    if (!quizAnswers[pg.id]) quizAnswers[pg.id] = {};
    const ansMap = quizAnswers[pg.id];
    const doneCount = Object.keys(ansMap).length;
    body.innerHTML = `
      <div class="p-card">
        <div class="p-card-title"><span>🧠 互动预判（先猜一猜）</span><span style="color:#2e9e6f">${doneCount} / ${pg.quizzes.length}</span></div>
        <p class="p-desc">先凭直觉选出你的预判，再去「步骤 2」操作 3D 旋钮与开关亲手验证！</p>
      </div>
      ${pg.quizzes.map((qz, qi) => {
        const picked = ansMap[qi];
        const answered = picked !== undefined;
        return `
          <div class="quiz-item">
            <div class="quiz-q">${qz.q}</div>
            <div class="quiz-opts">
              ${qz.opts.map((opt, oi) => {
                let cls = 'quiz-opt';
                if (answered) {
                  if (oi === qz.ans) cls += ' correct';
                  else if (oi === picked) cls += ' wrong';
                }
                return `<button class="${cls}" data-qi="${qi}" data-oi="${oi}">${opt}</button>`;
              }).join('')}
            </div>
            <div class="quiz-exp ${answered ? 'show' : ''}">💡 ${qz.exp}</div>
          </div>
        `;
      }).join('')}
      <button class="p-btn primary" id="goStep2Btn">去步骤 2：动手操作 3D 实验 →</button>
    `;

    body.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.onclick = () => {
        const qi = Number(btn.dataset.qi), oi = Number(btn.dataset.oi);
        ansMap[qi] = oi;
        if (oi === pg.quizzes[qi].ans) AudioFX.playChime();
        renderPanelContent();
      };
    });
    $('#goStep2Btn').onclick = () => { activeStep = 2; renderStepTabs(); renderPanelContent(); };
  }

  /* ---------- STEP 2: OHM'S LAW V2.0 (ZERO-REBUILD SMOOTH SYNC) ---------- */
  function renderOhmStep2(body) {
    body.innerHTML = `
      <div class="p-card">
        <div class="p-card-title"><span>⚡ 实时仪表读数</span><span style="font-size:11px;color:#2e9e6f">可直接拖转 3D 旋钮</span></div>
        <div class="readout-grid">
          <div class="readout-box"><small>电压表 V</small><b class="c-amber" id="roOhmV"></b></div>
          <div class="readout-box"><small>电阻 R</small><b class="c-rose" id="roOhmR"></b></div>
          <div class="readout-box"><small>电流表 A</small><b class="c-blue" id="roOhmI"></b></div>
        </div>
      </div>

      <div class="p-card">
        <div class="ctrl-group">
          <div class="ctrl-label"><span>直流电源电压 U源</span><span class="ctrl-val" id="lblOhmU"></span></div>
          <input type="range" class="p-range" id="ohmUSlider" min="0" max="12" step="0.5" value="${ohm.U}">
        </div>
        <div class="ctrl-group" style="margin-bottom:10px;">
          <div class="ctrl-label"><span>定值电阻 R</span><span class="ctrl-val" id="lblOhmR"></span></div>
          <input type="range" class="p-range" id="ohmRSlider" min="2" max="40" step="1" value="${ohm.R}">
        </div>
        <div class="p-btn-row" style="margin-bottom:7px;">
          <button class="p-btn" id="ohmSwBtn"></button>
        </div>
        <div class="p-btn-row">
          <button class="p-btn" id="vModeResBtn" style="font-size:11.5px;">V 接电阻两端</button>
          <button class="p-btn" id="vModeSrcBtn" style="font-size:11.5px;">V 接电源两端</button>
        </div>
      </div>

      <div class="p-status" id="ohmStatusBox"></div>
      <div id="ohmBadgeSlot"></div>

      <div class="p-card">
        <div class="p-card-title">
          <span>📈 控制变量 · I-U 图像记录</span>
          <button class="chip-sm" id="ohmClrBtn">清空</button>
        </div>
        <svg class="mini-graph" id="ohmMiniGraph" viewBox="0 0 260 124"></svg>
        <div style="font-size:11px;color:#5e6d7e;margin-top:6px;" id="ohmLawTip"></div>
        <div class="p-btn-row" style="margin-top:7px;">
          <button class="p-btn primary" id="ohmRecBtn"></button>
        </div>
      </div>
    `;

    $('#ohmUSlider').oninput = (e) => {
      ohm.U = parseFloat(e.target.value);
      AudioFX.playKnobTick();
      const s = PhysicsCore.solveOhm(ohm);
      Physics3DEngine.updateOhm3D(ohm, s);
      syncOhmStep2();
    };
    $('#ohmRSlider').oninput = (e) => {
      ohm.R = parseInt(e.target.value, 10);
      const s = PhysicsCore.solveOhm(ohm);
      Physics3DEngine.updateOhm3D(ohm, s);
      syncOhmStep2();
    };
    $('#ohmSwBtn').onclick = () => {
      ohm.closed = !ohm.closed;
      AudioFX.playSwitch(ohm.closed);
      Physics3DEngine.updateOhm3D(ohm, PhysicsCore.solveOhm(ohm));
      syncOhmStep2();
    };
    $('#vModeResBtn').onclick = () => {
      ohm.vMode = 'resistor';
      Physics3DEngine.updateOhm3D(ohm, PhysicsCore.solveOhm(ohm));
      syncOhmStep2();
    };
    $('#vModeSrcBtn').onclick = () => {
      ohm.vMode = 'source';
      Physics3DEngine.updateOhm3D(ohm, PhysicsCore.solveOhm(ohm));
      syncOhmStep2();
    };
    $('#ohmRecBtn').onclick = () => {
      const s = PhysicsCore.solveOhm(ohm);
      if (!s.closed || s.U_source === 0) {
        toast('请先闭合开关并将电源电压调至大于 0 V');
        return;
      }
      if (ohm.records.some((x) => x.U === s.U_source && x.R === s.R)) {
        toast('这组 (U, R) 数据已经记录过啦，换个数值再记吧～');
        return;
      }
      ohm.records.push({ U: s.U_source, R: s.R, I: s.I });
      if (ohm.records.length > 10) ohm.records.shift();
      AudioFX.playChime();
      toast(`已记录：U=${s.U_source.toFixed(1)}V, R=${s.R}Ω → I=${s.I.toFixed(2)}A`);
      syncOhmStep2();
    };
    $('#ohmClrBtn').onclick = () => {
      ohm.records = [];
      ohm.badgeShown = false;
      syncOhmStep2();
    };

    syncOhmStep2();
  }

  function syncOhmStep2() {
    if (!$('#roOhmV')) return;
    const s = PhysicsCore.solveOhm(ohm);
    $('#roOhmV').textContent = s.V_meter.toFixed(1) + 'V';
    $('#roOhmR').textContent = s.R + 'Ω';
    $('#roOhmI').textContent = s.I.toFixed(2) + 'A';
    $('#lblOhmU').textContent = s.U_source.toFixed(1) + ' V';
    $('#lblOhmR').textContent = s.R + ' Ω';
    const uSl = $('#ohmUSlider');
    if (parseFloat(uSl.value) !== s.U_source) uSl.value = s.U_source;

    const swBtn = $('#ohmSwBtn');
    swBtn.className = 'p-btn ' + (s.closed ? 'primary' : '');
    swBtn.textContent = s.closed ? '🔌 开关：已闭合（点我或点 3D 开关断开）' : '⏸ 开关：已断开（点我闭合）';

    $('#vModeResBtn').className = 'p-btn ' + (s.vMode === 'resistor' ? 'active' : '');
    $('#vModeSrcBtn').className = 'p-btn ' + (s.vMode === 'source' ? 'active' : '');

    const st = $('#ohmStatusBox');
    st.className = 'p-status ' + (s.P > 10 ? 'warn' : '');
    if (!s.closed) {
      st.textContent = s.vMode === 'source'
        ? `⏸ 开关断开：I = 0 A，但电压表接在电源两端，读数仍为电源电压 ${s.U_source.toFixed(1)} V！`
        : `⏸ 开关断开：I = 0 A，电压表接在电阻两端，电阻无电流通过，U_R = 0.0 V！`;
    } else if (s.P > 10) {
      st.textContent = `🔥 当前功率 ${s.P.toFixed(1)} W，电阻明显发红发热（切换到「⚛️ 微观透视」可观察晶格剧烈振动）。`;
    } else {
      st.textContent = `✅ 通路正常：I = ${s.U_resistor.toFixed(1)} V ÷ ${s.R} Ω = ${s.I.toFixed(2)} A（斜率 k = 1/R = ${(1 / s.R).toFixed(3)} S）。`;
    }

    const recBtn = $('#ohmRecBtn');
    recBtn.disabled = !s.closed;
    recBtn.textContent = `📌 记录当前数据（${ohm.records.length} 组）`;

    const analysis = PhysicsCore.analyzeOhmRecords(ohm.records);
    const tip = $('#ohmLawTip');
    const badgeSlot = $('#ohmBadgeSlot');
    if (analysis.badgeUnlocked) {
      tip.textContent = '🎉 已用控制变量法完整验证：R 一定时 I ∝ U；U 一定时 I ∝ 1/R！';
      badgeSlot.innerHTML = `<div class="scientist-badge-box"><span class="b-icon">🏅</span><div><b>解锁「欧姆定律探索科学家」徽章！</b><br/>你通过控制变量法独立发现了电流与电压、电阻的定量规律！</div></div>`;
      if (!ohm.badgeShown) {
        ohm.badgeShown = true;
        AudioFX.playBadgeFanfare();
        toast('🏅 恭喜解锁「欧姆定律探索科学家」徽章！');
      }
    } else {
      badgeSlot.innerHTML = '';
      if (analysis.foundProportional) {
        tip.textContent = `✅ 已发现 R=${analysis.propR}Ω 时 I 与 U 成正比！下一步：保持 U 不变，换 3 个不同 R 记录。`;
      } else if (analysis.foundInverse) {
        tip.textContent = `✅ 已发现 U=${analysis.invU}V 时 I 与 R 成反比！下一步：保持 R 不变，换 3 个不同 U 记录。`;
      } else {
        tip.textContent = '提示：保持 R 不变改 U 记录 3 组，再保持 U 不变改 R 记录 3 组，解锁科学家徽章！';
      }
    }

    drawMiniUIGraph(s);
    if (activePersp === 'law') renderOhmLawHud();
  }

  function drawMiniUIGraph(s) {
    const svg = $('#ohmMiniGraph');
    if (!svg) return;
    const X0 = 34, X1 = 246, Y0 = 100, Y1 = 14;
    const Imax = Math.max(1.5, 12 / s.R, ...ohm.records.map((r) => r.I));
    const sx = (u) => X0 + (u / 12) * (X1 - X0);
    const sy = (i) => Y0 - (i / Imax) * (Y0 - Y1);

    let html = `
      <line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="#9aa7b5" stroke-width="1.2"/>
      <line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" stroke="#9aa7b5" stroke-width="1.2"/>
      <text x="${X1}" y="116" font-size="9.5" fill="#5e6d7e" text-anchor="end">U / V（横轴）</text>
      <text x="${X0 + 4}" y="16" font-size="9.5" fill="#5e6d7e">I / A（斜率=1/R）</text>
      <line x1="${sx(0)}" y1="${sy(0)}" x2="${sx(12)}" y2="${sy(Math.min(Imax, 12 / s.R))}" stroke="#d94e84" stroke-width="2" opacity="0.78"/>
    `;
    ohm.records.forEach((r) => {
      html += `<circle cx="${sx(r.U)}" cy="${sy(r.I)}" r="3.6" fill="#2e9e6f"/>`;
    });
    html += `<circle cx="${sx(s.U_resistor)}" cy="${sy(s.I)}" r="5" fill="#2f7de1" stroke="#fff" stroke-width="2"/>`;
    svg.innerHTML = html;
  }

  /* ---------- STEP 2: CIRCUIT (ZERO-REBUILD) ---------- */
  function renderCircuitStep2(body) {
    body.innerHTML = `
      <div class="p-card"><div class="p-btn-row"><button class="p-btn" id="mSeries">🔗 串联电路</button><button class="p-btn" id="mParallel">🔀 并联电路</button></div></div>
      <div class="p-card">
        <div class="ctrl-group" style="margin-bottom:8px;">
          <div class="ctrl-label"><span id="lblCirCells"></span><span class="ctrl-val" id="lblCirU"></span></div>
          <input type="range" class="p-range" id="cirUSlider" min="1.5" max="12" step="1.5" value="${cir.U}">
        </div>
        <div class="readout-grid">
          <div class="readout-box"><small>总电压 U</small><b class="c-amber" id="roCirU"></b></div>
          <div class="readout-box"><small>总电流 I</small><b class="c-blue" id="roCirI"></b></div>
          <div class="readout-box"><small>总电阻 R</small><b class="c-rose" id="roCirR"></b></div>
        </div>
      </div>
      <div class="p-card">
        <div class="p-card-title"><span>💡 灯泡电阻与拧下控制</span><button class="chip-sm" id="cirResetBtn">全部装回</button></div>
        <div id="cirBulbRows">
          ${cir.bulbs.map((_, i) => `
            <div class="bulb-row">
              <span class="b-tag">L${i + 1}</span>
              ${[5, 10, 20].map((v) => `<button class="chip-sm" data-bi="${i}" data-r="${v}">${v}Ω</button>`).join('')}
              <button class="chip-sm" style="margin-left:auto" data-bi="${i}" data-toggle="1"></button>
            </div>
          `).join('')}
        </div>
        <div class="p-btn-row" style="margin-top:8px;"><button class="p-btn" id="cirSwBtn"></button></div>
      </div>
      <div class="p-status" id="cirStatusBox"></div>
    `;

    $('#mSeries').onclick = () => { cir.mode = 'series'; Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir)); syncCircuitStep2(); };
    $('#mParallel').onclick = () => { cir.mode = 'parallel'; Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir)); syncCircuitStep2(); };
    $('#cirUSlider').oninput = (e) => { cir.U = parseFloat(e.target.value); AudioFX.playKnobTick(); Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir)); syncCircuitStep2(); };
    $('#cirSwBtn').onclick = () => { cir.closed = !cir.closed; AudioFX.playSwitch(cir.closed); Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir)); syncCircuitStep2(); };
    $('#cirResetBtn').onclick = () => { cir.bulbs.forEach((b) => (b.on = true)); cir.closed = true; Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir)); syncCircuitStep2(); };
    $('#cirBulbRows').querySelectorAll('[data-bi]').forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.bi);
        if (btn.dataset.toggle) cir.bulbs[i].on = !cir.bulbs[i].on;
        else cir.bulbs[i].R = Number(btn.dataset.r);
        AudioFX.playSwitch(true);
        Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir));
        syncCircuitStep2();
      };
    });
    syncCircuitStep2();
  }

  function syncCircuitStep2() {
    if (!$('#roCirU')) return;
    const solved = PhysicsCore.solveCircuit(cir);
    const offList = cir.bulbs.map((b, i) => (b.on ? null : `L${i + 1}`)).filter(Boolean);
    $('#mSeries').className = 'p-btn ' + (cir.mode === 'series' ? 'active' : '');
    $('#mParallel').className = 'p-btn ' + (cir.mode === 'parallel' ? 'active' : '');
    $('#lblCirCells').textContent = `干电池组（${Math.round(cir.U / 1.5)} 节）`;
    $('#lblCirU').textContent = cir.U.toFixed(1) + ' V';
    $('#roCirU').textContent = cir.U.toFixed(1) + 'V';
    $('#roCirI').textContent = solved.I.toFixed(2) + 'A';
    $('#roCirR').textContent = isFinite(solved.Rt) ? solved.Rt.toFixed(1) + 'Ω' : '∞';
    const swBtn = $('#cirSwBtn');
    swBtn.className = 'p-btn ' + (cir.closed ? 'primary' : '');
    swBtn.textContent = cir.closed ? '🔌 干路开关：闭合' : '⏸ 干路开关：断开';
    $('#cirBulbRows').querySelectorAll('[data-bi]').forEach((btn) => {
      const b = cir.bulbs[Number(btn.dataset.bi)];
      if (btn.dataset.toggle) { btn.className = 'chip-sm ' + (b.on ? '' : 'off-bulb'); btn.textContent = b.on ? '拧下' : '装回'; }
      else btn.className = 'chip-sm ' + (b.R === Number(btn.dataset.r) ? 'on' : '');
    });
    let stText = '', warn = false;
    if (!cir.closed) stText = '⏸ 干路开关已断开，所有灯泡熄灭。';
    else if (cir.mode === 'series' && solved.broken) { warn = true; stText = `⚠️ 串联中 ${offList.join('、')} 被拧下，整条电路断路！所有灯泡熄灭。`; }
    else if (cir.mode === 'parallel' && offList.length === 3) { warn = true; stText = '⚠️ 所有支路灯泡都已拧下，干路无电流。'; }
    else if (cir.mode === 'parallel' && offList.length > 0) stText = `✅ 并联中 ${offList.join('、')} 被拧下，其余支路互不影响！`;
    else stText = cir.mode === 'series' ? '🔗 串联正常：电流处处相等，电阻大的灯分压多更亮。' : '🔀 并联正常：各支路电压等于电源电压，灯泡更亮！';
    const st = $('#cirStatusBox');
    st.className = 'p-status ' + (warn ? 'warn' : '');
    st.textContent = stText;
  }

  /* ---------- STEP 2: CONVEX LENS (ZERO-REBUILD) ---------- */
  function stopLensDemo() {
    lens.demo = false;
    if (lens.demoTimer) { clearInterval(lens.demoTimer); lens.demoTimer = null; }
  }

  function renderLensStep2(body) {
    body.innerHTML = `
      <div class="p-card">
        <div class="p-card-title"><span>🔍 当前成像结论</span><span style="font-family:var(--mono);color:#2e9e6f" id="roLensRange"></span></div>
        <div style="font-size:15px;font-weight:800;color:#1c2c3d;margin-bottom:6px;" id="roLensProps"></div>
        <div style="font-size:12px;color:#5e6d7e;margin-bottom:8px;">生活应用：<b id="roLensApp"></b></div>
        <div class="readout-grid">
          <div class="readout-box"><small>物距 u</small><b class="c-amber" id="roLensU"></b></div>
          <div class="readout-box"><small>像距 v</small><b class="c-blue" id="roLensV"></b></div>
          <div class="readout-box"><small>放大倍数</small><b class="c-rose" id="roLensM"></b></div>
        </div>
      </div>
      <div class="p-card">
        <div class="ctrl-group">
          <div class="ctrl-label"><span>物距 u（蜡烛位置）</span><span class="ctrl-val" id="lblLensU"></span></div>
          <input type="range" class="p-range" id="lensUSlider" min="35" max="460" step="1" value="${lens.u}">
        </div>
        <div class="ctrl-group" style="margin-bottom:10px;">
          <div class="ctrl-label"><span>凸透镜焦距 f</span><span class="ctrl-val" id="lblLensF"></span></div>
          <input type="range" class="p-range" id="lensFSlider" min="70" max="150" step="5" value="${lens.f}">
        </div>
        <div class="p-btn-row" style="margin-bottom:7px;">
          <button class="chip-sm" id="appCamBtn" style="flex:1">📷 照相机</button>
          <button class="chip-sm" id="appProjBtn" style="flex:1">📽️ 投影仪</button>
          <button class="chip-sm" id="appMagBtn" style="flex:1">🔍 放大镜</button>
        </div>
        <div class="p-btn-row" style="margin-bottom:8px;"><button class="p-btn primary" id="lensDemoBtn"></button></div>
        <div class="p-btn-row" style="margin-bottom:7px;"><button class="p-btn" id="lensRayBtn"></button><button class="p-btn" id="lensScrBtn"></button></div>
        <div class="p-btn-row"><button class="p-btn" id="lensDarkBtn"></button></div>
      </div>
      <div class="p-status">💡 提示：可直接用鼠标左右拖动 3D 光具座上的蜡烛！口诀：<b>物近像远像变大</b>。</div>
    `;

    $('#appCamBtn').onclick = () => { stopLensDemo(); lens.u = Math.min(440, lens.f * 3); Physics3DEngine.updateLens3D(lens); syncLensStep2(); toast('📷 照相机模式：u > 2f，成倒立缩小实像'); };
    $('#appProjBtn').onclick = () => { stopLensDemo(); lens.u = Math.round(lens.f * 1.45); Physics3DEngine.updateLens3D(lens); syncLensStep2(); toast('📽️ 投影仪模式：f < u < 2f，成倒立放大实像'); };
    $('#appMagBtn').onclick = () => { stopLensDemo(); lens.u = Math.round(lens.f * 0.62); Physics3DEngine.updateLens3D(lens); syncLensStep2(); toast('🔍 放大镜模式：u < f，成正立放大虚像'); };
    $('#lensDarkBtn').onclick = () => { lens.darkroom = !lens.darkroom; Physics3DEngine.setDarkroom(lens.darkroom); syncLensStep2(); };

    $('#lensUSlider').oninput = (e) => {
      stopLensDemo();
      let val = parseInt(e.target.value, 10);
      if (Math.abs(val - 2 * lens.f) <= 4) val = 2 * lens.f;
      if (Math.abs(val - lens.f) <= 4) val = lens.f;
      lens.u = val;
      Physics3DEngine.updateLens3D(lens);
      syncLensStep2();
    };
    $('#lensFSlider').oninput = (e) => { lens.f = parseInt(e.target.value, 10); Physics3DEngine.updateLens3D(lens); syncLensStep2(); };
    $('#lensRayBtn').onclick = () => { lens.rays = !lens.rays; Physics3DEngine.updateLens3D(lens); syncLensStep2(); };
    $('#lensScrBtn').onclick = () => { lens.screen = !lens.screen; Physics3DEngine.updateLens3D(lens); syncLensStep2(); };
    $('#lensDemoBtn').onclick = () => {
      if (lens.demo) { stopLensDemo(); syncLensStep2(); return; }
      lens.demo = true;
      if (lens.u <= 50) lens.u = 450;
      lens.demoTimer = setInterval(() => {
        lens.u -= 3;
        if (lens.u <= 45) { lens.u = 45; stopLensDemo(); toast('演示完成：进入一倍焦距后，变成正立放大虚像！'); }
        Physics3DEngine.updateLens3D(lens);
        syncLensStep2();
      }, 45);
      syncLensStep2();
    };
    syncLensStep2();
  }

  function syncLensStep2() {
    if (!$('#roLensU')) return;
    const info = PhysicsCore.solveLens(lens);
    $('#roLensRange').textContent = info.range;
    $('#roLensProps').textContent = info.props;
    $('#roLensApp').textContent = info.app;
    $('#roLensU').textContent = (lens.u / 10).toFixed(1);
    $('#roLensV').textContent = info.v === null ? '∞' : (Math.abs(info.v) / 10).toFixed(1);
    $('#roLensM').textContent = info.m === null ? '—' : Math.abs(info.m).toFixed(2) + 'x';
    $('#lblLensU').textContent = (lens.u / 10).toFixed(1) + ' cm';
    $('#lblLensF').textContent = (lens.f / 10).toFixed(1) + ' cm';
    const uS = $('#lensUSlider');
    if (Number(uS.value) !== lens.u) uS.value = lens.u;
    $('#lensDemoBtn').textContent = lens.demo ? '⏸ 暂停自动演示' : '▶ 一键自动演示（远→近）';
    const rB = $('#lensRayBtn'); rB.className = 'p-btn ' + (lens.rays ? 'active' : ''); rB.textContent = lens.rays ? '👁 隐藏 3D 光线' : '👁 显示 3D 光线';
    const sB = $('#lensScrBtn'); sB.className = 'p-btn ' + (lens.screen ? 'active' : ''); sB.textContent = lens.screen ? '▮ 隐藏光屏' : '▮ 显示光屏';
    const dB = $('#lensDarkBtn');
    if (dB) { dB.className = 'p-btn ' + (lens.darkroom ? 'active' : ''); dB.textContent = lens.darkroom ? '☀️ 退出暗室模式' : '🌙 开启暗室光路演示'; }
  }

  /* ---------- STEP 3: VERIFICATION ---------- */
  function renderStep3Verify(body, pg) {
    let verifyHtml = '';
    if (pg.id === 'ohm') {
      const s = PhysicsCore.solveOhm(ohm);
      verifyHtml = `
        <div class="p-card">
          <div class="p-card-title">📐 严谨物理验证与理想假设</div>
          <div class="formula-box" style="font-size:13px;">I = ${s.U_resistor.toFixed(1)} V ÷ ${s.R} Ω = ${s.I.toFixed(2)} A</div>
          <p class="p-desc" style="margin-top:6px;"><b>当前接线：</b>电压表并联在「${s.vMode === 'source' ? '电源两端' : '定值电阻两端'}」，读数 = <b>${s.V_meter.toFixed(1)} V</b>。<br/><b>适用条件：</b>${s.assumptions}。</p>
        </div>
      `;
    } else if (pg.id === 'circuit') {
      const s = PhysicsCore.solveCircuit(cir);
      verifyHtml = `<div class="p-card"><div class="p-card-title">📐 实时电路验证</div><div class="p-status" style="font-family:var(--mono);font-size:11.5px;">总电流 I = ${s.I.toFixed(2)} A · 总电阻 R = ${isFinite(s.Rt) ? s.Rt.toFixed(2) + ' Ω' : '∞'}</div></div>`;
    } else if (pg.id === 'lens') {
      const info = PhysicsCore.solveLens(lens);
      verifyHtml = `<div class="p-card"><div class="p-card-title">📐 薄透镜公式验证</div><div class="formula-box" style="font-size:12.5px;">1/${(lens.u / 10).toFixed(1)} + 1/${info.v === null ? '∞' : (info.v / 10).toFixed(1)} = 1/${(lens.f / 10).toFixed(1)}</div></div>`;
    } else if (getExtPanel(pg.id)) {
      verifyHtml = getExtPanel(pg.id).getStep3Html(pg.id);
    }

    body.innerHTML = `
      ${verifyHtml}
      <div class="p-card">
        <div class="p-card-title">🔭 3D 交互指南</div>
        <ul class="pg-list" style="font-size:12px;">
          <li><b>拖转 3D 电源旋钮：</b>直接在 3D 场景中左右拖动银色旋钮调节电压。</li>
          <li><b>点击 3D 开关 / 灯泡：</b>直接通断电路或拧下灯泡。</li>
          <li><b>直播全屏：</b>点击底部「📺 直播全屏」一键隐藏面板，适合录屏展示。</li>
        </ul>
      </div>
      <div class="p-btn-row">
        <button class="p-btn" id="toggleLblPanelBtn">${labelsVisible ? '🏷️ 隐藏标注' : '🏷️ 显示标注'}</button>
        <button class="p-btn primary" id="foldBackPanelBtn">📖 合回书页</button>
      </div>
    `;
    $('#toggleLblPanelBtn').onclick = () => {
      labelsVisible = !labelsVisible;
      Physics3DEngine.setShowLabels(labelsVisible);
      $('#toggleLabelsBtn').textContent = labelsVisible ? '隐藏标注' : '显示标注';
      renderStep3Verify(body, pg);
    };
    $('#foldBackPanelBtn').onclick = () => closePopup();
  }

  /* ==================== DIRECT 3D INTERACTION CALLBACK ==================== */
  function handle3DInteract(action, val) {
    const pg = BOOK_PAGES[pageIdx];
    if (!pg) return;
    if (pg.id === 'ohm') {
      if (action === 'set-voltage') {
        if (ohm.U !== val) {
          ohm.U = val;
          AudioFX.playKnobTick();
          Physics3DEngine.updateOhm3D(ohm, PhysicsCore.solveOhm(ohm));
          if (activeStep === 2) syncOhmStep2();
          else renderPanelContent();
        }
      } else if (action === 'toggle-switch') {
        ohm.closed = !ohm.closed;
        AudioFX.playSwitch(ohm.closed);
        Physics3DEngine.updateOhm3D(ohm, PhysicsCore.solveOhm(ohm));
        toast(ohm.closed ? '🔌 已闭合 3D 刀开关 S' : '⏸ 已断开 3D 刀开关 S');
        if (activeStep === 2) syncOhmStep2();
        else renderPanelContent();
      }
    } else if (pg.id === 'circuit') {
      if (action === 'toggle-switch') {
        cir.closed = !cir.closed;
        AudioFX.playSwitch(cir.closed);
        Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir));
        if (activeStep === 2) syncCircuitStep2();
      } else if (action === 'toggle-bulb') {
        cir.bulbs[val].on = !cir.bulbs[val].on;
        AudioFX.playSwitch(true);
        Physics3DEngine.updateCircuit3D(cir, PhysicsCore.solveCircuit(cir));
        if (activeStep === 2) syncCircuitStep2();
      }
    } else if (pg.id === 'lens' && action === 'set-lens-u') {
      stopLensDemo();
      let uVal = val;
      if (Math.abs(uVal - 2 * lens.f) <= 4) uVal = 2 * lens.f;
      if (Math.abs(uVal - lens.f) <= 4) uVal = lens.f;
      lens.u = uVal;
      Physics3DEngine.updateLens3D(lens);
      if (activeStep === 2) syncLensStep2();
    } else if (getExtPanel(pg.id)) {
      getExtPanel(pg.id).handle3D(pg.id, action, val, $('#panelBody'), toast);
    }
  }

  /* ==================== INIT & EVENT BINDING ==================== */
  function init() {
    Physics3DEngine.init($('#three-container'), $('#labelsLayer'), handle3DInteract);

    // Auto-sync live count on cover from experiment registry
    updateCoverLiveStats();

    const journal = $('#journalCover');
    journal.onclick = () => openBook(0, false);
    $('#skipIntroBtn').onclick = () => openBook(0, true);

    $('#deskScene').addEventListener('pointermove', (e) => {
      if (mode !== 'desk') return;
      const rx = 22 + ((e.clientY / window.innerHeight) - 0.5) * -18;
      const ry = -32 + ((e.clientX / window.innerWidth) - 0.5) * 26;
      journal.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(-3deg)`;
    });

    // Global delegated clicks on #bookShell
    $('#bookShell').addEventListener('click', (e) => {
      const openCard = e.target.closest('[data-open-3d]');
      if (openCard) {
        const expId = openCard.getAttribute('data-open-3d');
        if (expId) openPopup(expId);
        return;
      }
      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        gotoPage(Number(gotoBtn.getAttribute('data-goto')));
        return;
      }
      const voteBtn = e.target.closest('[data-vote]');
      if (voteBtn) {
        const id = Number(voteBtn.getAttribute('data-vote'));
        const title = voteBtn.getAttribute('data-title');
        votedTopics.add(id);
        AudioFX.playChime();
        toast(`✨《${title}》即将上线，敬请期待！`);
      }
    });

    $('#backDeskBtn').onclick = showDesk;
    $('#muteBtn').onclick = () => {
      const next = !AudioFX.isMuted();
      AudioFX.setMuted(next);
      $('#muteBtn').textContent = next ? '🔇 已静音' : '🔊 音效开';
    };

    $('#prevPageBtn').onclick = () => gotoPage(pageIdx - 1);
    $('#nextPageBtn').onclick = () => gotoPage(pageIdx + 1);
    const dockSel = $('#dockPageSelect');
    if (dockSel && window.BOOK_PAGES) {
      dockSel.innerHTML = BOOK_PAGES.map((p, i) => `<option value="${i}">${i === 0 ? '📖 ' : '🔬 '}${p.tabLabel}</option>`).join('');
      dockSel.onchange = (e) => gotoPage(Number(e.target.value));
    }
    $$('.dock-tab').forEach((b) => { b.onclick = () => gotoPage(Number(b.dataset.page)); });
    $('#dockOpen3DBtn').onclick = () => {
      const pg = BOOK_PAGES[pageIdx];
      if (pg && pg.type === 'experiment') openPopup(pg.id);
    };

    $$('.step-tab').forEach((t) => {
      t.onclick = () => { activeStep = Number(t.dataset.step); renderStepTabs(); renderPanelContent(); };
    });

    // 3 Scientific Perspectives switcher
    $$('#perspectiveBar .persp-btn').forEach((btn) => {
      btn.onclick = () => {
        activePersp = btn.dataset.persp;
        Physics3DEngine.setViewMode(activePersp);
        updatePerspectiveUI();
      };
    });

    // Slow-mo / Pause toggle
    $('#slowMoBtn').onclick = () => {
      speedMode = (speedMode + 1) % 3;
      const scales = [1.0, 0.25, 0.0];
      const labels = ['▶ 正常', '🐢 0.25x 慢放', '⏸ 已暂停'];
      Physics3DEngine.setTimeScale(scales[speedMode]);
      $('#slowMoBtn').textContent = labels[speedMode];
    };

    // Livestream full-screen toggle
    $('#livestreamBtn').onclick = () => {
      livestreamMode = !livestreamMode;
      $('#popupOverlay').classList.toggle('livestream-mode', livestreamMode);
      $('#livestreamBtn').textContent = livestreamMode ? '✕ 退出全屏' : '📺 直播全屏';
      Physics3DEngine.setShowLabels(livestreamMode ? false : labelsVisible);
      updatePerspectiveUI();
      setTimeout(() => Physics3DEngine.resize(), 380);
    };

    $('#toggleLabelsBtn').onclick = () => {
      labelsVisible = !labelsVisible;
      Physics3DEngine.setShowLabels(labelsVisible);
      $('#toggleLabelsBtn').textContent = labelsVisible ? '隐藏标注' : '显示标注';
    };
    $('#closePopupBtn').onclick = () => {
      closePopup();
      syncUrlState({ page: pageIdx });
    };

    // Subdirectory-safe deep-linking: ?exp=submarine, #exp=ohm, ?page=0, #toc
    try {
      const sp = new URLSearchParams(window.location.search);
      const hash = window.location.hash.replace(/^#/, '');
      let targetExp = sp.get('exp');
      if (!targetExp && hash.startsWith('exp=')) targetExp = hash.slice(4);
      const targetPage = sp.get('page');
      if (targetExp && BOOK_PAGES.some((p) => p.id === targetExp)) {
        const idx = BOOK_PAGES.findIndex((p) => p.id === targetExp);
        openBook(idx, true);
        setTimeout(() => openPopup(targetExp), 80);
      } else if (targetPage !== null && !isNaN(Number(targetPage))) {
        const pNum = Math.max(0, Math.min(BOOK_PAGES.length - 1, Number(targetPage)));
        openBook(pNum, true);
      } else if (hash === 'toc') {
        openBook(0, true);
      }
    } catch (_) {}
  }

  window.addEventListener('DOMContentLoaded', init);
})();
