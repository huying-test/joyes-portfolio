(() => {
  const $ = selector => document.querySelector(selector);
  function resize() {
    document.documentElement.style.setProperty('--canvas-scale', Math.min(innerWidth / 2560, innerHeight / 1440));
  }
  resize();
  addEventListener('resize', resize, {passive: true});

  const view = new URLSearchParams(location.search).get('view');
  if (view === '1' || view === '2') {
    document.body.classList.add('still');
    $(view === '1' ? '.screen-one' : '.screen-two').classList.add('selected-screen');
    return;
  }
  if (view === '3') {
    $('.intro-story').hidden = true;
    return;
  }
  if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    const mm=gsap.matchMedia();
    mm.add('(min-width:1100px) and (prefers-reduced-motion:no-preference)',()=>{
      document.body.classList.add('motion-ready');
      const first=$('.screen-one'), second=$('.screen-two');
      const left=second.querySelector('.ribbons'), right=second.querySelector('.tattoos'), center=second.querySelector('.booth');
      gsap.set(second,{autoAlpha:0});gsap.set([left,right],{autoAlpha:0});
      gsap.set(left,{x:780,scale:.85});gsap.set(right,{x:-780,scale:.85});gsap.set(center,{scale:1.08});
      const tl=gsap.timeline({scrollTrigger:{trigger:'.intro-story',start:'top top',end:'bottom bottom',scrub:.5,invalidateOnRefresh:true}});
      tl.to({}, {duration:.62})
        .to(first,{autoAlpha:0,duration:.38,ease:'power1.inOut'},.62)
        .to(second,{autoAlpha:1,duration:.45,ease:'power1.inOut'},.79)
        .to(left,{x:0,scale:1,autoAlpha:1,duration:.72,ease:'power2.out'},1.3)
        .to(right,{x:0,scale:1,autoAlpha:1,duration:.72,ease:'power2.out'},1.3)
        .to(center,{scale:1,duration:.72,ease:'power2.out'},1.3)
        .to({}, {duration:.63},2.02);
      let active=-1;
      const introAccess=()=>{
        const nextActive=tl.time()<.97?0:1;if(nextActive===active)return;active=nextActive;
        [first,second].forEach((el,i)=>{el.inert=i!==active;el.setAttribute('aria-hidden',String(i!==active));});
      };
      tl.eventCallback('onUpdate',introAccess);introAccess();
      Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]).then(()=>ScrollTrigger.refresh());
      return()=>{
        document.body.classList.remove('motion-ready');
        [first,second].forEach(el=>{el.inert=false;el.removeAttribute('aria-hidden');});
      };
    });
  }
  Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]).then(()=>document.documentElement.dataset.ready='true');
})();
