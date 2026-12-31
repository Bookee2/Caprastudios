/* The homepage: a film that names the place it is over, a list that fills the screen with the place under the hand, and four things to do with a model.
   Without this script the film shows its first picture, every place in the list is a plain link and the first of the four stays on. */
(()=>{'use strict';
 const root=document.documentElement,calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||root.classList.contains('motion-off'),$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
 const watch=(el,fn,o)=>{if('IntersectionObserver' in window)new IntersectionObserver(e=>fn(e[e.length-1].isIntersecting),o).observe(el);else fn(true);};

 // the header stands in the film until the film has gone by
 const header=$('.site-header'),sky=$('.sky');
 if(header&&sky){let f=0;const over=()=>{f=0;header.classList.toggle('over',scrollY<50);header.classList.toggle('in-sky',scrollY<sky.offsetHeight-header.offsetHeight/2);};addEventListener('scroll',()=>{f||=requestAnimationFrame(over);},{passive:true});addEventListener('resize',over);over();}

 // the film: six places, the same length each
 const film=$('[data-sky]');
 if(film){
  const legs=$$('[data-leg]'),toggle=$('[data-sky-toggle]'),link=$('[data-now-link]'),now=$('[data-now]'),links=['https://capra-city.pages.dev/','https://boston.capra-city.pages.dev/','https://vancouver.capra-city.pages.dev/','https://atlanta.capra-city.pages.dev/midtown/',null,'https://linville.capra-city.pages.dev/'];
  let wanted=!calm(),chosen=false,seen=true,at=-1,frame=0;
  const name=i=>$('b',legs[i]).textContent;
  const paint=()=>{const d=film.duration||30,each=d/legs.length,t=film.currentTime%d,i=Math.min(legs.length-1,Math.floor(t/each));legs.forEach((b,k)=>b.style.setProperty('--p',k<i?1:k>i?0:((t-i*each)/each).toFixed(4)));
   if(i!==at){at=i;legs.forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));if(now)now.textContent=name(i);if(link){const u=links[i];link.href=u||'#cities';if(u){link.target='_blank';link.rel='noopener noreferrer';link.innerHTML=`Open ${name(i)} ↗<span class="sr-only"> (opens in a new tab)</span>`;}else{link.removeAttribute('target');link.textContent='See the places ↓';}}}};
  const tick=()=>{paint();frame=film.paused?0:requestAnimationFrame(tick);};
  const run=()=>{toggle.classList.toggle('is-off',!wanted);toggle.setAttribute('aria-label',wanted?'Pause the film':'Play the film');if(wanted&&seen&&document.visibilityState==='visible')film.play().catch(()=>{});else film.pause();};
  film.addEventListener('play',()=>{if(!frame)tick();});film.addEventListener('seeked',paint);film.addEventListener('loadedmetadata',paint);
  legs.forEach((b,i)=>b.addEventListener('click',()=>{film.currentTime=(film.duration||30)/legs.length*i+.02;paint();}));
  toggle.hidden=false;toggle.addEventListener('click',()=>{wanted=!wanted;chosen=true;run();});
  document.addEventListener('visibilitychange',run);watch(film,v=>{seen=v;run();},{threshold:.1});
  new MutationObserver(()=>{if(!chosen){wanted=!calm();run();}}).observe(root,{attributes:true,attributeFilter:['class']});
  paint();run();
 }

 // the places: the row under the pointer, or the one nearest the middle of the screen, fills it
 const list=$('.index-list');
 if(list){
  const rows=$$('li>*',list),pics=$$('.index-pics img');let on=-1,held=false,f=0;
  const show=i=>{if(i===on||i<0)return;on=i;rows.forEach((r,k)=>r.classList.toggle('is-on',k===i));pics.forEach((p,k)=>p.classList.toggle('is-on',k===i));const next=pics[i+1];if(next)next.loading='eager';pics[i].loading='eager';};
  const middle=()=>{f=0;if(held)return;const y=innerHeight*.5;let best=0,far=1e9;rows.forEach((r,k)=>{const q=r.getBoundingClientRect(),d=Math.abs(q.top+q.height/2-y);if(d<far){far=d;best=k;}});show(best);};
  rows.forEach((r,k)=>{r.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){held=true;show(k);}});r.addEventListener('focus',()=>show(k));});
  list.addEventListener('pointerleave',()=>{held=false;});
  addEventListener('scroll',()=>{held=false;f||=requestAnimationFrame(middle);},{passive:true});addEventListener('resize',middle);middle();
  watch(list,v=>{if(v)pics.forEach(p=>{p.loading='eager';});},{rootMargin:'600px'});
 }

 // four things to do: each plays once and hands over to the next, until somebody chooses
 const stage=$('[data-moves]');
 if(stage){
  const tabs=$$('[role=tab]',stage),panels=$$('.move',stage);let at=0,seen=false,mine=false,frame=0,t0=0;
  const slide=$('.season-slide',panels[1]),range=$('input',slide),cut=v=>{range.value=v;slide.style.setProperty('--cut',v+'%');};
  range.addEventListener('pointerdown',()=>{mine=true;});range.addEventListener('input',()=>{mine=true;});
  const film=i=>$('video',panels[i]);
  const go=(i,focus)=>{at=i;t0=0;panels.forEach((p,k)=>{p.hidden=k!==i;p.classList.toggle('is-on',k===i);const v=film(k);if(v&&k!==i)v.pause();});tabs.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1;b.style.setProperty('--p',0);});if(focus)tabs[i].focus();play();};
  const play=()=>{const v=film(at);if(v&&!v.src&&(seen||mine))v.src=v.dataset.src;if(v){if(seen&&!calm()){v.loop=mine;if(v.ended)v.currentTime=0;v.play().catch(()=>{});}else v.pause();}if(seen&&!frame)frame=requestAnimationFrame(tick);};
  const tick=t=>{frame=0;if(!seen)return;const v=film(at);let p=0;if(v)p=v.duration?v.currentTime/v.duration:0;else{t0||=t;p=Math.min(1,(t-t0)/6000);if(!mine&&!calm())cut((50-46*Math.sin(p*Math.PI*2)).toFixed(1));}
   tabs[at].style.setProperty('--p',mine||calm()?1:p.toFixed(4));if(!mine&&!calm()&&p>=.998)return go((at+1)%panels.length);frame=requestAnimationFrame(tick);};
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>{mine=true;go(i);});b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();mine=true;go((i+k+tabs.length)%tabs.length,true);}});});
  watch(stage,v=>{seen=v;play();},{threshold:.25});addEventListener('capra:motion',play);
 }
})();
