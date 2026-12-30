/* ==================== BATCH 1: 6 ELECTRICITY & ELECTROMAGNETISM BOOK PAGES ==================== */
(function () {
  if (!window.BOOK_PAGES) return;

  const EM_PAGES = [
    // pageIdx 4: #89 滑动变阻器
    {
      id: 'rheostat',
      type: 'experiment',
      tabLabel: '专题 04 滑动变阻器',
      breadcrumb: '电学篇 · #89 滑动变阻器原理',
      panelTitle: '滑动变阻器 · 3 步探究',
      panelSub: '电学篇 · #89 · 3D 立体实验台',
      leftHtml: `
        <div class="pg-header"><span>#89 · 电学高频考点</span><span>电学篇</span></div>
        <div class="ch-title">滑动变阻器 <span class="ch-formula-badge">R ∝ L有效</span></div>
        <div class="pg-sec-title">一、工作原理与接线口诀</div>
        <ul class="pg-list">
          <li><b>工作原理：</b>通过移动滑片 P，改变接入电路中<b>电阻丝的有效长度</b>，从而改变接入电阻大小。</li>
          <li><b>正确接法：</b>必须遵循<b>「一上一下」</b>原则（如接 A 与 D），阻值大小只看<b>下方接线柱</b>到滑片 P 的距离！</li>
          <li><b>两种错接后果：</b><b>「同上」</b>接入电阻为 0 Ω（金属杆短路）；<b>「同下」</b>接入最大阻值（变成定值电阻，滑片失效）。</li>
        </ul>
        <div class="formula-box">I = U / (R变 + R灯) &nbsp;&nbsp;|&nbsp;&nbsp; 闭合开关前滑片移至阻值最大处</div>
        <div class="tag-row">
          <span class="mini-pill">一上一下</span>
          <span class="mini-pill">保护电路</span>
          <span class="mini-pill">改变电流与分压</span>
        </div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 9 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 滑动变阻器</span><span>#89</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 绕线瓷筒变阻器 · 实时高亮有效电阻丝</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">立起 3D 实验台，直接左右拖动红色滑片 P，亲眼看有效电阻丝长度、电流表和灯泡亮度同步变化！</p>
        <div class="preview-card" data-open-3d="rheostat" style="background:#141d28;">
          <img src="./assets/modules/electricity.jpg" alt="滑动变阻器 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">直接拖动 3D 滑片 P · 对比「一上一下 / 同上 / 同下」三种接法</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>在「一上一下（接左下 A）」模式下，滑片 P 向右移动，有效电阻丝变长还是变短？灯泡变亮还是变暗？</li>
            <li>切换到「同上」错误接法，为什么移动滑片 P 时灯泡亮度毫无变化且电流极大？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>电学篇 · #89</span><span>第 10 页</span></div>
      `,
      quizzes: [
        { q: '1. 滑动变阻器是通过改变电阻丝的哪一个因素来改变电阻的？', opts: ['材料', '接入电路的长度', '横截面积'], ans: 1, exp: '移动滑片改变的是接入电路的电阻丝有效长度。' },
        { q: '2. 把滑动变阻器的两个上端接线柱同时接入电路，移动滑片时接入电阻是？', opts: ['0 Ω（相当于导线）', '最大阻值不变', '随滑片连续变化'], ans: 0, exp: '「同上」接法电流只走金属滑杆，接入电阻几乎为 0 Ω！' },
        { q: '3. 闭合开关前，滑片 P 应放在什么位置？', opts: ['阻值最小处', '中间位置', '阻值最大处以保护电路'], ans: 2, exp: '滑片置于阻值最大处可使初始电流最小，防止烧坏电表或电源。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.3, 7.2, 10.2], target: [0, 0.7, -0.2] },
        { id: 'front', label: '滑片特写', pos: [-0.2, 3.4, 6.8], target: [-0.2, 1.1, -1.0] },
        { id: 'top', label: '俯视电路', pos: [0, 13.2, 0.8], target: [0, 0, 0] },
        { id: 'side', label: '侧视立体', pos: [9.4, 5.5, 6.2], target: [0, 0.6, 0] }
      ]
    },

    // pageIdx 5: #94 磁场与磁极
    {
      id: 'magnet',
      type: 'experiment',
      tabLabel: '专题 05 磁场与磁极',
      breadcrumb: '电磁学篇 · #94 磁场与磁极',
      panelTitle: '磁场与磁极 · 3 步探究',
      panelSub: '电磁学篇 · #94 · 3D 立体磁感线实验台',
      leftHtml: `
        <div class="pg-header"><span>#94 · 电磁学入门核心</span><span>电磁学篇</span></div>
        <div class="ch-title">磁场与磁极 <span class="ch-formula-badge">N → S 磁感线</span></div>
        <div class="pg-sec-title">一、磁极相互作用与磁场方向</div>
        <ul class="pg-list">
          <li><b>磁极规律：</b><b>同名磁极相互排斥，异名磁极相互吸引</b>。</li>
          <li><b>磁场方向规定：</b>小磁针静止时<b>北极（N 极）所指的方向</b>，就是该点的磁场方向。</li>
          <li><b>磁感线特点：</b>磁感线是人们为了形象描述磁场引入的<b>假想曲线</b>（实际不存在）；在磁体外部总是从 <b>N 极出发，回到 S 极</b>，且永不相交。</li>
        </ul>
        <div class="tag-row">
          <span class="mini-pill">三维磁感线</span>
          <span class="mini-pill">铁屑分布</span>
          <span class="mini-pill">同名排斥异名吸引</span>
        </div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 11 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 磁场与磁极</span><span>#94</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">三维立体磁感线 · 可拖动黄铜指南针与铁屑</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">拖动 3D 指南针绕磁铁移动，随时观察磁针 N 极与磁感线切线方向完全一致！</p>
        <div class="preview-card" data-open-3d="magnet" style="background:#141d28;">
          <img src="./assets/modules/magnetism.jpg" alt="磁场与磁极 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">切换条形/蹄形/双磁铁 · 开启 3D 铁屑 · 自由拖动黄铜指南针</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>拖动指南针到条形磁铁正上方，指南针的红头（N 极）指向磁铁的 N 极还是 S 极？</li>
            <li>切换到「双磁铁 · 同名排斥」，观察两块磁铁 N-N 之间的磁感线为什么彼此“躲开”？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>电磁学篇 · #94</span><span>第 12 页</span></div>
      `,
      quizzes: [
        { q: '1. 在磁体外部，磁感线的方向总是？', opts: ['从 S 极指向 N 极', '从 N 极出发回到 S 极', '杂乱无章'], ans: 1, exp: '磁体外部磁感线从 N 极出发回到 S 极，磁体内部则从 S 极回到 N 极形成闭合曲线。' },
        { q: '2. 关于磁感线，下列说法正确的是？', opts: ['磁感线是真实存在的细线', '磁感线越密的地方磁场越强', '两条磁感线可以相交'], ans: 1, exp: '磁感线是假想的描述模型，永不相交，越密代表磁场越强。' },
        { q: '3. 小磁针在磁场中某点静止时，哪一极的指向代表该点磁场方向？', opts: ['N 极（北极）', 'S 极（南极）', '任意一极'], ans: 0, exp: '物理学规定：小磁针静止时 N 极所指方向为该点磁场方向。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0, 7.6, 9.6], target: [0, 0.4, 0] },
        { id: 'top', label: '俯视铁屑', pos: [0, 12.8, 0.5], target: [0, 0, 0] },
        { id: 'front', label: '立体磁感线', pos: [0, 3.6, 10.0], target: [0, 0.8, 0] },
        { id: 'side', label: '斜侧观察', pos: [8.8, 5.4, 6.2], target: [0, 0.4, 0] }
      ]
    },

    // pageIdx 6: #95 电流的磁效应
    {
      id: 'oersted',
      type: 'experiment',
      tabLabel: '专题 06 电流的磁效应',
      breadcrumb: '电磁学篇 · #95 奥斯特实验与通电螺线管',
      panelTitle: '电流的磁效应 · 3 步探究',
      panelSub: '电磁学篇 · #95 · 奥斯特实验 & 安培定则',
      leftHtml: `
        <div class="pg-header"><span>#95 · 电生磁里程碑</span><span>电磁学篇</span></div>
        <div class="ch-title">电流的磁效应 <span class="ch-formula-badge">安培定则</span></div>
        <div class="pg-sec-title">一、奥斯特实验（1820 年）</div>
        <ul class="pg-list">
          <li><b>实验现象：</b>直导线通电瞬间，下方小磁针发生<b>明显偏转</b>；断开开关磁针复位；<b>调换电流方向</b>，磁针向相反方向偏转。</li>
          <li><b>伟大结论：</b>通电导体周围存在<b>磁场</b>，且磁场方向与<b>电流方向</b>有关。</li>
        </ul>
        <div class="pg-sec-title">二、通电螺线管与安培定则</div>
        <ul class="pg-list">
          <li>通电螺线管外部的磁场与<b>条形磁铁</b>的磁场完全相似。</li>
          <li><b>安培定则（右手螺旋定则）：</b>用右手握住螺线管，让四指指向螺线管中<b>电流的方向</b>，则大拇指所指的那端就是螺线管的 <b>N 极</b>！</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 13 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 电流的磁效应</span><span>#95</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">奥斯特直导线 & 透明通电螺线管 3D 双场景</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">一键切换「奥斯特实验」与「通电螺线管」，实时反转电流方向观察小磁针翻转！</p>
        <div class="preview-card" data-open-3d="oersted" style="background:#141d28;">
          <img src="./assets/modules/magnetism.jpg" alt="电流的磁效应 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">一键切换电流方向 · 观察环形磁场与 4 枚环绕指南针同步翻转</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>在奥斯特实验中，增大电源电流 I，小磁针的偏转角度会怎样变化？</li>
            <li>在通电螺线管模式下，用右手比划电流方向，大拇指指向的磁极与 3D 指南针结果一致吗？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>电磁学篇 · #95</span><span>第 14 页</span></div>
      `,
      quizzes: [
        { q: '1. 历史上第一个通过实验发现“电生磁”现象的科学家是？', opts: ['法拉第', '奥斯特', '欧姆'], ans: 1, exp: '1820 年丹麦物理学家奥斯特发现了电流的磁效应。' },
        { q: '2. 改变通电螺线管中的电流方向，螺线管的 N、S 极会？', opts: ['保持不变', '立刻对调', '磁性消失'], ans: 1, exp: '磁场方向由电流方向决定，电流反向则 N、S 极对调。' },
        { q: '3. 通电螺线管外部的磁场分布与哪种磁体最相似？', opts: ['条形磁铁', '蹄形磁铁', '地球磁场'], ans: 0, exp: '通电螺线管外部磁场与条形磁铁非常相似。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 7.2, 9.8], target: [0.2, 0.7, -0.2] },
        { id: 'top', label: '俯视磁针', pos: [0.6, 12.6, 0.6], target: [0.6, 0.4, -0.4] },
        { id: 'front', label: '正面平视', pos: [0.6, 3.0, 9.4], target: [0.6, 1.0, -0.5] },
        { id: 'side', label: '侧视线圈', pos: [8.8, 5.2, 5.6], target: [0.5, 0.8, -0.4] }
      ]
    },

    // pageIdx 7: #96 电磁铁与继电器
    {
      id: 'electromagnet',
      type: 'experiment',
      tabLabel: '专题 07 电磁铁与继电器',
      breadcrumb: '电磁学篇 · #96 电磁铁与电磁继电器',
      panelTitle: '电磁铁与继电器 · 3 步探究',
      panelSub: '电磁学篇 · #96 · 磁性影响因素 & 自动控制',
      leftHtml: `
        <div class="pg-header"><span>#96 · 电磁应用核心</span><span>电磁学篇</span></div>
        <div class="ch-title">电磁铁与继电器 <span class="ch-formula-badge">匝数 · 电流 · 铁芯</span></div>
        <div class="pg-sec-title">一、电磁铁磁性强弱的三大影响因素</div>
        <ul class="pg-list">
          <li><b>电流大小：</b>匝数和铁芯相同时，通过线圈的<b>电流越大</b>，磁性越强。</li>
          <li><b>线圈匝数：</b>电流和铁芯相同时，<b>匝数越多</b>，磁性越强。</li>
          <li><b>有无铁芯：</b>插入<b>软铁芯</b>后，铁芯被磁化，磁性会<b>急剧增强</b>！</li>
        </ul>
        <div class="pg-sec-title">二、电磁继电器原理</div>
        <ul class="pg-list">
          <li>实质是利用<b>电磁铁控制的自动开关</b>。</li>
          <li>核心价值：用<b>低电压、弱电流</b>的控制电路，安全、远距离地控制<b>高电压、强电流</b>的工作电路。</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 15 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 电磁铁与继电器</span><span>#96</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">电磁起重机吸铁钉 & 电磁继电器自动控制</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">调节电流、匝数或直接点击 3D 铁芯拔出，观察吸起铁钉数量实时变化！还可切换继电器模式！</p>
        <div class="preview-card" data-open-3d="electromagnet" style="background:#141d28;">
          <img src="./assets/modules/magnetism.jpg" alt="电磁铁与继电器 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">12 枚 3D 铁钉动态吸附与跌落 · 切换继电器衔铁吸合点亮高压灯</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>保持电流和匝数不变，点击 3D 铁芯将它拔出，吸起的铁钉数量会发生什么剧烈变化？</li>
            <li>为什么电磁铁的铁芯必须用「软铁」而不能用「钢」？（提示：断开开关后铁钉要能掉下来！）</li>
          </ol>
        </div>
        <div class="pg-footer"><span>电磁学篇 · #96</span><span>第 16 页</span></div>
      `,
      quizzes: [
        { q: '1. 要增强电磁铁的磁性，下列做法无效的是？', opts: ['增大线圈中的电流', '增加线圈匝数', '把铁芯换成铜棒'], ans: 2, exp: '铜不是磁性材料，无法被磁化，换成铜棒磁性反而大幅减弱！' },
        { q: '2. 电磁铁相比永磁体最大的优点是？', opts: ['磁性有无可由通断电控制', '永远不会消耗电能', '不需要铁芯'], ans: 0, exp: '电磁铁通电有磁性、断电无磁性，且磁性强弱和磁极方向均可调节。' },
        { q: '3. 电磁继电器在工作时，低压控制电路通过控制什么来接通高压工作电路？', opts: ['直接连导线', '电磁铁吸引衔铁闭合触点', '靠灯泡发光'], ans: 1, exp: '低压电路使电磁铁通电吸下衔铁，带动动触点与静触点接触，接通高压电路。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 6.8, 10.2], target: [0.2, 1.2, -0.4] },
        { id: 'front', label: '铁钉特写', pos: [0.5, 2.8, 6.4], target: [0.5, 1.3, -1.0] },
        { id: 'top', label: '俯视全局', pos: [0, 12.8, 1.2], target: [0, 0.6, -0.4] },
        { id: 'side', label: '侧视衔铁', pos: [9.2, 4.8, 5.2], target: [0.5, 1.2, -0.8] }
      ]
    },

    // pageIdx 8: #97 电动机工作原理
    {
      id: 'motor',
      type: 'experiment',
      tabLabel: '专题 08 电动机原理',
      breadcrumb: '电磁学篇 · #97 直流电动机与换向器',
      panelTitle: '电动机原理 · 3 步探究',
      panelSub: '电磁学篇 · #97 · 安培力 & 换向器剖面',
      leftHtml: `
        <div class="pg-header"><span>#97 · 电能转机械能</span><span>电磁学篇</span></div>
        <div class="ch-title">电动机工作原理 <span class="ch-formula-badge">电能 → 机械能</span></div>
        <div class="pg-sec-title">一、核心原理与受力方向</div>
        <ul class="pg-list">
          <li><b>工作原理：</b><b>通电导体在磁场中受到力的作用</b>（安培力）。</li>
          <li><b>受力方向影响因素：</b>与<b>电流方向</b>和<b>磁场方向</b>有关；只改变其一，转向反转；<b>同时改变两者，转向不变</b>！</li>
        </ul>
        <div class="pg-sec-title">二、换向器的神奇作用</div>
        <ul class="pg-list">
          <li>当线圈转过<b>平衡位置</b>时，由两个铜半环组成的<b>换向器</b>自动改变线圈中的电流方向，使线圈受力方向翻转，从而<b>持续朝同一方向转动</b>！</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 17 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 直流电动机</span><span>#97</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">透明 3D 直流电动机 · 实时安培力箭头与换向器</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">开启底部「0.25x 慢放」近距离观察换向器缝隙！试试关闭换向器，看线圈为什么卡在平衡位置摆动！</p>
        <div class="preview-card" data-open-3d="motor" style="background:#141d28;">
          <img src="./assets/modules/magnetism.jpg" alt="电动机工作原理 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">绿色 3D 安培力箭头 · 一键拆掉换向器对比 · 反转电流/磁极测试转向</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>同时点击「反转电流方向」和「对调磁极 N/S」，电动机的转动方向变了吗？</li>
            <li>关闭「铜半环换向器」后，通电线圈为什么不能连续转动，而是停在竖直平面来回摆动？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>电磁学篇 · #97</span><span>第 18 页</span></div>
      `,
      quizzes: [
        { q: '1. 直流电动机工作时的能量转化是？', opts: ['机械能转化为电能', '电能主要转化为机械能', '内能转化为机械能'], ans: 1, exp: '电动机消耗电能对外做功，把电能主要转化为机械能。' },
        { q: '2. 要改变直流电动机的转动方向，可以采取的方法是？', opts: ['同时对调电源正负极和磁体 N/S 极', '只改变电流方向或只改变磁场方向', '增大电源电压'], ans: 1, exp: '同时改变电流与磁场方向，受力方向不变；只改变其一才会反转！' },
        { q: '3. 直流电动机中“换向器”的作用是？', opts: ['增大电源电压', '线圈转过平衡位置时自动改变线圈中电流方向', '增强磁铁磁性'], ans: 1, exp: '换向器每半圈切换一次线圈电流方向，保证转矩同向、连续旋转。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [1.2, 6.2, 9.6], target: [0.5, 1.5, -0.2] },
        { id: 'front', label: '换向器特写', pos: [1.0, 2.4, 5.2], target: [0.95, 1.6, 0.8] },
        { id: 'top', label: '俯视线圈', pos: [0.8, 11.8, 0.5], target: [0.8, 1.4, -0.4] },
        { id: 'side', label: '侧视磁极', pos: [8.8, 4.6, 5.4], target: [0.8, 1.5, -0.4] }
      ]
    },

    // pageIdx 9: #98 电磁感应与发电机
    {
      id: 'generator',
      type: 'experiment',
      tabLabel: '专题 09 电磁感应与发电机',
      breadcrumb: '电磁学篇 · #98 法拉第电磁感应与交流发电机',
      panelTitle: '电磁感应与发电机 · 3 步探究',
      panelSub: '电磁学篇 · #98 · 磁生电 & 交流电波形',
      leftHtml: `
        <div class="pg-header"><span>#98 · 磁生电革命</span><span>电磁学篇</span></div>
        <div class="ch-title">电磁感应与发电机 <span class="ch-formula-badge">机械能 → 电能</span></div>
        <div class="pg-sec-title">一、产生感应电流的三个条件（法拉第，1831 年）</div>
        <ul class="pg-list">
          <li><b>条件 1：</b>必须是<b>闭合电路</b>（电路断开无电流）。</li>
          <li><b>条件 2：</b>电路的<b>一部分导体</b>在磁场中运动。</li>
          <li><b>条件 3：</b>导体必须做<b>切割磁感线运动</b>（顺着磁感线上下运动不切割，无感应电流！）。</li>
        </ul>
        <div class="pg-sec-title">二、交流发电机与双滑环</div>
        <ul class="pg-list">
          <li>发电机把<b>机械能转化为电能</b>；线圈每转一圈，感应电流方向改变 <b>2 次</b>，输出大小和方向周期性变化的<b>交流电（AC）</b>。</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 19 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 电磁感应与发电机</span><span>#98</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">拖动导体棒切割磁感线 & 手摇交流发电机双模式</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">左右拖动 3D 铜棒切割竖直磁感线，看灵敏电流计 G 指针偏转；上下拖动则纹丝不动！</p>
        <div class="preview-card" data-open-3d="generator" style="background:#141d28;">
          <img src="./assets/modules/magnetism.jpg" alt="电磁感应与发电机 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">零点在中央的 3D 灵敏电流计 G · 实时交流电正弦波形图</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>左右拖动导体棒 ab 与上下拖动导体棒 ab，灵敏电流计 G 的指针有什么完全不同的表现？</li>
            <li>切换到「交流发电机」模式，观察发电机用的是「双滑环」还是电动机的「两个半环换向器」？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>电磁学篇 · #98</span><span>第 20 页</span></div>
      `,
      quizzes: [
        { q: '1. 发现电磁感应现象（磁生电）的科学家是？', opts: ['奥斯特', '法拉第', '焦耳'], ans: 1, exp: '1831 年英国物理学家法拉第发现电磁感应现象，开启了电气时代！' },
        { q: '2. 闭合电路的一部分导体在竖直方向的磁场中怎样运动才能产生感应电流？', opts: ['竖直上下运动', '静止不动', '水平左右切割磁感线运动'], ans: 2, exp: '只有切割磁感线运动才能引起磁通量变化，产生感应电流。' },
        { q: '3. 对比电动机和发电机的电路结构，哪个实验台外部一定连着电源？', opts: ['电动机（用电产生运动）', '发电机（用运动产生电）', '两者都连电源'], ans: 0, exp: '口诀：有电源的是电动机，无电源、连灵敏电流计的是发电机！' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 6.4, 9.8], target: [0.2, 1.3, 0] },
        { id: 'front', label: '切割正面', pos: [-0.8, 2.4, 7.6], target: [-0.8, 1.4, -0.3] },
        { id: 'meter', label: '电流计特写', pos: [3.2, 3.0, 5.2], target: [3.0, 1.2, 0.3] },
        { id: 'top', label: '俯视全局', pos: [0.4, 12.6, 0.8], target: [0.4, 0.8, 0] }
      ]
    }
  ];

  window.BOOK_PAGES.push(...EM_PAGES);
})();
