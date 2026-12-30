/* ==================== BATCH 2: 6 ACOUSTICS, OPTICS & THERMAL BOOK PAGES ==================== */
(function () {
  if (!window.BOOK_PAGES) return;

  const BATCH2_PAGES = [
    // pageIdx 10: #10 真空不能传声
    {
      id: 'vacuum',
      type: 'experiment',
      tabLabel: '专题 10 真空不能传声',
      breadcrumb: '声学篇 · #10 真空罩闹钟实验',
      panelTitle: '真空不能传声 · 3 步探究',
      panelSub: '声学篇 · #10 · 3D 透明真空罩实验台',
      leftHtml: `
        <div class="pg-header"><span>#10 · 声学经典理想实验</span><span>声学篇</span></div>
        <div class="ch-title">真空不能传声 <span class="ch-formula-badge">声音需要介质</span></div>
        <div class="pg-sec-title">一、实验现象与科学推理法</div>
        <ul class="pg-list">
          <li><b>抽气过程：</b>随着抽气机将玻璃罩内空气逐渐抽出，罩内气压降低、空气分子变得稀疏，听到的闹钟铃声<b>越来越小</b>，但闹钟小锤仍在持续振动。</li>
          <li><b>科学推理法（理想实验法）：</b>实验中无法抽成绝对真空；在此基础上合理外推得出：<b>如果罩内没有空气（真空），就完全听不到声音</b>！</li>
          <li><b>生活推论：</b>月球表面是真空，宇航员面对面也无法直接靠声音交谈，必须依靠<b>电磁波（无线电）</b>通话。</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 21 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 真空不能传声</span><span>#10</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 玻璃真空罩 · 实时空气分子密度与声波衰减</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">拖动抽气滑块降低罩内空气含量，观察空气分子变稀、金色声波环消失，但闹钟小锤依然在剧烈敲击！</p>
        <div class="preview-card" data-open-3d="vacuum" style="background:#141d28;">
          <img src="./assets/modules/acoustics.jpg" alt="真空不能传声 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">透明真空罩 · 气压表实时读数 · 声波环随真空度衰减</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>空气抽到接近 0% 时，闹钟的金属小锤停止振动了吗？为什么还是听不到声音？</li>
            <li>本实验运用的核心物理研究方法叫什么？（提示：无法抽成绝对真空时的合理外推）</li>
          </ol>
        </div>
        <div class="pg-footer"><span>声学篇 · #10</span><span>第 22 页</span></div>
      `,
      quizzes: [
        { q: '1. 不断抽出玻璃罩内空气的过程中，听到的闹钟声音会？', opts: ['越来越大', '越来越小，趋近于无声', '音调变高'], ans: 1, exp: '传声介质（空气）越来越稀薄，声音响度越来越小。' },
        { q: '2. 宇航员在月球表面行走时，不能直接面对面交谈，是因为？', opts: ['月球上太冷', '月球表面是真空，真空不能传声', '月球引力太小'], ans: 1, exp: '声音传播需要介质，月球表面没有空气（真空），无法传播机械声波。' },
        { q: '3. 真空铃实验得出“真空不能传声”的结论主要运用了什么科学方法？', opts: ['控制变量法', '转换法', '实验推理法（理想实验法）'], ans: 2, exp: '由于现实中难以抽成绝对真空，该结论是在实验事实基础上通过科学推理得出的。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.6, 5.8, 9.2], target: [0.3, 1.8, 0] },
        { id: 'front', label: '闹钟特写', pos: [-0.6, 2.6, 5.8], target: [-0.6, 1.6, 0] },
        { id: 'top', label: '俯视全局', pos: [0.4, 11.8, 1.2], target: [0.4, 1.0, 0] },
        { id: 'side', label: '气压表侧视', pos: [8.2, 4.4, 5.2], target: [0.8, 1.6, 0] }
      ]
    },

    // pageIdx 11: #14 回声与超声波
    {
      id: 'sonar',
      type: 'experiment',
      tabLabel: '专题 11 回声与超声波',
      breadcrumb: '声学篇 · #14 潜艇声呐与回声测距',
      panelTitle: '回声与超声波 · 3 步探究',
      panelSub: '声学篇 · #14 · 3D 深海潜艇声呐实验台',
      leftHtml: `
        <div class="pg-header"><span>#14 · 声波反射与计算</span><span>声学篇</span></div>
        <div class="ch-title">回声与超声波 <span class="ch-formula-badge">s = ½ v t</span></div>
        <div class="pg-sec-title">一、回声测距公式（中考必考！）</div>
        <ul class="pg-list">
          <li><b>超声波特点：</b>频率高于 <b>20000 Hz</b>，方向性好、穿透力强，广泛用于潜艇声呐、B 超与倒车雷达。</li>
          <li><b>测距核心公式：</b>声波从发射到海底再反射回潜艇走了<b>一个来回（2s）</b>，因此海底深度 <code>s = ½ × v × t</code>！</li>
          <li><b>常用声速：</b>海水中约 <b>1500 m/s</b>，15℃ 空气中约 <b>340 m/s</b>。</li>
        </ul>
        <div class="formula-box">s = ½ v t &nbsp;&nbsp;|&nbsp;&nbsp; 千万别忘记乘以 1/2 ！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 23 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 潜艇声呐测距</span><span>#14</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">3D 深海剖面 · 超声波脉冲发射与金色回波反射</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">调节海底深度，点击「发射声呐脉冲」，亲眼看青色声波下潜、撞击海底后化作金色回波返回！</p>
        <div class="preview-card" data-open-3d="sonar" style="background:#141d28;">
          <img src="./assets/modules/acoustics.jpg" alt="潜艇声呐 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">实时调节海深 150~1500 m · 切换海水/空气声速对比回波时间</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>在海水中（v = 1500 m/s），声呐发出信号后 1.2 s 收到回波，海底有多深？（提示：900 m 还是 1800 m？）</li>
            <li>能用超声波声呐测量地球到月球的距离吗？为什么？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>声学篇 · #14</span><span>第 24 页</span></div>
      `,
      quizzes: [
        { q: '1. 潜艇声呐向海底发射超声波，经过 2 s 收到回波（海水中声速 1500 m/s），海底深度为？', opts: ['3000 m', '1500 m', '750 m'], ans: 1, exp: 's = ½vt = ½ × 1500 × 2 = 1500 m，注意回波时间是来回总时间！' },
        { q: '2. 能否利用超声波测量地球与月球之间的距离？', opts: ['可以，超声波穿透力强', '不能，因为太空是真空，真空不能传声'], ans: 1, exp: '超声波仍是机械声波，不能在真空中传播，地月测距必须用激光（电磁波）！' },
        { q: '3. 下列应用中，利用声波“传递信息”而非“传递能量”的是？', opts: ['超声波清洗眼镜', '潜艇声呐探测海底地形', '超声波碎石'], ans: 1, exp: '声呐测距获取海底位置信息，属于利用声音传递信息。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 5.2, 10.6], target: [0, 2.2, 0] },
        { id: 'front', label: '正面剖视', pos: [0, 2.4, 11.2], target: [0, 2.2, 0] },
        { id: 'top', label: '俯视深海', pos: [0, 12.2, 1.5], target: [0, 1.8, 0] },
        { id: 'side', label: '斜侧观察', pos: [8.6, 5.0, 6.4], target: [0, 2.2, 0] }
      ]
    },

    // pageIdx 12: #18 日食与月食
    {
      id: 'eclipse',
      type: 'experiment',
      tabLabel: '专题 12 日食与月食',
      breadcrumb: '光学篇 · #18 日食与月食成因',
      panelTitle: '日食与月食 · 3 步探究',
      panelSub: '光学篇 · #18 · 3D 日地月三体光影台',
      leftHtml: `
        <div class="pg-header"><span>#18 · 光的直线传播应用</span><span>光学篇</span></div>
        <div class="ch-title">日食与月食 <span class="ch-formula-badge">光的直线传播</span></div>
        <div class="pg-sec-title">一、日食与月食的成因对比</div>
        <ul class="pg-list">
          <li><b>共同原理：</b>光在同种均匀介质（太空真空）中沿<b>直线传播</b>，不透明天体挡住太阳光形成本影区。</li>
          <li><b>日食（月球在中间）：</b>太阳 — <b>月球</b> — 地球（农历初一），月球的影子落到地球上。</li>
          <li><b>月食（地球在中间）：</b>太阳 — <b>地球</b> — 月球（农历十五），月球进入地球的本影区变暗发红（红月亮）。</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 25 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 日食与月食</span><span>#18</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">太阳 · 地球 · 月球三维轨道与本影锥</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">一键定位日全食 / 月全食，拖动月球公转角度与轨道倾角，亲眼看清谁挡住了谁的阳光！</p>
        <div class="preview-card" data-open-3d="eclipse" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="日食与月食 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">3D 本影光锥可视化 · 一键切换日全食/月全食 · 自动公转演示</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>为什么不是每个月农历初一和十五都会发生日食和月食？（试试调大「白道倾角」滑块！）</li>
            <li>发生日食时，太阳、地球、月球三者的正确排列顺序是什么？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #18</span><span>第 26 页</span></div>
      `,
      quizzes: [
        { q: '1. 发生日食时，太阳、地球、月球三者的位置关系是？', opts: ['地球在太阳和月球之间', '月球在太阳和地球之间', '太阳在地球和月球之间'], ans: 1, exp: '日食是月球挡住了太阳射向地球的光，所以月球在中间！' },
        { q: '2. 发生月食时，月球进入了哪个天体的影子里？', opts: ['太阳的影子', '地球的本影区', '火星的影子'], ans: 1, exp: '月食时地球挡住太阳光，月球进入地球背光侧的本影区。' },
        { q: '3. 日食、月食和小孔成像共同说明了什么光学规律？', opts: ['光的反射', '光的折射', '光在同种均匀介质中沿直线传播'], ans: 2, exp: '影子的形成、日食月食和小孔成像都源于光的直线传播。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 6.2, 10.6], target: [-0.2, 2.2, 0] },
        { id: 'top', label: '俯视公转', pos: [0, 12.8, 0.8], target: [-0.2, 2.0, 0] },
        { id: 'front', label: '平视本影', pos: [0, 2.5, 11.2], target: [0.4, 2.4, 0] },
        { id: 'earth', label: '地球特写', pos: [4.6, 4.2, 5.2], target: [1.6, 2.3, 0] }
      ]
    },

    // pageIdx 13: #24 三棱镜光的色散
    {
      id: 'prism',
      type: 'experiment',
      tabLabel: '专题 13 三棱镜色散',
      breadcrumb: '光学篇 · #24 牛顿三棱镜光的色散',
      panelTitle: '三棱镜光的色散 · 3 步探究',
      panelSub: '光学篇 · #24 · 3D 光学玻璃棱镜光谱台',
      leftHtml: `
        <div class="pg-header"><span>#24 · 牛顿色散实验</span><span>光学篇</span></div>
        <div class="ch-title">三棱镜光的色散 <span class="ch-formula-badge">白光 = 复色光</span></div>
        <div class="pg-sec-title">一、色散现象与偏折规律</div>
        <ul class="pg-list">
          <li><b>实验结论：</b>太阳光（白光）不是单色光，而是由<b>红、橙、黄、绿、青、蓝、紫</b>七种色光混合而成的<b>复色光</b>。</li>
          <li><b>偏折程度口诀：</b>经过三棱镜两次折射后，<b>红光偏折最小（最靠上），紫光偏折最大（最靠底边）</b>！</li>
          <li><b>生活现象：</b>雨后天空出现的<b>彩虹</b>，就是太阳光经空气中大量小水珠折射色散形成的。</li>
        </ul>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 27 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 三棱镜色散</span><span>#24</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">高透玻璃三棱镜 · 7 色立体彩虹光束与暗室模式</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">旋转玻璃三棱镜改变入射角，开启暗室模式，近距离观察白光分解为 7 色连续光谱！</p>
        <div class="preview-card" data-open-3d="prism" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="三棱镜光的色散 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">实时斯涅尔折射计算 · 7 色光束偏折角对比 · 支持暗室模式</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>在白屏的七色光谱带中，红光和紫光哪一种光的偏折角度更大？</li>
            <li>如果用红色激光笔（单色光）照射三棱镜，光屏上还会出现七色彩虹吗？</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #24</span><span>第 28 页</span></div>
      `,
      quizzes: [
        { q: '1. 白光通过玻璃三棱镜发生色散后，哪种色光的偏折程度最大？', opts: ['红光', '绿光', '紫光'], ans: 2, exp: '玻璃对紫光的折射率最大，所以紫光偏折最大，红光偏折最小。' },
        { q: '2. 太阳光通过三棱镜色散实验说明了什么？', opts: ['白光是由多种色光混合而成的复色光', '三棱镜自己会发光', '光沿直线传播'], ans: 0, exp: '牛顿色散实验证明太阳光是由红橙黄绿青蓝紫等多种色光混合而成的。' },
        { q: '3. 雨后彩虹的形成主要是利用了光的什么现象？', opts: ['光的直线传播', '光的反射', '光的折射与色散'], ans: 2, exp: '彩虹是太阳光进入水滴折射、反射再折射产生的色散现象。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 5.4, 10.6], target: [0.3, 1.6, 0.2] },
        { id: 'top', label: '俯视色散角', pos: [0.2, 12.2, 0.6], target: [0.2, 1.4, 0.2] },
        { id: 'front', label: '光谱屏特写', pos: [-1.2, 2.8, 7.6], target: [2.4, 1.8, 0.4] },
        { id: 'side', label: '棱镜斜视', pos: [7.6, 4.4, 7.6], target: [0.4, 1.6, 0.2] }
      ]
    },

    // pageIdx 14: #28 眼睛与视力矫正
    {
      id: 'eye',
      type: 'experiment',
      tabLabel: '专题 14 眼睛与视力矫正',
      breadcrumb: '光学篇 · #28 近视眼与远视眼矫正原理',
      panelTitle: '眼睛与视力矫正 · 3 步探究',
      panelSub: '光学篇 · #28 · 3D 透明眼球剖面光路台',
      leftHtml: `
        <div class="pg-header"><span>#28 · 凸透镜生活应用</span><span>光学篇</span></div>
        <div class="ch-title">眼睛与视力矫正 <span class="ch-formula-badge">近凹 · 远凸</span></div>
        <div class="pg-sec-title">一、近视眼与远视眼成因及矫正</div>
        <ul class="pg-list">
          <li><b>正常眼睛：</b>晶状体相当于焦距可调的<b>凸透镜</b>，视网膜相当于<b>光屏</b>，成倒立、缩小的实像。</li>
          <li><b>近视眼（看远模糊）：</b>晶状体<b>太厚</b>（折光能力太强）或眼球前后径过长，像成在<b>视网膜前方</b> → 戴<b>凹透镜</b>（发散光线）矫正！</li>
          <li><b>远视眼（老花眼）：</b>晶状体<b>太薄</b>（折光能力太弱），像成在<b>视网膜后方</b> → 戴<b>凸透镜</b>（会聚光线）矫正！</li>
        </ul>
        <div class="formula-box">记忆口诀：近视前成戴凹镜，远视后成戴凸镜！</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 29 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 眼睛与视力矫正</span><span>#28</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">透明眼球 3D 剖面 · 晶状体形变与戴镜前后对比</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">切换正常眼、近视眼、远视眼，实时观察晶状体变厚/变薄以及戴上凹/凸透镜后焦点移回视网膜！</p>
        <div class="preview-card" data-open-3d="eye" style="background:#141d28;">
          <img src="./assets/modules/optics.jpg" alt="眼睛与视力矫正 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">一键切换近视/远视 · 试戴凹透镜与凸透镜 · 焦点变绿即清晰</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>选择「近视眼」并误戴「凸透镜」，焦点会更靠近视网膜还是更偏离？</li>
            <li>为什么青少年长时间近距离玩手机容易引发近视？（晶状体长期变厚难以放松）</li>
          </ol>
        </div>
        <div class="pg-footer"><span>光学篇 · #28</span><span>第 30 页</span></div>
      `,
      quizzes: [
        { q: '1. 近视眼看远处物体时，像成在视网膜的什么位置？应配戴什么镜片？', opts: ['视网膜前方，配戴凹透镜', '视网膜后方，配戴凸透镜', '视网膜前方，配戴凸透镜'], ans: 0, exp: '近视眼折光太强、像成在视网膜前，需用对光有发散作用的凹透镜把像推回视网膜。' },
        { q: '2. 人的眼球中，晶状体和角膜的共同作用相当于一个？', opts: ['平面镜', '凹透镜', '焦距可调的凸透镜'], ans: 2, exp: '眼球相当于照相机，晶状体相当于凸透镜，视网膜相当于底片/光屏。' },
        { q: '3. 远视眼（老花眼）应配戴哪种镜片进行矫正？', opts: ['凹透镜', '凸透镜', '平面玻璃'], ans: 1, exp: '远视眼折光能力偏弱、像成在视网膜后，需要凸透镜提前会聚光线。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.4, 4.6, 10.6], target: [0.6, 2.1, 0] },
        { id: 'front', label: '正面剖面', pos: [0.6, 2.2, 10.8], target: [0.6, 2.2, 0] },
        { id: 'retina', label: '视网膜特写', pos: [2.2, 3.0, 5.4], target: [2.5, 2.2, 0] },
        { id: 'top', label: '俯视光路', pos: [0.6, 11.4, 0.8], target: [0.6, 2.0, 0] }
      ]
    },

    // pageIdx 15: #39 四冲程内燃机
    {
      id: 'engine',
      type: 'experiment',
      tabLabel: '专题 15 四冲程内燃机',
      breadcrumb: '热学篇 · #39 四冲程汽油机 3D 剖面',
      panelTitle: '四冲程内燃机 · 3 步探究',
      panelSub: '热学篇 · #39 · 3D 透明发动机剖面台',
      leftHtml: `
        <div class="pg-header"><span>#39 · 热学核心机械</span><span>热学篇</span></div>
        <div class="ch-title">四冲程内燃机 <span class="ch-formula-badge">1周期 = 4冲程 = 2圈 = 1做功</span></div>
        <div class="pg-sec-title">一、四个冲程与能量转化</div>
        <ul class="pg-list">
          <li><b>1. 吸气冲程：</b>进气门开、排气门关，活塞<b>向下</b>，吸入汽油和空气混合物。</li>
          <li><b>2. 压缩冲程：</b>两气门全关，活塞<b>向上</b>，<b>机械能 → 内能</b>（温度升高）。</li>
          <li><b>3. 做功冲程：</b>两气门全关，<b>火花塞点火</b>，高温燃气推活塞<b>向下</b>，<b>内能 → 机械能</b>（唯一对外做功！）。</li>
          <li><b>4. 排气冲程：</b>进气门关、排气门开，活塞<b>向上</b>，排出废气。</li>
        </ul>
        <div class="formula-box">考试高频比例：4 冲程 : 曲轴 2 圈 : 对外做功 1 次</div>
        <div class="pg-footer"><span>初中物理 · 3D 立体实验手账</span><span>第 31 页</span></div>
      `,
      rightHtml: `
        <div class="pg-header"><span>3D 立体实验台 · 四冲程汽油机</span><span>#39</span></div>
        <div style="font-size:13.5px;font-weight:700;color:#1c2c3d;">透明 3D 气缸剖面 · 气门/活塞/连杆/曲轴联动</div>
        <p style="font-size:12px;color:#5e6d7e;margin-top:3px;">支持 0.25x 慢放与一键跳转任意冲程，亲眼看火花塞点火与燃烧室气体颜色实时变化！</p>
        <div class="preview-card" data-open-3d="engine" style="background:#141d28;">
          <img src="./assets/modules/thermal.jpg" alt="四冲程内燃机 3D 实景" style="width:100%;height:205px;object-fit:cover;display:block;filter:brightness(0.86);" />
          <div class="popup-cta">▲ 点击立起 3D 立体实验</div>
          <div class="preview-caption">透明气缸 · 进排气门开合 · 火花塞爆燃闪光 · 单步拆解四冲程</div>
        </div>
        <div class="think-box">
          <h4>💡 课堂互动思考题</h4>
          <ol>
            <li>除了做功冲程外，另外三个冲程（吸气、压缩、排气）是靠什么带动活塞运动的？（提示：飞轮的惯性！）</li>
            <li>某单缸四冲程汽油机飞轮转速为 1200 r/min，它每秒对外做功多少次？（提示：每秒转 20 圈 → 做功 10 次）</li>
          </ol>
        </div>
        <div class="pg-footer"><span>热学篇 · #39</span><span>第 32 页</span></div>
      `,
      quizzes: [
        { q: '1. 四冲程汽油机中，将“内能转化为机械能”的是哪个冲程？', opts: ['吸气冲程', '压缩冲程', '做功冲程'], ans: 2, exp: '做功冲程燃气燃烧膨胀推动活塞对外做功，将内能转化为机械能！' },
        { q: '2. 压缩冲程中，进气门和排气门的状态以及能量转化分别是？', opts: ['全关闭，机械能转化为内能', '进气门打开，内能转化为机械能', '排气门打开，无能量转化'], ans: 0, exp: '压缩冲程两气门均关闭，活塞上行压缩气体，机械能转化为内能。' },
        { q: '3. 单缸四冲程内燃机完成一个工作循环，曲轴转几圈、对外做功几次？', opts: ['转 1 圈，做功 1 次', '转 2 圈，做功 1 次', '转 4 圈，做功 2 次'], ans: 1, exp: '黄金口诀：一个工作循环 = 4 个冲程 = 曲轴转 2 圈 = 对外做功 1 次。' }
      ],
      presets: [
        { id: 'default', label: '默认视角', pos: [0.8, 5.2, 10.6], target: [0, 3.0, 0] },
        { id: 'front', label: '气缸正剖', pos: [0, 3.4, 10.4], target: [0, 3.2, 0] },
        { id: 'head', label: '气门火花塞', pos: [0, 4.8, 5.8], target: [0, 4.4, 0] },
        { id: 'side', label: '侧视飞轮', pos: [8.4, 4.4, 5.6], target: [0, 2.8, 0] }
      ]
    }
  ];

  window.BOOK_PAGES.push(...BATCH2_PAGES);
})();
