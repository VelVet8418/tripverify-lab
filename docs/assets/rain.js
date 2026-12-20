/* A short, playable crossing. Choice and mood stay in the open document. */
(() => {
  'use strict';
  const math = window.TripArrival;
  const byId = key => document.getElementById(key);
  const one = key => document.querySelector(key);
  const all = key => Array.from(document.querySelectorAll(key));
  const en = document.documentElement.lang === 'en';
  const t = (zh, us) => en ? us : zh;
  const two = n => String(n).padStart(2,'0');
  const time = n => two(Math.floor(n / 60)) + ':' + two(n % 60);
  const mins = n => en ? n+' min' : n+' 分钟';
  const set = (node, value) => node.setAttribute('aria-pressed', String(value));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = byId('rain-start');
  const wait = byId('wait'), queue = byId('queue'), unset = byId('unset');
  const axis = one('.rain-schedule');
  const board = byId('workbench');
  const mood = byId('rain-mood');
  const options = all('.rain-choices button');
  const rows = all('.sailing');
  const home = one('link[rel=canonical]').href;
  const lang = one('.language');
  const other = lang.getAttribute('href');
  const headline = byId('scene-line');
  const statement = byId('rain-condition');
  const notice = byId('rain-notice');
  const shared = byId('rain-url');
  const goBack = byId('rain-back');
  const initial = {title:one('#rain-title > span').cloneNode(true), text:headline.textContent};
  const states = {
    safe: t('赶得上','In time'), depends:t('看排队','Depends'),
    miss:t('来不及','Too late'), unknown:t('上限未知','Unconfirmed')
  };
  const labels = t(['沿骑楼直走','途中买栗子','等雨后沿江','等雨后走骑楼'],
                   ['Covered walk','Buy chestnuts','Wait, then riverside','Wait, then arcades']);
  let selected = 2;
  let first = null;
  let finished = false;
  let paths;
  let active;
  let job = 0;

  const question = () => math.encode(active.wait,active.queue);
  const quiet = () => stage.classList.contains('paused') || reduced.matches;
  function focus(node) { node.focus({preventScroll:true}); }
  function scrollToPart(root,node) {
    focus(node);
    root.scrollIntoView({block:'start', behavior:quiet() ? 'instant' : 'smooth'});
  }
  function setOptions(a,b) {
    [a,b].forEach((text,k) => {options[k].querySelector('span').textContent=text;});
  }
  function pathName(i) {
    if (i<2 || active.wait) return labels[i];
    return i===2 ? t('直接沿江走','River walk now') : t('直接走骑楼','Arcades now');
  }
  function queueLabel() {
    if (active.queue === null) return t('排队上限未知','Queue length unknown');
    if (active.queue === 0) return t('验票不用排队','No queue');
    return t('排队 0 至 '+active.queue+' 分钟','Queue of 0–'+active.queue+' min');
  }
  function clearMood() {
    for (const b of all('#rain-mood button')) set(b,false);
  }
  function interval(r) {
    if (r.latest === null) return t('最早 ','From ')+time(r.earliest);
    if (r.earliest === r.latest) return time(r.earliest);
    return time(r.earliest)+'–'+time(r.latest);
  }
  function tell(announce=false) {
    const {wait:w} = active;
    let clock = math.start;
    let title, line;
    mood.hidden=!finished;
    goBack.hidden=first===null;
    byId('rain-skip').hidden=finished;
    statement.textContent=t('虚构题设 · ','Fictional crossing · ')+queueLabel();
    if (finished) {
      const r=paths[selected];
      clock=r.earliest;
      stage.dataset.scene=r.status==='miss'?'gone':'pier';
      const image=t(['檐下最后一滴雨落在鞋尖。','袋里的栗子还烫手。','江风掀起了伞沿。','你又走进了骑楼的灯影里。'],
                    ['A drop lands on your shoe.','The bag of chestnuts is still warm.',
                     'A gust lifts your umbrella.','The shop lights glow behind you.'])[selected];
      if (r.status==='miss') {
        title=t('笛响以后','After the horn');
        line=t(image+' 即使不排队，'+time(clock)+' 也已停止检票。下一班船还没来。',
          image+' Even without a queue, '+time(clock)+' is too late. The next boat hasn’t arrived.');
      } else if (r.status==='safe') {
        title=t('江面有风','On board');
        line=t(image+' '+interval(r)+' 轮到你验票。船开了，骑楼的灯一盏盏退到身后。',
               image+' You check in at '+interval(r)+'. One by one, the arcade lights recede.');
      } else {
        title=t('渡口等雨','At the pier');
        line=r.status==='unknown'
          ? t(image+' '+time(clock)+' 到渡口，队尾拐过街角。排队多久还不清楚，能赶上吗？',
               image+' You reach the pier at '+time(clock)+'. The line bends out of sight. Will you make it?')
          : t(image+' '+time(clock)+' 到渡口。'+(r.room?'排 '+r.room+' 分钟还来得及，多一分钟就会错过。':'只有不用排队才赶得上。'),
               image+' You reach the pier at '+time(clock)+'. '+(r.room?'A '+r.room+' min queue fits. One minute more does not.':'Only a zero-minute queue works.'));
      }
      statement.textContent = pathName(selected)+' · '+queueLabel()+t(' · 虚构',' · Fiction');
      setOptions(t('摊开四条路','Compare all four'),t('重新走一次','Start over'));
    } else if (first===null) {
      stage.dataset.scene='intro';
      line=w ? initial.text : t('雨水落在青石板上。现在就去渡口。是沿骑楼避雨，还是撑伞去江边看看？',
                                  'Rain hits the flagstones. Leave now under the arcades, or consider walking by the river?');
      setOptions(t('沿骑楼走','Take the arcades'),w ? t('再听 '+w+' 分钟雨','Wait '+w+' min for the rain') : t('现在就撑伞','Open the umbrella'));
    } else if (first===0) {
      stage.dataset.scene='arcade';
      title=t('栗子热了','Warm chestnuts');
      line=t('栗子刚出锅，白汽漫过店门口。沿檐走还要十六分钟，买一袋得再花三分钟。你停不停？',
             'Steam spills into the street. It’s a sixteen-minute walk to the pier. A bag of chestnuts takes three more minutes. Stop?');
      setOptions(t('直走，不停留','Walk straight on'),t('买一袋栗子','Buy a bag'));
    } else {
      clock+=w;
      stage.dataset.scene='river';
      title=t('雨还在下','Still raining');
      line=t('红伞一撑开，远处传来一声船笛。沿江走十分钟，鞋会湿。沿骑楼走十六分钟，雨淋不到。走哪边？',
             'A horn cuts through the rain. The river walk takes ten minutes in the wet. The covered way takes sixteen. Which one?');
      setOptions(t('撑伞沿江走','Walk by the river'),t('转回骑楼下','Under the arcades'));
    }
    const copy=one('#rain-title > span');
    if (title) copy.textContent=title;
    else copy.replaceWith(initial.title.cloneNode(true));
    headline.textContent=line;
    one('#scene-clock span').textContent=time(clock);
    one('#scene-clock b').textContent=finished?t('到达渡口 · 08:57 停检','At pier · Gate closes 08:57'):t('08:57 停止检票','Gate closes at 08:57');
    if (announce) {
      focus(byId('scene-text'));
      const rect=byId('scene-text').getBoundingClientRect();
      if (rect.top<0 || options[1].getBoundingClientRect().bottom>innerHeight) {
        byId('scene-text').scrollIntoView({block:'center',behavior:'instant'});
      }
    }
  }
  function restart(announce=true) {
    first=null;
    finished=false;
    clearMood();
    tell(announce);
  }
  options.forEach((button,index)=>button.addEventListener('click',()=>{
    if (finished) {
      if (index) restart();
      else scrollToPart(board,byId('rain-question'));
      return;
    }
    if (first===null) first=index;
    else {
      selected=first*2+index;
      finished=true;
      paintTable();
    }
    tell(true);
  }));
  goBack.addEventListener('click',()=>{
    if (finished) {
      finished=false;
      clearMood();
    } else first=null;
    tell(true);
  });
  for (const button of all('#rain-mood button')) button.addEventListener('click',()=>{
    const chosen=button.getAttribute('aria-pressed')!=='true';
    clearMood();
    set(button,chosen);
  });
  byId('rain-skip').addEventListener('click',ev=>{
    ev.preventDefault();
    scrollToPart(board,byId('rain-question'));
  });

  function explain(r) {
    const lead = t('沿路 '+r.walk+' 分钟','Walk '+mins(r.walk));
    const arithmetic = t(time(r.leave)+' 动身，'+lead+'，'+time(r.earliest)+' 到渡口。',
                         'Leave at '+time(r.leave)+'. '+lead+' to reach the pier at '+time(r.earliest)+'.');
    const deadline = r.safeStart===null ? '' : t('最迟 '+time(r.safeStart)+' 动身。','Leave by '+time(r.safeStart)+'.');
    const change = r.change===null ? '' : t('要稳妥，至少提前 '+mins(r.change)+' 动身。','Leave '+mins(r.change)+' earlier to be sure.');
    const shortfall=r.change!==null && r.change>r.pause;
    const noStart=t('按这个排队上限，08:40 立刻走这条路也不能保证赶上。',
                    'With this queue bound, even leaving at 08:40 cannot guarantee entry on this route.');
    let why, advice;
    if (r.status==='miss') {
      why=t('不排队也已到停检时刻或更晚。','Even an empty queue gets you there at or after the cutoff.');
      advice=r.safeStart===null ? t('先查排队时间。要赶这班船，至少得比现在早动身 '+mins(-r.room)+'。','Check the queue. You need to leave at least '+mins(-r.room)+' earlier even with no line.')
          : shortfall ? noStart : change+' '+deadline;
    } else if (r.status==='safe') {
      why=active.queue===0?t('不用排队，到达就能验票。','You can check in as soon as you arrive.'):t('即使排队 '+mins(active.queue)+'，'+time(r.latest)+' 也能验票。',
            'Even with a '+mins(active.queue)+' queue, you check in by '+time(r.latest)+'.');
      const extra=r.safeStart-r.leave;
      advice=deadline+(extra ? t('还可多停 '+mins(extra)+'。',' You can stop for another '+mins(extra)+'.')
                              : t('再多停 1 分钟，就不能保证赶上了。',' One more minute would lose the guarantee.'));
    } else {
      why=r.status==='unknown'?t('排队上限还没查到。','The queue has no known upper bound.'):
          t('最长要排到 '+time(r.latest)+'，不能保证赶上。','The queue could last until '+time(r.latest)+'.');
      const rule=r.room===0?t('只有不用排队才赶得上。','Only a zero-minute queue works.'):
        t('排队最多 '+mins(r.room)+' 赶得上，'+mins(r.room+1)+' 就会错过。',
          'A queue of up to '+mins(r.room)+' works. At '+mins(r.room+1)+' you miss the boat.');
      advice=rule+(r.status==='unknown'?'':shortfall?t(' 可以再问问要排多久。',' Check the actual wait.'):' '+deadline);
    }
    byId('proof-title').textContent=pathName(selected)+' · '+states[r.status];
    byId('proof-math').textContent=arithmetic+' '+why;
    byId('proof-next').textContent=advice;
  }
  function paintTable() {
    const span=Math.max(24,...paths.map(r=>(r.latest??r.earliest)-math.start+1));
    const pct=n=>(n/span*100).toFixed(4)+'%';
    axis.style.setProperty('--gate',pct(math.cutoff-math.start));
    byId('axis-end').textContent=time(math.start+span);
    paths.forEach((r,i)=>{
      const row=rows[i];
      set(row,i===selected);
      row.dataset.status=r.status;
      row.querySelector('.way-title').textContent=pathName(i);
      row.querySelector('.sailing-status').textContent=states[r.status];
      row.querySelector('.arrival').textContent=interval(r);
      const stop=r.pause?t('停 '+r.pause+' 分','Stop '+mins(r.pause))+' · ':'';
      const walk=t('走 '+r.walk+' 分','Walk '+mins(r.walk));
      row.querySelector('.walking').textContent=stop+walk;
      row.style.setProperty('--pause',pct(r.pause));
      row.style.setProperty('--walk',pct(r.walk));
      row.style.setProperty('--line',pct(active.queue??0));
      row.setAttribute('aria-label',[pathName(i),stop+walk,queueLabel(),t('预计轮到验票','Time at the gate')+' '+interval(r),states[r.status]].join(', '));
    });
    explain(paths[selected]);
  }

  function showLimit() {
    const r=paths[2], text=byId('river-limit'), button=byId('river-test');
    const best=r.possibleStart-math.start;
    const safe=r.safeStart===null?null:r.safeStart-math.start;
    if (r.status==='miss') {
      text.textContent=t('现在已经来不及了。即使不排队，最迟也得 '+time(r.possibleStart)+' 动身。','Too late for this trip. Even with no queue you would have to leave by '+time(r.possibleStart)+'.');
    } else if (safe===null) {
      text.textContent=t('如果不用排队，可以听 '+mins(best)+' 雨。没查到排队上限，无法保证赶上。','With no queue, you have '+mins(best)+'. There is no guarantee until you know the longest wait.');
    } else if (safe<0) {
      text.textContent=t('即刻出发也不能保证赶上。08:40 出发，最多能排 '+mins(best)+' 的队。','Even an immediate start is uncertain. Leave at 08:40 and a queue of up to '+mins(best)+' will fit.');
    } else {
      const edge=time(r.safeStart);
      const limit=safe===0?t('不能再等，08:40 就得走。','Leave immediately at 08:40.'):
        t('最多等 '+mins(safe)+'，最迟 '+edge+' 动身。','Wait up to '+mins(safe)+'. Leave by '+edge+'.');
      const consequence=active.wait===safe?t('刚好用完余量。','There is no extra minute to spare.'):
        active.wait<safe?t('还可多等 '+mins(safe-active.wait)+'。','You have '+mins(safe-active.wait)+' left.'):
        t('现在多等了 '+mins(active.wait-safe)+'，不能保证赶上。','Your wait is '+mins(active.wait-safe)+' too long for a guarantee.');
      text.textContent=limit+' '+consequence;
    }
    button.hidden=safe===null || safe<0;
    if (!button.hidden) {
      const more=active.wait===safe;
      button.dataset.wait=String(safe+Number(more));
      button.textContent=more?t('再多等 1 分钟试试','Try one minute more'):t('试试 '+time(r.safeStart)+' 动身','Try leaving at '+time(r.safeStart));
    }
  }

  function update() {
    const w=Number(wait.value), q=unset.checked?null:Number(queue.value);
    active={wait:w,queue:q};
    paths=math.routes(w,q);
    queue.disabled=q===null;
    byId('wait-display').textContent=mins(w);
    byId('queue-display').textContent=q===null?t('未知','Unknown'):mins(q);
    wait.setAttribute('aria-valuetext',mins(w));
    queue.setAttribute('aria-valuetext',queueLabel());
    for (const ctl of [wait,queue]) {
      ctl.style.setProperty('--progress', 100*ctl.value/ctl.max+'%');
    }
    notice.textContent='';
    shared.hidden=true;
    shared.value=home+question();
    lang.setAttribute('href',other+question());
    job++;
    showLimit();
    paintTable();
    restart(false);
  }
  function apply(s) {
    wait.value=s.wait;
    queue.value=s.queue??0;
    unset.checked=s.queue===null;
    update();
  }
  function restore() {
    const current=math.decode(location.hash);
    selected=2;
    apply(current||math.defaults);
    if (!current && location.hash.startsWith('#rain?')) {
      statement.textContent+=t(' · 条件无效，已恢复原题',' · Invalid puzzle, originals restored');
    }
  }
  rows.forEach((b,i)=>b.addEventListener('click',()=>{
    selected=i;
    paintTable();
  }));
  for (const ctl of [wait,queue]) ctl.addEventListener('input',update);
  unset.addEventListener('change',update);
  byId('river-test').addEventListener('click',event=>{
    wait.value=event.currentTarget.dataset.wait;
    selected=2;
    update();
  });
  all('[data-challenge]').forEach((button,i)=>button.addEventListener('click',()=>{
    selected=2;
    apply([{wait:6,queue:0},{wait:7,queue:0},{wait:4,queue:3}][i]);
  }));
  byId('reset-rain').addEventListener('click',()=>{
    selected=2;
    apply(math.defaults);
    scrollToPart(board,byId('rain-question'));
  });
  byId('retry-rain').addEventListener('click',()=>{
    restart(false);
    window.scrollTo({top:0,behavior:quiet()?'instant':'smooth'});
    focus(byId('scene-text'));
  });
  window.addEventListener('hashchange',()=>{
    if (!location.hash || location.hash.startsWith('#rain?')) restore();
  });
  byId('send-rain').addEventListener('click',async()=>{
    const task=++job;
    const full=shared.value;
    try {
      if (!navigator.clipboard || location.protocol==='file:') throw Error('Manual copy');
      await navigator.clipboard.writeText(full);
      if (task===job) {
        shared.hidden=true;
        notice.textContent=t('已复制，只含题设。','Puzzle link copied. No answers included.');
      }
    } catch {
      if (task!==job) return;
      shared.hidden=false;
      shared.focus();
      shared.select();
      notice.textContent=t('请复制上面的题目网址。','Copy the selected puzzle link.');
    }
  });
  byId('save-rain').addEventListener('click',async event=>{
    const el=event.currentTarget, task=++job, snapshot=active;
    el.disabled=true;
    notice.textContent=t('正在本机排印…','Printing locally…');
    try {
      const blob=await window.RainPaper.print(snapshot);
      if (task!==job) return;
      const target=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.download='Guangzhou-'+(en?'en-':'zh-')+snapshot.wait+'-'+(snapshot.queue??'x')+'.png';
      a.href=target;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(target),60000);
      notice.textContent=t('已生成海报，扫码可以重开这道题。','Poster ready. Scan its code to reopen this puzzle.');
    } catch {
      if (task===job) notice.textContent=t('暂时无法排印，可以先复制题目链接。','Poster unavailable. You can still copy the link.');
    } finally {el.disabled=false;}
  });

  restore();
  board.hidden=false;
  for (const node of all('.rain-choices,.rain-nav,.rain-controls')) node.hidden=false;
  if (location.hash==='#workbench') requestAnimationFrame(()=>board.scrollIntoView({behavior:'instant'}));

  // Render the rain on a transparent layer. Stop drawing outside the view.
  const glass=one('.rain-curtain'), pane=one('.rain-window');
  const canvas=glass.getContext('2d');
  const still=byId('still');
  let visible=true, playing=0, last=0, drops=[];
  let frozen=reduced.matches;
  function measure() {
    glass.width=Math.max(1,Math.round(glass.clientWidth));
    glass.height=Math.max(1,Math.round(glass.clientHeight));
    drops=Array.from({length:Math.min(500,Math.max(88,glass.width*glass.height/2110))},()=>{
      const depth=.16+.87*Math.random();
      return [Math.random(),Math.random(),depth];
    });
  }
  function draw(now) {
    playing=requestAnimationFrame(draw);
    if (now-last<32) return;
    const delta=Math.min(80,now-last)/1000;
    last=now;
    const w=glass.width, h=glass.height;
    canvas.clearRect(0,0,w,h);
    canvas.lineWidth=1;
    for(const d of drops) {
      const speed=delta*(205+537*d[2]);
      const len=d[2]*16+4;
      d[0]=(1+d[0]-speed*.21/w)%1;
      d[1]=(d[1]+speed/h)%1;
      const x=d[0]*w, y=d[1]*h;
      canvas.strokeStyle='rgba(255,245,206,'+(.08+d[2]*.42)+')';
      canvas.beginPath();
      canvas.moveTo(x,y);
      canvas.lineTo(x-len*.21,y+len);
      canvas.stroke();
    }
  }
  function display() {
    cancelAnimationFrame(playing);
    const running=!frozen && visible && !document.hidden;
    stage.classList.toggle('paused',frozen);
    stage.classList.toggle('out-of-view',!running);
    set(still,frozen);
    still.querySelector('span').textContent=frozen?t('开启动效','Animate'):t('静画','Pause');
    still.querySelector('svg').style.display=frozen?'none':'';
    if (!canvas) return;
    canvas.clearRect(0,0,glass.width,glass.height);
    if (running) {last=performance.now();playing=requestAnimationFrame(draw);}
  }
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(pane);
  else window.addEventListener('resize',measure);
  if (window.IntersectionObserver) new IntersectionObserver(items=>{
    visible=items[0].isIntersecting;display();
  }).observe(pane);
  still.addEventListener('click',()=>{ frozen=!frozen;display(); });
  reduced.addEventListener?.('change',()=>{frozen=reduced.matches;display();});
  display();

  // Synthesized rain, with no microphones, remote sound files or automatic start.
  const Audio=window.AudioContext||window.webkitAudioContext;
  const audioSwitch=byId('drizzle');
  let speaker=null;
  function mute() {
    if (speaker) {
      const old=speaker;
      speaker=null;
      old.close().catch(()=>{});
    }
    set(audioSwitch,false);
    audioSwitch.querySelector('span').textContent=t('听雨','Rain sound');
  }
  audioSwitch.hidden=!Audio;
  audioSwitch.addEventListener('click',async()=>{
    if (speaker) {mute();return;}
    try {
      const ctx=new Audio();
      speaker=ctx;
      const resumed=ctx.resume();
      const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*5.3),ctx.sampleRate);
      let mix=0;
      const samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;++i){
        const white=Math.random()*2-1;
        mix=.93*mix+.07*white;
        samples[i]=.21*mix+.025*white;
      }
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=buffer;
      source.loop=true;
      gain.gain.setValueAtTime(0,ctx.currentTime);
      gain.gain.linearRampToValueAtTime(.72,ctx.currentTime+.7);
      source.connect(gain).connect(ctx.destination);
      source.start();
      await resumed;
      if (speaker!==ctx) return;
      set(audioSwitch,true);
      audioSwitch.querySelector('span').textContent=t('关闭雨声','Mute rain');
    } catch {
      mute();
      byId('rain-sound-status').textContent=t('此浏览器无法播放雨声。','Sound is unavailable in this browser.');
    }
  });
  document.addEventListener('visibilitychange',()=>{if (document.hidden) mute();display();});
  window.addEventListener('pagehide',mute);
})();

