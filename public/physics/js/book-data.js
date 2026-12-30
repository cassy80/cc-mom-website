window.SYLLABUS_CATALOG = [
  // 电学篇
  { mod: 'electric', modName: '电学篇', num: '专题 01', title: '欧姆定律（I = U / R）', desc: '3D 直流电源 · 发热电阻 · 实时电流粒子与 U-I 图像', goto: 1 },
  { mod: 'electric', modName: '电学篇', num: '专题 02', title: '串联与并联电路实验', desc: '3D 干电池组 · 可拧下小灯泡 · 亮度与串并联规律', goto: 2 },
  { mod: 'electric', modName: '电学篇', num: '专题 03', title: '滑动变阻器原理', desc: '3D 绕线电阻丝 · 滑片移动改变有效长度与阻值', goto: null },
  { mod: 'electric', modName: '电学篇', num: '专题 04', title: '伏安法测电阻与电功率', desc: '中考压轴实验 · 故障排查与额定功率测量', goto: null },
  { mod: 'electric', modName: '电学篇', num: '专题 05', title: '家庭电路与安全用电', desc: '3D 火线/零线/地线 · 测电笔与空气开关跳闸演示', goto: null },
  // 光学篇
  { mod: 'optics', modName: '光学篇', num: '专题 06', title: '凸透镜成像规律（1/u + 1/v = 1/f）', desc: '3D 光具座 · 摇曳烛焰 · 玻璃透镜与 3 条立体光路', goto: 3 },
  { mod: 'optics', modName: '光学篇', num: '专题 07', title: '光的反射与平面镜成像', desc: '3D 半透玻璃板 · 蜡烛对称虚像与法线入射角', goto: null },
  { mod: 'optics', modName: '光学篇', num: '专题 08', title: '光的折射与近视眼矫正', desc: '3D 水槽激光折射 · 凹透镜/凸透镜视力矫正模拟', goto: null },
  // 力学篇
  { mod: 'mechanics', modName: '力学篇', num: '专题 09', title: '阿基米德原理与浮力', desc: '3D 溢水杯 · 弹簧测力计 · 物体沉浮与排开液体', goto: null },
  { mod: 'mechanics', modName: '力学篇', num: '专题 10', title: '液体压强与连通器', desc: '3D U 形管压强计 · 水深与侧壁喷射抛物线', goto: null },
  { mod: 'mechanics', modName: '力学篇', num: '专题 11', title: '杠杆平衡与滑轮组', desc: '3D 杠杆力臂挂钩码 · 定滑轮与动滑轮省力演示', goto: null },
  // 声热篇
  { mod: 'thermal', modName: '声热篇', num: '专题 12', title: '四冲程内燃机 3D 剖面', desc: '吸气·压缩·做功·排气 · 活塞气门曲轴联动运转', goto: null },
  { mod: 'thermal', modName: '声热篇', num: '专题 13', title: '晶体熔化与水沸腾实验', desc: '3D 酒精灯加热 · 气泡变化与实时温度-时间曲线', goto: null },
  // 电磁篇
  { mod: 'magnet', modName: '电磁篇', num: '专题 14', title: '3D 立体磁感线与奥斯特实验', desc: '空间磁场分布 · 通电螺线管与右手螺旋定则', goto: null },
  { mod: 'magnet', modName: '电磁篇', num: '专题 15', title: '电磁感应与发电机/电动机', desc: '3D 线圈切割磁感线 · 电流方向与换向器原理', goto: null }
];

