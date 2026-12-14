// Desktop presentation only; the authored page and all of its interactions stay intact.
(()=>{
 if(window.parent!==window||navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||!/^https?:$/.test(location.protocol))return;
 const page=location.href;
 const shell=new URL('desktop-preview.html',document.currentScript.src);shell.searchParams.set('page',page);location.replace(shell.href);
})();
