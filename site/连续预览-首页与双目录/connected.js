// One pinned viewport; animate its two children, leaving native scroll intact.
const {gsap,ScrollTrigger}=window;
if(gsap&&ScrollTrigger&&!document.body.classList.contains('profile-only')){
 gsap.registerPlugin(ScrollTrigger);
 const catalog=document.querySelector('#work');
 const stage=catalog.querySelector('.catalog-stage');
 const experience=catalog.querySelector('#experience');
 const abilities=catalog.querySelector('#abilities');
 let switcher;
 const media=gsap.matchMedia();
 media.add('(min-width: 701px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)',()=>{
  catalog.classList.add('is-switching');
  document.documentElement.classList.add('catalog-pinned');
  gsap.set(experience,{autoAlpha:1,y:0,scale:1});
  gsap.set(abilities,{autoAlpha:0,y:30,scale:1.01});
  const setActive=()=>{
   if(!switcher)return;
   const second=switcher.progress()>=.53;
   experience.inert=second;abilities.inert=!second;
   experience.setAttribute('aria-hidden',String(second));
   abilities.setAttribute('aria-hidden',String(!second));
  };
  switcher=gsap.timeline({scrollTrigger:{
   id:'directory-switch',trigger:catalog,
   start:()=>catalog.offsetTop,
   end:()=>catalog.offsetTop+catalog.offsetHeight-window.innerHeight,
   scrub:true,invalidateOnRefresh:true
  },onUpdate:setActive});
  switcher.to({},{duration:.18})
   .to(experience,{autoAlpha:0,y:-30,scale:.99,duration:.38,ease:'power1.inOut'},.18)
   .to(abilities,{autoAlpha:1,y:0,scale:1,duration:.44,ease:'power1.inOut'},.42)
   .to({},{duration:.16});
  setActive();
  const goTo=(hash,updateHistory=true,behavior='smooth')=>{
   const trigger=switcher.scrollTrigger;
   window.scrollTo({top:hash==='#abilities'?trigger.end:trigger.start,behavior});
   if(updateHistory)history.pushState(null,'',hash);
  };
  const navigate=e=>{
   const link=e.target.closest('a[href="#experience"],a[href="#abilities"]');
   if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();goTo(link.getAttribute('href'));
  };
  const onHash=()=>{if(['#experience','#abilities'].includes(location.hash))goTo(location.hash,false)};
  document.addEventListener('click',navigate);
  addEventListener('hashchange',onHash);
  const restoreInitialChapter=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
   if(!switcher||!['#experience','#abilities'].includes(location.hash))return;
   goTo(location.hash,false,'instant');
   ScrollTrigger.update();
  }));
  if(document.readyState==='complete')restoreInitialChapter();
  else addEventListener('load',restoreInitialChapter,{once:true});
  return ()=>{
   document.removeEventListener('click',navigate);removeEventListener('hashchange',onHash);
   removeEventListener('load',restoreInitialChapter);
   catalog.classList.remove('is-switching');switcher=null;
   document.documentElement.classList.remove('catalog-pinned');
   for(const page of [experience,abilities]){page.inert=false;page.removeAttribute('aria-hidden')}
  };
 });
 addEventListener('pagehide',event=>{if(!event.persisted)media.revert()});
}
