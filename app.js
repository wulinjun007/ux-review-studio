const $=id=>document.getElementById(id), {qs,plans,repos,demo}=DATA
const panel=$('panel'), inner=$('inside')
function modal(title,html){
 $('dt').textContent=title
 inner.innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
$('close').onclick=()=>panel.close()
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
function hideMenu(){$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded',false)}
document.querySelector('header').addEventListener('click',e=>{if(!e.target.closest('#menu'))hideMenu()})
const links=[...document.querySelectorAll('nav a')]
function syncNav(){
 let y=document.documentElement.scrollHeight-window.innerHeight-scrollY<3?Infinity:125
 let on=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<y).pop()
 links.forEach(a=>a.classList.toggle('on',a===on))
}
addEventListener('scroll',syncNav,{passive:true});syncNav()
function tabs(id,labels,selected,fn){
 const box=$(id)
 box.innerHTML=labels.map((x,i)=>'<button aria-pressed="'+(i===selected)+'" class="'+(i===selected?'sel':'')+'">'+x+'</button>').join('')
 ;[...box.children].forEach((b,i)=>b.onclick=()=>{
  for(let item of box.children){item.classList.toggle('sel',item===b);item.setAttribute('aria-pressed',item===b)}
  fn(i)
 })
}
function save(name,body){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',body],{type:'text/plain;charset=utf-8'}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
const examples=[
 ['背包筛选与装备比较','游戏 UX','58.0','初中级移动游戏岗位',[
 ['P10','把预期和实测结果分开','页面写着「效率提升 30%」，作者却从未测量。删除数字，把计划测试的任务和指标单列为「待验证」。'],
 ['P03','说清你做了哪一个决定','将「参与背包优化」改成分工表。标明哪些规则由策划制定，哪项交互取舍由你负责。'],
 ['P05–08','补齐失败后的返回路径','展示筛选无结果时如何清空条件，以及装备不可用时如何查看原因并返回列表。']]],
 ['车载音乐的中断与恢复','车载 HMI','专项','跨行业求职者',[
 ['P02','先写明谁在什么状态下使用','只展示停车场景，无法判断驾驶中能否操作。先把驾驶员和乘客分开，标出功能适用的车辆状态。'],
 ['P04','给任务画出中断分支','正在找歌时导航提示打断了操作。用三帧标出中断前的位置、提示期间的反馈和恢复后的播放状态。'],
 ['P06','区分桌面模拟与实车验证','把静态走查发现的疑问写清楚。没有实车验证时，注明屏幕位置和驾驶负荷仍待验证。']]]
]
function showCase(i){
 const [title,field,n,role,rows]=examples[i]
 $('example').innerHTML=`<div class="casegrid"><div class="score"><div class="tiny">虚构案例　/　${field}</div><h3>${title}</h3><div class="ring" style="--v:${i?100:58}%"><b>${n}</b>${i?'情境分析':'初诊 / 100'}</div>${i?'<a href="#library" id="carlink">查看车载参考资料 ›</a>':'<a href="sample.md" download>下载完整示范报告 ↓</a>'}</div>
 <div><small>${role}　·　修改顺序</small><h3 style="margin-top:8px">优先改这三处</h3>${rows.map(([num,t,p])=>`<div class="issue"><strong>${num}</strong><b>${t}</b><p>${p}</p></div>`).join('')}
 <button class="text" id="showmore">${i?'查看车载专项验收标准':'查看评分明细与复评变化'} ›</button></div></div>`
 $('showmore').onclick=()=>modal('虚构示范 · '+field,i?
 '<h3>车载音乐案例的验收标准</h3><p>请一位没听过你讲解的同伴看这份材料，检查他能否指出下面四件事。</p>'+industry[1].map(t=>'<div class="issue">'+t+'</div>').join('')+'<p>如果材料明确引导驾驶员在行驶中观看视频，先停止推荐该版本并重新限定场景。本检查无法提供车辆安全认证。</p>':
 '<h3>58.0 分的依据</h3><p>10 个维度，各含 4 项。每项按 0、0.5 或 1 分记录，维度平均值乘以权重。</p>'+bars(scores(demo))+'<p class="notice">假设复评为 67.5 分。个人贡献增加 3 分，交互状态增加 5.25 分，验证表达增加 1.25 分。</p><p>删除未验证的结果数字改善了表达可信度。游戏操作是否真的变快，仍需验证。此处演示另一份含复评的订单如何计算变化。</p><a download href="sample.md">完整评分底稿与问题卡 ↓</a>')
 if(i)$('carlink').onclick=()=>{$('search').value='';$('filters').children[2].click()}
}
tabs('caseTabs',['游戏 UX','车载 HMI'],0,showCase);showCase(0)
const tiers=['快检','局部诊断','单项目','双项目','两轮迭代']
function showPlan(i){
 const [name,scope,report,meet,time]=plans[i]
 $('offer').innerHTML=`<div><h3>${name.split(' ')[1]}</h3><p>${['先判断材料适不适合投这个岗位。','只解决一个片段的表达问题。','围绕一个主项目，安排两周的修改顺序。','比较两个项目，再确认第一轮修改是否有效。','分两轮检查重点案例，跟进 30 天的修改。'][i]}</p><button class="blue" id="apply">生成申请单</button></div><div>${[scope,report+(i<2?'。不含完整评分。':''),meet,time.replace('T0','确认开工')].map((v,k)=>`<div class="line"><b>${['材料范围','交付内容','沟通复评','交付时间'][k]}</b><span>${v.replaceAll('；','，')}</span></div>`).join('')}</div>`
 $('apply').onclick=()=>{
 modal('人工诊断申请单',`<h3>${name}</h3><p>仅生成本地文件，尚未提交预约。请勿填写机密项目资料。</p><form id="form"><label>目标方向<select name="方向"><option>初中级游戏 UX</option><option>高级游戏 UX</option><option>转车载 HMI</option></select></label><label>目标岗位<input name="岗位" required maxlength="70" placeholder="例如，系统交互设计师"></label><label>现有材料<input name="材料" required maxlength="100" placeholder="例如，1 个项目，12 页 PDF"></label><label>最想解决的问题<textarea name="问题" required maxlength="400" placeholder="哪一页最难讲清楚？"></textarea></label><button class="blue">下载申请单</button>　<a href="T01.md" download>完整问卷 ↓</a><p id="saved" role="status"></p></form>`)
 $('form').onsubmit=e=>{e.preventDefault();save('作品集诊断申请单.txt',[name,...Array.from(new FormData(e.target),([k,v])=>k+'　'+v),scope,report,meet,time.replace('T0','开工'),'仅供沟通。具体报价、档期、材料授权和退款规则以双方书面确认为准。'].join('\n\n'));$('saved').textContent='已生成本地申请单，未向任何人发送。'}
 }
}
tabs('tiers',tiers.map((t,i)=>'<b>¥'+plans[i][0].split('元')[0]+'</b>'+t),2,showPlan);showPlan(2)
const resources=[
 [1,'Microsoft Xbox','游戏界面的焦点','用手柄打开弹窗，再关掉它。标记焦点落点、轮廓和返回位置。','https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/113'],
 [2,'Google · Android for Cars','驾驶中的任务取舍','选一个车载任务，写下驾驶中可用的操作，以及被中断后如何继续。','https://developer.android.com/design/ui/cars/guides/foundations/design-principles'],
 [3,'Nielsen Norman Group','如何讲述 UX 项目','重读项目首屏，标出用户问题、个人职责、被放弃的方案和实际结果。','https://www.nngroup.com/articles/ux-design-portfolios/'],
 [1,'GitHub · Unity','运行时游戏界面','对照早期 Unity Royale 示例，解释卡片布局和缩放规则怎样交给开发。','https://github.com/Unity-Technologies/UIToolkitUnityRoyaleRuntimeDemo'],
 [2,'GitHub · Android','车载应用示例','对照导航、停车和充电应用样例，标出页面由哪个系统或设备承载。','https://github.com/android/car-samples'],
 [3,'GitHub · Penpot','可交互的设计证据','把一条关键任务做成可点击的原型，提供入口、完成条件和复核说明。','https://github.com/penpot/penpot'],
 [1,'GitHub · Godot','游戏原型示例集','选一个可以运行的小场景，记录玩家输入、系统状态和画面反馈。','https://github.com/godotengine/godot-demo-projects'],
 [1,'GitHub · Microsoft','Xbox 开发示例','从目标平台的样例中选取一个实现限制，解释它如何影响你的交互取舍。','https://github.com/microsoft/Xbox-GDK-Samples'],
 [2,'Google · Android for Cars','行驶和停车场景','给项目写一页功能适用范围，区分驾驶员、乘客以及停车时的体验。','https://developer.android.com/design/ui/cars'],
 [3,'W3C · WCAG 2.2','可见的键盘焦点','只用键盘浏览你的作品集。检查当前链接或按钮的位置能否被识别。','https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html'],
 [3,'GitHub · UI/UX Learning Guide','按经验选择练习','对照三个学习阶段，选出目前主项目最缺的一项能力，为它补一页证据。','https://github.com/hendurhance/ui-ux'],
 [1,'Microsoft Xbox','游戏界面导航','从子菜单往回走，核查方向键顺序、返回入口和一致的按键提示。','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112']
]
const filters=['全部','游戏 UX','车载 HMI','作品集','GitHub']
let filter=0
function renderList(){
 const term=$('search').value.trim().toLowerCase()
 const matches=resources.filter(([f,a,b,c,url])=>(!filter||f===filter||filter===4&&url.includes('github.com'))&&[filters[f],a,b,c,url].join(' ').toLowerCase().includes(term))
 $('list').innerHTML=matches.length?'<div class="grid">'+matches.map(([f,a,b,c,url])=>`<a class="tile" href="${url}" target="_blank" rel="noopener"><small>${a}</small><b>${b}</b><p>${c}</p><span>查看原文 ↗</span></a>`).join('')+'</div>':'<div class="empty">当前分类没有匹配结果。<button id="clearsearch" class="text">清除筛选</button></div>'
 if(!matches.length)$('clearsearch').onclick=()=>{$('search').value='';$('filters').firstChild.click()}
}
tabs('filters',filters,0,i=>{filter=i;renderList()});$('search').oninput=renderList;renderList()
$('repos').innerHTML=repos.map(([name,stars,txt],i)=>`<a target="_blank" rel="noopener" href="https://github.com/${name}"><b>${i+1}　${name}</b><span>★ ${stars.toLocaleString('en-US')}</span><span>${txt}</span></a>`).join('')
const industry=[
 ['说明任务在玩法循环中的位置、使用时机和玩家熟练度','展示目标平台的输入、焦点或触控反馈，以及返回路径','解释资源限制、任务条件或系统状态怎样改变操作','说明易误操作、可读性或无障碍风险及相应取舍'],
 ['区分驾驶与停车、驾驶员与乘客，写清屏幕和任务限制','说明注意力负担，指出哪些高负担操作应延后或禁用','解释触控、语音或实体操作的分工，画出中断与恢复反馈','写清显示环境、系统约束、验证条件和消息优先级']]
const tracks=['初中级游戏 UX','高级游戏 UX','转车载 HMI']
const tips=['把岗位描述中的三项要求逐一连到作品页，换一位读者检查能否找到。','补一张任务背景页，写明谁在什么限制下遇到了什么阻碍。','列出本人、协作者和既有成果。让读者能指出一个由你负责的决定。','为一条观察写出来源、局限和对应决策，标出尚无证据的推测。','画出从入口到完成的流程，补一个失败状态及返回可操作状态的路径。','并列两种方案的代价，写明选择理由、协作对象与最终落地状态。','对照原目标核查验证记录。删除无依据的结果数字，单列未来计划。','补一张输入和反馈对照图，让读者能按目标设备复述操作。','按实际投递尺寸阅读，修复看不清的标注和仅依赖颜色的提示。','请同伴只读摘要，再复述问题、你的职责、关键取舍和验证状态。']
const answers=['未展示','部分展示','充分展示']
let track=0,step=0,state,blocked=false
const blank=()=>({items:Array.from({length:10},()=>Array(4).fill(null)),checks:[null,null]})
const key=()=> 'uxreview-v1-'+track
function load(){
 state=blank()
 try{let d=JSON.parse(localStorage.getItem(key()))
 if(d?.items?.length===10&&d.items.every(a=>a.length===4&&a.every(v=>[null,0,.5,1].includes(v)))&&d.checks?.length===2)state=d}catch{blocked=true}
}
function persist(){try{localStorage.setItem(key(),JSON.stringify(state));localStorage.setItem('uxreview-track',track)}catch{blocked=true}}
const count=()=>state.items.flat().filter(v=>v!==null).length
function formStart(){
 load()
 modal('单项目自测',`<h3>你准备投什么岗位？</h3><p>打开一份作品集，对照页面回答 40 个问题。只评当前项目及入口页。无需上传文件。</p><label>岗位方向<select id="track">${tracks.map((n,i)=>'<option value="'+i+'" '+(track===i?'selected':'')+'>'+n+'</option>').join('')}</select></label>
 <p class="notice">${['重点核对你独立负责的任务、具体决策和异常流程。','重点核对你推动的跨团队决策、系统影响和证据范围。','请用实际车载项目或注明为练习的座舱案例。只有游戏作品时，请先选择游戏方向。'][track]}</p>
 <p class="muted">${blocked?'浏览器未提供本地存储，关闭页面可能丢失进度。':'按方向自动保存在本机。'} 已答 ${count()} / 40</p>
 <div class="split"><button class="blue" id="begin">${count()===40?'查看结果或补充核查':count()?'继续自测':'开始自测'}</button>${count()?'<button class="text" id="reset">清除此方向进度</button>':''}</div>
 <details><summary>如何判断证据是否充分？</summary>有具体页码、角色与依据，读者能独立理解，选「充分展示」。只有部分说明，选「部分展示」。未体现或看不清，选「未展示」。每维得分等于四项平均值乘权重。</details>`)
 $('track').onchange=e=>{track=Number(e.target.value);formStart()}
 if($('reset'))$('reset').onclick=()=>{if(confirm('清除当前方向的所有答案？')){state=blank();persist();formStart()}}
 $('begin').onclick=()=>{persist();let n=state.items.findIndex(a=>a.includes(null));if(n>=0)questions(n);else if(state.checks.includes(null))checks();else result()}
}
document.querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{
 try{track=Math.min(2,Math.max(0,parseInt(localStorage.getItem('uxreview-track'))||0))}catch{}
 formStart()
})
function getQs(i){
 if(i===7)return industry[track===2?1:0]
 const q=qs[i][2].slice()
 if(track===1){
 if(i===2)q[2]='展示跨职能关键决策的责任边界与自己推动的结果'
 if(i===5)q[1]='解释多方约束下的优先级、系统影响与放弃的收益'
 if(i===6)q[2]='证据能支持系统层面的影响，个人贡献与其他因素分开'
 }
 if(i===6)q[1]='有实际验证记录，说明任务、对象与方法'
 return q
}
function questions(i){
 step=i
 modal(tracks[track]+'　·　'+(i+1)+' / 10',`<div class="split"><h3>${qs[i][0]}</h3><span>${qs[i][1]} 分</span></div><progress id="progress" max="40" value="${count()}" aria-label="已答题目"></progress>
 <div class="muted">${i===6?'只说明尚未验证或只列未来计划时，相应验证方法和迭代项最多选「部分展示」。':'只按页面上的内容作答。未展示的能力可以在修改时补充证据。'}</div>
 ${getQs(i).map((t,j)=>`<div class="question"><div id="prompt${j}">${j+1}. ${t}</div><div id="q${j}" class="tabs" role="group" aria-labelledby="prompt${j}"></div></div>`).join('')}
 <div id="warn" class="error" role="alert"></div><div class="bottom split"><button id="prev">${i?'上一项':'选方向'}</button><small id="counter">${count()} / 40</small><button class="blue" id="next">${i===9?'最后核查':'下一项'}</button></div>`)
 state.items[i].forEach((v,j)=>tabs('q'+j,answers,v===null?-1:2*v,k=>{
  state.items[i][j]=k/2;persist();$('counter').textContent=count()+' / 40';$('progress').value=count();$('warn').textContent=''
 }))
 $('prev').onclick=()=>i?questions(i-1):formStart()
 $('next').onclick=()=>{
 let m=state.items[i].indexOf(null)
 if(m>=0){$('warn').textContent='请完成本页第 '+(m+1)+' 题。';$('q'+m).firstChild.focus();return}
 i<9?questions(i+1):checks()
 }
}
const risks=()=>['材料来源、公开权限、个人归属或成果数据是否存在疑点？',track===2?'方案是否明确要求驾驶员在行驶中观看视频、长篇阅读等高负担操作？':'是否把尚未完成的测试、未上线的功能或预期收益当成了真实结果？']
function checks(){
 modal('提交前核查',`<h3>有需要先确认的内容吗？</h3><p>这两项单独判断，分数不能抵消风险。</p>${risks().map((t,j)=>`<div class="question"><b id="label${j}">${t}</b><div role="group" aria-labelledby="label${j}" class="tabs" id="check${j}"></div></div>`).join('')}<div id="warn" class="error" role="alert"></div><div class="bottom split"><button id="prev">上一项</button><button class="blue" id="finish">生成自测报告</button></div>`)
 state.checks.forEach((v,j)=>tabs('check'+j,['没有','不确定','有'],v,k=>{state.checks[j]=k;persist();$('warn').textContent=''}))
 $('prev').onclick=()=>questions(9)
 $('finish').onclick=()=>state.checks.includes(null)?$('warn').textContent='请先完成两项核查。':result()
}
const scores=items=>items.map((a,i)=>qs[i][1]*a.reduce((s,x)=>s+x,0)/4)
const bars=values=>values.map((v,i)=>`<div class="row"><span>${qs[i][0]}</span><meter aria-label="${qs[i][0]}" min="0" max="${qs[i][1]}" value="${v}"></meter><small>${v} / ${qs[i][1]}</small></div>`).join('')
function result(){
 const points=scores(state.items),total=points.reduce((s,v)=>s+v,0),score=total.toFixed(1)
 const gates=[2,4,7,...track===1?[5,6]:[]].filter(i=>points[i]<qs[i][1]/2)
 if(track===2&&state.items[7].slice(0,2).some(v=>v!==1)&&!gates.includes(7))gates.push(7)
 const warnings=risks().flatMap((t,j)=>state.checks[j]?[t+'　'+(state.checks[j]===1?'待核实':'有风险')+'。'+(j===0?'核查授权、归属和原始记录，移除无权披露的材料。':track===2?'重新限定为停车或合适的乘客场景，并请专业人员核查。':'将预期改标为计划，撤下无依据的成果主张。')]:[])
 const advice=warnings.length?'暂停投递，先核查风险。':gates.length?'先补齐岗位关键证据。':total>=85?'材料表达较充分，可小批量试投。':total>=70?'优先修复关键缺口，再小批量试投。':total>=55?'先把主项目的证据补完整。':'建议补做关键方案或重新选择主项目。'
 const todo=points.map((v,i)=>i).filter(i=>points[i]<qs[i][1]).sort((a,b)=>Number(gates.includes(b))-Number(gates.includes(a))||qs[b][1]-points[b]-(qs[a][1]-points[a])).slice(0,3)
 const actions=todo.map((i,k)=>{let a=state.items[i],j=a.indexOf(Math.min(...a))
 return ['第 1–3 天','第 4–8 天','第 9–14 天'][k]+'　'+qs[i][0]+'\n重点检查「'+getQs(i)[j]+'」。'+(i===7&&track===2?'用行驶、停车两种状态标出可用操作及任务恢复条件。':tips[i])})
 if(!actions.length)actions.push('请一名未参与项目的读者独立复述设计决策与个人职责，记录误读点。')
 const tasks=warnings.concat(actions)
 modal(tracks[track]+' · 自测报告',`<h3>${score} / 100</h3><p>${advice} 此分数仅评价所选项目的表达。</p>
 <div class="split"><button class="blue" id="download">下载报告与计划</button><button class="text" id="edit">回看答案</button><button class="text" id="back">管理进度</button></div>
 <div class="notice">${warnings.length?'先处理核查项，再安排修改。':''}修改顺序按岗位关键项和失分量排列，建议在两周内完成。</div>
 ${tasks.map(t=>'<div class="issue">'+t.replace('\n','<br>')+'</div>').join('')}${bars(points)}<p class="muted">依据 V1.0 自评规则计算。最终建议需结合目标岗位及真实材料核对。</p>`)
 $('download').onclick=()=>save('UX-Review-自测与修改计划.txt',[tracks[track]+' · 单项目自测 V1.0',score+' / 100　'+advice,'依据个人作答，不能预测录用。',...tasks,...points.map((v,i)=>qs[i][0]+'　'+v+' / '+qs[i][1]+'\n'+getQs(i).map((t,j)=>answers[2*state.items[i][j]]+'　'+t).join('\n'))].join('\n\n'))
 $('edit').onclick=()=>questions(0);$('back').onclick=formStart
}
