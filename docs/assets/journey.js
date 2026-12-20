/* Normal page scroll is the time line. No wheel traps or forced scroll snapping. */
(() => {
  'use strict';
  const city = document.body.dataset.city;
  const en = document.documentElement.lang==='en';
  const t=(a,b)=>en?b:a;
  const id=key=>document.getElementById(key);
  const one=sel=>document.querySelector(sel);
  const all=sel=>[...document.querySelectorAll(sel)];
  const limit=(x,from,to)=>Math.max(from,Math.min(to,x));
  const set=(el,value)=>el.setAttribute('aria-pressed',String(value));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const viewer=one(city?'.hero':'.frontispiece');
  const studio=window.TripStudio;
  if (!viewer || !window.TripPainting || (city && (!studio || !window.TripJourney))) return;
  const paint=window.TripPainting.create(viewer,!city,studio?.presence,wet=>studio?.tone(wet ? 493.88 : 659.26,.033));
  if (!paint) return;
  document.documentElement.classList.add('illustrated');

  function drag(pan,finish) {
    let anchor=null;
    viewer.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0 || e.target.closest('a,button,input,.intro,.invitation,.passage-copy,.cover-dock,.routebar')) return;
      const rect=viewer.getBoundingClientRect();
      anchor={x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,scroll:window.scrollY,id:e.pointerId,held:false};
    });
    viewer.addEventListener('pointermove',e=>{
      if (!anchor || anchor.id!==e.pointerId) return;
      const dx=anchor.x-e.clientX, dy=Math.abs(anchor.y-e.clientY);
      if (!anchor.held && dy>10 && dy>Math.abs(dx)) {anchor=null;return;}
      if (!anchor.held && Math.abs(dx)>10 && Math.abs(dx)>dy*1.15) {
        viewer.setPointerCapture(e.pointerId);anchor.held=true;viewer.classList.add('panning');
      }
      if (anchor.held) pan(dx,anchor);
    });
    viewer.addEventListener('pointerup',e=>{
      const start=anchor;
      if(!start || e.pointerId!==start.id) return;
      anchor=null;
      viewer.classList.remove('panning');
      if (start.held) finish(start.x-e.clientX,start);
      else if (Math.abs(e.clientX-start.x)<8 && Math.abs(e.clientY-start.y)<8) {
        paint.dot(e.clientX-start.left,e.clientY-start.top);
      }
    });
    const cancel=()=>{anchor=null;viewer.classList.remove('panning');};
    viewer.addEventListener('pointercancel',cancel);
    viewer.addEventListener('lostpointercapture',cancel);
  }
  function isTyping(e) { return e.target.closest('input, textarea, select, [contenteditable], dialog') || e.metaKey || e.ctrlKey || e.altKey; }
  if (!city) {
    const picks=all('.pick');
    let view=0;
    function choose(i) {
      view=(i+picks.length)%picks.length;
      const btn=picks[view], data=btn.dataset;
      for (const el of picks) set(el,el===btn);
      viewer.dataset.view=data.place;
      paint.preview(data.place);
      id('invitation-line').textContent=data.lead;
      id('depart').href=data.to;
      id('depart').querySelector('span').textContent=data.start;
      one('.cover-print img').alt=data.lead;
    }
    picks.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i)));
    id('cover-back').addEventListener('click',()=>choose(view-1));
    id('cover-next').addEventListener('click',()=>choose(view+1));
    document.addEventListener('keydown',e=>{
      if (isTyping(e) || viewer.getBoundingClientRect().bottom<innerHeight*.52) return;
      const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if (step) {e.preventDefault();choose(view+step);if(e.target.closest('.pick'))picks[view].focus({preventScroll:true});}
    });
    drag(()=>{},delta=>{if(Math.abs(delta)>38) choose(view+Math.sign(delta));});
    motion.addEventListener?.('change',()=>paint.calm(motion.matches));
    return;
  }

  const model=window.TripJourney;
  const root=id('journey'), controls=one('.reader'), intro=one('.hero .intro');
  const answers=id('responses'), heading=id('chapter-title'), line=id('chapter-line');
  const spots=all('.stops button');
  const labels=spots.map(b=>b.title);
  const scenes=all('[data-plate]');
  const compact=one('.index-strip');
  const glint=id('inspect');
  const forward=id('forward');
  const fine=id('fine');
  let state=model.fresh(), at=-1, dist=1, top=0;
  let calm=motion.matches, only=false, program=false, frame=0;
  const play=id('travel');
  let glide=0, last=0, distanceAlong=0, hideTimer;
  const voices=[
    t('将行时','Before you go'), t('心情可选，选择后继续。记录仅留在本页。','Optional. Choose to continue. Entries stay on this page.'),
    t('故事设定，地点与距离为艺术合景。','Fictional journey with an illustrated geography.'),
    t('假想行程 · 2026 年 12 月 29 日','Imagined visit · 29 Dec 2026')];
  const symbols=[
    '<path d="m13 2 2.3 7.3L22 12l-6.7 2.6L13 22l-2.7-7.4L3 12l7.3-2.7Z"/><path d="M4 3v4M2 5h4"/>',
    '<path d="M2 11c3 0 5 3 10 0s7 0 10 0M2 16c3 0 5 3 10 0s7 0 10 0M7 6q4-4 8 0"/>',
    '<circle cx="12" cy="10.5" r="6.4"/><path d="M2 17h20M6 20h12"/>',
    '<path d="M4 15a4 4 0 0 1 1-8 6 6 0 0 1 11 1 4 4 0 1 1 2 7M2 17l4-2 3 3 5-7 1 6 5 1"/>',
    '<path d="M18 15A10 10 0 0 1 8 3a9 9 0 1 0 12 12Z"/><path d="M17 4v6m-3-3h6"/>'
  ];
  function make(text,style,act) {
    const button=document.createElement('button');
    button.type='button';button.className=style;button.textContent=text;
    button.addEventListener('click',act);
    answers.append(button);
    return button;
  }
  function skip(key) {
    return make(t('略过','Skip'),'pass',()=>{
      if (state[key]!==null) {
        state=model.mark(state,key,null);
        studio.clearNote();
      }
      go(at+1);
    });
  }
  function experiment(story) {
    // Keep the original research settings unless the reader explicitly follows
    // their own ticket budget or gate time into the matching experiment.
    if (story.value!==null && city!=='hangzhou') {
      const slider = one('.console input[type="range"]');
      slider.value=String(story.value);
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    }
    go(6);
  }
  function choose(key,i) {
    if (state[key]!==i) studio.clearNote();
    state=model.mark(state,key,i);
    const step=at;
    for(const button of answers.querySelectorAll('[data-opt]')) set(button, +button.dataset.opt===i);
    studio.tone([392,493.88,587.33,659.26,783.99][(i+step)%5],.056);
    go(step+1);
  }
  function feeling(story,key) {
    answers.className='responses feeling';
    answers.setAttribute('aria-label',key==='start'?t('出发时的心情','Mood at departure'):t('抵达时的心情','Mood on arrival'));
    story.moods.forEach((m,i)=>{
      const b=make(m,'mood',()=>choose(key,i));
      b.dataset.opt=i;
      b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+symbols[i]+'</svg>');
      set(b,state[key]===i);
    });
    skip(key);
    fine.textContent=voices[1];
  }
  function fork(node,key) {
    answers.className='responses routes';
    answers.setAttribute('aria-label', t('选择行程','Choose your route'));
    node.options.forEach((str,i)=>{
      const el=make(str,'option',()=>choose(key,i));
      el.dataset.opt=i;
      el.insertAdjacentHTML('afterbegin','<i aria-hidden="true">'+(i===0?'A':'B')+'</i>');
      set(el,state[key]===i);
    });
    skip(key);
    fine.textContent=city==='hangzhou'?voices[2]:voices[3]+(city==='xiamen' ? t(' · 限价不是售价',' · Caps, actual prices unknown') : t(' · 按常规开放时间',' · Regular hours'));
  }
  function drawPage(index) {
    const inside = controls.contains(document.activeElement) && (answers.contains(document.activeElement)|| document.activeElement===heading) || intro.contains(document.activeElement);
    at=index;
    const story=model.scene(city,state,en);
    const plate=at<2?0:at<4?1:2;
    root.dataset.art=String(plate);
    viewer.dataset.plate=String(plate); viewer.dataset.page=String(at);
    viewer.classList.toggle('night',at>=4);
    viewer.classList.toggle('beyond',at!==0);
    intro.inert=at!==0 || only;
    controls.inert=only;
    glint.dataset.point=String((at===1 && city==='hangzhou') || (at>1 && at%2) ? 2 : 1);
    glint.querySelector('span').textContent=scenes[plate].dataset.name;
    glint.setAttribute('aria-label',t('看细节，','Look closer, ')+scenes[plate].dataset.name);
    spots.forEach((b,i)=>{
      if (i===at) b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      b.classList.toggle('past',i<at);
    });
    id('folio-num').textContent='0'+(at+1);
    id('prior').disabled=at===0;
    forward.firstElementChild.textContent = at===0?t('向下展开','Scroll to begin'):at===5?t('看试算','Experiment'):t('下一幕','Next');
    id('chapter-no').textContent=labels[at]+'  ·  '+scenes[plate].dataset.name;
    const note=at===2 && state.start!==null?t('出发时','At first')+' '+story.start
      : at===3 && story.present?story.route[0]:at===4 && story.decided?story.footer:'';
    id('memory').textContent=note;
    answers.replaceChildren();
    answers.setAttribute('role','group');
    answers.removeAttribute('aria-label');
    fine.textContent='';
    heading.textContent='';line.textContent='';
    if (at===1) {
      heading.textContent=voices[0];
      line.textContent=story.opening+t(' 带着怎样的心情出发？',' How do you feel setting out?');
      feeling(story,'start');
    } else if (at===2 || at===3) {
      const choice=at===2?story.one:story.two;
      if (choice) {
        heading.textContent=choice.heading;
        line.textContent=choice.body;
        fork(choice,at===2?'first':'second');
      } else {
        heading.textContent=t('沿途看景','Take it in');
        line.textContent=[t('桥上那把红伞，已经走到了桥的另一头。','The red umbrella has reached the other end of the bridge.'),t('阳光从骑楼间漏下来，海风吹动了街边的伞。','Light slips between the arcades. A sea breeze catches the café umbrellas.'),t('雪花落在栏杆上，游人的脚印向着午门延伸。','Snow collects on the rail. A line of footprints leads to the gate.')][['hangzhou','xiamen','beijing'].indexOf(city)];
        answers.className='responses small-actions';
        make(t('继续看景','Keep going'),'primary',()=>go(4));
        make(t('回到岔路','Go back to the choice'),'pass',()=>go(2));
      }
    } else if (at===4) {
      heading.textContent=story.title;
      line.textContent=story.body+t(' 现在呢？',' How do you feel now?');
      feeling(story,'end');
    } else if (at===5) {
      heading.textContent=t('旅行手札','A note to keep');
      line.textContent=(story.route.length?story.route.join('  ·  '):t('沿途看景','The scenic way'))+(story.decided?t('，'+story.footer+'。','. '+story.footer+'.'):'');
      answers.className='responses journal';
      const mood=document.createElement('p');
      mood.className='epilogue';
      mood.textContent=t('出发','Departure')+'  '+story.start+'   →   '+t('抵达','Arrival')+'  '+story.end;
      answers.append(mood);
      make(t('制作明信片','Make a postcard'),'primary',()=>studio.postcard(story)).id='make-card';
      make(t('再走一次','Start again'),'pass',()=>{
        state=model.fresh();studio.clearNote();go(0);
      }).id='replay';
      make(story.test+' ↓','pass study-link',()=>experiment(story)).id='take-result';
      fine.textContent=t('心情由你自己记下。分享网址不含手札内容。','Your mood is yours to record. Shared links leave out the journal.');
    }
    if (at) {
      id('page-live').textContent=only?'':labels[at]+', '+heading.textContent+' '+line.textContent;
      if (!calm) {
        one('.passage-copy').animate?.([{opacity:.26,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:410,easing:'ease-out'});
      }
    }
    if ((inside || program) && !only) (at?heading:id('set-out')).focus({preventScroll:true});
    program=false;
  }
  function read() {
    frame=0;
    const p=limit((window.scrollY-top)/dist,0,5);
    const now=Math.round(p);
    if(now!==at) drawPage(now);
    compact.style.setProperty('--way', (calm?now:p)*20+'%');
    paint.cameraAt(p,state.first,only,state.second);
  }
  function update() { if(!frame) frame=requestAnimationFrame(read); }
  function measure() {
    const rect=root.getBoundingClientRect();
    top=window.scrollY+rect.top;
    dist=Math.max(1,(root.offsetHeight-viewer.offsetHeight)/5);
    if (frame) cancelAnimationFrame(frame);
    read();
  }
  function jump(y) {
    window.scrollTo({top:y,behavior:calm?'instant':'smooth'});
  }
  function go(i) {
    stopTour();
    if (i<0) return;
    if (i>=6) {
      id('story').setAttribute('tabindex','-1');
      id('story').focus({preventScroll:true});
      jump(id('story').getBoundingClientRect().top+window.scrollY);
      return;
    }
    program=document.activeElement.matches(':focus-visible');
    const y=top+i*dist;
    // A chapter jump or restart should not sweep past unrelated decisions
    // or announce every intermediate scene to assistive technology.
    if (Math.abs(i-at)>1) window.scrollTo({top:y,behavior:'instant'});
    else jump(y);
  }
  function muteEffects(value) {
    stopTour();
    calm=value;
    play.hidden=!only || calm;
    set(id('calm'),value);
    viewer.classList.toggle('still',value);
    paint.calm(value);
    update();
  }
  // A finite, opt-in tour. Slow down at each view. Stop on real input.
  function showControls() {
    clearTimeout(hideTimer);
    viewer.classList.remove('coasting');
    if (glide) hideTimer=setTimeout(()=>viewer.classList.add('coasting'),2200);
  }
  viewer.addEventListener('pointermove',()=>{if(glide)showControls();});
  function stopTour() {
    if (glide) cancelAnimationFrame(glide);
    glide=0;
    showControls();
    set(play,false);
    play.querySelector('span').textContent=t('自动展卷','Play the scroll');
  }
  function drift(now) {
    if (!only || calm || document.hidden) { stopTour(); return; }
    const step=Math.min(.098,(now-(last||now))/1000);
    last=now;
    const speed=.086+.087*Math.sin(Math.PI*distanceAlong)**2;
    distanceAlong=Math.min(5,distanceAlong+speed*step);
    window.scrollTo({top:top+dist*distanceAlong,behavior:'instant'});
    if (distanceAlong>=5) {
      stopTour();
      play.querySelector('span').textContent=t('重看长卷','Play again');
    } else glide=requestAnimationFrame(drift);
  }
  play.addEventListener('click',()=>{
    if (glide) {stopTour();return;}
    if (calm || !only) return;
    distanceAlong=limit((window.scrollY-top)/dist,0,5);
    if (distanceAlong>4.97) distanceAlong=0;
    last=0;
    set(play,true);
    play.querySelector('span').textContent=t('暂停展卷','Pause');
    glide=requestAnimationFrame(drift);
    showControls();
  });
  for(const event of ['pointerdown','wheel','keydown','touchstart']) {
    window.addEventListener(event,e=>{
      if (glide && (event==='wheel' || !e.target.closest?.('#travel,#sound'))) stopTour();
    },{passive:true});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour();});
  window.addEventListener('pagehide',stopTour);
  function showOnly(yes) {
    stopTour();
    only=yes;
    play.hidden=!yes||calm;
    const label=t(yes?'回到旅程':'只看风景',yes?'Back to story':'Scenery only');
    document.documentElement.classList.toggle('watching',yes);
    viewer.classList.toggle('quiet',yes);
    set(id('watch'),yes);
    id('watch').querySelector('span').textContent=label;
    id('watch').setAttribute('aria-label',label);id('watch').title=label;
    controls.inert=yes;intro.inert=at!==0||yes;
    update();
  }
  id('watch').addEventListener('click',()=>showOnly(!only));
  id('calm').addEventListener('click',()=>muteEffects(!calm));
  motion.addEventListener?.('change',()=>muteEffects(motion.matches));
  id('set-out').addEventListener('click',()=>go(1));
  spots.forEach((btn,i)=>btn.addEventListener('click',()=>go(i)));
  id('prior').addEventListener('click',()=>go(at-1));
  forward.addEventListener('click',()=>go(at+1));
  function distance() { return Math.max(174,viewer.clientWidth*.56); }
  drag((dx,start)=>{
    if (calm) return;
    window.scrollTo({top:limit(start.scroll+dx*dist/distance(),top,top+5*dist),behavior:'instant'});
  },(dx,start)=>{
    const v=(start.scroll-top)/dist;
    const dest= Math.abs(dx)>42 && Math.abs(dx)<distance()*.5?Math.round(v)+Math.sign(dx):Math.round(v+dx/distance());
    go(limit(dest,0,5));
  });
  document.addEventListener('keydown',e=>{
    if (isTyping(e) || window.scrollY>top+dist*5+viewer.offsetHeight*.12 || document.querySelector('dialog[open]'))return;
    if (e.key==='Escape' && only) showOnly(false);
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      const dest=limit(at+(e.key==='ArrowRight'?1:-1),0,5);
      go(dest);
      if(e.target.closest('.stops')) spots[dest].focus({preventScroll:true});
    }
  });
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  controls.hidden=false;
  id('set-out').hidden=false;
  root.classList.add('enabled');
  muteEffects(calm);
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(root);
  if (!navigator.connection?.saveData) {
    const warm=()=>paint.prime();
    if (window.requestIdleCallback) requestIdleCallback(warm,{timeout:2100});
    else setTimeout(warm,850);
  }
})();
