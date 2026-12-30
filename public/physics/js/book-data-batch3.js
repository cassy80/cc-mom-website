/* ==================== BATCH 3: 6 PRESSURE & BUOYANCY BOOK PAGES ==================== */
(function () {
  if (!window.BOOK_PAGES) return;

  const BATCH3_PAGES = [
    // pageIdx 16: #61 液体压强
    {
      id: 'liquid_pressure',
      type: 'experiment',
      tabLabel: '专题 16 液体压强',
      breadcrumb: '压强与浮力篇 · #61 液体压强与侧壁喷射',
      panelTitle: '液体压强 · 3 步探究',
      panelSub: '压强与浮力篇 · #61 · 3D 透明水箱喷射台',
      leftHtml: `
        <div class="pg-header"><span>#61 · 液体内部压强</span><span>压强与浮力篇</span></div>
        <div class="ch-title">液体压强 <span class="ch-formula-badge">p = ρ g h</span></div>
        <div class="pg-sec-title">一、液体压强的特点与公式</div>
        <ul class="pg-list">
          <li><b>产生原因：</b>液体受重力且具有流动性，因此对容器底部、侧壁及液体内部各个方向都有压强。</li>
          <li><b>深度规律：</b>同种液体中，<b>深度 h 越深，液体压强越大</b>（所以拦河大坝修成“上窄下宽”）。</li>
          <li><b>密度规律：</b>同一深度处，<b>液体密度 ρ 越大，压强越大</b>（浓盐水 &gt; 清水 &gt; 煤油）。</li>
        </ul>
        <div class="formula-box">p = ρ液 g h &nbsp;&nbsp;|&nbsp;&nbsp; h 是到自由液面的竖直深度！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 33 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 液体压强</span><span>#61</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 透明水箱 · 三孔抛物线水柱与底压实时监测</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">点击 3D 红色橡胶塞自由开关三个不同深度的侧孔，切换浓盐水/清水/煤油，观察水柱喷射远近变化！</p>
        <div class="preview-card" data-open-3d="liquid_pressure" style="background:#141d28;">
          <img src="./assets/modules/pressure.jpg" alt="液体压强 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击 3D 红塞开关小孔 · 抛物线水流 · 实时切换盐水/清水/煤油</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>同时拔掉上、中、下三个红塞时，为什么最下面小孔喷出的水流速度最快、射程最远？</li>
            <li>保持液面高度不变，把清水换成浓盐水，水箱底部的压强表读数会怎样变化？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>压强与浮力篇 · #61</span><span>第 34 页</span></div>
      `,
      quizzes: [
        { q: '1. 在盛满水的透明水箱侧壁不同深度开三个小孔，哪个小孔处液体压强最大？', opts: ['最上面的小孔', '中间的小孔', '最下面的小孔'], ans: 2, exp: '根据 p = ρgh，同种液体中深度 h 越大，液体压强越大，最下方小孔深度最大。' },
        { q: '2. 拦河大坝通常设计成“上窄下宽”的形状，主要是为了应对？', opts: ['液体压强随深度增加而增大', '大气压强随高度变化', '防止大坝被风吹倒'], ans: 0, exp: '水越深处压强越大，大坝底部承受的水压远大于顶部，所以必须修得更厚更宽。' },
        { q: '3. 在同一深度处，分别盛有煤油、清水和浓盐水，哪种液体内部压强最大？', opts: ['煤油（0.8 g/cm³）', '清水（1.0 g/cm³）', '浓盐水（1.2 g/cm³）'], ans: 2, exp: '深度 h 相同时，液体密度 ρ 越大，压强 p = ρgh 越大，浓盐水密度最大。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.6, 5.0, 10.6], target: [-0.2, 2.0, 0] },
        { id: 'front', label: '正面喷射', pos: [0.2, 2.4, 11.4], target: [0.2, 2.0, 0] },
        { id: 'tank', label: '水箱特写', pos: [-2.2, 3.2, 6.2], target: [-2.2, 2.4, 0] },
        { id: 'top', label: '俯视全局', pos: [0, 12.2, 1.4], target: [0, 1.4, 0] }
      ]
    },

    // pageIdx 17: #64 大气压强
    {
      id: 'atm_pressure',
      type: 'experiment',
      tabLabel: '专题 17 大气压强',
      breadcrumb: '压强与浮力篇 · #64 马德堡半球与大气压强',
      panelTitle: '大气压强 · 3 步探究',
      panelSub: '压强与浮力篇 · #64 · 3D 马德堡铜半球实验台',
      leftHtml: `
        <div class="pg-header"><span>#64 · 大气压的存在与大小</span><span>压强与浮力篇</span></div>
        <div class="ch-title">大气压强 <span class="ch-formula-badge">p₀ ≈ 1.013 × 10⁵ Pa</span></div>
        <div class="pg-sec-title">一、马德堡半球实验与大气压规律</div>
        <ul class="pg-list">
          <li><b>马德堡半球实验（1654 年）：</b>将两个铜半球合拢并抽出内部空气，需要 16 匹马向两侧拉才能拉开，有力证明了<b>大气压的存在且非常巨大</b>！</li>
          <li><b>受力原理：</b>抽气后球内气压远小于外界大气压，外界大气压把两半球紧紧压在一起：<code>F = (p大气 - p内) × πr²</code>。</li>
          <li><b>海拔规律：</b>海拔越高，空气越稀薄，<b>大气压随高度升高而减小</b>。</li>
        </ul>
        <div class="formula-box">标准大气压 p₀ = 1.013 × 10⁵ Pa = 101.3 kPa ≈ 760 mmHg</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 35 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 马德堡半球</span><span>#64</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 铜质马德堡半球 · 抽气放气与拉力对决</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">抽空球内空气后尝试增大拉力，或者直接点击 3D 红色放气阀放入空气，瞬间体会大气压的惊人力量！</p>
        <div class="preview-card" data-open-3d="atm_pressure" style="background:#141d28;">
          <img src="./assets/modules/pressure.jpg" alt="大气压强 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击 3D 放气阀秒开半球 · 实时计算所需马匹数 · 海拔高度模拟</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>当铜半球被抽成接近真空时，为什么拧开红色放气阀后轻轻一拉就能打开？</li>
            <li>把半径从 10 cm 增大到 12 cm，拉开半球所需的力是变大还是变小？为什么？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>压强与浮力篇 · #64</span><span>第 36 页</span></div>
      `,
      quizzes: [
        { q: '1. 历史上首次有力证明大气压存在且很大的著名实验是？', opts: ['阿基米德实验', '马德堡半球实验', '奥斯特实验'], ans: 1, exp: '1654 年德国马德堡市市长格里克进行的马德堡半球实验震撼证明了大气压的存在和威力。' },
        { q: '2. 抽空空气的马德堡半球很难拉开，是因为？', opts: ['两个铜球之间有强大的磁力', '外界大气压把两个半球紧紧压在一起', '半球内部产生了粘性胶水'], ans: 1, exp: '球内气压接近零，外部大气压在半球截面上产生了巨大的压力差。' },
        { q: '3. 随着登山海拔高度不断升高，周围的大气压会怎样变化？', opts: ['逐渐增大', '保持不变', '逐渐减小'], ans: 2, exp: '海拔越高空气越稀薄，大气压强随高度的增加而减小。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 4.8, 9.8], target: [0.2, 2.2, 0] },
        { id: 'front', label: '正面拉扯', pos: [0, 2.5, 10.4], target: [0, 2.4, 0] },
        { id: 'valve', label: '放气阀特写', pos: [1.6, 4.2, 5.2], target: [0.3, 3.0, 0] },
        { id: 'top', label: '俯视全景', pos: [0, 11.6, 1.4], target: [0, 1.8, 0] }
      ]
    },

    // pageIdx 18: #66 液压传动
    {
      id: 'hydraulic',
      type: 'experiment',
      tabLabel: '专题 18 液压传动',
      breadcrumb: '压强与浮力篇 · #66 帕斯卡原理与液压机',
      panelTitle: '液压传动 · 3 步探究',
      panelSub: '压强与浮力篇 · #66 · 3D 透明液压机实验台',
      leftHtml: `
        <div class="pg-header"><span>#66 · 帕斯卡原理应用</span><span>压强与浮力篇</span></div>
        <div class="ch-title">液压传动 <span class="ch-formula-badge">F₁ / S₁ = F₂ / S₂</span></div>
        <div class="pg-sec-title">一、帕斯卡原理与“四两拨千斤”</div>
        <ul class="pg-list">
          <li><b>帕斯卡原理：</b>加在密闭液体上的压强，能够<b>大小不变</b>地被液体向各个方向传递。</li>
          <li><b>省力公式：</b>小活塞产生压强 <code>p = F₁ / S₁</code>，传到大活塞上产生向上的力 <code>F₂ = p × S₂ = F₁ × (S₂ / S₁)</code>！</li>
          <li><b>省力不省距离（功守恒）：</b>大活塞面积是小活塞的 10 倍，力放大 10 倍，但小活塞下压 10 cm，大活塞只上升 <b>1 cm</b>（<code>W₁ = W₂</code>）。</li>
        </ul>
        <div class="formula-box">F₂ / F₁ = S₂ / S₁ &nbsp;&nbsp;|&nbsp;&nbsp; h₁ / h₂ = S₂ / S₁</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 37 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 液压机</span><span>#66</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">透明玻璃液压机 · 上下拖动小活塞举起千斤重物</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">直接上下拖动左侧红色小活塞，调节大小活塞面积比 S₂/S₁，观察液压表与“省力但费距离”的精准联动！</p>
        <div class="preview-card" data-open-3d="hydraulic" style="background:#141d28;">
          <img src="./assets/modules/pressure.jpg" alt="液压传动 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">直接拖动 3D 小活塞 · 动态面积缩放 · 液压油流动与功守恒验证</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>当小活塞面积 S₁ = 10 cm²、大活塞面积 S₂ = 100 cm² 时，施加 50 N 的力能举起多重的物体？</li>
            <li>既然液压机能把力放大 10 倍，那它能省功吗？对比观察左右活塞移动的距离！</li>
          </ol>
        </div>
        <div class="pg-footer"><span>压强与浮力篇 · #66</span><span>第 38 页</span></div>
      `,
      quizzes: [
        { q: '1. 液压机大小活塞面积之比为 10 : 1，在小活塞上施加 50 N 的压力，大活塞可产生多大的举力？', opts: ['5 N', '50 N', '500 N'], ans: 2, exp: '根据帕斯卡原理 F₂/F₁ = S₂/S₁ = 10，所以 F₂ = 50 N × 10 = 500 N！' },
        { q: '2. 液压机工作时，密闭液体内部各处传递不变的物理量是？', opts: ['压力', '压强', '重力'], ans: 1, exp: '帕斯卡原理指出，密闭液体传递的是“压强”大小不变，而压力按面积成比例放大。' },
        { q: '3. 上题中（面积比 10:1），若小活塞向下压了 20 cm，大活塞将向上移动多少？', opts: ['200 cm', '20 cm', '2 cm'], ans: 2, exp: '液体总体积不变 V = S₁h₁ = S₂h₂，所以 h₂ = 20 / 10 = 2 cm，省力但费距离，不省功！' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.3, 5.2, 10.6], target: [0, 2.2, 0] },
        { id: 'front', label: '正面剖视', pos: [0, 2.6, 11.2], target: [0, 2.2, 0] },
        { id: 'gauge', label: '液压表特写', pos: [-0.2, 3.0, 5.8], target: [-0.1, 1.4, 0.8] },
        { id: 'side', label: '斜侧立体', pos: [8.4, 5.2, 6.8], target: [0, 2.0, 0] }
      ]
    },

    // pageIdx 19: #67 流体压强与流速
    {
      id: 'bernoulli',
      type: 'experiment',
      tabLabel: '专题 19 流体压强与流速',
      breadcrumb: '压强与浮力篇 · #67 伯努利原理与机翼升力',
      panelTitle: '流体压强与流速 · 3 步探究',
      panelSub: '压强与浮力篇 · #67 · 3D 文丘里管与机翼风洞',
      leftHtml: `
        <div class="pg-header"><span>#67 · 伯努利原理</span><span>压强与浮力篇</span></div>
        <div class="ch-title">流体压强与流速 <span class="ch-formula-badge">流速大 · 压强小</span></div>
        <div class="pg-sec-title">一、核心规律与生活现象</div>
        <ul class="pg-list">
          <li><b>核心结论：</b>在气体和液体中，<b>流速越大的位置，压强越小</b>；流速越小的位置，压强越大。</li>
          <li><b>文丘里管验证：</b>水流/气流经过中间细管（喉部）时流速骤增，对应细管上方测压水柱<b>明显更低</b>！</li>
          <li><b>飞机升力原理：</b>机翼呈“上凸下平”流线型，上方气流路程长、<b>流速大、压强小</b>；下方流速小、压强大，产生向上的<b>压力差（升力）</b>！</li>
        </ul>
        <div class="formula-box">安全提醒：高铁站台必须站在黄线外，防止高速列车旁压强小把人“推”向列车！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 39 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 流体压强与流速</span><span>#67</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">文丘里变截面管 &amp; 飞机机翼风洞双模式切换</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">点击 3D 鼓风机加速气流，观察细管处测压水柱急剧下降；一键切换「飞机机翼」看升力托起机翼！</p>
        <div class="preview-card" data-open-3d="bernoulli" style="background:#141d28;">
          <img src="./assets/modules/pressure.jpg" alt="流体压强与流速 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">点击 3D 鼓风机加速 · 3 根测压水柱对比 · 一键切换机翼升力风洞</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>在文丘里管中，把细管喉部调得更细、风速调得更大时，中间那根测压水柱会怎样变化？</li>
            <li>切换到「飞机机翼」模式，为什么机翼上方的气流粒子变成了亮橙色（高速）？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>压强与浮力篇 · #67</span><span>第 40 页</span></div>
      `,
      quizzes: [
        { q: '1. 流体流经粗细不均的水平透明管时，细管处流速变大，其上方测压管中的液柱高度会？', opts: ['明显升高', '明显降低', '保持不变'], ans: 1, exp: '细管处流体流速大，根据流体压强与流速关系，流速越大的位置压强越小，液柱更低！' },
        { q: '2. 飞机能够腾空而起获得升力，主要是因为机翼？', opts: ['上方流速大压强小，下方流速小压强大', '上方流速小压强大，下方流速大压强小', '受到空气的浮力大于重力'], ans: 0, exp: '机翼上凸下平，上方空气流速大、压强小，产生向上的压强差即为升力。' },
        { q: '3. 在地铁或高铁站台候车时，乘客必须站在安全黄线以外，原因是？', opts: ['列车进站时噪音太大', '高速列车旁空气流速大、压强小，易把人压向列车', '防止列车产生静电'], ans: 1, exp: '高速列车带动周围空气高速流动，人靠近列车一侧压强变小，外侧大气压会把人推向轨道！' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.2, 4.8, 10.8], target: [0, 2.2, 0] },
        { id: 'front', label: '正面流场', pos: [0, 2.5, 11.4], target: [0, 2.2, 0] },
        { id: 'throat', label: '喉部/机翼特写', pos: [0.3, 3.0, 6.2], target: [0, 2.2, 0] },
        { id: 'top', label: '俯视流线', pos: [0, 12.2, 1.2], target: [0, 1.6, 0] }
      ]
    },

    // pageIdx 20: #69 阿基米德原理
    {
      id: 'archimedes',
      type: 'experiment',
      tabLabel: '专题 20 阿基米德原理',
      breadcrumb: '压强与浮力篇 · #69 阿基米德原理（溢水杯）',
      panelTitle: '阿基米德原理 · 3 步探究',
      panelSub: '压强与浮力篇 · #69 · 3D 溢水杯与弹簧测力计',
      leftHtml: `
        <div class="pg-header"><span>#69 · 浮力定量定律</span><span>压强与浮力篇</span></div>
        <div class="ch-title">阿基米德原理 <span class="ch-formula-badge">F浮 = G排 = ρ液 g V排</span></div>
        <div class="pg-sec-title">一、定律内容与“称重法”验证</div>
        <ul class="pg-list">
          <li><b>阿基米德原理：</b>浸在液体中的物体受到向上的浮力，浮力的大小<b>等于它排开的液体所受的重力</b>：<code>F浮 = G排 = ρ液 g V排</code>。</li>
          <li><b>称重法测浮力：</b>用弹簧测力计测出空气中重力 <code>G</code> 和浸入液体中的拉力 <code>F拉</code>，则 <code>F浮 = G - F拉</code>。</li>
          <li><b>关键结论：</b>浮力大小只与<b>液体密度 ρ液</b> 和 <b>排开液体体积 V排</b> 有关，与物体自身密度、完全浸没后的深度无关！</li>
        </ul>
        <div class="formula-box">F浮 = G - F拉 = G排 = ρ液 g V排</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 41 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 阿基米德原理</span><span>#69</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 铁架台测力计 · 溢水杯排水与 G排 实时比对</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">直接上下拖动 3D 金属块浸入溢水杯，看弹簧测力计示数减小量（G - F拉）是否严格等于小烧杯收集的 G排！</p>
        <div class="preview-card" data-open-3d="archimedes" style="background:#141d28;">
          <img src="./assets/modules/pressure.jpg" alt="阿基米德原理 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">直接上下拖动 3D 重物 · 溢水杯水流注入 · 切换铁/铝/石块与盐水/酒精</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>保持体积 200 cm³ 不变，把铝块换成同体积的铁块完全浸没在清水中，所受浮力 F浮 会变大吗？</li>
            <li>把清水换成浓盐水后，弹簧测力计的示数 F拉 是变大还是变小？为什么？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>压强与浮力篇 · #69</span><span>第 42 页</span></div>
      `,
      quizzes: [
        { q: '1. 一金属块在空气中重 10 N，浸没在水中时弹簧测力计示数为 6 N，则它受到的浮力及排开水重分别是？', opts: ['6 N 和 6 N', '4 N 和 4 N', '10 N 和 4 N'], ans: 1, exp: '称重法 F浮 = G - F拉 = 10 - 6 = 4 N；根据阿基米德原理，G排 = F浮 = 4 N！' },
        { q: '2. 体积相同的实心铁块和铝块同时浸没在水中，谁受到的浮力更大？', opts: ['铁块更大', '铝块更大', '一样大'], ans: 2, exp: '根据 F浮 = ρ液gV排，两者排开水的体积 V排 和液体密度 ρ液 完全相同，所以浮力一样大！' },
        { q: '3. 物体完全浸没在水中后，继续向下沉入更深处（未触底），它受到的浮力会？', opts: ['逐渐增大', '保持不变', '逐渐减小'], ans: 1, exp: '完全浸没后 V排 = V物 不再变化，液体密度不变，因此浮力保持不变。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.8, 5.0, 10.6], target: [0, 2.5, 0] },
        { id: 'front', label: '正面观察', pos: [0.2, 2.8, 11.2], target: [0.2, 2.6, 0] },
        { id: 'cup', label: '溢水杯特写', pos: [-0.2, 2.6, 5.8], target: [-0.2, 1.6, 0] },
        { id: 'side', label: '测力计侧视', pos: [7.6, 4.6, 6.4], target: [0, 2.4, 0] }
      ]
    },

    // pageIdx 21: #71 浮力的实际应用
    {
      id: 'submarine',
      type: 'experiment',
      tabLabel: '专题 21 浮力的实际应用',
      breadcrumb: '压强与浮力篇 · #71 潜艇沉浮与压载水舱',
      panelTitle: '浮力的实际应用 · 3 步探究',
      panelSub: '压强与浮力篇 · #71 · 3D 潜艇透明剖面水箱',
      leftHtml: `
        <div class="pg-header"><span>#71 · 物体浮沉条件应用</span><span>压强与浮力篇</span></div>
        <div class="ch-title">浮力的实际应用 <span class="ch-formula-badge">潜艇改变自身重力 G</span></div>
        <div class="pg-sec-title">一、潜艇沉浮的核心秘密（中考高频！）</div>
        <ul class="pg-list">
          <li><b>浮力不变：</b>潜艇浸没在海水中时体积 V排 固定，因此所受浮力 <code>F浮 = ρ海水 g V</code> 基本<b>保持不变</b>。</li>
          <li><b>改变自重 G：</b>潜艇通过向压载水舱<b>注水</b>增大自重（<code>G &gt; F浮</code> → 下潜），用压缩空气<b>排水</b>减小自重（<code>G &lt; F浮</code> → 上浮）！</li>
          <li><b>悬浮状态：</b>当注水使 <code>G = F浮</code> 时，潜艇可以稳稳<b>悬浮</b>在海中任意深度。</li>
        </ul>
        <div class="formula-box">口诀：潜艇沉浮靠改重（G），轮船漂浮靠空心（增大 V排）！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 43 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 潜艇压载水舱</span><span>#71</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">透明剖面潜艇 · 压载水舱注水/排水与 3D 受力箭头</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">调节压载水舱注水比例，或直接点击 3D 潜艇一键下潜/上浮，对比绿色 F浮 箭头与红色 G 箭头的长短变化！</p>
        <div class="preview-card" data-open-3d="submarine" style="background:#141d28;">
          <img src="./assets/modules/pressure.jpg" alt="浮力的实际应用 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">透明压载水舱实时注排水 · 绿箭 F浮 vs 红箭 G · 海水/淡水切换</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>潜艇从海水中潜行进入内陆淡水河时（液体密度变小），为了保持悬浮不下沉，水舱应该注水还是排水？</li>
            <li>潜艇下潜和上浮靠改变“自身重力”还是改变“排开水的体积”？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>压强与浮力篇 · #71</span><span>第 44 页</span></div>
      `,
      quizzes: [
        { q: '1. 潜水艇在水中实现上浮和下潜，主要是通过改变什么来实现的？', opts: ['改变自身体积', '改变自身重力', '改变海水的密度'], ans: 1, exp: '潜艇体积不变，浸没时浮力不变，是通过压载水舱注水/排水来改变自身重力 G 实现浮沉的！' },
        { q: '2. 一艘悬浮在海水中的潜艇，若要让它加速下潜，应该如何操作压载水舱？', opts: ['向水舱内注水，使 G > F浮', '用压缩空气排水，使 G < F浮', '保持水量不变'], ans: 0, exp: '向水舱注水增大自身重力，当 G > F浮 时合力向下，潜艇下潜。' },
        { q: '3. 悬浮在海水中的潜艇，若潜行进入淡水河中，在水量不变的情况下潜艇将会？', opts: ['自动上浮', '继续悬浮', '向下沉没'], ans: 2, exp: '淡水密度小于海水，潜艇所受浮力 F浮 = ρ液gV 变小，导致 G > F浮，潜艇会下沉（需排水减重）。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 5.2, 10.8], target: [0, 2.4, 0] },
        { id: 'front', label: '水舱正剖', pos: [0, 2.6, 10.8], target: [0, 2.4, 0] },
        { id: 'close', label: '潜艇特写', pos: [0.6, 3.2, 6.2], target: [0, 2.4, 0] },
        { id: 'top', label: '俯视水箱', pos: [0, 12.2, 1.4], target: [0, 1.8, 0] }
      ]
    }
  ];

  window.BOOK_PAGES.push(...BATCH3_PAGES);
})();
