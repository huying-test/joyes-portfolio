// Desktop presentation only; the authored page and all of its interactions stay intact.
(()=>{
 if(window.parent!==window||navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||!/^https?:$/.test(location.protocol))return;
 const entry=document.currentScript;
 const page=entry.hasAttribute('data-portfolio-home')
  ? new URL('index.html'+location.search+location.hash,entry.src).href
  : location.href;
 const shell=new URL('desktop-preview.html',entry.src);shell.searchParams.set('page',page);location.replace(shell.href);
})();
