import {byId} from './catalog.js?v=algebra-20261103';

// Editorial clues point only to existing map nodes. They are suggestions, not diagnoses.
const clues=[
 ['a5-prime',/质数|素数|合数|质因数/,'根据因数个数辨认质数与合数',14],
 ['a5-gcf',/最大公因数|公因数|最多分(?:成|几)|最多.{0,6}(?:组|袋)/,'用共同因数处理整齐分组问题',14],
 ['a5-lcm',/最小公倍数|公倍数|再次同时|至少多少.{0,3}(?:个|次)/,'用共同倍数处理周期相遇问题',14],
 ['a6-distributive',/分配律|乘法分配|简便计算.*(?:乘|×)/,'观察共同因数并用乘法分配律等值变换',13],
 ['a6-add-laws',/加法交换律|加法结合律/,'用加法运算律调整计算顺序',13],
 ['a6-multiply-laws',/乘法交换律|乘法结合律/,'用乘法运算律调整计算顺序',13],
 ['a8-model',/列方程|设.+[xX]|用方程解/,'先找等量关系，再列方程求解并检验',14],
 ['a8-equality',/等式的性质|等式两边/,'保持等式两边进行相同操作',13],
 ['a9-scale',/比例尺|图上距离|实际距离/,'统一单位并理解图上距离与实际距离的比',15],
 ['a9-allocation',/按.{0,8}(?:比|:|：).{0,8}分配|按比例分配/,'先求总份数，再按比的份数分配',14],
 ['a9-direct',/正比例|成比例|比值一定/,'检查两个相关量的对应比值是否不变',13],
 ['a9-proportion',/比例的基本性质|解比例|组成比例/,'判断两个比是否相等并使用比例基本性质',13],
 ['d-compare',/小数.*(?:比较|大小)|0[.．]9.*0[.．]12|0[.．]12.*0[.．]9/,'按相同数位比较小数，而不是比较整数形式的数字',14],
 ['d-property',/小数.*(?:末尾|性质)|0[.．]5.*0[.．]50/,'用计数单位解释小数末尾0不改变大小',18],
 ['d-shift',/小数点.*(?:移动|左移|右移)|小数.*(?:扩大|缩小)/,'用数位变化解释乘除10的幂',14],
 ['d-addsub',/小数.*(?:加法|减法|加减)|小数点对齐/,'相同计数单位对齐后进行小数加减',14],
 ['d-divide-decimal',/除数.*小数|小数.*除法/,'先检查除数，并解释被除数与除数同时扩大时商不变',14],
 ['d-approx',/保留.*(?:小数|位)|小数.*近似|四舍五入/,'按指定精度取近似数并处理进位',14],
 ['d-place',/十分位|百分位|千分位/,'辨认小数数位与计数单位',14],
 ['n-place',/数位|十进制|占位|百位|十位/,'需要区分数字所在数位及其表示的数量',12],
 ['n-column-add',/进位|退位|借一|加减竖式/,'用十进制解释进退位过程',12],
 ['n-order',/运算顺序|先算|混合运算|括号/,'需要理解运算顺序与括号',12],
 ['n-estimate',/估算|估计结果/,'先判断结果范围，再精算检验',12],
 ['n-divide',/余数|装满几|至少几袋/,'区分商、余数与实际需要',12],
 ['q-closed-interval',/(?=.*(?:围一圈|一周|四周|封闭|环形|圆形|四个角))(?=.*(?:木桩|栽树|植树|路灯|间隔|每隔))/,'封闭一圈要分清间隔数与点数，并检查角点条件',15],
 ['q-open-interval',/(?=.*(?:两端|一端|两头|一头|直线|一侧))(?=.*(?:每隔|间隔|植树|栽树|木桩|路灯))/,'不封闭的路线要先确认两端是否放物体',13],
 ['q-interval',/间隔数|点数|(?:每隔|间隔).{0,8}(?:米|厘米).{0,10}(?:栽|放|种|标|灯|桩)/,'把路线分成等长间隔，再判断点数',8],
 ['q-two-step',/先.+(?:再|然后|又)|(?:每|各).+(?:吃了|用掉|送给|剩下|还剩)|(?:买了|共有).+(?:吃了|用掉|送给|剩下|还剩)/,'需要先求一个量，再处理后面的变化',12],
 ['p-change',/找零|应找|还剩多少(?:元|钱)|预算|够不够(?:买|付)|付了.+(?:元|钱)/,'题目涉及付款、找零或预算',12],
 ['q-price-inverse',/(?:共|一共|总共|花了|用了|付了).{0,12}元.{0,18}(?:每|几)(?:本|支|个|件|袋)|(?:单价|每(?:本|支|个|件|袋)).{0,12}(?:多少元|多少钱)/,'已知总价，可能需要反求单价或数量',12],
 ['q-price',/单价|总价|每(?:本|支|个|件|袋|根|棵|盏|盆|千克).{0,8}(?:元|钱)|(?:元|钱)\/\s*(?:本|支|个|件|袋)/,'购物题中要辨认单价、数量和总价',10],
 ['q-travel',/路程|行驶|行走|骑行|每小时|每分钟|千米\/时|米\/秒|速度.+时间|时间.+速度/,'要区分速度、路程和时间',11],
 ['q-speed',/每秒|每分钟|每小时|速度|匀速/,'出现单位时间内走过的路程',7],
 ['q-missing',/比.+(?:多|少).+(?:有多少|是多少|几(?:个|张|本|米))|(?:多|少).+比.+(?:有多少|是多少)/,'已知相差的量，要确定比较的基准',10],
 ['q-difference',/比.+(?:多|少).+(?:多少|几)|相差多少|多几|少几/,'比较两个数量相差多少',10],
 ['q-times-base',/(?:是.+的|比.+多).{0,5}倍.+(?:多少|几)|(?:几倍|倍).+(?:一份|原来|每份)/,'要从倍数关系反求其中一个量',9],
 ['q-times',/几倍|倍数|是.+的.{0,3}倍/,'要先确定哪个量是“一份”',8],
 ['q-groups',/每(?:袋|盒|箱|盘|组|人|排|行|份|本|支|个).{0,12}(?:个|只|枚|颗|支|本|张)|(?:每份|每组).+(?:相同|一样)|(?:几组|几份).+(?:相同|一样)/,'出现相同的每份量和份数',8],
 ['q-totalparts',/平均分成|平均装|每份(?:多少|几个)|每(?:袋|盒|组).+(?:装|有).+(?:几|多少)|(?:几袋|几盒|几组|几份).+(?:一共|共有)/,'要分清每份量、份数和总量',7],
 ['q-remain',/还剩|剩下|用掉|吃掉|拿走|卖出|送出/,'从原有数量中去掉一部分',7],
 ['q-combine',/一共多少|共有多少|合起来|总共(?:有)?多少/,'把几部分合起来求总量',5],
 ['q-equation',/方程|未知数|设.+为.?[xX]|[xX]\s*[+\-×*÷/]\s*\d/,'可用等量关系表达未知量',10],
 ['q-table',/表格|列表|列表整理|数量.+变化/,'可以用表格整理两个变化的量',7],
 ['equal',/平均分(?:成|给|配)|平分|每份一样多/,'要把整体平均分成同样多的几份',10],
 ['s-mean-use',/平均(?:数|分|成绩|身高|体重).+(?:比较|高于|低于|超过)/,'用平均数比较多组数据',10],
 ['s-mean',/平均数|平均成绩|平均得分|平均(?:每|每天|每人)|人均/,'需要理解平均数的代表意义',8],
 ['s-percent-compare',/百分比|百分率|占比|增长率|%|％/,'需要读懂百分比所表示的比例',9],
 ['s-chart',/统计图|条形图|折线图|统计表/,'需要读取或制作统计图表',9],
 ['s-likelihood',/可能性(?:大|小)|概率|更可能|抽到.+可能/,'比较随机结果发生的可能性',10],
 ['g-box-volume',/(?:长方体|正方体).{0,30}(?:体积|立方)|(?:体积|立方).{0,30}(?:长方体|正方体)|长.?宽.?高.+体积/,'涉及长方体或正方体体积',11],
 ['g-irregular-volume',/不规则.+体积|水位上升|排水法/,'可用排水等方法测量不规则物体体积',11],
 ['g-volume-unit',/体积单位|立方(?:米|分米|厘米)|毫升|升.+容积/,'需要辨认体积或容积单位',8],
 ['g-rect-area',/(?:长方形|正方形).{0,30}(?:面积|平方米|平方厘米)|(?:面积|平方米|平方厘米).{0,30}(?:长方形|正方形)|长.?宽.+面积/,'计算长方形或正方形面积',11],
 ['g-composed-area',/(?:三角形|平行四边形|梯形).{0,30}(?:面积|平方米|平方厘米)|(?:面积|平方米|平方厘米).{0,30}(?:三角形|平行四边形|梯形)/,'计算其他平面图形的面积',10],
 ['g-circle-length',/圆的周长|直径.+周长|半径.+周长/,'涉及圆的周长',11],
 ['g-perimeter',/周长|围一圈|围栏|边长.+一圈/,'求图形一周的长度',9],
 ['g-area-unit',/面积|平方米|平方厘米|平方分米/,'需要理解面积和面积单位',6],
 ['g-route',/路线|从.+到.+怎么走|向东.+向北/,'需要描述方向和路线',8],
 ['p-clock',/经过(?:了)?多长时间|几时几分|几点.+几点|时间间隔/,'需要计算或辨认时间间隔',9],
 ['p-measure',/单位换算|换算成|多少厘米|多少米|多少千克|多少克/,'需要测量或换算单位',7],
 ['p-negative',/零下|负数|海拔.+以下|亏损/,'用负数表示相反意义的量',9],
 ['whole-problem',/已知.+(?:几分之几|\d+\/\d+).+(?:求|原来|总共|一共)|(?:几分之几|\d+\/\d+).+(?:是|占).+(?:多少|\d+).+(?:总|全|原)/,'已知部分与比例，可能要反求整体',10],
 ['part-problem',/(?:几分之几|\d+\/\d+).+(?:是多少|有多少|占多少)|(?:求|算).+(?:几分之几|\d+\/\d+)/,'求一个量的几分之几',9],
 ['add',/异分母|不同分母|\d+\s*\/\s*\d+\s*[+＋\-－]\s*\d+\s*\/\s*\d+/,'可能涉及异分母分数加减',9],
 ['simple-add',/同分母|分数.+(?:相加|相减|加法|减法)/,'可能涉及分数加减',7],
 ['multiply',/分数乘分数|\d+\s*\/\s*\d+\s*[×*]\s*\d+\s*\/\s*\d+/,'可能涉及分数乘分数',10],
 ['divide',/分数除法|\d+\s*\/\s*\d+\s*[÷/]\s*\d+\s*\/\s*\d+/,'可能涉及分数除法',10],
 ['common',/通分|异分母.+比较/,'需要转成可比较的分数形式',9],
 ['simplify',/约分|最简分数/,'需要把分数化为最简形式',9],
 ['decimal',/小数.+分数|分数.+小数/,'涉及分数与小数的联系',8],
];

