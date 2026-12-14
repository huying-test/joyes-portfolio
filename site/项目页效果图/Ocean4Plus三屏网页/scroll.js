(() => {
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const scenes = qa('.screen'), buttons = qa('[data-chapter]'), params = new URLSearchParams(location.search);
  const scale = () => document.documentElement.style.setProperty('--scale', Math.min(document.documentElement.clientWidth / 2560, innerHeight / 1440));
  scale(); addEventListener('resize', scale);
  let timeline, current = -1;
  const activate = index => {
    if (current === index) return; current = index;
    scenes.forEach((s,i) => {s.inert = i !== index;s.setAttribute('aria-hidden', String(i !== index));});
    buttons.forEach((b,i) => {if(i === index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  };
  const editions = qa('.edition');
  const light = chosen => editions.forEach((el,i) => {el.classList.toggle('lit',i === chosen);el.setAttribute('aria-pressed',String(i === chosen));});
  light(0);
  editions.forEach((el,i) => {
    ['pointerenter','focus','click'].forEach(evt => el.addEventListener(evt,()=>light(i)));
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();light(i);}});
  });
  function jump(index) {
    const y = document.body.classList.contains('animated') && timeline
      ? (q('.story').offsetHeight-innerHeight)*[0,3.15,7.15][index]/timeline.duration()
      : scenes[index].getBoundingClientRect().top+scrollY;
    scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    activate(index);
  }
  buttons.forEach(b=>b.addEventListener('click',()=>jump(Number(b.dataset.chapter))));
  q('.skip-link').addEventListener('click',e=>{e.preventDefault();jump(1);const h=q('.version-heading h2');h.tabIndex=-1;h.focus({preventScroll:true});});
  if(params.has('view')) {
    const view=Math.max(1,Math.min(3,Number(params.get('view'))||1));
    document.body.classList.add('still');document.body.dataset.view=String(view);
    scenes.forEach((s,i)=>{s.hidden=i!==view-1;});
    if(params.get('state')==='right')light(1);
    return;
  }
  if(!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  Promise.all([document.fonts.ready,...qa('img').map(i=>i.decode().catch(()=>{}))]).then(()=>{
    const mm=gsap.matchMedia();
    mm.add('(min-width:1100px) and (prefers-reduced-motion:no-preference)',()=>{
      document.body.classList.add('animated');scale();
      gsap.set('.ground img',{filter:'brightness(1) blur(0px)'});
      gsap.set('.ground-dim',{opacity:0});
      gsap.set('#two,#three',{autoAlpha:0});
      const tl=gsap.timeline({defaults:{ease:'power2.inOut'},onUpdate:()=>{if(timeline){const t=timeline.time();activate(t<1.4?0:t<4.95?1:2);}},scrollTrigger:{trigger:'.story',start:'top top',end:'bottom bottom',scrub:.4,invalidateOnRefresh:true}});timeline=tl;
      tl.addLabel('opening',0)
        .to({}, {duration:.55},0)
        .to('.hero-copy,.hero-name',{y:-80,autoAlpha:0,duration:.68,stagger:.03},.55)
        .to('#one header,#one footer',{autoAlpha:0,duration:.45},.72)
        .to('.ground img',{filter:'brightness(.48) blur(8px)',duration:1.25},.55)
        .to('.ground-dim',{opacity:.28,duration:1.25},.55)
        .to('#one',{autoAlpha:0,duration:.2},1.24)
        .to('#two',{autoAlpha:1,duration:.5},1.35)
        .fromTo('.version-heading',{y:48,opacity:0},{y:0,opacity:1,duration:.75,ease:'power3.out'},1.4)
        .fromTo('.classic img',{x:-180,y:70,scale:.76,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:1,ease:'power3.out'},1.45)
        .fromTo('.exclusive img',{x:180,y:70,scale:.76,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:1,ease:'power3.out'},1.57)
        .fromTo('.edition-info,.edition-detail',{y:28,opacity:0},{y:0,opacity:1,duration:.7,stagger:.04,ease:'power3.out'},1.85)
        .fromTo('.version-bottom',{y:32,opacity:0},{y:0,opacity:1,duration:.65,ease:'power3.out'},2.2)
        .addLabel('versions',3.15)
        .to({}, {duration:1.2},3.15)
        .to('#two .version-heading,#two .duo,#two .version-bottom',{y:-65,autoAlpha:0,duration:.68,stagger:.035},4.35)
        .to('#two header,#two footer',{autoAlpha:0,duration:.45},4.5)
        .to('.ground img',{filter:'brightness(.42) blur(11px)',duration:.95},4.35)
        .to('.ground-dim',{opacity:.34,duration:.95},4.35)
        .to('#two',{autoAlpha:0,duration:.2},4.95)
        .to('#three',{autoAlpha:1,duration:.6},4.95)
        .fromTo('#three h2',{y:40,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out'},5.05)
        .fromTo('.flow article',{y:44,opacity:0},{y:0,opacity:1,duration:.8,stagger:.1,ease:'power3.out'},5.22)
        .fromTo('.review',{y:24,opacity:0},{y:0,opacity:1,duration:.65,ease:'power3.out'},5.8)
        .addLabel('review',7.15)
        .to({}, {duration:1.35},7.15);
      activate(0);ScrollTrigger.refresh();
      return()=>{timeline=null;document.body.classList.remove('animated');scenes.forEach(s=>{s.inert=false;s.removeAttribute('aria-hidden');});current=-1;};
    });
  });
})();
