/* The model that turns: a run of pictures rendered round it, drawn on a canvas. Drag it sideways, use the arrow keys, change the hour.
   Pictures arrive coarse to fine, so it can be turned after the first few; without this script the page keeps the still.
   A few come when it is near, the rest once it is on screen. Each has a small map of how far everything in it is, so between two places both pictures are moved to where we are before they are
   mixed, and nothing doubles; without WebGL it shows the nearest picture. When it comes to rest it asks for a sharper picture of that one place.
   Markup: <figure class="stage turn" data-turn="assets/city/turn" data-count="360" data-hour="dusk" data-fine="https://…/turn"><img …></figure> with [data-turn-hour] buttons inside it. */
(()=>{'use strict';
 const el=document.querySelector('[data-turn]');if(!el)return;
 const root=document.documentElement,base=el.dataset.turn,total=+el.dataset.count,small=matchMedia('(max-width:860px)').matches,save=!!navigator.connection?.saveData,skip=save?8:small?4:1;
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'}),c=gl?null:canvas.getContext('2d'),still=el.querySelector('img'),buttons=[...el.querySelectorAll('[data-turn-hour]')];
 const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||root.classList.contains('motion-off');
 const sets={},name=i=>String(i).padStart(3,'0'),mod=i=>((i%total)+total)%total,PACE=12;                         // the pictures close a circle, so places past the last one wrap; PACE: pictures a second when it turns by itself
 let hour=el.dataset.hour||'dusk',from=hour,mix=1,at=+(el.dataset.start??total*.62),speed=0,held=null,touched=false,near=false,seen=false,frame=0,last=0,sharp=null,asked='',rest=0;

 // Every 16th picture first, then the ones between, so the turn is whole early and smooth soon after.
 function order(){const out=[],had=new Set();for(const s of [16,8,4,2,1])if(s>=skip)for(let i=0;i<total;i+=s)if(!had.has(i)){had.add(i);out.push(i);}return out;}
 function fetchSet(h){
  if(sets[h])return sets[h];
  const set=sets[h]={pics:new Array(total),n:0,queue:order(),parked:[]};
  const next=()=>{if(!seen&&set.n>=total/8){set.parked.push(next);return;}const i=set.queue.shift();if(i===undefined)return;const im=new Image();im.decoding='async';im.src=`${base}/${h}/${name(i)}.avif`;const far=new Image();far.decoding='async';if(gl)far.src=`${base}/depth/${name(i)}.webp`;Promise.all([im.decode(),gl&&far.decode()]).then(()=>{im.far=far;im.at=i;set.pics[i]=im;set.n++;if(set.n===1)el.classList.add('is-live');ask();}).catch(()=>{}).finally(next);};
  for(let k=0;k<6;k++)next();
  return set;
 }
 const below=(set,x)=>{for(let i=Math.floor(x),n=total;n--;i--)if(set.pics[mod(i)])return i;return null;},above=(set,x)=>{for(let i=Math.ceil(x),n=total;n--;i++)if(set.pics[mod(i)])return i;return null;};
 // The picture round the middle of downtown: metres, one camera a degree. Every pixel of the view we want looks up how far its spot is, finds that spot in a real picture, and corrects itself a few times.
 const VERT='attribute vec2 p;varying vec2 v;uniform vec2 crop;void main(){v=p*crop*.5+.5;gl_Position=vec4(p,0.,1.);}';
 const FRAG=`precision highp float;varying vec2 v;uniform sampler2D A,B,Fa,Fb;uniform float at,a0,b0,mixAB,alpha;
  void cam(float d,out vec3 e,out vec3 t,out vec3 r,out vec3 u){float k=radians(d);e=vec3(cos(k)*1.25,sin(k)*1.25,.3);t=normalize(-e);r=normalize(cross(t,vec3(0.,0.,1.)));u=cross(r,t);}
  vec3 ray(vec2 q,vec3 t,vec3 r,vec3 u){return t+(q.x-.5)*r+(q.y-.5)*.5625*u;}
  vec4 look(sampler2D P,sampler2D F,float k){vec3 e,t,r,u,e2,t2,r2,u2;cam(at,e,t,r,u);cam(k,e2,t2,r2,u2);vec3 d=ray(v,t,r,u);float q=texture2D(F,v).r/.7,was=q;vec2 w=v;
   for(int i=0;i<6;i++){vec3 x=(e-e2)*q+d;w=vec2(dot(x,r2),dot(x,u2)/.5625)/dot(x,t2)+.5;float n=texture2D(F,w).r/.7;was=q;q=n/max(dot((e2-e)*n+ray(w,t2,r2,u2),t),.2);}
   vec2 o=step(vec2(0.),w)*step(w,vec2(1.));vec2 s=vec2(2.5/480.,2.5/270.);float c0=texture2D(F,w).r,e1=abs(texture2D(F,w+vec2(s.x,0.)).r-c0)+abs(texture2D(F,w-vec2(s.x,0.)).r-c0)+abs(texture2D(F,w+vec2(0.,s.y)).r-c0)+abs(texture2D(F,w-vec2(0.,s.y)).r-c0);float sure=o.x*o.y*exp(-abs(q-was)*60.-max(e1-.03,0.)*45.)+.0005;return vec4(texture2D(P,w).rgb,sure);}
  void main(){vec4 x=look(A,Fa,a0);if(mixAB>.001){vec4 y=look(B,Fb,b0);float m=mixAB*y.a/(mixAB*y.a+(1.-mixAB)*x.a);x.rgb=mix(x.rgb,y.rgb,m);}gl_FragColor=vec4(x.rgb,alpha);}`;
 let G=null,lost=false;const tex=new Map();
 function start(){
  const sh=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o;},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){lost=true;return;}
  gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);G={};for(const n of['A','B','Fa','Fb','at','a0','b0','mixAB','alpha','crop'])G[n]=gl.getUniformLocation(p,n);['A','B','Fa','Fb'].forEach((n,i)=>gl.uniform1i(G[n],i));
 }
 function texture(im,key,kind){                                                  // the last dozen or so stay on the graphics card
  let t=tex.get(key);if(t){tex.delete(key);tex.set(key,t);return t;}
  t=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,kind,kind,gl.UNSIGNED_BYTE,im);for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
  tex.set(key,t);if(tex.size>28){const[k,o]=tex.entries().next().value;gl.deleteTexture(o);tex.delete(k);}return t;
 }
 const near2=(a,b)=>a+((b-a+total*1.5)%total-total/2);                            // the same angle, on this side of the wrap
 function put(x,y,f,a){
  const w=canvas.width/canvas.height,r=16/9,bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);},deg=360/total,F=k=>texture(k.far,'f'+k.at,gl.LUMINANCE),P=k=>texture(k,k.src,gl.RGB),tx=P(x),ty=P(y),fx=F(x),fy=F(y);bind(0,tx);bind(1,ty);bind(2,fx);bind(3,fy);
  gl.uniform1f(G.at,at*deg);gl.uniform1f(G.a0,near2(at,x.at)*deg);gl.uniform1f(G.b0,near2(at,y.at)*deg);gl.uniform1f(G.mixAB,f);gl.uniform1f(G.alpha,a);gl.uniform2f(G.crop,Math.min(1,w/r),Math.min(1,r/w));gl.drawArrays(gl.TRIANGLES,0,3);
 }
 function paint(im,a){const w=canvas.width,h=canvas.height,s=Math.max(w/im.naturalWidth,h/im.naturalHeight);c.globalAlpha=a;c.drawImage(im,(w-im.naturalWidth*s)/2,(h-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);}
 function lay(set,a){                                                            // the picture on each side of where we are, the nearer one stronger
  if(!set)return false;const i=below(set,at),j=above(set,at);if(i===null)return false;const x=set.pics[mod(i)],y=set.pics[mod(j)],f=j===i?0:(at-i)/(j-i);
  if(!gl){paint(f>.5?y:x,a);return true;}
  if(j-i>8)put(f>.5?y:x,f>.5?y:x,0,a);else put(x,y,f*f*(3-2*f),a);return true;
 }
 const place=()=>hour+mod(Math.round(at));
 function draw(){
  if(gl){if(lost)return;if(!G)start();if(lost)return;gl.viewport(0,0,canvas.width,canvas.height);}
  let any;if(mix<1){any=lay(sets[from],1);any=lay(sets[hour],mix)||any;}else any=lay(sets[hour],1);
  if(sharp&&sharp.key===place()&&mix>=1&&!speed){if(gl)put(sharp.im,sharp.im,0,sharp.a);else paint(sharp.im,sharp.a);}
  if(c)c.globalAlpha=1;if(any&&still)still.style.visibility='hidden';
 }
 // At rest: the same place again at more than twice the size. If it can't be had, nothing changes.
 function finer(){
  const url=el.dataset.fine,key=place();if(!url||small||save||asked===key)return;asked=key;
  const im=new Image();im.decoding='async';im.crossOrigin='anonymous';im.src=`${url}/${hour}/${name(mod(Math.round(at)))}.webp`;im.decode().then(()=>{if(asked===key){im.at=mod(Math.round(at));im.far=sets[hour].pics[im.at]?.far;if(gl&&!im.far)return;sharp={im,key,a:0};ask();}}).catch(()=>{});
 }
 function step(t){
  frame=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;let busy=false;
  if(mix<1){if(sets[hour].n>4)mix=Math.min(1,mix+dt/(calm()?.12:.7));busy=true;}
  const auto=!touched&&seen&&!calm()&&sets[hour]?.n>16;
  if(!held){
   if(Math.abs(speed)>.6){at+=speed*dt;speed*=Math.exp(-dt*3.2);busy=true;}
   else if(auto){at+=dt*PACE;busy=true;}                                   // it turns by itself, slowly, until somebody takes hold of it
   else{speed=0;const g=Math.round(at)-at;if(Math.abs(g)>.004){at+=g*Math.min(1,dt*12);busy=true;}else at=Math.round(at);}      // settle on a whole picture
   if(at<0||at>=total)at=mod(at);
  }else busy=true;
  if(busy)rest=t;else if(t-rest>140)finer();
  if(sharp&&sharp.a<1&&!busy)sharp.a=Math.min(1,sharp.a+dt*4);
  draw();
  if(busy||!touched&&seen&&!calm()||!busy&&t-rest<=140||sharp&&sharp.a<1&&sharp.key===place())ask();
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;canvas.remove();if(still)still.style.visibility='';});
 function ask(){if(!frame)frame=requestAnimationFrame(step);}
 function size(){const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);draw();}
 function to(h){if(h===hour)return;from=hour;hour=h;mix=0;sharp=null;asked='';fetchSet(h);buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.turnHour===h)));ask();}

 el.append(canvas);el.tabIndex=0;el.setAttribute('role','group');new ResizeObserver(size).observe(el);
 buttons.forEach(b=>b.addEventListener('click',()=>to(b.dataset.turnHour)));el.querySelectorAll('[data-turn-controls]').forEach(b=>{b.hidden=false;});
 const per=()=>total/3.4/el.clientWidth;                                      // pictures per pixel dragged: once round in three and a half widths
 el.addEventListener('pointerdown',e=>{if(e.target.closest('button,a')||e.button)return;held={x:e.clientX,t:e.timeStamp};touched=true;speed=0;el.setPointerCapture(e.pointerId);el.classList.add('is-held');ask();});
 el.addEventListener('pointermove',e=>{if(!held)return;const d=(held.x-e.clientX)*per(),dt=Math.max(1,e.timeStamp-held.t)/1000;at=mod(at+d);speed=Math.max(-150,Math.min(150,speed*.6+d/dt*.4));held={x:e.clientX,t:e.timeStamp};ask();});
 const drop=()=>{if(!held)return;held=null;el.classList.remove('is-held');if(calm())speed=0;ask();};el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop);
 el.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!k||e.target!==el)return;e.preventDefault();touched=true;if(calm())at=mod(Math.round(at)+k*6);else speed=Math.max(-90,Math.min(90,speed+k*26));ask();});
 if('IntersectionObserver' in window){
  new IntersectionObserver(es=>{if(es[0].isIntersecting&&!near){near=true;fetchSet(hour);}},{rootMargin:'900px 0px'}).observe(el);
  new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen){for(const s of Object.values(sets))s.parked.splice(0).forEach(f=>f());ask();}},{threshold:.35}).observe(el);
 }else{seen=true;fetchSet(hour);}
})();
