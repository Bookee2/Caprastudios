/* The model that turns: a run of pictures rendered round it, drawn on a canvas. Drag it sideways, use the arrow keys, change the hour.
   Pictures arrive coarse to fine, so it can be turned after the first few; without this script the page keeps the still.
   A few come when it is near, the rest once it is on screen. Between two pictures it shows a blend of both, and when it comes to rest it asks for a sharper picture of that one place.
   Markup: <figure class="stage turn" data-turn="assets/city/turn" data-count="360" data-hour="dusk" data-fine="https://…/turn"><img …></figure> with [data-turn-hour] buttons inside it. */
(()=>{'use strict';
 const el=document.querySelector('[data-turn]');if(!el)return;
 const root=document.documentElement,base=el.dataset.turn,total=+el.dataset.count,small=matchMedia('(max-width:860px)').matches,save=!!navigator.connection?.saveData,skip=save?8:small?4:1;
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),still=el.querySelector('img'),buttons=[...el.querySelectorAll('[data-turn-hour]')];
 const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||root.classList.contains('motion-off');
 const sets={},name=i=>String(i).padStart(3,'0'),mod=i=>((i%total)+total)%total,PACE=12;                         // the pictures close a circle, so places past the last one wrap; PACE: pictures a second when it turns by itself
 let hour=el.dataset.hour||'dusk',from=hour,mix=1,at=+(el.dataset.start??total*.62),speed=0,held=null,touched=false,near=false,seen=false,frame=0,last=0,sharp=null,asked='',rest=0;

 // Every 16th picture first, then the ones between, so the turn is whole early and smooth soon after.
 function order(){const out=[],had=new Set();for(const s of [16,8,4,2,1])if(s>=skip)for(let i=0;i<total;i+=s)if(!had.has(i)){had.add(i);out.push(i);}return out;}
 function fetchSet(h){
  if(sets[h])return sets[h];
  const set=sets[h]={pics:new Array(total),n:0,queue:order(),parked:[]};
  const next=()=>{if(!seen&&set.n>=total/8){set.parked.push(next);return;}const i=set.queue.shift();if(i===undefined)return;const im=new Image();im.decoding='async';im.src=`${base}/${h}/${name(i)}.avif`;im.decode().then(()=>{set.pics[i]=im;set.n++;if(set.n===1)el.classList.add('is-live');ask();}).catch(()=>{}).finally(next);};
  for(let k=0;k<6;k++)next();
  return set;
 }
 const below=(set,x)=>{for(let i=Math.floor(x),n=total;n--;i--)if(set.pics[mod(i)])return i;return null;},above=(set,x)=>{for(let i=Math.ceil(x),n=total;n--;i++)if(set.pics[mod(i)])return i;return null;};
 function paint(im,a){const w=canvas.width,h=canvas.height,s=Math.max(w/im.naturalWidth,h/im.naturalHeight);c.globalAlpha=a;c.drawImage(im,(w-im.naturalWidth*s)/2,(h-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);}
 function lay(set,a){                                                          // the picture on each side of where we are, the nearer one stronger
  if(!set)return false;let i=below(set,at),j=above(set,at);if(i===null)return false;
  paint(set.pics[mod(i)],a);if(j!==i&&j-i<=8){const f=(at-i)/(j-i);if(f>.02)paint(set.pics[mod(j)],a*f);}else if(j!==i&&j-at<at-i)paint(set.pics[mod(j)],a);
  return true;
 }
 const place=()=>hour+mod(Math.round(at));
 function draw(){
  let any;if(mix<1){any=lay(sets[from],1);any=lay(sets[hour],mix)||any;}else any=lay(sets[hour],1);
  if(sharp&&sharp.key===place()&&mix>=1)paint(sharp.im,sharp.a);
  c.globalAlpha=1;if(any&&still)still.style.visibility='hidden';
 }
 // At rest: the same place again at more than twice the size. If it can't be had, nothing changes.
 function finer(){
  const url=el.dataset.fine,key=place();if(!url||small||save||asked===key)return;asked=key;
  const im=new Image();im.decoding='async';im.src=`${url}/${hour}/${name(mod(Math.round(at)))}.webp`;im.decode().then(()=>{if(asked===key){sharp={im,key,a:0};ask();}}).catch(()=>{});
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
