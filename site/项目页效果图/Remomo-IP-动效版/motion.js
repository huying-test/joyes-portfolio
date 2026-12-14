(() => {
  const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
  const fit=()=>document.documentElement.style.setProperty('--scale',Math.min(document.documentElement.clientWidth/1920,innerHeight/1200));
  fit();addEventListener('resize',fit);
  const photos=$$('.photo'),dialog=$('#image-viewer'),full=$('#full-image'),title=$('#image-title'),count=$('#image-count');
  let selected=0,opener=null;
  const renderImage=()=>{const source=photos[selected].querySelector('img');full.src=source.src;full.alt=source.alt;title.textContent=source.alt;count.textContent=`${selected+1} / ${photos.length}`;};
  let syncPause=()=>{};
  photos.forEach((photo,i)=>photo.addEventListener('click',()=>{selected=i;opener=photo;renderImage();dialog.showModal();syncPause();}));
  $('#close-viewer').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{syncPause();opener?.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  const change=delta=>{selected=(selected+delta+photos.length)%photos.length;renderImage();};
  $('#previous-image').addEventListener('click',()=>change(-1));$('#next-image').addEventListener('click',()=>change(1));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();change(-1);}if(e.key==='ArrowRight'){e.preventDefault();change(1);}});
  if(new URLSearchParams(location.search).has('static')){document.body.classList.add('static');return;}
  if(!window.gsap||!window.ScrollTrigger){document.documentElement.classList.remove('entrance-pending');document.body.classList.add('no-motion');return;}
  gsap.registerPlugin(ScrollTrigger);
  let manualPause=false,hoverPause=false,focusPause=false,ambient=null,entrance=null,movement=null,pending=0,railTl=null;
  const button=$('#motion-toggle'),gallery=$('.gallery'),character=$('.character'),state={progress:0};
  const syncVisiblePhotos=()=>{
    const desktop=matchMedia('(min-width:1101px)').matches;
    photos.forEach(photo=>{const r=photo.getBoundingClientRect(),clip=photo.closest('.rail-window').getBoundingClientRect();photo.tabIndex=(!desktop||(r.top+r.height/2>=clip.top&&r.top+r.height/2<=clip.bottom))?0:-1;});
  };
  const blocked=()=>manualPause||hoverPause||focusPause||dialog.open||document.hidden;
  const scrollBlocked=()=>manualPause||dialog.open||document.hidden;
  const follow=()=>{if(scrollBlocked()||!railTl)return;movement=gsap.to(state,{progress:pending,duration:.75,ease:'power2.out',overwrite:true,onUpdate:()=>{railTl.progress(state.progress);syncVisiblePhotos();}});};
  syncPause=()=>{if(blocked()){ambient?.pause();entrance?.pause();if(scrollBlocked()||hoverPause||focusPause)movement?.pause();}else{if(entrance&&!entrance.isActive()&&entrance.progress()<1)entrance.resume();else if(!entrance||entrance.progress()===1)ambient?.resume();follow();}};
  button.addEventListener('click',()=>{manualPause=!manualPause;button.setAttribute('aria-pressed',String(manualPause));button.textContent=manualPause?'恢复动效':'暂停动效';syncPause();});
  gallery.addEventListener('pointerenter',()=>{hoverPause=true;syncPause();});gallery.addEventListener('pointerleave',()=>{hoverPause=false;syncPause();});
  gallery.addEventListener('wheel',()=>follow(),{passive:true});
  gallery.addEventListener('focusin',()=>{focusPause=true;syncPause();});gallery.addEventListener('focusout',()=>{queueMicrotask(()=>{focusPause=gallery.contains(document.activeElement);syncPause();});});
  document.addEventListener('visibilitychange',syncPause);
  const playEntrance=()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    entrance?.kill();ambient?.pause();
    entrance=gsap.timeline({onComplete:()=>{if(!blocked())ambient?.resume();}})
      .fromTo('.lights',{opacity:0},{opacity:1,duration:1.1,ease:'power2.inOut'},.12)
      .fromTo('.character-float',{filter:'brightness(.12)',y:14},{filter:'brightness(1)',y:0,duration:.95,ease:'power3.out'},.33);
    if(blocked())entrance.pause();
  };
  gsap.matchMedia().add({desktop:'(min-width:1101px)',reduce:'(prefers-reduced-motion:reduce)'},ctx=>{
    if(ctx.conditions.reduce){document.body.classList.add('no-motion');button.hidden=true;return()=>{document.body.classList.remove('no-motion');button.hidden=false;};}
    ambient=gsap.to('.character-float',{y:-10,duration:2.8,repeat:-1,yoyo:true,ease:'sine.inOut',paused:true});
    playEntrance();
    if(ctx.conditions.desktop){
      const rails=$$('.rail'),windows=$$('.rail-window');
      railTl=gsap.timeline({paused:true});
      rails.forEach((rail,i)=>railTl.to(rail,{y:()=>-Math.max(0,rail.scrollHeight-windows[i].clientHeight),duration:[1,.92,1.08][i],ease:'none'},0));
      ScrollTrigger.create({trigger:'.scroll-story',start:'top top',end:'bottom bottom',onUpdate:self=>{pending=self.progress;follow();},onRefresh:()=>{railTl.invalidate();railTl.progress(state.progress);syncVisiblePhotos();}});
      Promise.all([document.fonts.ready,...$$('img').map(i=>i.decode().catch(()=>{}))]).then(()=>ScrollTrigger.refresh());
    }
    syncVisiblePhotos();character.addEventListener('click',playEntrance);
    return()=>{character.removeEventListener('click',playEntrance);movement?.kill();entrance?.kill();ambient?.kill();railTl=null;state.progress=0;pending=0;};
  });
})();
