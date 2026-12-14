/* Original mesh implementation: two pinned corners, Verlet constraints,
   pointer drag and damped recovery. Textures are the client's two Neo 3 originals. */
(()=>{
 const frames=[...document.querySelectorAll('.cloth-frame')], reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let paused=false;const systems=[];
 const pause=document.querySelector('.pause-cloth');pause.onclick=()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'播放动效':'暂停动效'};
 document.querySelector('.reset-cloth').onclick=()=>systems.forEach(s=>s.reset());
 const VS=`attribute vec3 aPosition;attribute vec3 aNormal;attribute vec2 aUv;uniform vec2 uScale;varying vec2 vUv;varying vec3 vNormal;varying vec3 vPosition;void main(){float depth=1.0/(1.0-aPosition.z*.28);gl_Position=vec4(aPosition.x*uScale.x*depth,aPosition.y*uScale.y*depth,-aPosition.z*.3,1.);vUv=aUv;vNormal=aNormal;vPosition=aPosition;}`;
 const FS=`precision mediump float;uniform sampler2D uTexture;varying vec2 vUv;varying vec3 vNormal;varying vec3 vPosition;void main(){vec3 n=normalize(vNormal);if(n.z<0.)n=-n;vec3 color=texture2D(uTexture,vUv).rgb;float light=.78+.22*max(dot(n,normalize(vec3(-.3,.4,1.))),0.);float gloss=pow(max(dot(reflect(vec3(.15,-.3,-1.),n),vec3(0.,0.,1.)),0.),32.);vec3 foil=vec3(.85,.88,1.)*.035*gloss;gl_FragColor=vec4(color*light+foil,1.);}`;
 function make(frame,index){
  const canvas=frame.querySelector('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)return;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Cloth shader compile failed');return s}
  let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VS));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Cloth shader link failed')}catch(e){canvas.hidden=true;return}
  gl.useProgram(program);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const cols=25,rows=33,count=cols*rows,width=.75;
  const pos=new Float32Array(count*3),prev=new Float32Array(count*3),rest=new Float32Array(count*3),normals=new Float32Array(count*3),uv=new Float32Array(count*2),indices=[],links=[];
  const pin=new Uint8Array(count);pin[0]=pin[cols-1]=1;
  function reset(){for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let i=y*cols+x,u=x/(cols-1),v=y/(rows-1);pos[i*3]=rest[i*3]=(u-.5)*width;pos[i*3+1]=rest[i*3+1]=.5-v;pos[i*3+2]=rest[i*3+2]=.008*Math.sin(u*7+v*3)*(v);uv[i*2]=u;uv[i*2+1]=v}prev.set(pos);held=-1;}
  let sx=1.97,sy=1.78;let held=-1,targetX=0,targetY=0,offsetX=0,offsetY=0;
  reset();
  function link(a,b,k){let d=0;for(let c=0;c<3;c++)d+=(rest[a*3+c]-rest[b*3+c])**2;links.push([a,b,Math.sqrt(d),k])}
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=y*cols+x;if(x<cols-1)link(i,i+1,1);if(y<rows-1)link(i,i+cols,1);if(x<cols-1&&y<rows-1){link(i,i+cols+1,.65);link(i+1,i+cols,.65);indices.push(i,i+cols,i+1,i+1,i+cols,i+cols+1)}if(x<cols-2)link(i,i+2,.22);if(y<rows-2)link(i,i+2*cols,.22)}
  function buffer(name,size,data,usage){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage);const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,0,0);return b}
  const pb=buffer('aPosition',3,pos,gl.DYNAMIC_DRAW),nb=buffer('aNormal',3,normals,gl.DYNAMIC_DRAW);buffer('aUv',2,uv,gl.STATIC_DRAW);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  let ready=false,lost=false;const im=new Image();im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);ready=true;frame.classList.add('live');draw()};im.onerror=()=>{canvas.hidden=true};im.src=frame.dataset.source;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;frame.classList.remove('live')});
  canvas.addEventListener('webglcontextrestored',()=>{frame.classList.remove('live');canvas.hidden=true});
  function pointer(e){const b=canvas.getBoundingClientRect();return[(2*(e.clientX-b.left)/b.width-1)/sx,(1-2*(e.clientY-b.top)/b.height)/sy]}
  function nearest(p){let best=-1,dist=.13**2;for(let i=0;i<count;i++){if(pin[i])continue;let factor=1/(1-pos[i*3+2]*.28),d=(pos[i*3]*factor-p[0])**2+(pos[i*3+1]*factor-p[1])**2;if(d<dist){dist=d;best=i}}return best}
  canvas.addEventListener('pointerdown',e=>{if(reduced.matches||paused||(e.pointerType==='mouse'&&e.button!==0))return;const p=pointer(e),i=nearest(p);if(i<0)return;held=i;offsetX=pos[i*3]-p[0];offsetY=pos[i*3+1]-p[1];targetX=p[0]+offsetX;targetY=p[1]+offsetY;canvas.setPointerCapture(e.pointerId);canvas.style.touchAction='none';canvas.classList.add('held');e.preventDefault()});
  canvas.addEventListener('pointermove',e=>{if(held>=0){const p=pointer(e);targetX=Math.max(-.85,Math.min(.85,p[0]+offsetX));targetY=Math.max(-.9,Math.min(.7,p[1]+offsetY));e.preventDefault()}else canvas.style.cursor=nearest(pointer(e))>=0?'grab':'default'});
  function release(){held=-1;canvas.style.touchAction='pan-y';canvas.classList.remove('held')}for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
  function step(t,wind){
   for(let i=0;i<count;i++){if(pin[i])continue;for(let c=0;c<3;c++){let j=i*3+c,p=pos[j],v=Math.max(-.012,Math.min(.012,(p-prev[j])*.965));prev[j]=p;pos[j]=p+v}pos[i*3+1]-=.000025;if(wind)pos[i*3+2]+=.000022*Math.sin(t*1.3+i/cols*.8+index*2)}
   for(let iteration=0;iteration<5;iteration++){
    if(held>=0){let dx=targetX-pos[held*3],dy=targetY-pos[held*3+1];for(let i=0;i<count;i++){if(pin[i])continue;const d=Math.hypot(rest[i*3]-rest[held*3],rest[i*3+1]-rest[held*3+1])/.22,w=d<1?(1-d*d)**2:0;if(w){pos[i*3]+=dx*w*.6;pos[i*3+1]+=dy*w*.6;pos[i*3+2]+=.002*w;prev[i*3]=pos[i*3];prev[i*3+1]=pos[i*3+1]}}}
    for(let l=0;l<links.length;l++){const [a,b,length,k]=links[(iteration%2)?links.length-1-l:l],ai=a*3,bi=b*3;let dx=pos[bi]-pos[ai],dy=pos[bi+1]-pos[ai+1],dz=pos[bi+2]-pos[ai+2],d=Math.hypot(dx,dy,dz)||1,wa=pin[a]||a===held?0:1,wb=pin[b]||b===held?0:1,sum=wa+wb;if(!sum)continue;let f=(d-length)/d*k/sum;pos[ai]+=dx*f*wa;pos[ai+1]+=dy*f*wa;pos[ai+2]+=dz*f*wa;pos[bi]-=dx*f*wb;pos[bi+1]-=dy*f*wb;pos[bi+2]-=dz*f*wb}
    for(const i of [0,cols-1]){pos.set(rest.subarray(i*3,i*3+3),i*3);prev.set(rest.subarray(i*3,i*3+3),i*3)}
   }
  }
  for(let i=0;i<120;i++)step(0,false);
  function draw(){if(!ready||lost)return;const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,1.5),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}sy=Math.min(1.78,2.4*r.width/r.height);sx=sy*r.height/r.width;gl.uniform2f(gl.getUniformLocation(program,"uScale"),sx,sy);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=y*cols+x,l=(y*cols+Math.max(0,x-1))*3,r=(y*cols+Math.min(cols-1,x+1))*3,u=(Math.max(0,y-1)*cols+x)*3,d=(Math.min(rows-1,y+1)*cols+x)*3,ax=pos[r]-pos[l],ay=pos[r+1]-pos[l+1],az=pos[r+2]-pos[l+2],bx=pos[u]-pos[d],by=pos[u+1]-pos[d+1],bz=pos[u+2]-pos[d+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,len=Math.hypot(nx,ny,nz)||1;normals[i*3]=nx/len;normals[i*3+1]=ny/len;normals[i*3+2]=nz/len}
   gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferSubData(gl.ARRAY_BUFFER,0,normals);gl.bindTexture(gl.TEXTURE_2D,texture);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  }
  let previous=0;function tick(time){requestAnimationFrame(tick);if(time-previous<30)return;previous=time;const scene=document.querySelector('#three'),style=getComputedStyle(scene),r=frame.getBoundingClientRect(),visible=!document.hidden&&!scene.hidden&&style.visibility!=='hidden'&&parseFloat(style.opacity)>0&&r.bottom>0&&r.top<innerHeight;if(!visible||!ready||lost)return;if(!paused&&!reduced.matches){step(time*.001,true);step(time*.001,true)}draw()}
  requestAnimationFrame(tick);new ResizeObserver(draw).observe(frame);return{reset:()=>{reset();for(let i=0;i<120;i++)step(0,false);draw()}};
 }
 frames.forEach((f,i)=>{try{const s=make(f,i);if(s)systems.push(s)}catch(e){f.classList.remove('live');f.querySelector('canvas').hidden=true}});
})();