function matchClues(input){
 const question=String(input||'').normalize('NFKC').replace(/\s+/g,' ').trim().slice(0,1000);
 if(question.length<4)return [];
 const scores=new Map();
 for(const [id,pattern,reason,weight] of clues){
  if(!pattern.test(question)||!byId.has(id))continue;
  const item=scores.get(id)||{id,score:0,reasons:[]};
  item.score+=weight;item.reasons.push(reason);scores.set(id,item);
 }
 for(const topic of byId.values()){
  if(topic.name.length<3||!question.includes(topic.name))continue;
  const item=scores.get(topic.id)||{id:topic.id,score:0,reasons:[]};
  item.score+=9;item.reasons.unshift(`题目提到了“${topic.name}”`);scores.set(topic.id,item);
 }
 if(!scores.size)return [];
 // A compound "equal groups, then remove" problem should surface the whole route.
 if(scores.has('q-groups')&&scores.has('q-remain')&&scores.has('q-two-step'))scores.get('q-two-step').score+=8;
 if(scores.has('q-price')&&scores.has('q-groups'))scores.get('q-groups').score-=4;
 if(scores.has('q-price-inverse')&&scores.has('q-price'))scores.get('q-price-inverse').score+=4;
 return [...scores.values()].filter(item=>item.score>=5).sort((a,b)=>b.score-a.score).slice(0,3).map(item=>({id:item.id,name:byId.get(item.id).name,reason:item.reasons[0],prereqs:byId.get(item.id).prereqs.slice(0,3)}));
}


