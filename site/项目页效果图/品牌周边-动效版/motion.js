(() => {
 const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),data=window.MERCH_PRODUCTS;
 const fit=()=>document.documentElement.style.setProperty('--scale',Math.min(document.documentElement.clientWidth/1920,innerHeight/1200));fit();addEventListener('resize',fit);
 const objects=$('.objects');data.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='product';b.dataset.id=p.id;b.setAttribute('aria-label','查看'+p.name+'原图');b.title=p.name;b.style.width=p.size[0]+'px';b.style.height=p.size[1]+'px';b.style.zIndex=String(Math.round(p.start[5]+200));b.innerHTML=`<span class="floating"><img src="assets/product-${String(p.id).padStart(2,'0')}.png" alt="${p.name}" width="${p.size[0]}" height="${p.size[1]}" draggable="false"></span>`;objects.appendChild(b);});
 const products=$$('.product'),dialog=$('#source-viewer'),image=$('#source-image');let selected=0,opener=null,paused=false,ambient=[],master=null;
 const render=()=>{const p=data[selected];image.src='assets/'+p.original;image.alt=p.name+'原图';$('#source-title').textContent=p.name;$('#source-count').textContent=`${selected+1} / ${data.length}`;};
 const sync=()=>ambient.forEach(t=>paused||dialog.open||document.hidden?t.pause():t.resume());
 products.forEach((b,i)=>b.addEventListener('click',()=>{selected=i;opener=b;render();dialog.showModal();sync();}));
 $('#close-source').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{sync();opener?.focus({preventScroll:true});});
 const change=d=>{selected=(selected+d+data.length)%data.length;render();};$('#previous-source').addEventListener('click',()=>change(-1));$('#next-source').addEventListener('click',()=>change(1));dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();change(-1);}if(e.key==='ArrowRight'){e.preventDefault();change(1);}});
 const button=$('#float-toggle');button.addEventListener('click',()=>{paused=!paused;button.textContent=paused?'恢复漂浮':'暂停漂浮';button.setAttribute('aria-pressed',String(paused));sync();});document.addEventListener('visibilitychange',sync);
 const pose=(p,key)=>{const [x,y,rz,rx,ry,z,s=1]=p[key];return{x:x-p.size[0]/2,y:y-p.size[1]/2,z,rotation:rz,rotationX:rx,rotationY:ry,scale:s};};
 const baseStarts=data.map(p=>[...p.start]);
 // Curated large opening composition: prominent anchors, small magnets between them.
 const prepareOpening=()=>{
   data.forEach((p,i)=>{p.start=[...baseStarts[i]];p.start[5]=0;gsap.set(products[i],pose(p,'start'));});
   const target={cx:960,cy:620,w:1380,h:850};
   for(let step=0;step<4;step++){
     const board=$('.board').getBoundingClientRect(),k=board.width/1920;
     const rs=products.map(b=>b.getBoundingClientRect());
     const l=(Math.min(...rs.map(r=>r.left))-board.left)/k,r=(Math.max(...rs.map(r=>r.right))-board.left)/k;
     const t=(Math.min(...rs.map(r=>r.top))-board.top)/k,b=(Math.max(...rs.map(r=>r.bottom))-board.top)/k;
     const scale=Math.min(target.w/(r-l),target.h/(b-t)),cx=(l+r)/2,cy=(t+b)/2;
     data.forEach((p,i)=>{p.start[0]=target.cx+(p.start[0]-cx)*scale;p.start[1]=target.cy+(p.start[1]-cy)*scale;p.start[6]=(p.start[6]||1)*scale;gsap.set(products[i],pose(p,'start'));});
   }
 };
 const view=new URLSearchParams(location.search).get('view')||document.body.dataset.view;
 const setView=key=>{products.forEach((b,i)=>gsap.set(b,pose(data[i],key)));gsap.set('.opening',{autoAlpha:key==='start'?1:0});gsap.set('.overview',{autoAlpha:key==='overview'?1:0,y:0});gsap.set('.thinking',{autoAlpha:key==='thinking'?1:0,y:0});};
 if(!window.gsap||!window.ScrollTrigger){document.body.classList.add('flat');return;}
 gsap.registerPlugin(ScrollTrigger);
 if(view){document.body.classList.add('view-only');if(view==='opening'&&innerWidth>1100)prepareOpening();setView(view==='opening'?'start':view==='thinking'?'thinking':'overview');return;}
 const go=where=>{if(matchMedia('(max-width:1100px),(prefers-reduced-motion:reduce)').matches){$(where==='thinking'?'#thinking':'#overview').scrollIntoView({behavior:'auto',block:'start'});return;}window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*(where==='thinking'?.88:.43),behavior:'smooth'});};
 $$('.scene-link').forEach(b=>b.addEventListener('click',()=>go(b.dataset.scene)));$('#replay').addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
 gsap.matchMedia().add({desktop:'(min-width:1101px)',reduce:'(prefers-reduced-motion:reduce)'},ctx=>{
   if(!ctx.conditions.desktop||ctx.conditions.reduce){document.body.classList.toggle('flat',ctx.conditions.reduce);return()=>document.body.classList.remove('flat');}
   prepareOpening();
   master=gsap.timeline({scrollTrigger:{trigger:'.story',start:'top top',end:'bottom bottom',scrub:.8,invalidateOnRefresh:true,onUpdate:self=>{$('.scene-name').textContent=self.progress<.25?'让品牌走进日常':self.progress<.67?'用得上，也有品牌的趣味':'用户喜好 / 品牌表达 / 渠道需求';}}});
   master.to({}, {duration:.08})
    .to('.opening',{autoAlpha:0,scale:.94,duration:.18,ease:'power2.inOut'},.1);
   products.forEach((b,i)=>master.to(b,{...pose(data[i],'overview'),duration:.31,ease:'power2.inOut'},.09+i*.002));
   master.fromTo('.overview',{autoAlpha:0,y:28},{autoAlpha:1,y:0,duration:.15,ease:'power2.out'},.32)
    .to('.overview',{autoAlpha:0,y:-22,duration:.12,ease:'power2.inOut'},.62);
   products.forEach((b,i)=>master.to(b,{...pose(data[i],'thinking'),duration:.24,ease:'power2.inOut'},.65+i*.002));
   master.fromTo('.thinking',{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.15,ease:'power2.out'},.8).to({}, {duration:.14});
   ambient=products.map((b,i)=>gsap.to(b.querySelector('.floating'),{y:i%2?-7:7,rotation:i%3===0?.7:-.7,duration:3.2+i*.09,ease:'sine.inOut',repeat:-1,yoyo:true,delay:i*.07}));sync();
   Promise.all([document.fonts.ready,...$$('.product img').map(i=>i.decode().catch(()=>{}))]).then(()=>ScrollTrigger.refresh());
   return()=>{ambient.forEach(t=>t.kill());ambient=[];master=null;};
 });
})();
