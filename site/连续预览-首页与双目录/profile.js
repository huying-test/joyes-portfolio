(() => {
 const about=document.querySelector('#about');if(!about)return;
 const params=new URLSearchParams(location.search);
 if(params.get('view')==='about')document.body.classList.add('profile-only');
 const loadPortrait=()=>{
  about.querySelectorAll('[data-portrait-src]').forEach(image=>{
   image.src=image.dataset.portraitSrc;
   delete image.dataset.portraitSrc;
  });
 };
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   observer.disconnect();
   loadPortrait();
  },{rootMargin:'160px'});
  observer.observe(about.querySelector('.portrait-stage'));
 }else loadPortrait();
 const contactDialog=about.querySelector('#profile-contact-dialog');
 let previousOverflow='',opener;
 document.querySelectorAll('[aria-controls="profile-contact-dialog"]').forEach(button=>button.addEventListener('click',()=>{
  opener=button;
  previousOverflow=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  contactDialog.showModal();
 }));
 contactDialog.querySelector('.contact-modal-close').addEventListener('click',()=>contactDialog.close());
 contactDialog.addEventListener('click',event=>{
  if(event.target!==contactDialog)return;
  const r=contactDialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)contactDialog.close();
 });
 contactDialog.addEventListener('close',()=>{
  document.documentElement.style.overflow=previousOverflow;
  contactDialog.querySelector('.profile-status').textContent='';
  opener?.focus({preventScroll:true});
 });
 document.querySelectorAll('.profile-contact [data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  const value=button.dataset.copy,label=button.dataset.copyLabel||'电话号码',status=about.querySelector('.profile-status');
  try{await navigator.clipboard.writeText(value);status.textContent=label+'已复制。';}
  catch{const input=document.createElement('textarea');input.value=value;input.style.cssText='position:fixed;left:-10000px;top:0';contactDialog.append(input);input.select();const copied=document.execCommand('copy');input.remove();status.textContent=copied?label+'已复制。':label+'：'+value;}
 }));
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(window.gsap&&window.ScrollTrigger&&!reduced&&params.get('view')!=='about'){
  gsap.registerPlugin(ScrollTrigger);
  gsap.fromTo(about,{'--profile-bg':'#650510','--profile-ink':'#fbf0ed','--profile-muted':'#e2c9cd'},{'--profile-bg':'#171b22','--profile-ink':'#f5f2f4','--profile-muted':'#c2c7d0',ease:'none',scrollTrigger:{id:'profile-exit',trigger:about,start:'center top',end:'bottom top',scrub:true}});
 }
 const reveal=()=>{if(location.hash==='#about'||location.hash==='#secondary'){requestAnimationFrame(()=>about.scrollIntoView({behavior:'instant',block:'start'}));}};
 document.fonts.ready.then(()=>{window.ScrollTrigger?.refresh();reveal();});
})();
