// Typography only: no layout, visibility, scrolling, timeline or decoration changes.
(()=>{
 const base=new URL('.',document.currentScript.src);
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('project-type.css?v=2',base);document.head.append(sheet);
 const sizes={title:[60,700],subtitle:[42,600],small:[28,600],body:[22,400],meta:[16,400],metric:[64,500],compactMetric:[44,500],unit:[24,400]};
 const originals=new WeakMap();
 const folder=decodeURI(location.pathname).split('/').slice(-2,-1)[0];
 const primary={
  'SKG-BetterWE三屏网页':'.headline,.question,.screen-three h1',
  'OTO香港母亲节三屏预览-v3':'.screen-one h1,.question h2,.execution-title',
  '品牌周边-动效版':'.overview h1,.thinking h2',
  'Tango三屏网页':'.hero-copy h1,.section-head h2,.third-head h2',
  'Ocean4Plus三屏网页':'.hero h1,.versions h2,.process h2',
  '詹青云两屏-v2':'.intro h1,.outro h2:not(.strategy-title)',
  '营销策划-用户活动与新品转化-v3':'.hero h1,.panel h2',
  'Neo系列三屏网页-v2':'.hero h2,.process-head h2,.continuation-heading h2,.collection-heading h2',
  '长文策划-手机阅读版':'.panel h1,.panel h2',
  '字体推荐-叠卡单屏':'#title,#saver-title,#tips-title,#scenes-title',
  '帐号运营-冰蓝连续滚动版':'.panel h2:has(br)',
  '公众号运营-手机交互版':'.project h2',
  'iReader双十一达人营销':'#project-title,#process-title,#fashion-title',
  'LINGMEICHEN三屏网页':'.cover-title,.section-title',
  'LINGMEICHEN春夏大片':'.hero h1,.work-story h2',
  'LINGMEICHEN节日拍摄-v2':'#page-title',
  'LINGMEICHEN帐号运营-单屏版':'.overview h2'
 };
 function unitFor(el){
  const canvas=el.closest('.board,.canvas,.design-board,.hero-canvas');
  if(canvas){const width=parseFloat(getComputedStyle(canvas).width);if(width>=1200)return width/1920;}
  const fit=getComputedStyle(document.documentElement).getPropertyValue('--fit').trim();
  if(fit&&innerWidth>800&&['字体推荐-叠卡单屏','长文策划-手机阅读版'].includes(folder))return .75;
  return Math.max(.65,Math.min(1,innerWidth/1920));
 }
 function apply(){
  const mark=(el,role)=>{
   if(el.closest('svg,.reference-sheet'))return;
   const cs=getComputedStyle(el);if(!originals.has(el))originals.set(el,parseFloat(cs.fontSize));
   const [size,weight]=sizes[role];let px=size*unitFor(el);
   if(innerWidth<=800){px={title:32,subtitle:26,small:20,body:16,meta:12,metric:42,compactMetric:32,unit:16}[role];}
   el.dataset.projectText=role;el.style.setProperty('--project-text-size',px+'px');el.style.setProperty('--project-text-weight',weight);
  };
  document.querySelectorAll('h1,h2,h3,h4,p,.eyebrow,.hero-meta,.project-name,.hero-description').forEach(el=>{
   if(el.closest('dialog,.reference-sheet'))return;
   const old=originals.get(el)||parseFloat(getComputedStyle(el).fontSize),u=unitFor(el);
   const role=el.matches('h1')?'title':el.matches('h2')?(old/u>=36?'subtitle':'small'):el.matches('h3,h4')?'small':el.matches('.eyebrow,.hero-meta,.project-name')||old/u<18?'meta':'body';
   mark(el,role);
  });
  if(primary[folder])document.querySelectorAll(primary[folder]).forEach(el=>mark(el,'title'));
  document.querySelectorAll('header h1,header h2,.masthead h1,.site-header h1,h1#project').forEach(el=>mark(el,'small'));
  if(['公众号运营-手机交互版','LINGMEICHEN帐号运营-单屏版','帐号运营-冰蓝连续滚动版'].includes(folder))document.querySelectorAll('h1').forEach(el=>mark(el,'small'));
  document.querySelectorAll('.metrics strong,.metric strong,.result strong,.results strong,.hero-stats strong,.stats strong,.kpi strong,.stat strong,.outcome strong').forEach(el=>{mark(el,'metric');el.querySelectorAll('span,small').forEach(child=>mark(child,'unit'))});
  document.querySelectorAll('.results .videos strong').forEach(el=>mark(el,'compactMetric'));
 }
 let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(apply,120)});
 addEventListener('load',()=>document.fonts.ready.then(apply));
})();
