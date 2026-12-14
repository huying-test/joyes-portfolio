// A vertical wheel gesture completes one authored chapter transition.
// Touch, nested readers and modal galleries retain their original interaction.
(()=>{
 if(navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))return;
 const folder=decodeURI(location.pathname).split('/').slice(-2,-1)[0];
 let movement=null,lockedUntil=0,lastInput=-Infinity,lastDirection=0;
 const maxScroll=()=>Math.max(0,document.scrollingElement.scrollHeight-innerHeight);
 const discrete=e=>!!e.deltaY&&Math.abs(e.deltaY)>Math.abs(e.deltaX||0);
 function triggers(){return (window.ScrollTrigger?.getAll()||[]).filter(t=>t.enabled!==false&&Number.isFinite(t.start)&&Number.isFinite(t.end)&&t.end>t.start)}
 function matching(selector){return triggers().find(t=>t.trigger?.matches?.(selector))}
 function timeline(t,times){if(!t?.animation)return [];const duration=t.animation.duration();return times.map(time=>t.start+(t.end-t.start)*(time==='end'?1:time/duration))}
 function points(){
  const max=maxScroll();let stops=[];
  const directory=document.querySelector('#work.catalog'),about=document.querySelector('.profile-intro');
  if(directory&&about){const t=window.ScrollTrigger?.getById('directory-switch');stops=[0,about.offsetTop,t?.start??directory.offsetTop,t?.end??document.querySelector('#abilities')?.offsetTop];}
  else if(document.body.classList.contains('reference-project')){
   const chapters=[...document.querySelectorAll('[data-web-chapter]:not([hidden])')];
   if(chapters.length>1&&chapters.every(chapter=>chapter.offsetHeight<=innerHeight+4))stops=chapters.map(chapter=>chapter.offsetTop);
  }
  else switch(folder){
   case 'SKG-BetterWE三屏网页':{const intro=matching('.intro-story'),execution=document.querySelector('.reference-betterwe:not([hidden])');if(intro&&execution)stops=[intro.start,intro.end,execution.offsetTop];break}
   case 'OTO香港母亲节三屏预览-v3':stops=timeline(matching('.story-scroll'),[0,3.1,'end']);break;
   case 'Remomo-IP-动效版':{const t=matching('.scroll-story');if(t)stops=[0,1/3,2/3,1].map(p=>t.start+p*(t.end-t.start));break}
   case '品牌周边-动效版':{const t=matching('.story');if(t)stops=[0,.43,1].map(p=>t.start+p*(t.end-t.start));break}
   case 'Tango三屏网页':stops=timeline(matching('.story'),[0,3.55,'end']);break;
   case 'Ocean4Plus三屏网页':stops=timeline(matching('.story'),[0,3.15,'end']);break;
   case '詹青云两屏-v2':stops=timeline(matching('.story'),[0,'end']);break;
   case 'Neo系列三屏网页-v2':stops=timeline(matching('.story'),[0,3.45,7.3,10,13,16,'end']);break;
   case '长文策划-手机阅读版':{const t=matching('#story');if(t)stops=[t.start,(t.start+t.end)/2,t.end];break}
   case '字体推荐-叠卡单屏':stops=[...document.querySelectorAll('main>.hero')].map(el=>el.offsetTop);break;
   case '帐号运营-冰蓝连续滚动版':stops=timeline(matching('#story'),[0,2.45,'end']);break;
   case 'iReader双十一达人营销':if(!location.pathname.includes('lingmeichen-only'))stops=timeline(matching('.story'),[0,'end']);break;
   case 'LINGMEICHEN三屏网页':stops=timeline(matching('.story'),[0,1.65,'end']);break;
   case 'LINGMEICHEN春夏大片':{const t=matching('.work-story');if(t)stops=[0,t.start,(t.start+t.end)/2,t.end];break}
  }
  return [...new Set(stops.filter(Number.isFinite).map(y=>Math.round(Math.min(max,Math.max(0,y)))))].sort((a,b)=>a-b);
 }
 function blocked(target,delta){
  if(document.querySelector('dialog[open],[aria-modal="true"]')||document.querySelector('.execution.is-expanded'))return true;
  for(let el=target?.nodeType===1?target:target?.parentElement;el&&el!==document.body;el=el.parentElement){
   if(el.matches('input,textarea,select,[contenteditable="true"]'))return true;
   const css=getComputedStyle(el);if(/auto|scroll/.test(css.overflowY)&&el.scrollHeight>el.clientHeight+3&&((delta>0&&el.scrollTop+el.clientHeight<el.scrollHeight-3)||(delta<0&&el.scrollTop>2)))return true;
  }
  return false;
 }
 function go(y){
  movement?.kill();const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!window.gsap||reduce){scrollTo({top:y,behavior:reduce?'instant':'smooth'});lockedUntil=performance.now()+350;return;}
  let from=scrollY;
  for(const t of triggers()){if(!t.animation||!t.vars?.scrub||from<t.start-8||from>t.end+8)continue;
   const children=t.animation.getChildren?.(true,true,false)||[];
   const visual=children.filter(c=>(c.targets?.()||[]).some(el=>el?.nodeType===1));
   if(!visual.length)continue;
   const duration=t.animation.duration();
   if(y>from&&Math.abs(from-t.start)<8){const onset=Math.min(...visual.map(c=>c.startTime()));from=t.start+(t.end-t.start)*onset/duration;}
   else if(y<from&&Math.abs(from-t.end)<8){const finish=Math.max(...visual.map(c=>c.endTime()));from=t.start+(t.end-t.start)*Math.min(duration,finish)/duration;}
  }
  const position={y:from};lockedUntil=performance.now();
  movement=gsap.to(position,{y,duration:.85,ease:'sine.out',onUpdate:()=>{
   scrollTo({top:position.y,behavior:'instant'});window.ScrollTrigger?.update();
   // Complete only the scrub catch-up at the current position, retaining the authored timeline.
   triggers().forEach(t=>{const catchup=t.getTween?.();if(typeof catchup?.progress==='function')catchup.progress(1)});
  },onComplete:()=>{movement=null;scrollTo({top:y,behavior:'instant'})}});
 }
 function wheel(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||blocked(e.target,e.deltaY))return;
  if(!discrete(e))return;
  const now=performance.now(),fresh=now-lastInput>180,changed=Math.sign(e.deltaY)!==lastDirection;lastInput=now;lastDirection=Math.sign(e.deltaY);
  const stops=points();if(stops.length<2)return;
  if(movement||now<lockedUntil||(!fresh&&lockedUntil>0&&!changed)){e.preventDefault();e.stopImmediatePropagation();return;}
  const y=scrollY,next=e.deltaY>0?stops.find(p=>p>y+8):[...stops].reverse().find(p=>p<y-8);
  // At the final stop the existing project / capability handoff owns the gesture.
  if(next===undefined)return;
  e.preventDefault();e.stopImmediatePropagation();go(next);
 }
 document.addEventListener('wheel',wheel,{capture:true,passive:false});
 addEventListener('pagehide',event=>{
  movement?.kill();
  movement=null;
  lockedUntil=0;
  lastInput=-Infinity;
  if(!event.persisted)document.removeEventListener('wheel',wheel,true);
 });
 window.WheelChapters={points,isDiscrete:discrete,go,isTurning:()=>!!movement};
})();
