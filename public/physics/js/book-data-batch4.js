/* ==================== BATCH 4: 6 CORE MECHANICS & THERMAL BOOK PAGES ==================== */
(function () {
  if (!window.BOOK_PAGES) return;

  const BATCH4_PAGES = [
    // pageIdx 22: #35 分子热运动
    {
      id: 'molecules',
      type: 'experiment',
      tabLabel: '专题 22 分子热运动',
      breadcrumb: '热学与物态变化篇 · #35 分子热运动与扩散现象',
      panelTitle: '分子热运动 · 3 步探究',
      panelSub: '热学与物态变化篇 · #35 · 3D 恒温扩散实验台',
      leftHtml: `
        <div class="pg-header"><span>#35 · 分子动理论核心</span><span>热学与物态变化篇</span></div>
        <div class="ch-title">分子热运动 <span class="ch-formula-badge">温度 ↑ → 热运动 ↑</span></div>
        <div class="pg-sec-title">一、分子动理论与扩散现象</div>
        <ul class="pg-list">
          <li><b>扩散现象：</b>不同物质互相接触时彼此进入对方的现象，直接证明了<b>一切物质的分子都在不停地做无规则运动</b>，同时也说明分子间存在间隙。</li>
          <li><b>温度的影响：</b>分子的无规则运动叫作<b>热运动</b>。<b>温度越高，分子热运动越剧烈</b>，扩散越快（例如热水泡茶比冷水快得多）。</li>
          <li><b>状态对比：</b>气体扩散最快，液体次之，固体也能发生缓慢扩散。</li>
        </ul>
        <div class="formula-box">分子平均动能 ∝ 热力学温度 T（T = t + 273.15 K）</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 45 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 分子热运动</span><span>#35</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">恒温加热台与高透玻璃烧杯 · 微观分子布朗扩散模拟</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">点击 3D 红色玻璃滴管滴入品红，拖转黄铜温控旋钮对比 5°C 冰水与 90°C 热水中的分子运动剧烈程度！</p>
        <div class="preview-card" data-open-3d="molecules" style="background:#141d28;">
          <img src="./assets/modules/thermal.jpg" alt="分子热运动 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击 3D 滴管滴墨水 · 拖转温控旋钮 · LED 数显与微观粒子实时碰撞</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>同时向冷水杯和热水杯中滴入一滴品红，哪一杯先变红？这说明了什么物理规律？</li>
            <li>“尘土飞扬”属于分子热运动吗？为什么？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>热学与物态变化篇 · #35</span><span>第 46 页</span></div>
      `,
      quizzes: [
        { q: '1. 将一滴红墨水分别滴入冷水和热水中，热水整杯很快变红，这主要说明？', opts: ['热水对墨水有吸引力', '温度越高，分子热运动越剧烈', '冷水中的分子静止不动'], ans: 1, exp: '一切分子都在不停地做无规则运动，温度越高，分子热运动越剧烈，扩散越快。' },
        { q: '2. 下列现象中，属于扩散现象（分子热运动）的是？', opts: ['大风刮起漫天尘土', '花香四溢飘满校园', '河水奔流不息'], ans: 1, exp: '尘土和水流是宏观物体的机械运动；花香四溢是芳香分子无规则运动的结果，属于扩散现象。' },
        { q: '3. 在相同温度下，气体、液体和固体中，哪种状态的扩散速度最快？', opts: ['气体', '液体', '固体'], ans: 0, exp: '气体分子间距最大、作用力最弱，因此气体扩散最快。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 4.6, 8.8], target: [-0.2, 2.2, 0] },
        { id: 'beaker', label: '微观特写', pos: [-0.4, 2.6, 4.9], target: [-0.4, 2.2, 0] },
        { id: 'heater', label: '温控表盘', pos: [1.5, 2.0, 5.4], target: [0.1, 1.0, 1.0] },
        { id: 'top', label: '俯视扩散', pos: [-0.4, 9.6, 1.2], target: [-0.4, 2.0, 0] }
      ]
    },

    // pageIdx 23: #53 重力
    {
      id: 'gravity',
      type: 'experiment',
      tabLabel: '专题 23 重力',
      breadcrumb: '力与运动篇 · #53 重力与星球重力对比',
      panelTitle: '重力 G = mg · 3 步探究',
      panelSub: '力与运动篇 · #53 · 全景星球重力与重垂线实验台',
      leftHtml: `
        <div class="pg-header"><span>#53 · 万有引力与重力</span><span>力与运动篇</span></div>
        <div class="ch-title">重力 <span class="ch-formula-badge">G = m g</span></div>
        <div class="pg-sec-title">一、重力的大小、方向与作用点</div>
        <ul class="pg-list">
          <li><b>大小规律：</b>物体所受重力跟它的质量成正比，即 <code>G = m g</code>。地球表面通常取 <code>g = 9.8 N/kg</code>（粗略计算取 10 N/kg）。</li>
          <li><b>质量 vs 重力：</b>同一物体从地球带到月球，<b>质量 m 不变</b>，但由于月球 <code>g ≈ 1.63 N/kg</code>，所受<b>重力 G 变为地球的约 1/6</b>！</li>
          <li><b>方向与应用：</b>重力的方向总是<b>竖直向下</b>（指向地心），建筑工人利用<b>重垂线</b>检验墙壁是否竖直。</li>
        </ul>
        <div class="formula-box">G = m g &nbsp;&nbsp;|&nbsp;&nbsp; 地球 9.8 · 月球 1.63 · 火星 3.72 · 木星 24.8 N/kg</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 47 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 星球重力</span><span>#53</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">全屏星球环境 · 弹簧测力计与可倾斜重垂线演示</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">一键切换地球、月球、火星、木星和失重空间站，上下拖动 3D 黄铜砝码，倾斜底座观察重垂线！</p>
        <div class="preview-card" data-open-3d="gravity" style="background:#141d28;">
          <img src="./assets/modules/force.jpg" alt="重力 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">5 大星球全景切换 · 螺旋弹簧实时伸缩 · 重垂线竖直向下验证</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>质量为 2 kg 的砝码带到月球后，它的质量变了吗？弹簧测力计的示数会怎么变？</li>
            <li>无论把斜坡底座倾斜多少度，悬挂的重垂线始终指向什么方向？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>力与运动篇 · #53</span><span>第 48 页</span></div>
      `,
      quizzes: [
        { q: '1. 将一个质量为 6 kg 的铁块从地球带到月球表面，它的质量和重力变化情况是？', opts: ['质量不变，重力变小', '质量和重力都变小', '质量和重力都不变'], ans: 0, exp: '质量是物体所含物质的多少，不随位置改变；月球 g 约为地球的 1/6，故重力变小。' },
        { q: '2. 建筑工人砌墙时常用“重垂线”来检查墙面是否竖直，这是利用了？', opts: ['重力与质量成正比', '重力的方向总是竖直向下', '重力大小与海拔有关'], ans: 1, exp: '重力方向总是竖直向下，静止悬挂的重垂线正好提供标准竖直基准线。' },
        { q: '3. 在失重的中国空间站内，把 2 kg 砝码挂在弹簧测力计下端，测力计的示数约为？', opts: ['19.6 N', '3.3 N', '0 N'], ans: 2, exp: '空间站处于完全失重状态，砝码对弹簧测力计没有拉力，示数为 0 N。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.5, 4.4, 9.6], target: [0.1, 2.5, 0] },
        { id: 'scale', label: '测力计特写', pos: [-1.2, 3.8, 5.2], target: [-1.2, 3.6, 0] },
        { id: 'plumb', label: '重垂线特写', pos: [1.8, 2.4, 5.4], target: [1.5, 1.8, 0] },
        { id: 'top', label: '广角星球', pos: [4.2, 6.2, 11.2], target: [0, 2.2, 0] }
      ]
    },

    // pageIdx 24: #57 惯性现象
    {
      id: 'inertia',
      type: 'experiment',
      tabLabel: '专题 24 惯性现象',
      breadcrumb: '力与运动篇 · #57 惯性现象与行车安全',
      panelTitle: '惯性现象 · 3 步探究',
      panelSub: '力与运动篇 · #57 · 户外试车场剖面安全车实验台',
      leftHtml: `
        <div class="pg-header"><span>#57 · 牛顿第一定律应用</span><span>力与运动篇</span></div>
        <div class="ch-title">惯性现象 <span class="ch-formula-badge">惯性只与质量有关</span></div>
        <div class="pg-sec-title">一、什么是惯性？为什么必须系安全带？</div>
        <ul class="pg-list">
          <li><b>惯性定义：</b>一切物体在任何情况下都有<b>保持原来运动状态不变</b>的性质，叫做惯性。</li>
          <li><b>急刹车原理：</b>行驶中的汽车突然刹车时，乘客下半身随座椅减速停止，而上半身由于<b>惯性</b>仍要保持原来的高速向前运动，因此会猛烈前倾！</li>
          <li><b>中考必考易错点：</b>惯性是物体的<b>固有属性</b>（不是“惯性力”！不能说“受到惯性作用”），<b>惯性大小只与物体质量有关</b>，与速度大小无关！</li>
        </ul>
        <div class="formula-box">刹车滑行距离 s = v² / (2a) &nbsp;&nbsp;|&nbsp;&nbsp; 严禁超速 · 必系安全带</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 49 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 惯性试车场</span><span>#57</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">全屏试车场 · 剖面安全车急刹车与假人惯性前冲演示</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">直接点击 3D 红色安全带切换系上/解开，点击车身一键触发急刹车，对比乘客前倾与车顶木块滑出！</p>
        <div class="preview-card" data-open-3d="inertia" style="background:#141d28;">
          <img src="./assets/modules/force.jpg" alt="惯性现象 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击 3D 车身急刹车 · 点击安全带开关 · 车顶木块滑移与胎烟特效</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>为什么急刹车时，未系安全带的假人会猛烈向前扑，车顶木块也会向前滑出？</li>
            <li>有人说“汽车开得越快，惯性越大”，这句话对吗？为什么高速行驶更难刹住？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>力与运动篇 · #57</span><span>第 50 页</span></div>
      `,
      quizzes: [
        { q: '1. 汽车紧急刹车时，乘客身体会向前倾倒，正确解释是？', opts: ['乘客受到了向前的惯性力', '乘客上半身由于惯性保持原来的向前运动状态', '座椅把乘客向前推了一把'], ans: 1, exp: '惯性不是力，不能说“受到惯性力”；是上半身由于惯性要保持原有的向前运动状态。' },
        { q: '2. 关于物体惯性大小的决定因素，下列说法正确的是？', opts: ['只与物体的质量有关', '速度越大，惯性越大', '受力越大，惯性越大'], ans: 0, exp: '质量是惯性大小的唯一量度，惯性与速度、是否受力均无关。' },
        { q: '3. 小轿车前排配备安全带，主要目的是防止哪种情况带来的惯性伤害？', opts: ['突然加速或被追尾', '突然紧急刹车或正面碰撞', '匀速直线行驶'], ans: 1, exp: '安全带在急刹车或正面撞击时拉住向前倾冲的乘客；头枕则主要防止追尾时颈部后仰。' }
      ],
      presets: [
        { id: 'default', label: '侧面全景', pos: [0.4, 3.2, 8.6], target: [-0.8, 1.3, 0] },
        { id: 'cabin', label: '驾驶室特写', pos: [-0.8, 2.0, 4.4], target: [-1.2, 1.3, 0] },
        { id: 'front', label: '车头视角', pos: [5.4, 2.4, 5.2], target: [-0.8, 1.2, 0] },
        { id: 'top', label: '俯视跑道', pos: [-0.6, 10.5, 2.2], target: [-0.8, 0.8, 0] }
      ]
    },

    // pageIdx 25: #77 机械能转化
    {
      id: 'rollercoaster',
      type: 'experiment',
      tabLabel: '专题 25 机械能转化',
      breadcrumb: '功、机械与能量篇 · #77 微缩过山车与机械能守恒',
      panelTitle: '机械能转化 · 3 步探究',
      panelSub: '功、机械与能量篇 · #77 · 3D 微缩过山车与实时能量柱',
      leftHtml: `
        <div class="pg-header"><span>#77 · 动能与势能转化</span><span>功、机械与能量篇</span></div>
        <div class="ch-title">机械能转化 <span class="ch-formula-badge">E机 = Ek + Ep</span></div>
        <div class="pg-sec-title">一、动能、重力势能与机械能守恒</div>
        <ul class="pg-list">
          <li><b>重力势能 Ep：</b><code>Ep = m g h</code>，高度越高、质量越大，重力势能越大。</li>
          <li><b>动能 Ek：</b><code>Ek = ½ m v²</code>，速度越快、质量越大，动能越大。</li>
          <li><b>守恒条件：</b>如果轨道<b>光滑无摩擦（μ = 0）</b>，小车下滑时重力势能全部转化为动能，爬坡时动能再转化为重力势能，<b>机械能总量保持不变</b>！</li>
          <li><b>有摩擦时：</b>克服摩擦力做功，部分机械能转化为<b>内能（热能 Q）</b>，机械能总量逐渐减小。</li>
        </ul>
        <div class="formula-box">无摩擦：Ep + Ek = 常量 &nbsp;&nbsp;|&nbsp;&nbsp; 有摩擦：Ep + Ek + Q热 = E总</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 51 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 微缩过山车</span><span>#77</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">全屏双轨钢架过山车 · 3D 能量柱实时联动</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">点击释放运行或直接沿轨道拖动 3D 小车，调节起点高度与摩擦系数，盯着右侧 Ep/Ek/Q 三根能量柱！</p>
        <div class="preview-card" data-open-3d="rollercoaster" style="background:#141d28;">
          <img src="./assets/modules/mechanics.jpg" alt="机械能转化 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">直接拖动 3D 过山车小车 · 双轨钢架动态升降 · Ep/Ek/热损三柱实时监测</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>过山车从最高点俯冲到最低谷的过程中，重力势能和动能分别怎样变化？哪里速度最快？</li>
            <li>为什么现实中的过山车，后面的山峰总比第一个出发山峰要低一些？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>功、机械与能量篇 · #77</span><span>第 52 页</span></div>
      `,
      quizzes: [
        { q: '1. 过山车从轨道最高点向最低谷俯冲的过程中，主要的能量转化是？', opts: ['动能转化为重力势能', '重力势能转化为动能', '内能转化为动能'], ans: 1, exp: '俯冲时高度降低（重力势能减小）、速度增大（动能增大），是重力势能转化为动能。' },
        { q: '2. 若轨道完全光滑无摩擦且忽略空气阻力，过山车在运动过程中的机械能总量？', opts: ['不断增大', '不断减小', '保持不变（守恒）'], ans: 2, exp: '只有重力做功时，动能与重力势能相互转化，机械能总量严格守恒。' },
        { q: '3. 当轨道存在摩擦（μ > 0）时，过山车减少的机械能转化为了什么能？', opts: ['内能（热能）', '电能', '凭空消失了'], ans: 0, exp: '能量不会凭空消失，克服摩擦阻力做功使一部分机械能转化为轨道和车轮的内能。' }
      ],
      presets: [
        { id: 'default', label: '全景轨道', pos: [0.6, 5.2, 12.6], target: [0.2, 2.2, 0] },
        { id: 'hill', label: '出发高坡', pos: [-4.5, 4.6, 7.2], target: [-3.5, 2.8, 0] },
        { id: 'energy', label: '能量柱特写', pos: [5.4, 3.2, 6.2], target: [5.2, 2.5, 0] },
        { id: 'top', label: '高空俯视', pos: [0, 12.4, 4.2], target: [0, 1.5, 0] }
      ]
    },

    // pageIdx 26: #78 杠杆平衡
    {
      id: 'lever',
      type: 'experiment',
      tabLabel: '专题 26 杠杆平衡',
      breadcrumb: '功、机械与能量篇 · #78 杠杆平衡条件实验',
      panelTitle: '杠杆平衡 · 3 步探究',
      panelSub: '功、机械与能量篇 · #78 · 3D 精密黄铜杠杆平衡仪',
      leftHtml: `
        <div class="pg-header"><span>#78 · 简单机械核心定律</span><span>功、机械与能量篇</span></div>
        <div class="ch-title">杠杆平衡 <span class="ch-formula-badge">F₁ L₁ = F₂ L₂</span></div>
        <div class="pg-sec-title">一、杠杆平衡条件与三类杠杆</div>
        <ul class="pg-list">
          <li><b>平衡条件：</b><code>动力 × 动力臂 = 阻力 × 阻力臂</code>，即 <code>F₁ · L₁ = F₂ · L₂</code>。</li>
          <li><b>省力杠杆（L₁ &gt; L₂）：</b>省力但费距离（如撬棍、羊角锤、开瓶器）。</li>
          <li><b>费力杠杆（L₁ &lt; L₂）：</b>费力但省距离（如筷子、镊子、钓鱼竿）。</li>
          <li><b>等臂杠杆（L₁ = L₂）：</b>不省力也不费力（如托盘天平、定滑轮）。</li>
        </ul>
        <div class="formula-box">F₁ · L₁ = F₂ · L₂ &nbsp;&nbsp;|&nbsp;&nbsp; 水平平衡时力臂可直接从杠杆刻度读出！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 53 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 精密杠杆</span><span>#78</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">精密刻度黄铜杠杆 · 左右拖动 3D 钩码实时调平</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">直接左右拖动 3D 蓝色/橙色钩码改变力臂 L₁、L₂，调节钩码数量，直到支点绿色平衡光环点亮！</p>
        <div class="preview-card" data-open-3d="lever" style="background:#141d28;">
          <img src="./assets/modules/mechanics.jpg" alt="杠杆平衡 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">直接拖动 3D 左右钩码 · 实时力臂光条 · 平衡光环与三类杠杆自动判别</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>在杠杆平衡实验中，为什么要先调节平衡螺母使杠杆在“水平位置”平衡？</li>
            <li>左侧在 3 格处挂 4 N 钩码，右侧在 2 格处应挂多少 N 钩码才能平衡？如果两侧同时各减 1 N，杠杆还平衡吗？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>功、机械与能量篇 · #78</span><span>第 54 页</span></div>
      `,
      quizzes: [
        { q: '1. 杠杆左侧 3 格处挂 4 N 钩码，右侧 2 格处需要挂多少 N 钩码才能水平平衡？', opts: ['4 N', '6 N', '8 N'], ans: 1, exp: '由 F₁L₁ = F₂L₂ 得 4×3 = F₂×2，解得 F₂ = 6 N。' },
        { q: '2. 生活中常用的筷子、镊子和钓鱼竿属于哪一类杠杆？', opts: ['省力杠杆', '费力杠杆', '等臂杠杆'], ans: 1, exp: '它们的动力臂小于阻力臂（L₁ < L₂），属于费力杠杆，但可以省距离、操作灵活。' },
        { q: '3. 实验中调节杠杆在水平位置平衡，最主要的目的是？', opts: ['看起来更美观', '便于直接从杠杆刻度上读取力臂大小', '减小钩码的重力'], ans: 1, exp: '重力竖直向下，杠杆水平时支点到作用点的刻度长度正好等于力臂。' }
      ],
      presets: [
        { id: 'default', label: '正面全景', pos: [0, 4.2, 9.8], target: [0, 2.8, 0] },
        { id: 'fulcrum', label: '支点特写', pos: [0.3, 3.6, 5.0], target: [0, 3.2, 0] },
        { id: 'side', label: '斜侧视角', pos: [4.8, 4.4, 8.2], target: [0, 2.7, 0] },
        { id: 'top', label: '俯视刻度', pos: [0, 10.6, 1.8], target: [0, 2.8, 0] }
      ]
    },

    // pageIdx 27: #79 滑轮与滑轮组
    {
      id: 'pulley',
      type: 'experiment',
      tabLabel: '专题 27 滑轮与滑轮组',
      breadcrumb: '功、机械与能量篇 · #79 定滑轮、动滑轮与滑轮组',
      panelTitle: '滑轮与滑轮组 · 3 步探究',
      panelSub: '功、机械与能量篇 · #79 · 3D 龙门吊精密滑轮组实验台',
      leftHtml: `
        <div class="pg-header"><span>#79 · 简单机械与机械效率</span><span>功、机械与能量篇</span></div>
        <div class="ch-title">滑轮与滑轮组 <span class="ch-formula-badge">F = (G物 + G动) / n</span></div>
        <div class="pg-sec-title">一、定滑轮、动滑轮与滑轮组核心规律</div>
        <ul class="pg-list">
          <li><b>定滑轮（n = 1）：</b>实质是等臂杠杆，<b>不省力</b>（F = G），但可以<b>改变施力方向</b>。</li>
          <li><b>动滑轮（n = 2）：</b>实质是动力臂为阻力臂 2 倍的省力杠杆，<b>省一半力</b>，但<b>费一倍距离</b>（s = 2h）。</li>
          <li><b>滑轮组规律：</b>数清承担动滑轮和重物的绳子段数 <code>n</code>，不计绳重和摩擦时：<code>F = (G物 + G动) / n</code>，绳端移动距离 <code>s = n · h</code>！</li>
        </ul>
        <div class="formula-box">F = (G物 + G动) / n &nbsp;&nbsp;|&nbsp;&nbsp; s = n h &nbsp;&nbsp;|&nbsp;&nbsp; η = G物 / (G物 + G动)</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 55 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 龙门滑轮组</span><span>#79</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">工业龙门架黄铜滑轮组 · 直接拉动 3D 测力计提升重物</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">自由切换定滑轮、动滑轮、n=2/n=3 滑轮组，上下拖动 3D 红色测力计拉绳，观察省力与费距离的精准关系！</p>
        <div class="preview-card" data-open-3d="pulley" style="background:#141d28;">
          <img src="./assets/modules/mechanics.jpg" alt="滑轮与滑轮组 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">直接上下拖动 3D 测力计拉绳 · 4 种滑轮装配 · 绳段数 n 与机械效率联动</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>用 n = 3 的滑轮组把 30 N 重物提升 10 cm（动滑轮重 3 N），绳子自由端需要拉多少 cm？拉力多大？</li>
            <li>使用动滑轮可以省力，那能“省功”吗？为什么？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>功、机械与能量篇 · #79</span><span>第 56 页</span></div>
      `,
      quizzes: [
        { q: '1. 使用单个定滑轮匀速提升重物时，它的主要优点是？', opts: ['可以省一半力', '可以省功', '可以改变施力的方向'], ans: 2, exp: '定滑轮实质是等臂杠杆，不省力也不省距离，但能方便改变拉力方向。' },
        { q: '2. 用承担物重绳子段数 n = 3 的滑轮组把重物提升 20 cm，绳子自由端移动的距离 s 为？', opts: ['20 cm', '40 cm', '60 cm'], ans: 2, exp: '滑轮组绳端移动距离 s = n·h = 3 × 20 cm = 60 cm。' },
        { q: '3. 不计绳重与摩擦，重物 30 N、动滑轮重 6 N，用 n = 3 的滑轮组匀速拉起，所需拉力 F 为？', opts: ['10 N', '12 N', '18 N'], ans: 1, exp: 'F = (G物 + G动) / n = (30 + 6) / 3 = 12 N。' }
      ],
      presets: [
        { id: 'default', label: '正面全景', pos: [0.4, 4.4, 10.2], target: [0.1, 2.8, 0] },
        { id: 'sheaves', label: '滑轮特写', pos: [-0.2, 3.6, 5.4], target: [-0.3, 3.3, 0] },
        { id: 'handle', label: '测力计视角', pos: [2.2, 3.2, 5.8], target: [1.0, 2.5, 0] },
        { id: 'side', label: '斜侧视角', pos: [5.4, 4.8, 8.6], target: [0, 2.6, 0] }
      ]
    }
  ];

  BATCH4_PAGES.forEach((p) => window.BOOK_PAGES.push(p));
})();
