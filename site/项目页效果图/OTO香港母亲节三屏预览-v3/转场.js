(() => {
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
 const params=new URLSearchParams(location.search);
 function scale(){document.documentElement.style.setProperty('--scale',Math.min(document.documentElement.clientWidth/2560,innerHeight/1440));}
 scale();addEventListener('resize',scale);
 if(params.has('view')){
   document.body.classList.add('still');
   const wanted=Number(params.get('view')),names=['one','two','three'];
   names.forEach((n,i)=>{if(i+1!==wanted)q('.screen-'+n).style.display='none';});
   if(wanted>1)q('.common-ground').style.visibility='visible';
   return;
 }
 const story=q('.story-scroll');let mainTimeline;
 qa('[data-jump]').forEach(b=>b.addEventListener('click',()=>{
   const second=b.dataset.jump==='1';
   const y=document.body.classList.contains('animated')?(second?(story.offsetHeight-innerHeight)*3.1/mainTimeline.duration():0):(second?q('.screen-two').getBoundingClientRect().top+scrollY:0);
   scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }));
 q('.skip-link').addEventListener('click',e=>{e.preventDefault();q('[data-jump="1"]').click();q('.screen-two h2').setAttribute('tabindex','-1');q('.screen-two h2').focus({preventScroll:true});});
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);const mm=gsap.matchMedia();
 Promise.all([document.fonts.ready,...qa('img').map(i=>i.decode().catch(()=>{}))]).then(()=>{
 mm.add('(min-width:1100px) and (prefers-reduced-motion: no-preference)',()=>{
   document.body.classList.add('animated');scale();
   const originals=qa('.screen-one .thumbnail-strip img'),destinations=qa('.screen-two .photo-slot');
   gsap.set('.screen-two',{autoAlpha:1});
   const s=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scale')),bounds=q('.canvas').getBoundingClientRect();
   const rect=el=>{const r=el.getBoundingClientRect();return{x:(r.left-bounds.left)/s,y:(r.top-bounds.top)/s,w:r.width/s,h:r.height/s};};
   const positions=originals.map((el,i)=>({start:rect(el),end:rect(destinations[i])}));
   const clones=destinations.map((el,i)=>{
     const a=el.cloneNode(true);a.className='shared-photo';const{start,end}=positions[i];a.style.width=end.w+'px';a.style.height=end.h+'px';q('.shared-images').append(a);
     gsap.set(a,{x:start.x,y:start.y,scale:start.h/end.h,borderRadius:32});return a;
   });
   originals.forEach(el=>el.style.visibility='hidden');destinations.forEach(el=>el.style.visibility='hidden');
   gsap.set('.screen-two,.screen-three,.common-ground',{autoAlpha:0});
   const tl=gsap.timeline({scrollTrigger:{trigger:story,start:'top top',end:'bottom bottom',scrub:.45,invalidateOnRefresh:true}});mainTimeline=tl;
   tl.to({}, {duration:.6})
     .to('.screen-one',{autoAlpha:0,duration:.6,ease:'power1.inOut'},.65)
     .to('.common-ground,.screen-two',{autoAlpha:1,duration:.6,ease:'power1.inOut'},.78);
   clones.forEach((el,i)=>tl.to(el,{x:positions[i].end.x,y:positions[i].end.y,scale:1,borderRadius:22,duration:1.1,ease:'power3.inOut'},.76+i*.055));
   tl.fromTo('.question',{y:32,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out'},1.04)
     .fromTo('.execution-title',{y:25,opacity:0},{y:0,opacity:1,duration:.6,ease:'power3.out'},1.2)
     .fromTo('.process-line',{scaleX:0},{scaleX:1,transformOrigin:'left center',duration:.8,ease:'power2.out'},1.28)
     .fromTo('.step-index,.step h3,.step>p',{y:24,opacity:0},{y:0,opacity:1,duration:.55,stagger:.025,ease:'power3.out'},1.37)
     .to({}, {duration:1.0},2.35)
     .to('.screen-two',{autoAlpha:0,y:-35,duration:.7,ease:'power2.inOut'},3.55)
     .to(clones,{autoAlpha:0,y:'-=45',duration:.6,ease:'power2.inOut',stagger:.025},3.62)
     .to('.screen-three',{autoAlpha:1,duration:.7,ease:'power1.inOut'},3.96)
     .fromTo('.screen-three .photo-strip',{y:55,opacity:0},{y:0,opacity:1,duration:.85,ease:'power3.out'},4.02)
     .fromTo('.screen-three .review',{y:30,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out'},4.25)
     .fromTo('.screen-three .results',{y:30,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out'},4.35)
     .fromTo('.screen-three .outcome-close',{y:55,opacity:0},{y:0,opacity:1,duration:.9,ease:'power3.out'},4.55)
     .to({}, {duration:1},5.5);
   let timer;const geometryResize=()=>{clearTimeout(timer);timer=setTimeout(()=>gsap.matchMediaRefresh(),200);};
   addEventListener('resize',geometryResize);ScrollTrigger.refresh();
   return()=>{removeEventListener('resize',geometryResize);clearTimeout(timer);clones.forEach(el=>el.remove());originals.forEach(el=>el.style.removeProperty('visibility'));destinations.forEach(el=>el.style.removeProperty('visibility'));document.body.classList.remove('animated');};
 });
 });
})();
