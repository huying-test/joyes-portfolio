(()=>{
 const pages=new Set(['index.html','skg.html','ireader.html','lingmeichen.html','abilities.html'].map(p=>new URL(p,location.href).pathname));
 for(const item of window.ABILITY_PORTFOLIO?.projects||[])pages.add(new URL(item.url,location.href).pathname);
 for(const path of [...pages]){
  if(path.endsWith('/index.html'))pages.add(path.slice(0,-'index.html'.length));
  if(path.endsWith('.html'))pages.add(path.slice(0,-'.html'.length));
 }
 const stage=document.querySelector('.desktop-stage'),frame=document.querySelector('#portfolio-stage'),loading=document.querySelector('.loading');
 const requested=new URLSearchParams(location.search).get('page')||'index.html';
 let target=new URL(requested,location.href);if(target.origin!==location.origin||!pages.has(target.pathname))target=new URL('index.html',location.href);
 function fit(){const scale=Math.min(innerWidth/1600,innerHeight/900);stage.style.width=1600*scale+'px';stage.style.height=900*scale+'px';frame.style.transform='scale('+scale+')';document.documentElement.style.setProperty('--desktop-scale',scale);}
 fit();addEventListener('resize',fit);
 let detach=()=>{};
 function sync(){try{const url=new URL(frame.contentWindow.location.href);if(url.origin!==location.origin||!pages.has(url.pathname))return;history.replaceState(null,'',url.pathname+url.search+url.hash);document.title=frame.contentDocument.title||'Joye’s portfolio';}catch{}}
 frame.onload=()=>{
  detach();loading.hidden=true;sync();
  const win=frame.contentWindow,doc=frame.contentDocument;
  if(!win||!doc){detach=()=>{};return;}
  const afterClick=()=>setTimeout(sync,0);
  win.addEventListener('hashchange',sync);win.addEventListener('popstate',sync);doc.addEventListener('click',afterClick);
  detach=()=>{doc.removeEventListener('click',afterClick);try{win.removeEventListener('hashchange',sync);win.removeEventListener('popstate',sync)}catch{}};
 };
 addEventListener('hashchange',()=>{try{const url=new URL(frame.contentWindow.location.href);if(url.pathname===location.pathname&&url.search===location.search&&url.hash!==location.hash)frame.contentWindow.location.hash=location.hash}catch{}});
 // The background margins remain scrollable, just like the authored page.
 document.addEventListener('wheel',event=>{
  if(Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  try{
   let win=frame.contentWindow,doc=frame.contentDocument;
   if(doc.querySelector('dialog[open],[aria-modal="true"]'))return;
   const caseFrame=doc.body.classList.contains('case-open')&&!doc.querySelector('.capability-transition')&&doc.querySelector('#case-frame');
   if(caseFrame?.contentWindow){win=caseFrame.contentWindow;doc=caseFrame.contentDocument;}
   if(doc.querySelector('dialog[open],[aria-modal="true"]'))return;
   event.preventDefault();
   const forwarded=new win.WheelEvent('wheel',{deltaY:event.deltaY,deltaX:event.deltaX,deltaMode:event.deltaMode,bubbles:true,cancelable:true});
   doc.dispatchEvent(forwarded);
   if(!forwarded.defaultPrevented)win.scrollBy({top:event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?win.innerHeight:1),behavior:'instant'});
  }catch{}
 },{passive:false});
 frame.src=target.href;
 window.portfolioViewport={frame,fit,width:1600,height:900};
})();
