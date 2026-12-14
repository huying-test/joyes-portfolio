const routes={
 menuPlay:{file:'导航规范2.png',label:'公众号 / 玩转 iReader',alt:'掌阅公众号玩转 iReader 菜单展开，含玩机社区、产品合集、书单推荐',topic:'tutorial'},
 menuShop:{file:'导航规范1.png',label:'公众号 / 官方商城',alt:'掌阅公众号官方商城菜单，含官方商城、积分商城、掌阅书城和合伙人入口',topic:'points'},
 menuService:{file:'导航规范3.png',label:'公众号 / 服务中心',alt:'掌阅公众号服务中心菜单，含售后、绑定、在线客服和联系方式',topic:''},
 community:{file:'玩机社区.png',label:'玩转 iReader / 玩机社区',alt:'iReader 玩机社区，含速成指南、阅读本、笔记本、SmartOS2.0 和积分商城',topic:'community'},
 points:{file:'积分玩法.png',label:'积分权益 / 积分玩法',alt:'积分玩法页面，含积分商城、积分抽奖、推荐有礼与阅读有赏',topic:'points'},
 mall:{file:'积分商城.png',label:'积分权益 / 积分商城',alt:'积分商城中的阅读器保护套与收纳配件',topic:'points'},
 products:{file:'产品介绍.png',label:'玩转 iReader / 一图看懂机型',alt:'一图看懂 iReader 机型的产品内容合集',topic:'tutorial'},
 books:{file:'书单推荐.png',label:'玩转 iReader / 书单推荐',alt:'公众号书单推荐内容合集',topic:'tutorial'},
 tips:{file:'大家都在看.png',label:'教程内容 / 玩机技巧',alt:'玩机技巧内容合集，含使用技巧与入门指南',topic:'tutorial'},
 updates:{file:'系统升级更新.png',label:'玩转 iReader / 系统更新升级',alt:'系统更新升级内容合集',topic:'tutorial'},
 shop:{file:'官方商城.png',label:'官方商城 / 产品列表',alt:'掌阅 iReader 官方商城阅读器产品列表',topic:''},
 bookstore:{file:'掌阅书城.png',label:'官方商城 / 掌阅书城',alt:'掌阅书城书籍分类与推荐',topic:''},
 partner:{file:'iReader合伙人.png',label:'官方商城 / iReader 合伙人',alt:'iReader 超级合伙人介绍及加入入口',topic:''},
 service:{file:'售后服务中心.png',label:'服务中心 / 售后服务中心',alt:'iReader 售后维护中心，自助寄修、待寄出信息、售后进度及维护记录',topic:''},
 binding:{file:'绑定解绑.png',label:'服务中心 / 绑定与解绑',alt:'手机号码解绑页面截图',topic:''},
 support:{file:'在线客服.png',label:'服务中心 / 在线客服',alt:'iReader 官方售后客服对话截图',topic:''},
 quick:{file:'7107bb0145b4149a4b9c43e48c16982.png',label:'玩机社区 / 速成指南',alt:'速成指南目录：用户手册、注册登录、一键换机、传输方法及系统更新',topic:'tutorial'},
 reader:{file:'5e3677fe770725c8c505f26650d8fe3.png',label:'玩机社区 / 我用阅读本',alt:'阅读本目录：阅读设置、显示设置、PDF 功能、书架管理与最近任务',topic:'tutorial'},
 notebook:{file:'ef8e74b28998f98a4439e960fc5491d.png',label:'玩机社区 / 我用笔记本',alt:'笔记本目录：笔记工具、手写转文字、投屏、全局笔记、AI 手写等',topic:'tutorial'},
 smartos:{file:'25f68e1e9c6c1588f2c5a0c8d81834e.png',label:'玩机社区 / SmartOS 2.0',alt:'SmartOS 2.0 目录：AI 显示优化、AI 阅读与 PDF 功能、AI 笔记、意见反馈',topic:'tutorial'},
 rewards:{file:'8f7eb7f1c52561f2be916366adf1b4a.png',label:'玩机社区 / 领周边现金',alt:'晒晒我的 iReader，长期晒单活动与 BlueFriends 专属晒单',topic:'community'}
};
const image=document.querySelector('#page-image'), page=document.querySelector('#image-page'), area=document.querySelector('#hotspots'), screen=document.querySelector('#screen'), back=document.querySelector('#back'), note=document.querySelector('#phone-note');
let current='menuPlay',history=[],noticeTimer;
function hotspot(label,rect,action){const button=document.createElement('button');button.className='hotspot';button.setAttribute('aria-label',label);button.title=label;const [x,y,w,h]=rect;Object.assign(button.style,{left:x/1179*100+'%',top:y/2556*100+'%',width:w/1179*100+'%',height:h/2556*100+'%'});button.addEventListener('click',action);area.append(button);}
function unavailable(){note.textContent='当前素材未包含此入口的详情，您可以返回菜单继续查看已有页面。';note.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>note.hidden=true,4000)}
function goto(route,topic,record=true){if(!routes[route])return;if(record&&current!==route)history.push({route:current,scroll:screen.scrollTop});current=route;const r=routes[route];image.src='assets/'+r.file;image.alt=r.alt;document.querySelector('#route-label').textContent=r.label;screen.scrollTop=0;note.hidden=true;clearTimeout(noticeTimer);back.disabled=!history.length;document.querySelectorAll('.path').forEach(b=>{const selected=b.dataset.topic===(topic||r.topic);b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});area.replaceChildren();const link=(label,rect,target)=>hotspot(label,rect,()=>goto(target));
 if(route.startsWith('menu')){
  const bar=document.createElement('nav');bar.className='phone-nav';bar.setAttribute('aria-label','公众号底部菜单');[['官方商城','menuShop'],['玩转 iReader','menuPlay'],['服务中心','menuService']].forEach(([label,target])=>{const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label','展开'+label+'菜单');b.setAttribute('aria-expanded',String(route===target));b.addEventListener('click',()=>goto(target));bar.append(b)});area.append(bar);
  const menus={menuPlay:[['玩机社区','community'],['一图看懂 iReader 机型','products'],['大家都在看','tips'],['系统更新升级','updates'],['书单推荐','books']],menuShop:[['官方商城','shop'],['积分商城','mall'],['掌阅书城','bookstore'],['iReader 合伙人','partner']],menuService:[['售后服务中心','service'],['绑定／解绑','binding'],['在线客服','support'],['联系方式']]};
  const sheet=document.createElement('nav');sheet.className='phone-menu '+route;sheet.setAttribute('aria-label',route==='menuPlay'?'玩转内容入口':route==='menuShop'?'商城入口':'服务入口');menus[route].forEach(([label,target])=>{const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',target?'打开'+label:label);b.addEventListener('click',target?()=>goto(target):unavailable);sheet.append(b)});area.append(sheet);
  link('打开产品内容合集',[63,518,1054,455],'products');link('打开书单推荐合集',[63,974,1054,260],'books');
 }else{
  hotspot('返回上一页',[0,157,150,137],goBack);
  if(route==='community'){link('打开领现金周边',[106,2118,347,410],'rewards');link('打开积分商城',[476,2118,353,410],'mall');[['速成指南','quick'],['我用阅读本','reader'],['我用笔记本','notebook'],['SmartOS2.0','smartos']].forEach(([n,target],i)=>link('打开'+n,[i%2?480:109,i<2?1225:1661,340,399],target))}
  if(['quick','reader','notebook'].includes(route)){
   const labels={quick:['用户手册','注册登录','一键换机','传输方法','系统更新','唤醒隐藏菜单栏'],reader:['阅读设置','显示设置','阅读本 PDF 功能','书架管理','阅读本最近任务'],notebook:['新建笔记及笔记工具','手写转文字','投屏功能','全局笔记','AI 手写','学习模式','笔记成书']}[route];
   const bounds=route==='quick'?[294,610,928,1193,1457,1774,2038]:[294,558,822,1086,1350,1614,1878,2142];
   labels.forEach((label,i)=>{const rect=[0,bounds[i],1179,bounds[i+1]-bounds[i]];if(route==='quick'&&label==='系统更新')link('打开系统更新',rect,'updates');else hotspot(label,rect,unavailable)});
   hotspot('返回上一页',[0,2160,390,160],goBack);link('回到玩机社区',[392,2160,390,160],'community');link('查看教程导航',[784,2160,395,160],'community');
  }
  if(route==='smartos')['AI 显示优化与智慧生活','AI 阅读与 PDF 功能','AI 笔记','意见反馈'].forEach((label,i)=>hotspot(label,[0,294+i*200,1179,195],unavailable));
  if(route==='service'){link('查看在线客服',[690,1655,250,150],'support');[['自助寄修',60,1010],['待填写寄出信息',620,1010],['售后进度',60,1275],['维护记录',620,1275]].forEach(([label,x,y])=>hotspot(label,[x,y,500,220],unavailable))}
  if(route==='points'){link('打开积分商城',[0,978,1179,239],'mall');['积分抽奖','推荐有礼','阅读有赏'].forEach((n,i)=>hotspot(n,[0,1218+i*237,1179,237],unavailable))}
 }
}
function goBack(){const previous=history.pop();if(previous){goto(previous.route,null,false);screen.scrollTop=previous.scroll}else goto('menuPlay',null,false);back.disabled=!history.length}
back.addEventListener('click',goBack);document.querySelector('#reset').addEventListener('click',()=>{history=[];goto('menuPlay',null,false)});
document.querySelectorAll('[data-route]').forEach(b=>b.addEventListener('click',()=>goto(b.dataset.route,b.dataset.topic)));
const viewer=document.querySelector('#viewer');let lastFocus;document.querySelector('#original').addEventListener('click',()=>{lastFocus=document.activeElement;document.querySelector('#viewer-title').textContent=routes[current].file.replace('.png','');const original=document.querySelector('#viewer-image');original.src=image.src;original.alt=image.alt;viewer.showModal();viewer.scrollTop=0;document.body.classList.add('modal-open')});document.querySelector('#close-viewer').addEventListener('click',()=>viewer.close());viewer.addEventListener('click',e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}});viewer.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastFocus?.focus()});
goto('menuPlay',null,false);