/* The guide is an optional look at the painting. It does not touch the route,
   queue, mobile sharing fragment or mood. Only explicit links leave the site. */
(() => {
  const guide = document.getElementById('pearl-guide');
  if (!guide || typeof guide.showModal !== 'function') return;
  const open = document.getElementById('open-guide');
  const close = document.getElementById('close-guide');
  const windowEl = guide.querySelector('.sight-art');
  const leaf = windowEl.querySelector('.sight-leaf');
  const print = leaf.querySelector('.sight-base');
  const crowns = leaf.querySelector('.sight-crowns');
  const closer = document.getElementById('closer');
  const buttons = Array.from(guide.querySelectorAll('[data-sight]'));
  // Regions are in the print's 1600 x 930 coordinate space.
  const studies = {
    tower:  [[1162, 288, 240, 550], [1162, 179, 126, 151]],
    bridge: [[1015, 460, 511, 268], [1032, 451, 253, 138]],
    east:   [[850, 301, 192, 408],  [850, 185, 125, 161]],
    west:   [[721, 297, 194, 322],  [721, 238, 127, 146]]
  };
  let selected = 0;
  let zoomed = false;
  let contact;
  function frame() {
    if (!guide.open) return;
    const subject = buttons[selected].dataset.sight;
    if (zoomed && subject !== 'bridge' && !crowns.hasAttribute('src')) {
      crowns.src = crowns.dataset.src;
    }
    const [x, y, w, h] = studies[subject][Number(zoomed)];
    const width = windowEl.clientWidth, height = windowEl.clientHeight;
    const ratio = Math.max(width / 1600, height / 930, Math.min(width / w, height / h));
    const tx = Math.min(0, Math.max(width - 1600 * ratio, width / 2 - ratio * x));
    const ty = Math.min(0, Math.max(height - 930 * ratio, height / 2 - ratio * y));
    leaf.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + ratio + ')';
  }
  function select(i, focus = false) {
    selected = (i + buttons.length) % buttons.length;
    buttons.forEach((b, index) => {
      const active = index === selected;
      b.setAttribute('aria-pressed', String(active));
      document.getElementById(b.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) buttons[selected].focus({preventScroll:true});
    frame();
  }
  crowns.addEventListener('load', () => { crowns.hidden = false; });
  closer.addEventListener('click', () => {
    zoomed = !zoomed;
    closer.setAttribute('aria-pressed', String(zoomed));
    closer.firstElementChild.hidden = zoomed;
    closer.lastElementChild.hidden = !zoomed;
    frame();
  });
  buttons.forEach((b, i) => b.addEventListener('click', () => select(i)));
  open.hidden = false;
  open.addEventListener('click', () => {
    if (guide.open) return;
    if (!print.hasAttribute('src')) {
      print.src = document.querySelector('.rain-landscape').src;
    }
    windowEl.classList.remove('sight-ready');
    guide.showModal();
    document.documentElement.classList.add('looking');
    select(selected, true);
    guide.scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => windowEl.classList.add('sight-ready')));
  });
  close.addEventListener('click', () => guide.close());
  guide.addEventListener('click', e => {
    if (e.target !== guide) return;
    const r = guide.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) guide.close();
  });
  guide.addEventListener('close', () => {
    contact = undefined;
    document.documentElement.classList.remove('looking');
    open.focus({preventScroll:true});
  });
  guide.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const byKey = {ArrowRight:selected+1, ArrowLeft:selected-1, Home:0, End:buttons.length-1};
    if (!Object.hasOwn(byKey,e.key)) return;
    e.preventDefault();
    select(byKey[e.key],true);
  });
  windowEl.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.button === 0 && !e.target.closest('button')) {
      contact = {x:e.clientX,y:e.clientY,id:e.pointerId};
      windowEl.setPointerCapture(e.pointerId);
    }
  });
  windowEl.addEventListener('pointercancel', () => {contact=undefined;});
  function finishSwipe(e, id) {
    if (!contact || id !== contact.id) return;
    const dx = e.clientX-contact.x, dy = e.clientY-contact.y;
    contact = undefined;
    if (Math.abs(dx)>34 && Math.abs(dx)>1.5*Math.abs(dy)) select(selected + (dx<0?1:-1));
  }
  windowEl.addEventListener('pointerup', e => finishSwipe(e,e.pointerId));
  // Some touch-enabled browsers deliver only mouse events for a mouse drag.
  windowEl.addEventListener('mousedown', e => {
    if (!contact && e.button === 0 && !e.target.closest('button')) {
      contact = {x:e.clientX,y:e.clientY,id:'mouse'};
    }
  });
  windowEl.addEventListener('mouseup', e => finishSwipe(e,'mouse'));
  windowEl.addEventListener('mouseleave', () => {
    if (contact?.id === 'mouse') contact = undefined;
  });
  if (window.ResizeObserver) new ResizeObserver(frame).observe(windowEl);
  else window.addEventListener('resize',frame);
  // An invitation can open the guide directly. Browsing never rewrites a puzzle link.
  function followInvitation() {
    if (location.hash === '#landmarks') open.click();
  }
  window.addEventListener('hashchange', followInvitation);
  followInvitation();
})();
