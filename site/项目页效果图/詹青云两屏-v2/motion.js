(() => {
  const view=new URLSearchParams(location.search).get('view')||document.body.dataset.view;
  const resize=()=>document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080));
  resize();addEventListener('resize',resize);
  if(view){document.body.classList.add('static',view==='2'?'second':'first');document.querySelector(view==='2'?'.intro':'.outro').setAttribute('aria-hidden','true');return;}
  if(!window.gsap||!window.ScrollTrigger){document.body.classList.add('reduced');return;}
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add({desktop:'(min-width:761px)',reduce:'(prefers-reduced-motion:reduce)'},ctx=>{
    if(!ctx.conditions.desktop)return;
    if(ctx.conditions.reduce){
      document.body.classList.add('reduced');
      const switchPanel=()=>{const second=scrollY>innerHeight*.75;document.body.classList.toggle('show-second',second);document.querySelector('.intro').setAttribute('aria-hidden',String(second));document.querySelector('.outro').setAttribute('aria-hidden',String(!second));};
      switchPanel();addEventListener('scroll',switchPanel,{passive:true});
      return()=>{removeEventListener('scroll',switchPanel);document.body.classList.remove('reduced','show-second');document.querySelectorAll('.panel').forEach(e=>e.removeAttribute('aria-hidden'));};
    }
    const intro=document.querySelector('.intro'),outro=document.querySelector('.outro');
    outro.setAttribute('aria-hidden','true');
    const tl=gsap.timeline({scrollTrigger:{trigger:'.story',start:'top top',end:'bottom bottom',scrub:.65,invalidateOnRefresh:true,onUpdate:self=>{intro.setAttribute('aria-hidden',String(self.progress>.5));outro.setAttribute('aria-hidden',String(self.progress<=.5));}}});
    tl.to({}, {duration:.18})
      .to('.intro',{autoAlpha:0,y:-35,duration:.30,ease:'power2.inOut'})
      .to('.hint',{autoAlpha:0,duration:.12},.18)
      .to('.dimmer',{opacity:1,duration:.42,ease:'power2.inOut'},.24)
      .fromTo('.outro',{autoAlpha:0,y:52},{autoAlpha:1,y:0,duration:.42,ease:'power2.out'},.52)
      .to({}, {duration:.22});
    window.caseTimeline=tl;
    Promise.all([document.fonts.ready,...Array.from(document.images).map(i=>i.decode().catch(()=>{}))]).then(()=>ScrollTrigger.refresh());
    return()=>{intro.removeAttribute('aria-hidden');outro.removeAttribute('aria-hidden');};
  });
})();
