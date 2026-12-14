const cases=window.COMPANY_CASES??[{id:'betterwe',name:'SKG × BetterWE · 健身体能赛',url:'../项目页效果图/SKG-BetterWE三屏网页/index.html'},{id:'oto',name:'OTO 香港母亲节 · 整合营销',url:'../项目页效果图/OTO香港母亲节三屏预览-v3/index.html'}];
const overview=document.querySelector('.overview'),viewer=document.querySelector('.case-view'),frame=document.querySelector('iframe'),loading=document.querySelector('.loading');
const caseWrap = frame.parentElement;
const caseViewport = window.createCaseIdentity ? document.createElement('div') : null;
let caseIdentity = null;
if (caseViewport) {
 caseViewport.className = 'case-viewport';
 caseWrap.before(caseViewport);
 caseViewport.append(caseWrap);
}
function updateCaseIdentity(item) {
 if (!caseViewport) return;
 caseIdentity?.remove();
 caseIdentity = item ? window.createCaseIdentity(item) : null;
 viewer.classList.toggle('has-case-identity', Boolean(caseIdentity));
 if (caseIdentity) caseViewport.before(caseIdentity);
}
let active=-1,request=0,detachScroll=()=>{},pendingArrival=window.COMPANY_START_AT_END?{id:location.hash.slice(1),direction:-1}:null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function mark(id){document.querySelectorAll('.rail a,.topbar nav a').forEach(a=>{if(a.dataset.abilityLink)return;const selected=(!!id&&a.dataset.case===id)||(!id&&a.hasAttribute('data-overview'))||(!!id&&a.hasAttribute('data-projects'));if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
// Keep the authored desktop composition stable when the browser window is resized.
// The case retains a constant viewport; only its outer presentation scales.
function sizeCaseCanvas(){
 if(typeof navigator!=='undefined'&&(navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)))return;
 if(active<0||typeof getComputedStyle!=='function'||!viewer.getBoundingClientRect)return;
 const wrap=frame.parentElement;if(!wrap)return;
 const area=caseViewport ?? viewer;
 const css=getComputedStyle(area),availableWidth=area.clientWidth-parseFloat(css.paddingLeft||0)-parseFloat(css.paddingRight||0),availableHeight=area.clientHeight-parseFloat(css.paddingTop||0)-parseFloat(css.paddingBottom||0);
 if(availableWidth<=0||availableHeight<=0)return;
 const designWidth=1920,designHeight=document.body.classList.contains('case-fonts')?1200:1080;
 const scale=Math.min(availableWidth/designWidth,availableHeight/designHeight);
 wrap.style.setProperty('width',designWidth*scale+'px','important');wrap.style.setProperty('height',designHeight*scale+'px','important');wrap.style.setProperty('aspect-ratio','auto','important');
 frame.style.setProperty('width',designWidth+'px','important');frame.style.setProperty('height',designHeight+'px','important');frame.style.transformOrigin='0 0';frame.style.transform='scale('+scale+')';
}
addEventListener('resize',sizeCaseCanvas);
if(typeof ResizeObserver!=='undefined'){const caseSizeObserver=new ResizeObserver(sizeCaseCanvas);caseSizeObserver.observe(caseViewport ?? viewer);}
function fitEmbeddedCase(atLastScreen){
 sizeCaseCanvas();
 const doc=frame.contentDocument,win=frame.contentWindow;
 if(!doc||!win)return;
 const style=doc.createElement('style');
 style.textContent='html,body{background:transparent!important}html{scrollbar-width:none!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}';
 if(frame.getAttribute('src')?.includes('字体推荐-叠卡单屏'))style.textContent+='@media(min-width:801px){.hero{min-height:100svh!important}}';
 doc.head.append(style);
 win.dispatchEvent(new win.Event('resize'));
 win.requestAnimationFrame(()=>{
  win.ScrollTrigger?.refresh();
  if(!atLastScreen)return;
  const scroll=doc.scrollingElement;
  win.scrollTo({top:scroll.scrollHeight,behavior:'instant'});
  win.ScrollTrigger?.update();
  for(const trigger of win.ScrollTrigger?.getAll()||[])trigger.getTween?.()?.progress?.(1);
 });
}
function render(){const id=location.hash.slice(1),index=cases.findIndex(p=>p.id===id);active=index;const item=cases[index],arrival=pendingArrival?.id===id?pendingArrival.direction:0;pendingArrival=null;const update=()=>{detachScroll();document.body.classList.toggle('case-open',!!item);document.body.classList.toggle('case-fonts',(item?.id==='fonts'||item?.id?.endsWith('-fonts')));overview.hidden=!!item;viewer.hidden=!item;updateCaseIdentity(item);mark(item?.id);if(!item){request++;frame.removeAttribute('src');frame.hidden=true;document.title=window.COMPANY_TITLE||'SKG · Joye’s selected work';if(id==='projects')requestAnimationFrame(()=>document.querySelector('#projects').scrollIntoView({behavior:reduced?'instant':'smooth'}));return}window.scrollTo(0,0);document.title=item.name+' · Joye';frame.hidden=true;loading.hidden=false;frame.title=item.name+'完整案例';const current=++request;frame.onload=()=>{if(current!==request||frame.getAttribute('src')!==item.url)return;frame.hidden=false;loading.hidden=true;fitEmbeddedCase(arrival<0);detachScroll=connectCaseScroll(index,arrival)};sizeCaseCanvas();frame.src=item.url};if(document.startViewTransition&&!reduced)document.startViewTransition(update);else update()}
// At the first or last screen, a fresh gesture can enter the adjacent case.
function connectCaseScroll(index,arrival){
 const win=frame.contentWindow,doc=frame.contentDocument;
 if(!win||!doc)return ()=>{};
 let topSince=null,bottomSince=null,lastWheel=-Infinity,lastDirection=0,touchY=null,touchAtStart=false,touchAtEnd=false,switching=false;
 let arrivalWheel=performance.now();
 const canMove=direction=>direction<0?index>0||!!window.COMPANY_PREVIOUS_ENTRY:index<cases.length-1||!!window.COMPANY_NEXT_ENTRY;
 const atStart=()=>{const s=doc.scrollingElement;return s&&s.scrollTop<=(win.WheelChapters?.points?.()[0]??0)+8};
 const atEnd=()=>{const s=doc.scrollingElement;return s&&s.scrollHeight-s.scrollTop-win.innerHeight<=5};
 const atEdge=direction=>direction<0?atStart():atEnd();
 const blocked=(target,direction)=>{
  if(doc.querySelector('dialog[open],[aria-modal="true"],.execution.is-expanded'))return true;
  for(let el=target?.nodeType===1?target:target?.parentElement;el&&el!==doc.body;el=el.parentElement){
   if(el.matches('input,textarea,select,[contenteditable="true"]'))return true;
   const css=win.getComputedStyle(el);
   if(/auto|scroll/.test(css.overflowY)&&el.scrollHeight>el.clientHeight+3&&
      (direction<0?el.scrollTop>2:el.scrollTop+el.clientHeight<el.scrollHeight-3))return true;
  }
  return false;
 };
 const observe=()=>{
  const now=performance.now();
  topSince=atStart()?topSince??now:null;
  bottomSince=atEnd()?bottomSince??now:null;
 };
 const move=direction=>{
  if(switching)return;
  switching=true;
  const adjacent=cases[index+direction];
  if(adjacent){pendingArrival={id:adjacent.id,direction};go(adjacent.id);}
  else if(direction<0)location.href=window.COMPANY_PREVIOUS_ENTRY;
  else if(window.ON_CAPABILITY_END)window.ON_CAPABILITY_END(()=>{switching=false});
  else location.href=window.COMPANY_NEXT_ENTRY;
 };
 // Capture residual wheel events before the chapter handler in the newly loaded frame.
 const releaseArrival=e=>{
  if(!arrival||!e.deltaY||Math.abs(e.deltaX||0)>=Math.abs(e.deltaY)||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const now=performance.now();
  if(Math.sign(e.deltaY)!==arrival||now-arrivalWheel>180){arrival=0;return;}
  arrivalWheel=now;
  e.preventDefault();e.stopImmediatePropagation();
 };
 const wheel=e=>{
  if(e.defaultPrevented||!e.deltaY||Math.abs(e.deltaX||0)>=Math.abs(e.deltaY)||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const now=performance.now(),direction=Math.sign(e.deltaY),fresh=now-lastWheel>180||direction!==lastDirection;
  lastWheel=now;lastDirection=direction;
  if(!fresh||!canMove(direction)||!atEdge(direction)||blocked(e.target,direction))return;
  const since=direction<0?topSince:bottomSince;
  if(win.WheelChapters?.isTurning?win.WheelChapters.isTurning():since===null||now-since<250)return;
  e.preventDefault();move(direction);
 };
 const touchstart=e=>{
  touchY=e.touches.length===1?e.touches[0].clientY:null;
  touchAtStart=canMove(-1)&&atStart()&&!blocked(e.target,-1);
  touchAtEnd=canMove(1)&&atEnd()&&!blocked(e.target,1);
 };
 const touchmove=e=>{
  if(touchY===null||e.touches.length!==1)return;
  const delta=touchY-e.touches[0].clientY,direction=Math.sign(delta);
  if(Math.abs(delta)>70&&(direction<0?touchAtStart:touchAtEnd)&&atEdge(direction)){e.preventDefault();move(direction);}
 };
 const keydown=e=>{
  const direction=['ArrowUp','PageUp'].includes(e.key)?-1:['ArrowDown','PageDown',' '].includes(e.key)?1:0;
  if(!direction||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!canMove(direction)||!atEdge(direction)||blocked(e.target,direction))return;
  const since=direction<0?topSince:bottomSince;
  if(since!==null&&performance.now()-since>250){e.preventDefault();move(direction);}
 };
 win.addEventListener('wheel',releaseArrival,{capture:true,passive:false});
 win.addEventListener('scroll',observe,{passive:true});doc.addEventListener('wheel',wheel,{passive:false});doc.addEventListener('touchstart',touchstart,{passive:true});doc.addEventListener('touchmove',touchmove,{passive:false});doc.addEventListener('keydown',keydown);observe();
 return ()=>{win.removeEventListener('wheel',releaseArrival,true);win.removeEventListener('scroll',observe);doc.removeEventListener('wheel',wheel);doc.removeEventListener('touchstart',touchstart);doc.removeEventListener('touchmove',touchmove);doc.removeEventListener('keydown',keydown)};
}
function go(id){if(location.hash==='#'+id){if(id==='projects')document.querySelector('#projects').scrollIntoView({behavior:'smooth'});return}location.hash=id}
document.querySelectorAll('[data-case]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go(a.dataset.case)}));
document.querySelectorAll('[data-overview]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go('overview')}));document.querySelector('[data-projects]').addEventListener('click',e=>{e.preventDefault();go('projects')});
addEventListener('hashchange',render);addEventListener('pagehide',()=>detachScroll());render();
