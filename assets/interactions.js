/* Shared behaviours. Each is an extra: every link and control works without it, and motion off rests them all. */
(()=>{'use strict';
 const root=document.documentElement,motionOff=()=>root.classList.contains('motion-off'),clamp=v=>Math.max(0,Math.min(1,v));
 const scrolled=[];let queued=false;
 const onScroll=fn=>{scrolled.push(fn);fn();};
 const run=()=>{queued=false;scrolled.forEach(fn=>fn());};
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(run);}},{passive:true});addEventListener('resize',run);addEventListener('capra:motion',run);
 const once=(els,cls,threshold=.2)=>{if(!('IntersectionObserver' in window)){els.forEach(el=>el.classList.add(cls));return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add(cls);io.unobserve(e.target);}}),{threshold,rootMargin:'0px 0px -6% 0px'});els.forEach(el=>io.observe(el));};

 // The page's main headline rises once, line by line. Each word rises in its own mask, so a headline that wraps never
 // slides one line through another's place; words on the same visual line share a delay, so it still reads as lines.
 {
  const heads=[...document.querySelectorAll('main h1')];
  const wrap=node=>{const line=document.createElement('rise-line'),inner=document.createElement('rise-in');inner.append(node);line.append(inner);return line;};
  const words=(text,cls)=>text.split(/(\s+)/).filter(Boolean).map(t=>{if(/^\s+$/.test(t))return document.createTextNode(t);let node=document.createTextNode(t);if(cls){const span=document.createElement('span');span.className=cls;span.append(node);node=span;}return wrap(node);});
  heads.forEach(h=>{
   h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());
   h.replaceChildren(...[...h.childNodes].flatMap(n=>n.nodeType===3?words(n.textContent):n.nodeName==='BR'?[n]:words(n.textContent,n.className)));
   let line=-1,last=-Infinity;
   h.querySelectorAll('rise-line').forEach(w=>{const r=w.getBoundingClientRect();if(r.top>last+r.height/2){line++;last=r.top;}w.firstChild.style.setProperty('--i',line);});
  });
  root.classList.add('rise-ready');once(heads,'risen');
  // Once a word is up its mask goes, so the glow around it isn't cut off in a box.
  heads.forEach(h=>h.addEventListener('transitionend',e=>{if(e.target.nodeName==='RISE-IN')e.target.parentNode.classList.add('done');}));
 }
 root.classList.remove('rise-pending');

 // Frames marked data-show come up out of the dark once, as they arrive.
 const shown=[...document.querySelectorAll('[data-show]')];
 if(shown.length&&'IntersectionObserver' in window){root.classList.add('show-ready');once(shown,'is-in',.08);}

 // One picture over another: a range input under the hand moves the line between them.
 document.querySelectorAll('.season-slide').forEach(s=>{const r=s.querySelector('input[type=range]');if(!r)return;const set=()=>s.style.setProperty('--cut',r.value+'%');r.addEventListener('input',set);set();});

 // Process steps: a line draws through the steps as they are read, and each step lights as it is reached.
 document.querySelectorAll('.process-grid').forEach(list=>{
  const steps=[...list.children];list.classList.add('process-live');
  onScroll(()=>{
   const r=list.getBoundingClientRect(),p=motionOff()?1:clamp((innerHeight*.82-r.top)/(innerHeight*.5));
   list.style.setProperty('--p',p.toFixed(4));
   steps.forEach(li=>li.classList.toggle('reached',p*list.clientWidth>=li.offsetLeft-1));
  });
 });

 // Statements marked data-light-words light word by word as they rise through the screen.
 document.querySelectorAll('[data-light-words]').forEach(line=>{
  const words=[];
  const split=node=>[...node.childNodes].forEach(child=>{
   if(child.nodeType===3){const frag=document.createDocumentFragment();child.textContent.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){frag.append(part);return;}const w=document.createElement('span');w.className='w';w.textContent=part;words.push(w);frag.append(w);});child.replaceWith(frag);}
   else if(child.nodeType===1&&child.tagName!=='BR')split(child);
  });
  split(line);line.classList.add('words-ready');
  onScroll(()=>{const r=line.getBoundingClientRect(),p=motionOff()?1:clamp((innerHeight*.88-r.top)/(innerHeight*.4+r.height*.5)),n=Math.round(p*words.length);words.forEach((w,i)=>w.classList.toggle('lit',i<n));});
 });

 // Diagrams marked data-draw draw their paths once, when they arrive.
 const drawn=[...document.querySelectorAll('[data-draw]')];
 if(drawn.length){root.classList.add('draw-ready');once(drawn,'is-drawn',.35);}

 // Two demonstrations on the motion page only: labels that roll (data-roll) and edges that light (.spot).
 document.querySelectorAll('[data-roll]').forEach(el=>{
  const text=el.textContent.trim(),match=text.match(/^(.*?)\s*([↗↓→])$/u),label=match?match[1]:text,arrow=match?match[2]:'';
  const spoken=document.createElement('span'),roll=document.createElement('span');
  spoken.className='sr-only';spoken.textContent=label;roll.className='roll';roll.setAttribute('aria-hidden','true');
  [...label].forEach((character,i)=>{const letter=document.createElement('span');letter.className='ch';letter.style.setProperty('--i',i);letter.textContent=character;roll.append(letter);});
  el.replaceChildren(spoken,roll);
  if(arrow){const mark=document.createElement('span');mark.className='arrow';mark.setAttribute('aria-hidden','true');mark.textContent=arrow;el.append(mark);}
 });
 let frame=0,target=null,x=0,y=0;
 function paint(){frame=0;if(!target)return;const r=target.getBoundingClientRect();target.style.setProperty('--mx',`${x-r.left}px`);target.style.setProperty('--my',`${y-r.top}px`);}
 document.querySelectorAll('.spot').forEach(el=>el.addEventListener('pointermove',event=>{if(event.pointerType!=='mouse')return;target=el;x=event.clientX;y=event.clientY;if(!frame)frame=requestAnimationFrame(paint);},{passive:true}));
})();
