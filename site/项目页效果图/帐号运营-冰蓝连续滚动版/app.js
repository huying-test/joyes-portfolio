const root=document.documentElement;
function fit(){root.style.setProperty('--fit',Math.min(document.documentElement.clientWidth/1440,innerHeight/900));root.style.setProperty('--mobile-fit',innerWidth/1440)}
fit();addEventListener('resize',fit);
const assets=window.projectAssets;
document.querySelectorAll('[data-source-start]').forEach(img=>{const entry=assets.find(a=>a.name.startsWith(img.dataset.sourceStart));if(entry)img.src=entry.file});
document.querySelectorAll('.panel img').forEach(img=>{if(img.closest('button,a'))return;const entry=assets.find(a=>a.file===img.getAttribute('src'));if(entry){img.dataset.original=entry.file;img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','查看原图：'+img.alt);img.addEventListener('click',()=>openImage(assets.indexOf(entry)));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openImage(assets.indexOf(entry))}})}});
const dialog=document.querySelector('#gallery'),grid=document.querySelector('#gallery-grid'),full=document.querySelector('#full-view'),fullImg=document.querySelector('#full-image'),back=document.querySelector('#back-grid'),status=document.querySelector('#image-status');
let current=0,returnFocus=null;
assets.forEach((a,i)=>{const b=document.createElement('button');b.className='asset-thumb';const image=document.createElement('img');image.src=a.file;image.alt=a.name;image.loading='lazy';const label=document.createElement('span');label.textContent=a.name;b.append(image,label);b.addEventListener('click',()=>openImage(i));grid.append(b)});
function openModal(){if(!dialog.open){returnFocus=document.activeElement;dialog.showModal();document.body.classList.add('modal-open')}}
function showGrid(){openModal();grid.hidden=false;full.hidden=true;back.hidden=true;status.textContent='完整素材 · '+assets.length+' 张';document.querySelector('#close-gallery').focus()}
function openImage(i){openModal();current=(i+assets.length)%assets.length;const a=assets[current];grid.hidden=true;full.hidden=false;back.hidden=false;fullImg.src=a.file;fullImg.alt=a.name;status.textContent=(current+1)+' / '+assets.length;document.querySelector('#close-gallery').focus()}
document.querySelectorAll('[data-gallery]').forEach(b=>b.addEventListener('click',showGrid));
document.querySelector('#close-gallery').addEventListener('click',()=>dialog.close());back.addEventListener('click',showGrid);
document.querySelector('#previous-image').addEventListener('click',()=>openImage(current-1));document.querySelector('#next-image').addEventListener('click',()=>openImage(current+1));
dialog.addEventListener('keydown',e=>{if(!full.hidden&&e.key==='ArrowRight'){e.preventDefault();openImage(current+1)}if(!full.hidden&&e.key==='ArrowLeft'){e.preventDefault();openImage(current-1)}});
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');returnFocus?.focus({preventScroll:true})});

document.querySelectorAll("[data-asset]").forEach(b=>b.addEventListener("click",()=>openImage(Number(b.dataset.asset))));
const panels=[...document.querySelectorAll('.panel')],nav=[...document.querySelectorAll('[data-chapter]')];
let active=-1,trigger,tl;
const stops=[0,2.45,4.75];
function mark(index){if(index===active)return;active=index;nav.forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});panels.forEach((p,i)=>{p.inert=i!==index;p.setAttribute('aria-hidden',String(i!==index))})}
if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 gsap.matchMedia().add('(min-width: 801px)',()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.set(panels.slice(1),{autoAlpha:0,y:reduced?0:110});
  tl=gsap.timeline({scrollTrigger:{trigger:'#story',start:'top top',end:'bottom bottom',scrub:reduced?true:.45,invalidateOnRefresh:true}});
  trigger=tl.scrollTrigger;
  const starts=[1.1,3.4];
  for(let i=1;i<panels.length;i++){
   const at=starts[i-1];
   tl.to(panels[i-1],{autoAlpha:0,y:reduced?0:-115,duration:reduced?.04:.65,ease:'power1.in'},at);
   tl.to(panels[i],{autoAlpha:1,y:0,duration:reduced?.04:.8,ease:'power2.out'},at+(reduced?0:.35));
  }
  tl.to({}, {duration:1.25},4.55);
  tl.eventCallback('onUpdate',()=>mark(tl.time()<1.65?0:tl.time()<3.95?1:2));mark(0);
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  return()=>{panels.forEach(p=>{p.inert=false;p.removeAttribute('aria-hidden')});active=-1;trigger=null};
 });
}else{document.body.classList.add('plain')}
nav.forEach((b,i)=>b.addEventListener('click',()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(innerWidth<=800||!trigger){panels[i].scrollIntoView({behavior:reduce?'instant':'smooth'});return}
 scrollTo({top:trigger.start+(trigger.end-trigger.start)*stops[i]/tl.duration(),behavior:reduce?'instant':'smooth'});
}));
// Each column uses native overflow: wheel events chain back to the page at its edges.
document.querySelectorAll('.content-scroll').forEach(el=>el.addEventListener('scroll',()=>{}, {passive:true}));
