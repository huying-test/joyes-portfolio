(()=>{
 const galleries=[...document.querySelectorAll('.collection')];
 galleries.forEach(section=>{
  const win=section.querySelector('.wave-window'),track=section.querySelector('.wave-track'),cards=[...track.querySelectorAll('.wave-card')],prev=section.querySelector('.wave-prev'),next=section.querySelector('.wave-next'),status=section.querySelector('.wave-status');
  let pos=0,min=0,start=0,startPos=0,moved=false,down=false,raf,hover=false,focused=false,direction=-1,lastTick=0,manualUntil=0;
  win.addEventListener('pointerenter',()=>hover=true);win.addEventListener('pointerleave',()=>hover=false);
  win.addEventListener('focusin',()=>focused=true);win.addEventListener('focusout',e=>focused=win.contains(e.relatedTarget));
  const scale=()=>win.getBoundingClientRect().width/win.clientWidth;
  function paint(){track.style.transform=`translate3d(${pos}px,0,0)`;const step=cards[0]?.parentElement.offsetWidth+parseFloat(getComputedStyle(track).gap)||1;status.textContent=`${Math.min(cards.length,Math.round(-pos/step)+1)} / ${cards.length}`;prev.disabled=pos>=-.5;next.disabled=pos<=min+.5}
  function layout(){
    min=Math.min(0,win.clientWidth-track.scrollWidth);
    pos=Math.max(min,Math.min(0,pos));
    const viewportReady=win.clientWidth>0;
    const fits=min>=-.5;
    status.parentElement.hidden=viewportReady&&fits;
    track.style.marginLeft=fits?`${(win.clientWidth-track.scrollWidth)/2}px`:'0';
    paint();
  }
  function go(direction){manualUntil=performance.now()+1200;const step=(cards[0]?.parentElement.offsetWidth||350)+parseFloat(getComputedStyle(track).gap);pos=Math.max(min,Math.min(0,pos-direction*step));track.style.transition=matchMedia('(prefers-reduced-motion:reduce)').matches?'none':'transform .65s cubic-bezier(.2,.8,.2,1)';paint()}
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);
  win.addEventListener('keydown',e=>{if(min<-.5&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();go(e.key==='ArrowRight'?1:-1)}});
  track.addEventListener('focusin',e=>{const b=e.target.closest('.wave-card');if(!b||min===0)return;const slot=b.parentElement,left=slot.offsetLeft+pos,right=left+slot.offsetWidth;if(left<26)pos+=26-left;else if(right>win.clientWidth-26)pos-=right-win.clientWidth+26;pos=Math.max(min,Math.min(0,pos));paint()});
  win.addEventListener('pointerdown',e=>{if(e.button!==0)return;down=true;moved=false;start=e.clientX;startPos=pos;track.style.transition='none'});
  win.addEventListener('pointermove',e=>{if(!down)return;const delta=(e.clientX-start)/scale();if(Math.abs(delta)>7){moved=true;win.setPointerCapture(e.pointerId)}if(moved){pos=Math.max(min,Math.min(0,startPos+delta));cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}});
  function stop(){down=false}win.addEventListener('pointerup',stop);win.addEventListener('pointercancel',stop);win.addEventListener('lostpointercapture',stop);
  win.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
  function flow(now){const dt=lastTick?Math.min(50,now-lastTick)/1000:0;lastTick=now;const rect=section.getBoundingClientRect();if(now>manualUntil&&min<0&&!down&&!hover&&!focused&&!document.hidden&&!section.inert&&!document.body.classList.contains('wave-paused')&&!document.querySelector('dialog[open]')&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&rect.top<innerHeight&&rect.bottom>0&&getComputedStyle(section).visibility!=='hidden'){track.style.transition='none';pos+=direction*30*dt;if(pos<=min){pos=min;direction=1}if(pos>=0){pos=0;direction=-1}paint()}requestAnimationFrame(flow)}requestAnimationFrame(flow);
  new ResizeObserver(layout).observe(win);Promise.all(cards.map(b=>b.querySelector('img').decode().catch(()=>{}))).then(layout);
 });
 const pause=document.querySelector('.wave-pause');pause.onclick=()=>{const paused=document.body.classList.toggle('wave-paused');pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'继续波浪':'暂停波浪'};
})();