window.BOOK_PAGES = [
  {
    id: 'toc',
    type: 'toc',
    tabLabel: '100 实验总目录',
    breadcrumb: '魔法物理实验书 · 10 大知识模块 100 实验目录',
    leftHtml: `
      <div class="toc-brand-eyebrow">CC妈育见AI · 魔法物理实验书</div>
      <div class="toc-hero-title">探索看不见的物理世界</div>

      <div class="toc-hero-card" data-open-3d="submarine" title="点击直接进入 3D 潜艇浮沉实验">
        <img src="./assets/modules/pressure.jpg" alt="今日推荐：潜艇浮沉" />
        <div class="toc-hero-overlay">
          <span class="toc-hero-pill">⭐ 今日推荐</span>
          <span class="toc-hero-cta">进入 3D 实验 →</span>
        </div>
      </div>
      <div class="toc-hero-meta">
        <b>今日推荐 · 潜艇浮沉</b>
        <span>亲手控制潜艇压载水舱，观察上浮、悬浮与下潜</span>
      </div>

      <div class="toc-progress-v2">
        <div class="toc-prog-top">
          <b id="tocLiveCountText">-- / 100</b>
          <span id="tocLiveHint">实验持续更新中</span>
        </div>
        <div class="progress-bar-track"><div class="progress-bar-fill" id="tocLiveBar" style="width:0%"></div></div>
      </div>

      <div class="toc-quick-tabs" id="tocQuickTabs">
        <button class="active" data-qtab="hot">🔥 热门实验</button>
        <button data-qtab="recent">✨ 最近更新</button>
        <button data-qtab="guide">📖 使用指南</button>
      </div>
      <div class="toc-quick-panel" id="tocQuickPanel"></div>

      <div class="pg-footer"><span>CC妈育见AI · 初中物理 3D 互动实验室</span><span>扉页</span></div>
    `,
    rightHtml: `
      <div class="toc-right-head">
        <div class="toc-right-title">十大物理实验世界</div>
        <span class="toc-right-sub">10 大模块 · 100 实验计划</span>
      </div>
      <div class="toc-toolbar">
        <input class="toc-search" id="tocSearchInput" type="text" placeholder="🔍 搜索实验（如：潜艇、欧姆、小孔成像…）" />
        <div class="toc-view-toggle" id="tocViewToggle">
          <button class="active" data-view="map">🗺️ 模块</button>
          <button data-view="list">📖 列表</button>
          <button data-view="recent">✨ 最新</button>
        </div>
      </div>
      <div class="toc-module-tabs" id="tocModuleTabs"></div>
      <div id="tocListContainer"></div>
      <div class="pg-footer"><span>绿色卡片可直接立起 3D 实验 · 其余即将上线</span><span>目录</span></div>
    `
  },

  {
    id: 'ohm',
    type: 'experiment',
    tabLabel: '专题 01 欧姆定律',
    breadcrumb: '电学与光学篇 · 专题 01 欧姆定律',
    panelTitle: '欧姆定律 · 3 步探究',
    panelSub: '电学篇 · 专题 01 · 3D 立体实验台',
    leftHtml: `
      <div class="pg-header"><span>专题 01 · 电学核心定律</span><span>电学与光学篇</span></div>
      <div class="ch-title">欧姆定律 <span class="ch-formula-badge">I = U / R</span></div>

      <div class="pg-sec-title">一、核心概念与定律表述</div>
      <ul class="pg-list">
        <li><b>欧姆定律内容：</b>导体中的电流，跟导体两端的<b>电压成正比</b>，跟导体的<b>电阻成反比</b>。</li>
        <li><b>核心公式与变形：</b></li>
      </ul>
      <div class="formula-box">I = U / R &nbsp;&nbsp;|&nbsp;&nbsp; U = I × R &nbsp;&nbsp;|&nbsp;&nbsp; R = U / I</div>

      <div class="pg-sec-title">二、三大物理量直观类比</div>
      <ul class="pg-list">
        <li><b>电流 I（A 安培）：</b>电荷的定向移动，就像水管里的<b>水流</b>；电流表需<b>串联</b>在电路中。</li>
        <li><b>电压 U（V 伏特）：</b>形成电流的原因，就像推动水流的<b>水压</b>；电压表需<b>并联</b>在待测元件两端。</li>
        <li><b>电阻 R（Ω 欧姆）：</b>导体对电流的阻碍作用，由<b>材料、长度、横截面积、温度</b>决定，与 U、I 无关。</li>
      </ul>

      <div class="tag-row">
        <span class="mini-pill">同一性</span>
        <span class="mini-pill">同时性</span>
        <span class="mini-pill">U-I 过原点直线</span>
        <span class="mini-pill">电阻焦耳发热</span>
      </div>

      <div class="pg-sec-title">三、实验易错提醒</div>
      <ul class="pg-list">
        <li>公式中的 I、U、R 必须是<b>同一段导体、同一时刻</b>的数值，单位必须统一为 A、V、Ω。</li>
        <li>绝不能说“电阻与电压成正比、与电流成反比”，电阻是导体本身的性质。</li>
      </ul>

      <div class="pg-footer"><span>初中物理 · 3D 立体实验课本</span><span>第 3 页</span></div>
    `,
    rightHtml: `
      <div class="pg-header"><span>3D 立体实验台 · 欧姆定律</span><span>专题 01</span></div>
      <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">直流电路 · 3D 动态电流与电阻发热模型</div>
      <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">点击下方卡片立起 3D 实验台，可自由旋转并实时调节电压 U、电阻 R 与开关 S。</p>

      <div class="preview-card" data-open-3d="ohm" style="background:#141d28;">
        <img src="./assets/modules/electricity.jpg" alt="欧姆定律 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
        <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
        <div class="preview-caption">直接拖转 3D 电源旋钮 · 镀铬玻璃圆表 · 真实/微观/规律三视角</div>
      </div>

      <div class="think-box">
        <h4>💡 课堂互动思考题</h4>
        <ol>
          <li>保持电阻 R = 10 Ω 不变，将电压从 3 V 增大到 9 V，电流表指针如何偏转？U-I 图像是什么形状？</li>
          <li>保持电压 U = 6 V 不变，将电阻调小到 2 Ω，为什么 3D 电阻器会发红发热？</li>
          <li>直接点击 3D 开关 S 断开电路，此时电压表和电流表的读数分别会变成多少？</li>
        </ol>
      </div>
      <div class="pg-footer"><span>电学与光学篇 · 专题 01</span><span>第 4 页</span></div>
    `,
    quizzes: [
      {
        q: '1. 保持电阻 R 不变，把电源电压 U 增大为原来的 2 倍，电路中的电流 I 会怎样变化？',
        opts: ['变为原来的 2 倍', '变为原来的一半', '保持不变'],
        ans: 0,
        exp: '根据 I = U / R，电阻一定时，电流与电压成正比，所以电流变为原来的 2 倍。'
      },
      {
        q: '2. 导体两端电压为 6 V 时，电阻为 10 Ω；若将电压降为 0 V，导体的电阻是多少？',
        opts: ['0 Ω', '5 Ω', '仍为 10 Ω'],
        ans: 2,
        exp: '电阻是导体本身的性质，只与材料、长度、横截面积和温度有关，与电压、电流无关！'
      },
      {
        q: '3. 测量定值电阻的电压和电流时，电压表和电流表分别应怎样接入电路？',
        opts: ['都串联', '电压表并联、电流表串联', '电压表串联、电流表并联'],
        ans: 1,
        exp: '电流表必须串联在被测电路中，电压表必须并联在被测导体两端。'
      }
    ],
    presets: [
      { id: 'default', label: '默认视角', pos: [0, 7.6, 10.2], target: [0, 0.5, 0] },
      { id: 'top', label: '俯视电路', pos: [0, 13.0, 0.8], target: [0, 0, 0] },
      { id: 'front', label: '仪表特写', pos: [0, 3.6, 9.5], target: [0, 0.9, -0.4] },
      { id: 'side', label: '侧视立体', pos: [9.5, 5.8, 6.2], target: [0, 0.4, 0] }
    ]
  },

  {
    id: 'circuit',
    type: 'experiment',
    tabLabel: '专题 02 串并联电路',
    breadcrumb: '电学与光学篇 · 专题 02 串联与并联电路',
    panelTitle: '串并联电路 · 3 步探究',
    panelSub: '电学篇 · 专题 02 · 3D 立体实验台',
    leftHtml: `
      <div class="pg-header"><span>专题 02 · 电路连接规律</span><span>电学与光学篇</span></div>
      <div class="ch-title">串联与并联电路 <span class="ch-formula-badge">Series vs Parallel</span></div>

      <div class="pg-sec-title">一、串联电路核心规律</div>
      <ul class="pg-list">
        <li><b>电流规律：</b><code>I = I₁ = I₂ = I₃</code>（电流只有一条路径，处处相等）。</li>
        <li><b>电压规律：</b><code>U = U₁ + U₂ + U₃</code>（电阻越大的灯泡分得电压越多、越亮）。</li>
        <li><b>通断特点：</b><b>一处断，处处断</b>，各用电器互相影响。</li>
      </ul>

      <div class="pg-sec-title">二、并联电路核心规律</div>
      <ul class="pg-list">
        <li><b>电压规律：</b><code>U = U₁ = U₂ = U₃</code>（各支路两端电压相等，等于电源电压）。</li>
        <li><b>电流规律：</b><code>I = I₁ + I₂ + I₃</code>（干路电流等于各支路电流之和）。</li>
        <li><b>电阻特点：</b><code>1/R = 1/R₁ + 1/R₂ + 1/R₃</code>，总电阻比任何支路电阻都小。</li>
        <li><b>通断特点：</b><b>各支路互不影响</b>，家庭电路中的电灯、电视、冰箱均采用并联。</li>
      </ul>

      <div class="tag-row">
        <span class="mini-pill">拧下灯泡验证</span>
        <span class="mini-pill">电阻分压/分流</span>
        <span class="mini-pill">干电池节数</span>
      </div>

      <div class="pg-footer"><span>初中物理 · 3D 立体实验课本</span><span>第 5 页</span></div>
    `,
    rightHtml: `
      <div class="pg-header"><span>3D 立体实验台 · 串并联电路</span><span>专题 02</span></div>
      <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 多灯泡实验桌 · 支持直接点击拧下灯泡</div>
      <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">立起 3D 实验台后，可一键切换串联/并联，并直接点击任意 3D 小灯泡将它“拧下来”！</p>

      <div class="preview-card" data-open-3d="circuit" style="background:#141d28;">
        <img src="./assets/modules/electricity.jpg" alt="串并联电路 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
        <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
        <div class="preview-caption">3D 爱迪生发光灯丝玻璃灯泡 · 紫铜导线 · 直接点击拧下/装回</div>
      </div>

      <div class="think-box">
        <h4>💡 课堂互动思考题</h4>
        <ol>
          <li>在<b>串联</b>电路中点击拧下 L2 灯泡，L1 和 L3 会怎样？为什么？</li>
          <li>切换到<b>并联</b>电路再拧下 L2，其他灯泡还亮吗？干路电流表读数变大还是变小？</li>
          <li>在串联电路中，把 L1 设为 5 Ω、L2 设为 20 Ω，哪个灯泡更亮？为什么？</li>
        </ol>
      </div>
      <div class="pg-footer"><span>电学与光学篇 · 专题 02</span><span>第 6 页</span></div>
    `,
    quizzes: [
      {
        q: '1. 串联电路中有 3 个小灯泡，若拧下其中一个灯泡，另外两个灯泡会？',
        opts: ['变得更亮', '亮度不变', '全部熄灭'],
        ans: 2,
        exp: '串联电路电流只有一条路径，拧下一个灯泡导致整条电路断路，“一处断，处处断”。'
      },
      {
        q: '2. 家里客厅的吊灯和电视机之间是什么连接方式？',
        opts: ['串联', '并联', '先串后并'],
        ans: 1,
        exp: '家庭电路用电器互不影响，关闭吊灯不影响看电视，因此是并联。'
      },
      {
        q: '3. 同样 6 V 电源下，把 3 个 10 Ω 灯泡改为并联后，与串联相比灯泡亮度会？',
        opts: ['明显更亮', '明显更暗', '完全一样'],
        ans: 0,
        exp: '并联时每个灯泡两端都分得完整的 6 V 电源电压，功率更大，所以明显更亮！'
      }
    ],
    presets: [
      { id: 'default', label: '默认视角', pos: [0, 8.2, 10.6], target: [0, 0.4, 0] },
      { id: 'top', label: '俯视全局', pos: [0, 13.5, 0.6], target: [0, 0, 0] },
      { id: 'front', label: '平视灯泡', pos: [0, 3.2, 10.2], target: [0, 0.8, 0] },
      { id: 'side', label: '侧视立体', pos: [-9.2, 6.0, 6.8], target: [0, 0.5, 0] }
    ]
  },

  {
    id: 'lens',
    type: 'experiment',
    tabLabel: '专题 03 凸透镜成像',
    breadcrumb: '电学与光学篇 · 专题 03 凸透镜成像规律',
    panelTitle: '凸透镜成像 · 3 步探究',
    panelSub: '光学篇 · 专题 03 · 3D 立体光具座',
    leftHtml: `
      <div class="pg-header"><span>专题 03 · 几何光学核心</span><span>电学与光学篇</span></div>
      <div class="ch-title">凸透镜成像规律 <span class="ch-formula-badge">1/u + 1/v = 1/f</span></div>

      <div class="pg-sec-title">一、三条特殊光线（作图法宝）</div>
      <ul class="pg-list">
        <li><b>琥珀光：</b>平行于主光轴的光线，经凸透镜折射后<b>经过焦点 F</b>。</li>
        <li><b>青蓝光：</b>经过光心 O 的光线，传播方向<b>不改变</b>。</li>
        <li><b>粉红光：</b>经过焦点的光线，折射后<b>平行于主光轴</b>射出。</li>
      </ul>

      <div class="pg-sec-title">二、五种成像规律速查表</div>
      <table class="book-table">
        <tr><th>物距 u</th><th>像的性质</th><th>像距 v</th><th>生活应用</th></tr>
        <tr><td>u &gt; 2f</td><td>倒立 缩小 实像</td><td>f &lt; v &lt; 2f</td><td>照相机</td></tr>
        <tr><td>u = 2f</td><td>倒立 等大 实像</td><td>v = 2f</td><td>测焦距</td></tr>
        <tr><td>f &lt; u &lt; 2f</td><td>倒立 放大 实像</td><td>v &gt; 2f</td><td>投影仪</td></tr>
        <tr><td>u = f</td><td>不成像</td><td>—</td><td>平行光源</td></tr>
        <tr><td>u &lt; f</td><td>正立 放大 虚像</td><td>像物同侧</td><td>放大镜</td></tr>
      </table>

      <div class="formula-box" style="font-size:13px;margin-top:12px;">🎵 口诀：一倍焦距分虚实，二倍焦距分大小；成实像时，物近像远像变大！</div>

      <div class="pg-footer"><span>初中物理 · 3D 立体实验课本</span><span>第 7 页</span></div>
    `,
    rightHtml: `
      <div class="pg-header"><span>3D 立体实验台 · 凸透镜成像</span><span>专题 03</span></div>
      <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 铝合金光具座 · 实时光路与光屏投影</div>
      <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">立起 3D 光具座，移动蜡烛或一键自动演示，从任意角度观察实像、虚像和三条立体光线！</p>

      <div class="preview-card" data-open-3d="lens" style="background:#141d28;">
        <img src="./assets/modules/optics.jpg" alt="凸透镜成像 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
        <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
        <div class="preview-caption">直接拖动 3D 蜡烛 · 立体发光光束 · 支持暗室演示与照相机/投影仪/放大镜</div>
      </div>

      <div class="think-box">
        <h4>💡 课堂互动思考题</h4>
        <ol>
          <li>拖动滑块让蜡烛从 30 cm 逐渐靠近焦点 F，观察 3D 光屏的位置和像的大小怎样变化？</li>
          <li>当蜡烛移动到 u &lt; f（一倍焦距以内）时，为什么光屏上接收不到像，而透镜同侧出现了半透明大蜡烛？</li>
          <li>尝试旋转 3D 视角到“正面剖视”，观察三条彩色光线的折射规律。</li>
        </ol>
      </div>
      <div class="pg-footer"><span>电学与光学篇 · 专题 03</span><span>第 8 页</span></div>
    `,
    quizzes: [
      {
        q: '1. 用凸透镜（f = 10 cm）做照相机，物体应该放在距透镜什么位置？',
        opts: ['小于 10 cm', '10 cm ~ 20 cm 之间', '大于 20 cm'],
        ans: 2,
        exp: '照相机成倒立、缩小的实像，需要物距 u > 2f，即大于 20 cm。'
      },
      {
        q: '2. 当蜡烛从 2f 以外逐渐向焦点 F 靠近时，光屏上的实像会怎样变化？',
        opts: ['像变大，像距变大', '像变小，像距变小', '像大小不变'],
        ans: 0,
        exp: '成实像时遵循“物近像远像变大”规律：物体靠近焦点，像远离透镜且变大。'
      },
      {
        q: '3. 当物距 u < f（放大镜状态）时，能用光屏承接到这个像吗？',
        opts: ['可以承接到', '不能，因为它是虚像'],
        ans: 1,
        exp: 'u < f 时成正立、放大的虚像，虚像不是实际光线会聚而成，不能用光屏承接。'
      }
    ],
    presets: [
      { id: 'default', label: '默认视角', pos: [0, 5.2, 12.6], target: [0, 1.3, 0] },
      { id: 'front', label: '正面光路', pos: [0, 1.6, 13.8], target: [0, 1.4, 0] },
      { id: 'top', label: '俯视光具座', pos: [0, 12.5, 1.2], target: [0, 0.8, 0] },
      { id: 'side', label: '透镜斜视', pos: [8.8, 4.4, 8.6], target: [0, 1.3, 0] }
    ]
  }
];
