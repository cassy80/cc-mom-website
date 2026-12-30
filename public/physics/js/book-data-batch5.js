/* ==================== BATCH 5: 6 PRECISION OPTICS BOOK PAGES ==================== */
(function () {
  if (!window.BOOK_PAGES) return;

  const BATCH5_PAGES = [
    // pageIdx 28: #17 小孔成像
    {
      id: 'pinhole',
      type: 'experiment',
      tabLabel: '专题 28 小孔成像',
      breadcrumb: '光学篇 · #17 小孔成像与光的直线传播',
      panelTitle: '小孔成像 · 3 步探究',
      panelSub: '光学篇 · #17 · 3D 光学轨道与磨砂成像屏',
      leftHtml: `
        <div class="pg-header"><span>#17 · 光的直线传播经典</span><span>光学篇</span></div>
        <div class="ch-title">小孔成像 <span class="ch-formula-badge">倒立实像 · M = v / u</span></div>
        <div class="pg-sec-title">一、小孔成像的核心规律（中考高频考点）</div>
        <ul class="pg-list">
          <li><b>成像原理：</b>光在同种均匀介质中沿<b>直线传播</b>，物体顶部光线穿过小孔射到光屏下方，底部光线射到上方，形成<b>倒立的实像</b>。</li>
          <li><b>像的形状：</b>只要孔足够小，像的形状<b>只与物体的形状有关，与小孔的形状（圆/三角/方）无关</b>！树荫下的圆形光斑就是太阳的像。</li>
          <li><b>像的大小：</b>满足相似三角形比例 <code>h像 / h物 = v / u</code>：物近屏远像变大，物远屏近像变小（可放大、等大或缩小）。</li>
        </ul>
        <div class="formula-box">像的放大率 M = v / u &nbsp;&nbsp;|&nbsp;&nbsp; 孔太小变暗 · 孔太大变亮变模糊</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 57 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 小孔成像</span><span>#17</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">精密双轨光具座 · 实时弥散圆模糊与孔形切换</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">左右拖动 3D 蜡烛和磨砂光屏，点击中间光阑切换圆/三角/方孔，调节孔径观察从清晰倒像到光斑的演变！</p>
        <div class="preview-card" data-open-3d="pinhole" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="小孔成像 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">拖动 3D 蜡烛/光屏 · 点击切换小孔形状 · 实时渲染磨砂屏倒立烛焰</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>把小孔从圆形换成三角形或方形（孔径保持 2 mm），光屏上的烛焰像会变成三角形吗？为什么？</li>
            <li>若将小孔直径不断放大到 14 mm，光屏上的画面会发生什么变化？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #17</span><span>第 58 页</span></div>
      `,
      quizzes: [
        { q: '1. 阳光透过树叶间不规则的微小缝隙，在地面形成许多圆形光斑，这些圆形光斑是？', opts: ['树叶的影子', '太阳通过小孔所成的实像', '缝隙的形状'], ans: 1, exp: '小孔成像时，像的形状只与物体（太阳）有关，与小孔的形状无关，所以都是太阳的圆形实像。' },
        { q: '2. 保持蜡烛和小孔位置不变，将光屏向右移远（增大像距 v），光屏上的倒立实像会？', opts: ['变大', '变小', '大小不变'], ans: 0, exp: '根据相似三角形规律 M = v / u，像距 v 增大时，像随之变大。' },
        { q: '3. 关于小孔所成的像，下列说法正确的是？', opts: ['正立的虚像', '倒立的实像，既可放大也可缩小', '一定比物体小'], ans: 1, exp: '小孔成像由实际光线汇聚而成，是倒立实像；当 v > u 时放大，v < u 时缩小，v = u 时等大。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 4.4, 9.4], target: [0, 2.0, 0] },
        { id: 'screen', label: '光屏特写', pos: [-1.2, 2.5, 4.8], target: [2.2, 2.1, 0] },
        { id: 'front', label: '正视光路', pos: [0, 2.3, 10.6], target: [0, 2.0, 0] },
        { id: 'top', label: '俯视轨道', pos: [0, 10.2, 1.4], target: [0, 1.4, 0] }
      ]
    },

    // pageIdx 29: #19 光的反射定律
    {
      id: 'reflection',
      type: 'experiment',
      tabLabel: '专题 29 光的反射定律',
      breadcrumb: '光学篇 · #19 光的反射定律与三线共面验证',
      panelTitle: '光的反射定律 · 3 步探究',
      panelSub: '光学篇 · #19 · 3D 折板量角器与激光反射台',
      leftHtml: `
        <div class="pg-header"><span>#19 · 几何光学第一定律</span><span>光学篇</span></div>
        <div class="ch-title">光的反射定律 <span class="ch-formula-badge">∠r = ∠i · 三线共面</span></div>
        <div class="pg-sec-title">一、光的反射定律（12 字口诀）</div>
        <ul class="pg-list">
          <li><b>三线共面：</b>反射光线、入射光线和法线都在<b>同一平面内</b>（向后翻折右纸板 F，纸板上就看不到反射光线！）。</li>
          <li><b>法线居中：</b>反射光线和入射光线分别位于<b>法线两侧</b>。</li>
          <li><b>两角相等：</b><b>反射角等于入射角</b>（注意因果关系：是反射角随入射角变化，不能说“入射角等于反射角”）。</li>
          <li><b>光路可逆：</b>在反射现象中，光路是可逆的。</li>
        </ul>
        <div class="formula-box">反射角 ∠r = 入射角 ∠i &nbsp;&nbsp;|&nbsp;&nbsp; 垂直入射时 ∠i = ∠r = 0°</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 59 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 光的反射</span><span>#19</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">精密镀银平面镜 · 可翻折双纸板与 3D 激光器</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">左右拖动 3D 激光器改变入射角 i，点击右侧纸板 F 向后翻折，亲眼验证“三线共面”！</p>
        <div class="preview-card" data-open-3d="reflection" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="光的反射定律 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">拖动 3D 激光器 · 点击翻折纸板 F · 实时入射/反射角扇形标注</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>当把右侧纸板 F 向后翻折 45° 后，纸板上不再显示反射光线，这说明反射光线消失了吗？</li>
            <li>如果入射光线与平面镜镜面的夹角是 30°，那么反射角是多少度？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #19</span><span>第 60 页</span></div>
      `,
      quizzes: [
        { q: '1. 一束光斜射到平面镜上，入射光线与镜面的夹角为 35°，则反射角为？', opts: ['35°', '55°', '70°'], ans: 1, exp: '入射角是入射光线与法线的夹角，等于 90° - 35° = 55°，反射角等于入射角，故为 55°。' },
        { q: '2. 实验中将右侧可折纸板 F 向后翻折一定角度，纸板 F 上看不到反射光线，这是因为？', opts: ['此时没有发生反射', '反射光线、入射光线和法线在同一平面内', '平面镜不再反光'], ans: 1, exp: '反射光线依然存在，只是它停留在与入射光线、法线共面的原平面内，不再落在折后的纸板 F 上。' },
        { q: '3. 当激光束垂直射向平面镜表面时，入射角和反射角分别是？', opts: ['90° 和 90°', '0° 和 0°', '45° 和 45°'], ans: 1, exp: '垂直镜面入射时，入射光线与法线重合，所以入射角和反射角均为 0°，光线沿原路返回。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.3, 3.6, 8.6], target: [0, 1.8, 0] },
        { id: 'front', label: '正视量角器', pos: [0, 2.2, 8.8], target: [0, 1.8, 0] },
        { id: 'side', label: '侧视折板', pos: [7.2, 3.4, 5.4], target: [0, 1.7, 0] },
        { id: 'top', label: '俯视共面', pos: [0, 9.6, 2.4], target: [0, 1.2, 0] }
      ]
    },

    // pageIdx 30: #21 平面镜成像
    {
      id: 'plane_mirror',
      type: 'experiment',
      tabLabel: '专题 30 平面镜成像',
      breadcrumb: '光学篇 · #21 平面镜成像特点与等效替代法',
      panelTitle: '平面镜成像 · 3 步探究',
      panelSub: '光学篇 · #21 · 3D 半透茶色玻璃板与对称虚像台',
      leftHtml: `
        <div class="pg-header"><span>#21 · 必考实验：等效替代法</span><span>光学篇</span></div>
        <div class="ch-title">平面镜成像 <span class="ch-formula-badge">等大 · 等距 · 对称 · 虚像</span></div>
        <div class="pg-sec-title">一、平面镜成像的四大特点</div>
        <ul class="pg-list">
          <li><b>等大：</b>像与物的大小始终相等（走近镜子觉得像变大只是视角变大，像本身大小不变！）。</li>
          <li><b>等距：</b>像到平面镜的距离 <code>v</code> 等于物体到平面镜的距离 <code>u</code>。</li>
          <li><b>对称：</b>像与物的连线与镜面<b>垂直</b>，两者关于镜面对称。</li>
          <li><b>虚像：</b>平面镜成的是<b>正立的虚像</b>，由反射光线的反向延长线相交而成，不能用光屏承接。</li>
        </ul>
        <div class="formula-box">为什么用半透玻璃板代替平面镜？ → 既能成像，又能透过玻璃板确定像的位置！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 61 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 平面镜成像</span><span>#21</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">茶色玻璃板与双蜡烛 · 亲手验证像物完全重合</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">左右拖动前方点燃蜡烛 A 改变物距，再拖动后方未点燃蜡烛 B，直到它与半透明虚像 A' 完全重合！</p>
        <div class="preview-card" data-open-3d="plane_mirror" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="平面镜成像 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">双蜡烛直接拖动 · 对称垂线与虚像光路 · 重合绿色光环判定</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>实验时为什么要选用两支<b>完全相同</b>的蜡烛 A 和 B？这运用了什么物理研究方法？</li>
            <li>如果蜡烛 A 远离玻璃板移动了 3 cm，那么蜡烛 A 与它的像 A' 之间的距离增大了多少 cm？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #21</span><span>第 62 页</span></div>
      `,
      quizzes: [
        { q: '1. 探究平面镜成像时，用透明玻璃板代替不透明的平面镜，主要目的是？', opts: ['玻璃板成像更亮', '便于透过玻璃板确定像的位置', '防止蜡烛熄灭'], ans: 1, exp: '透明玻璃板既能反射成像，又能透光看到后方的蜡烛 B，从而精准确定虚像位置。' },
        { q: '2. 小明站在平面镜前 2 m 处，若他向镜子走近 0.5 m，则他在镜中的像的大小和像到人的距离分别是？', opts: ['像变大，距离 3 m', '像大小不变，距离 3 m', '像大小不变，距离 1.5 m'], ans: 1, exp: '像与物始终等大；人距镜 1.5 m，像距镜也为 1.5 m，人像间距为 1.5 + 1.5 = 3 m。' },
        { q: '3. 在虚像 A\' 的位置竖直放置一块光屏，直接观察光屏，能否在光屏上看到烛焰的像？', opts: ['能看到清晰的像', '不能，因为平面镜成的是虚像', '只能看到倒立的像'], ans: 1, exp: '虚像不是实际光线汇聚而成，因此不能承接在光屏上。' }
      ],
      presets: [
        { id: 'default', label: '斜视全景', pos: [-3.8, 4.4, 7.6], target: [0, 1.3, 0] },
        { id: 'eye', label: '透过玻璃观察', pos: [-6.8, 2.3, 2.4], target: [1.2, 1.4, 0] },
        { id: 'top', label: '俯视等距对称', pos: [0, 10.4, 1.2], target: [0, 0.8, 0] },
        { id: 'front', label: '正视垂线', pos: [0, 2.6, 8.8], target: [0, 1.3, 0] }
      ]
    },

    // pageIdx 31: #22 光的折射
    {
      id: 'refraction',
      type: 'experiment',
      tabLabel: '专题 31 光的折射',
      breadcrumb: '光学篇 · #22 光的折射规律与全反射临界角',
      panelTitle: '光的折射 · 3 步探究',
      panelSub: '光学篇 · #22 · 3D 半圆介质度盘与斯涅尔定律',
      leftHtml: `
        <div class="pg-header"><span>#22 · 介质界面折射与临界角</span><span>光学篇</span></div>
        <div class="ch-title">光的折射 <span class="ch-formula-badge">n₁ sin i = n₂ sin r</span></div>
        <div class="pg-sec-title">一、光的折射规律（核心记忆口诀）</div>
        <ul class="pg-list">
          <li><b>空气角大：</b>光从空气斜射入水或玻璃中时，折射光线<b>靠近法线</b>偏折（折射角 r &lt; 入射角 i）；反之从水/玻璃斜射入空气时，折射角<b>大于</b>入射角（空气中的角总是更大！）。</li>
          <li><b>垂直不折：</b>当光垂直射向界面（i = 0°）时，传播方向不改变（r = 0°）。</li>
          <li><b>全反射现象：</b>光从水/玻璃/金刚石射向空气时，当入射角增大到大于等于<b>临界角</b>时，折射光消失，光全部反射回原介质！</li>
        </ul>
        <div class="formula-box">水 n = 1.33 · 玻璃 n = 1.50 · 金刚石 n = 2.42（临界角仅 24.4°）</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 63 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 光的折射</span><span>#22</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">360° 光学测角仪 · 半圆高透介质与全反射演示</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">拖动 3D 激光器改变入射角，点击半圆透明块切换清水/玻璃/金刚石，反向入射还能触发震撼全反射！</p>
        <div class="preview-card" data-open-3d="refraction" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="光的折射 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">拖动 3D 激光器 · 点击切换介质 · 实时斯涅尔公式与全反射演示</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>为什么站在岸上看清澈的池水，总觉得池底比实际位置要“浅”一些？</li>
            <li>切换到「介质 → 空气」方向，把金刚石的入射角调到 25° 以上，为什么折射光线突然消失了？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #22</span><span>第 64 页</span></div>
      `,
      quizzes: [
        { q: '1. 一束光从空气斜射入水中，若入射角为 45°，则折射角的大小可能是？', opts: ['60°', '45°', '32°'], ans: 2, exp: '光从空气斜射入水，折射光线偏向法线，折射角小于入射角（r < 45°），故 32° 正确。' },
        { q: '2. 站在游泳池边看到水底比实际浅，主要是因为光发生了什么现象？', opts: ['光的直线传播', '光从水中斜射入空气时发生折射', '光的色散'], ans: 1, exp: '池底反射的光从水斜射入空气，折射角大于入射角，人眼逆着折射光线看去觉得池底变浅了。' },
        { q: '3. 当光垂直水面射入水中时，折射角等于多少度？', opts: ['90°', '45°', '0°'], ans: 2, exp: '垂直入射时入射角 i = 0°，光沿原方向直线进入水中，折射角 r = 0°。' }
      ],
      presets: [
        { id: 'default', label: '默认正视', pos: [0, 3.2, 8.8], target: [0, 2.7, 0] },
        { id: 'close', label: '界面特写', pos: [0, 2.8, 5.4], target: [0, 2.8, 0] },
        { id: 'side', label: '立体斜视', pos: [5.4, 4.0, 6.8], target: [0, 2.7, 0] },
        { id: 'top', label: '高位俯视', pos: [0, 8.8, 4.8], target: [0, 2.5, 0] }
      ]
    },

    // pageIdx 32: #25 色光的混合
    {
      id: 'color_mix',
      type: 'experiment',
      tabLabel: '专题 32 色光的混合',
      breadcrumb: '光学篇 · #25 色光三原色（RGB）加色混合',
      panelTitle: '色光的混合 · 3 步探究',
      panelSub: '光学篇 · #25 · 3D 舞台 RGB 三原色聚光灯实验室',
      leftHtml: `
        <div class="pg-header"><span>#25 · 现代显示技术基石</span><span>光学篇</span></div>
        <div class="ch-title">色光的混合 <span class="ch-formula-badge">红 R + 绿 G + 蓝 B = 白</span></div>
        <div class="pg-sec-title">一、色光的三原色（加色混合规律）</div>
        <ul class="pg-list">
          <li><b>色光三原色：</b><b>红（Red）、绿（Green）、蓝（Blue）</b>。彩色电视、手机 OLED 屏幕的每一个像素，都是由红、绿、蓝三个微发光点组成的！</li>
          <li><b>两两叠加规律：</b>
            <code>红 + 绿 = 黄（Yellow）</code>；
            <code>绿 + 蓝 = 青（Cyan）</code>；
            <code>红 + 蓝 = 品红（Magenta）</code>。
          </li>
          <li><b>三色等强叠加：</b><code>红 + 绿 + 蓝 = 白光</code>（注意不要与颜料三原色混淆！）。</li>
        </ul>
        <div class="formula-box">R + G = 黄 &nbsp;|&nbsp; G + B = 青 &nbsp;|&nbsp; R + B = 品红 &nbsp;|&nbsp; R + G + B = 白</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 65 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 色光混合</span><span>#25</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">三台 RGB 光学聚光灯 · 实时光锥加色叠加投影</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">直接点击任意 3D 聚光灯切换开关，拖动屏幕顶部的黄铜旋钮控制三束光斑的重合度！</p>
        <div class="preview-card" data-open-3d="color_mix" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="色光的混合 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击 3D RGB 聚光灯开关 · 拖动调节光斑重合 · 真实加色混合屏</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>关闭蓝光 B，只保留红光 R 和绿光 G 重叠照射白屏，重叠区域会呈现什么颜色？</li>
            <li>用放大镜近距离观察手机或电视屏幕的白色区域，会看到哪三种颜色的微光点？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #25</span><span>第 66 页</span></div>
      `,
      quizzes: [
        { q: '1. 色光的三原色是以下哪三种颜色？', opts: ['红、黄、蓝', '红、绿、蓝', '青、品红、黄'], ans: 1, exp: '色光的三原色是红（R）、绿（G）、蓝（B）；红黄蓝/青品黄是颜料体系。' },
        { q: '2. 舞台上用等亮度的红光和绿光同时照在穿白裙子的演员身上，白裙子看起来呈？', opts: ['黄色', '青色', '品红色'], ans: 0, exp: '白色物体反射所有色光，红光 + 绿光在人眼中混合为明亮的黄色！' },
        { q: '3. 红、绿、蓝三束等强色光完全重叠在同一块白屏上，混合出的颜色是？', opts: ['黑色', '灰色', '白色'], ans: 2, exp: '色光混合属于加色混合，等强红、绿、蓝三原色叠加呈现纯白色。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 4.4, 9.2], target: [0, 1.9, -0.4] },
        { id: 'screen', label: '正视混色屏', pos: [0, 2.5, 5.8], target: [0, 2.2, -2.0] },
        { id: 'lamps', label: '聚光灯特写', pos: [5.4, 3.2, 6.2], target: [0, 1.8, 0.8] },
        { id: 'top', label: '俯视光锥', pos: [0, 10.6, 2.0], target: [0, 1.2, 0] }
      ]
    },

    // pageIdx 33: #27 光学仪器原理
    {
      id: 'optical_instruments',
      type: 'experiment',
      tabLabel: '专题 33 光学仪器原理',
      breadcrumb: '光学篇 · #27 照相机、投影仪与放大镜成像原理',
      panelTitle: '光学仪器原理 · 3 步探究',
      panelSub: '光学篇 · #27 · 3D 可剖面拆解光学仪器台',
      leftHtml: `
        <div class="pg-header"><span>#27 · 凸透镜三大生活应用</span><span>光学篇</span></div>
        <div class="ch-title">光学仪器原理 <span class="ch-formula-badge">照相机 · 投影仪 · 放大镜</span></div>
        <div class="pg-sec-title">一、三大经典光学仪器对比速查</div>
        <table class="book-table">
          <tr><th>仪器名称</th><th>物距条件</th><th>像的性质</th><th>核心技巧</th></tr>
          <tr><td><b>照相机</b></td><td>u &gt; 2f</td><td>倒立、缩小、实像</td><td>拍近景：镜头前伸（像距 v 变大）</td></tr>
          <tr><td><b>投影仪</b></td><td>f &lt; u &lt; 2f</td><td>倒立、放大、实像</td><td>投影片必须<b>倒放</b>，屏幕才正立</td></tr>
          <tr><td><b>放大镜</b></td><td>u &lt; f</td><td>正立、放大、虚像</td><td>物越靠近焦点 F，虚像越大</td></tr>
        </table>
        <div class="formula-box" style="margin-top:10px;">共同核心方程：1 / u + 1 / v = 1 / f（凸透镜成像规律）</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 67 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 光学仪器</span><span>#27</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">可透视剖面光学系统 · 一键切换照相机/投影仪/放大镜</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">点击 3D 仪器外壳切换透视剖面，左右拖动被摄物体观察三条主光线如何实时聚焦或发散成虚像！</p>
        <div class="preview-card" data-open-3d="optical_instruments" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="光学仪器原理 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击透视外壳剖面 · 拖动被摄物体对焦 · 实时虚实像光路联动</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>用照相机拍完远处的风景后，想改拍近处的一朵花（物距 u 变小），镜头应该往前伸还是往后缩？</li>
            <li>使用放大镜观察邮票时，如果想让看到的虚像更大一些，放大镜应稍微远离还是贴近邮票（在 u &lt; f 内）？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #27</span><span>第 68 页</span></div>
      `,
      quizzes: [
        { q: '1. 用投影仪放映幻灯片时，想在屏幕上看到一个正立的字母“F”，幻灯片应怎样插入？', opts: ['正放', '上下颠倒、左右互换地倒放', '只需要左右翻转'], ans: 1, exp: '投影仪成的是上下颠倒、左右互换的倒立放大实像，因此投影片必须倒放。' },
        { q: '2. 摄影师给同学拍完半身照后，想改拍全身照（需要像变小），正确操作是？', opts: ['人离镜头远一些，同时镜头向机身缩近', '人离镜头近一些，镜头前伸', '位置不变即可'], ans: 0, exp: '成实像时“物远像近像变小”，增大物距 u 并减小像距 v（镜头后缩）即可拍出全身照。' },
        { q: '3. 用焦距为 10 cm 的放大镜观察蚂蚁，蚂蚁到放大镜的距离应该满足？', opts: ['大于 20 cm', '10 cm ~ 20 cm 之间', '小于 10 cm'], ans: 2, exp: '放大镜利用 u < f 成正立、放大虚像的原理，故物距必须小于 10 cm。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.3, 4.3, 9.8], target: [0, 2.0, 0] },
        { id: 'front', label: '正视光路', pos: [0, 2.2, 10.6], target: [0, 2.0, 0] },
        { id: 'lens', label: '剖面特写', pos: [2.4, 2.8, 5.2], target: [0.6, 2.0, 0] },
        { id: 'top', label: '俯视焦点', pos: [0, 10.2, 1.4], target: [0, 1.4, 0] }
      ]
    }
  ];

  BATCH5_PAGES.forEach((p) => window.BOOK_PAGES.push(p));
})();
