(() => {
  'use strict';
  const home=document.querySelector('#home.joye-home');
  if (!home) return;
  const $=selector=>home.querySelector(selector);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');

  // The gum hotspot follows the photographed bubble through the two art-directed cover crops.
  const frame=$('.sky img'), hit=$('.bubble-hit');
  const small=matchMedia('(max-aspect-ratio:1/1)');
  function fit(){
    const w=home.clientWidth,h=home.clientHeight;
    const [iw,ih,x,y,d]=small.matches?[941,1672,371,1259,139]:[1672,941,1047,536,145];
    const k=Math.max(w/iw,h/ih), [px,py]=getComputedStyle(frame).objectPosition.split(' ').map(s=>parseFloat(s)/100);
    for(const [name,v] of Object.entries({
      'gum-x':(w-iw*k)*px+x*k,'gum-y':(h-ih*k)*py+y*k,'diameter':d*k,
      'gum-bx':(d*.5-x)*k,'gum-by':(d*.5-y)*k,'img-width':iw*k,'img-height':ih*k
    })) home.style.setProperty('--'+name,v+'px');
  }
  new ResizeObserver(fit).observe(home);
  fit();
  hit.onclick=()=>{
    if(motion.matches||home.classList.contains('popping'))return;
    home.classList.add('popping');
    setTimeout(()=>home.classList.remove('popping'),580);
    const r=hit.getBoundingClientRect(),b=home.getBoundingClientRect();
    for(let i=0;i<15;i++){
      const dot=document.createElement('i'),angle=2*Math.PI*i/15,rad=r.width*(.9+Math.random()*1.6);
      dot.className='fizz';
      dot.style.cssText='top:'+(r.top-b.top+r.height/2)+'px;left:'+(r.left-b.left+r.width/2)+'px;width:'+r.width*(.08+Math.random()*.3)+'px';
      home.append(dot);
      const x=Math.cos(angle)*rad, y=Math.sin(angle)*rad;
      const a=dot.animate([{transform:'scale(.2)',opacity:0},{offset:.4,transform:'translate('+x*.64+'px,'+y*.64+'px)',opacity:1},{transform:'translate('+x+'px,'+(y-120)+'px) scale(.65)',opacity:0}],{duration:900+Math.random()*700,easing:'cubic-bezier(.2,.62,.32,1)'});
      a.onfinish=()=>dot.remove();
    }
  };

  // A domed, five-point metal pin. Bake its surface normals once, then move
  // the studio reflections with the cursor instead of redrawing the mesh.
  function makePin(canvas){
    const ctx=canvas.getContext('2d'),size=canvas.width,half=size/2;
    const count=size*size, z=new Float32Array(count),normals=new Float32Array(count*3);
    const output=ctx.createImageData(size,size);
    const env=[
      [-1,13,22,53],[-.85,74,103,146],[-.74,218,240,255],[-.64,255,255,255],
      [-.56,183,216,255],[-.44,91,119,169],[-.34,225,237,255],[-.16,255,255,255],
      [-.12,184,193,218],[-.08,33,41,74],[.05,12,20,41],[.08,253,241,249],
      [.2,255,255,255],[.32,102,126,171],[.4,36,47,76],[.42,12,10,24],
      [.5,120,145,188],[.62,251,252,255],[.72,255,221,238],[.84,79,98,142],[1,237,255,255]
    ];
    const ramp=new Uint8ClampedArray(512*3);
    for(let j=0;j<512;j++){
      const v=j/256-1,k=env.findIndex(e=>e[0]>v),a=env[k-1],b=env[k],t=(v-a[0])/(b[0]-a[0]);
      for(let c=0;c<3;c++)ramp[j*3+c]=a[c+1]+(b[c+1]-a[c+1])*t;
    }
    for(let i=0;i<count;i++){
      const x=((i%size)-half)/half,y=(Math.floor(i/size)-half)/half;
      let f=0;
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4, u=x*Math.cos(a)+y*Math.sin(a), v=x*Math.sin(a)-y*Math.cos(a);
        const r=Math.max(0,1-((u*u)/.045+((v-.39)**2)/.42));
        f+=r**2;
      }
      const r=x*x+y*y;
      const center=Math.max(0,1-r/.34);
      const h=.36*center*center+.065*f;
      z[i]=h>.010 ? Math.sqrt(h-.010)*.66:0;
    }
    for(let i=size;i<count-size;i++){
      if(!z[i]) continue;
      const dx=(z[i+1]-z[i-1])*half*.5,dy=(z[i+size]-z[i-size])*half*.5;
      const c=2/(1+dx*dx+dy*dy);
      normals[i*3]=dx*c;normals[i*3+1]=dy*c;normals[i*3+2]=c-1;
      output.data[i*4+3]=Math.min(255,10500*z[i]);
    }
    return (mx=0,my=0)=>{
      for(let i=0;i<count;i++){
        if(!z[i])continue;
        const x=normals[3*i],y=normals[3*i+1],w=normals[3*i+2];
        const v=y*.83+x*(.21+mx*.1)-w*(.18+my*.14)+.35*x*w;
        const j=3*Math.max(0,Math.min(511,Math.trunc(256-255*v)));
        const h=Math.max(0,1-10*((x-.59+mx*.18)**2+(y-.64+my*.19)**2+(w-.49)**2));
        for(let k=0;k<3;k++)output.data[i*4+k]=ramp[j+k]+h*230+(w<-.74?44:0);
      }
      ctx.putImageData(output,0,0);
    };
  }
  const paint=makePin($('.foil canvas'));paint();
  let dx=0,dy=0,raf;
  function updatePin(x,y){
    if(motion.matches)return;
    dx=x;dy=y;
    if(!raf)raf=requestAnimationFrame(()=>{
      home.style.setProperty('--star-x',dx*13+'px');home.style.setProperty('--star-y',dy*13+'px');
      paint(dx,dy);raf=0;
    });
  }
  home.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')updatePin(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)});
  home.addEventListener('pointerleave',()=>updatePin(0,0));
})();
