(() => {
  const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const scenes=qa('.screen'), nav=qa('[data-chapter]');
  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fit=()=>document.documentElement.style.setProperty('--scale',Math.min(document.documentElement.clientWidth/2560,innerHeight/1440));
  fit();addEventListener('resize',fit);
  let timeline,active=-1;
  function activate(i){if(active===i)return;active=i;nav.forEach((b,n)=>{if(n===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});if(document.body.classList.contains('animated'))scenes.forEach((s,n)=>{s.inert=n!==i;s.setAttribute('aria-hidden',String(n!==i))});}
  function jump(i){const y=timeline?(q('.story').offsetHeight-innerHeight)*[0,3.55,8.15][i]/timeline.duration():scenes[i].getBoundingClientRect().top+scrollY;scrollTo({top:y,behavior:reduced()?'instant':'smooth'});}
  nav.forEach(b=>b.addEventListener('click',()=>jump(Number(b.dataset.chapter))));
  q('.skip').addEventListener('click',e=>{e.preventDefault();jump(1)});
  q('.motion-toggle').addEventListener('click',e=>{const paused=document.body.classList.toggle('paused');e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.textContent=paused?'播放光效':'暂停光效';});
  const photos=qa('.gallery-card'), dialog=q('dialog'), detail=q('.lightbox img');let photo=0,lastFocus;
  function showPhoto(i){photo=(i+photos.length)%photos.length;detail.src=photos[photo].querySelector('img').src;detail.alt=`掌心 Tango 出街返图 ${photo+1}`;q('.photo-count').textContent=`${photo+1} / ${photos.length}`;}
  photos.forEach((b,i)=>b.addEventListener('click',()=>{lastFocus=b;showPhoto(i);dialog.showModal();}));
  q('.close').addEventListener('click',()=>dialog.close());q('.previous').addEventListener('click',()=>showPhoto(photo-1));q('.next').addEventListener('click',()=>showPhoto(photo+1));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(photo+1)}if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(photo-1)}});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>lastFocus?.focus({preventScroll:true}));
  const params=new URLSearchParams(location.search);
  if(params.has('view')){document.body.classList.add('still');const v=Math.max(1,Math.min(3,Number(params.get('view'))||1));scenes.forEach((s,i)=>s.hidden=i!==v-1);return;}
  if(!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  Promise.all([document.fonts.ready,...qa('img').map(im=>im.decode().catch(()=>{}))]).then(()=>{
    const mm=gsap.matchMedia();
    mm.add('(min-width:1100px) and (prefers-reduced-motion:no-preference)',()=>{
      document.body.classList.add('animated');fit();
      gsap.set('#two,#three',{autoAlpha:0});
      const tl=gsap.timeline({defaults:{ease:'power2.inOut'},onUpdate:()=>{if(timeline){const t=timeline.time();activate(t<1.65?0:t<5.45?1:2)}},scrollTrigger:{trigger:'.story',start:'top top',end:'bottom bottom',scrub:.65,invalidateOnRefresh:true}});timeline=tl;
      tl.to({}, {duration:.7},0)
        .to('.hero-copy,.hero-meta',{y:-72,autoAlpha:0,duration:.8,stagger:.06},.7)
        .to('.metrics>div',{y:-48,autoAlpha:0,duration:.65,stagger:.07},.82)
        .to('.hero-bottom,#one header,#one footer,.scroll-cue',{autoAlpha:0,duration:.6},.85)
        .to('.rim',{autoAlpha:0,duration:.85},.7)
        .to('.ground img',{scale:1.025,filter:'blur(15px)',duration:1.55},.7)
        .to('.dim',{opacity:.87,duration:1.55},.7)
        .to('#one',{autoAlpha:0,duration:.3},1.5)
        .to('#two',{autoAlpha:1,duration:.75},1.55)
        .fromTo('.section-head',{y:50,opacity:0},{y:0,opacity:1,duration:.9,ease:'power3.out'},1.65)
        .fromTo('.steps article',{y:100,opacity:0},{y:0,opacity:1,duration:1,stagger:.16,ease:'power3.out'},1.95)
        .addLabel('flow',3.55)
        .to({}, {duration:1.1},3.55)
        .to('.section-head',{y:-65,autoAlpha:0,duration:.75},4.65)
        .to('.steps article',{y:-80,autoAlpha:0,duration:.75,stagger:.1},4.75)
        .to('#two header,#two footer',{autoAlpha:0,duration:.6},4.95)
        .to('.dim',{opacity:.8,duration:1.15},4.7)
        .to('#two',{autoAlpha:0,duration:.35},5.45)
        .to('#three',{autoAlpha:1,duration:.75},5.15)
        .fromTo('.third-head',{y:50,opacity:0},{y:0,opacity:1,duration:.85,ease:'power3.out'},5.25)
        .fromTo('.gallery-card',{y:150,z:-240,opacity:0},{y:0,z:0,opacity:1,duration:1.25,stagger:{each:.065,from:'center'},ease:'power3.out'},5.55)
        .fromTo('.review',{y:30,opacity:0},{y:0,opacity:1,duration:.85},6.8)
        .addLabel('gallery',8.15)
        .to('.gallery',{x:-18,duration:1.7,ease:'none'},7.6)
        .to({}, {duration:.7},9.3);
      activate(0);ScrollTrigger.refresh();
      return()=>{timeline=null;active=-1;document.body.classList.remove('animated');scenes.forEach(s=>{s.inert=false;s.removeAttribute('aria-hidden')});};
    });
    mm.add('(max-width:1099px), (prefers-reduced-motion:reduce)',()=>{
      const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)activate(scenes.indexOf(e.target))})},{threshold:.2});scenes.forEach(s=>observer.observe(s));return()=>observer.disconnect();
    });
  });
})();