const couponPattern=/满\s*\d+(?:\.\d+)?\s*元?\s*(?:减|立减|优惠)\s*\d/;
function normalized(input){return String(input||'').normalize('NFKC').replace(/\s+/g,' ').trim().slice(0,1000);}
const couponSteps=[
 {id:'q-read',title:'提取有效信息',task:'找出单价、购买数量、各张券的使用条件，以及限领、限用或叠加规则。包装内的册数不一定是购买套数。',ask:'每个数字分别表示什么？哪些数字用来求总价？还有什么限制？'},
 {id:'q-price',title:'先求优惠前总价',task:'按题目中的计价单位，用单价乘购买数量；先不要减优惠。',ask:'这个价格是一册、一套还是一件的价格？乘出来的金额表示什么？'},
 {id:'q-condition',title:'判断哪些优惠能用',task:'将优惠前总价与每张券的门槛比较。恰好达到“满”的金额也算满足；再核对其他限制。',ask:'“满”和“减”各是什么意思？哪些券达到门槛？能否一起用？'},
 {id:'q-compare-plans',title:'比较可行的优惠方案',task:'在符合使用条件的方案中比较实际支付。相同购买总额且只选一张满减券时，减得越多越省钱；不能默认多张叠加。',ask:'你为什么选这张？其他方案实际付多少？有没有不符合条件的方案？'},
 {id:'q-discount',title:'算实付，再解释与检查',task:'用原价减去允许使用的优惠，得到实际支付。分步说清每个金额的含义，再检查有没有漏条件。',ask:'原价、优惠、实付分别是多少？实付加优惠能回到原价吗？',related:['q-two-step','q-check']}
];
const meetingPattern=/(?:相向|相对而行)/;
const meetingSteps=[
 {id:'q-read',title:'读懂方向与出发条件',task:'找出初始间距、两车速度，确认同时出发、沿同一路线相向匀速行驶且不停留；先统一单位。',ask:'两车是同时出发吗？向哪里开？每个数字表示什么？'},
 {id:'q-speed',title:'理解每辆车的速度',task:'把每小时行驶的距离与总路程区分开。',ask:'每小时40千米表示什么？另一辆车1小时走多远？'},
 {id:'q-facing',title:'画出相向与相遇',task:'画线段和两个相对的箭头。相遇时两车所行路程之和等于最初间距。',ask:'相遇地点一定是中点吗？两车行驶时间为什么相同？'},
 {id:'q-speed-sum',title:'求每小时缩短的间距',task:'两车从两端共同接近，用速度之和表示每小时减少的间距。',ask:'1小时后间距减少多少？为什么要把两个速度相加？'},
 {id:'q-meeting-time',title:'用初始间距求相遇时间',task:'满足同时相向匀速且不停留的条件时，用初始间距除以速度和；综合算式先用括号求和。',ask:'先算的中间量是什么？除出来的数为什么表示小时？',related:['q-travel','division','q-two-step']},
 {id:'q-check',title:'把时间代回题目检验',task:'分别用各车速度乘相遇时间，再把两段路程相加，检查是否等于初始间距。',ask:'两车各走多少？合起来是否刚好走完最初的间距？',related:['q-meeting-time']}
];
function meetingAnalysis(text){
 const simultaneous=/同时|同一时刻/.test(text)&&!/(?:不同时|不是同时)/.test(text);
 const unusual=/先出发|后出发|晚出发|提前|停留|休息|变速|加速|减速|不同时|不是同时/.test(text);
 return {kind:'meeting',notice:'这是相向运动的学习路径，不代表孩子每个环节都有薄弱点。先听孩子解释，再选择要补的基础。',missing:unusual?'题目包含出发时间差、停留或速度变化等条件，不能直接套用同时匀速相遇公式。':simultaneous?'':'请确认是否同时出发；还需确认沿同一路线匀速行驶且途中不停留，条件不足时不能直接确定相遇时间。',steps:meetingSteps.map(step=>({...step,name:byId.get(step.id).name,related:step.related||[]}))};
}
export function analyzeQuestion(input){
 const text=normalized(input);
 if(meetingPattern.test(text)&&/相遇/.test(text))return meetingAnalysis(text);
 if(couponPattern.test(text)){
  const hasLimit=/限(?:领|用)|只能.{0,5}(?:一|1)张|不可叠加|不能叠加|不(?:可|能)同时|可叠加|可以叠加|能否叠加/.test(text);
  return {kind:'coupon',notice:'这是根据题目线索整理的解题路径，不代表孩子每一步都有薄弱点。先听孩子解释，再选择需要查看的知识。',missing:hasLimit?'':'请核对图片是否完整识别了优惠券的限领、限用或叠加条件；条件不清时不能直接确定最优方案。',steps:couponSteps.map(step=>({...step,name:byId.get(step.id).name,related:step.related||[]}))};
 }
 const matches=matchClues(text);
 return {kind:'clues',notice:'以下是根据题目线索找到的学习环节，尚未保证覆盖完整解题过程；不代表孩子在这些方面存在薄弱点。',missing:'',steps:matches.map(match=>({id:match.id,name:match.name,title:match.name,task:match.reason,ask:byId.get(match.id).question,examplePrompt:true,related:match.prereqs}))};
}
export function matchQuestion(input){
 const text=normalized(input);
 if(meetingPattern.test(text)&&/相遇/.test(text))return meetingSteps.map(step=>({id:step.id,name:byId.get(step.id).name,reason:step.task,prereqs:byId.get(step.id).prereqs}));
 if(!couponPattern.test(text))return matchClues(text);
 return couponSteps.map(step=>({id:step.id,name:byId.get(step.id).name,reason:step.task,prereqs:byId.get(step.id).prereqs}));
}
