(() => {
  const scenes = [...document.querySelectorAll('.scene')];
  const scale = () => document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 2560, innerHeight / 1440));
  scale();
  addEventListener('resize', scale, {passive: true});
  const still = Number(new URLSearchParams(location.search).get('view'));
  if (still >= 1 && still <= 3) {
    document.body.classList.add('still');
    scenes[still - 1].classList.add('selected');
    return;
  }
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(min-width:1001px) and (prefers-reduced-motion:no-preference)', () => {
    document.body.classList.add('enhanced');
    gsap.set(scenes, {autoAlpha:0});
    gsap.set(scenes[0], {autoAlpha:1});
    const incoming = [
      ['.section-title', '.prep-challenge', '.prep-actions .action', '.prep-note', '.prep-picture'],
      ['.section-title', '.live-actions .action', '.outcomes', '.review']
    ];
    const tl = gsap.timeline({scrollTrigger:{
      trigger:'.story',start:'top top',end:'bottom bottom',scrub:.55,invalidateOnRefresh:true
    }});
    tl.to({}, {duration:.75});
    function transition(from, to, at, selectors) {
      tl.to(from,{autoAlpha:0,duration:.4,ease:'power1.inOut'},at)
        .to(to,{autoAlpha:1,duration:.45,ease:'power1.inOut'},at+.12);
      const groups = selectors.flatMap(sel => [...to.querySelectorAll(sel)]);
      tl.fromTo(groups,{opacity:0,y:26},{opacity:1,y:0,duration:.34,stagger:.045,ease:'power2.out'},at+.24);
    }
    transition(scenes[0],scenes[1],.75,incoming[0]);
    tl.to({}, {duration:.68},1.45);
    transition(scenes[1],scenes[2],2.1,incoming[1]);
    tl.to({}, {duration:.65},2.85);
    let active = -1;
    const updateAccess = () => {
      const t=tl.time(), index=t<1.02?0:t<2.38?1:2;
      if(index===active)return;
      active=index;
      scenes.forEach((scene,i)=>{
        scene.setAttribute('aria-hidden',String(i!==index));
        scene.inert=i!==index;
      });
    };
    tl.eventCallback('onUpdate',updateAccess);updateAccess();
    window.caseTimeline=tl;
    Promise.all([document.fonts.ready,...[...document.images].map(img=>img.decode().catch(()=>{}))]).then(()=>ScrollTrigger.refresh());
    return () => {
      document.body.classList.remove('enhanced');
      scenes.forEach(scene=>{scene.removeAttribute('aria-hidden');scene.inert=false;});
    };
  });
})();
