/* Opt-in sound and an on-device postcard. No network service, visitor ID or storage. */
(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const city = document.body.dataset.city;
  if (!city) return;
  const n = ['hangzhou','xiamen','beijing'].indexOf(city);
  const en = document.documentElement.lang === 'en';
  const t = (a,b) => en ? b : a;
  const cityName = ['杭州','厦门','北京'][n];
  let audio, master, enabled = false, present = true;
  function tone(freq, strength = .04) {
    if (!enabled || !present || !audio || audio.state !== 'running') return;
    const now = audio.currentTime;
    for (const [harmonic, volume, decay] of [[1,1,2.9],[2.01,.25,1.7],[3.96,.12,.73]]) {
      const node = audio.createOscillator();
      const amp = audio.createGain();
      node.frequency.value = freq*harmonic;
      amp.gain.setValueAtTime(.00001,now);
      amp.gain.exponentialRampToValueAtTime(volume*strength,now+.024);
      amp.gain.exponentialRampToValueAtTime(.00001,now+decay);
      node.connect(amp).connect(master);
      node.start(now);node.stop(now+decay+.08);
    }
  }
  function soundscape() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audio = new Audio();
    master = audio.createGain();
    master.gain.value = .68;
    master.connect(audio.destination);
    // Filtered noise with two independent swell periods, no recorded samples.
    const rate = audio.sampleRate;
    const sample=audio.createBuffer(1,rate*6,rate);
    const data=sample.getChannelData(0);
    for (let i=0; i<data.length; i++) data[i]=Math.random()*2-1;
    for (let i=0; i<2; i++) {
      const src=audio.createBufferSource();
      src.buffer=sample;src.loop=true;
      const filter=audio.createBiquadFilter();
      filter.type = i ? 'bandpass' : 'lowpass';
      filter.frequency.value = i ? [1170,1500,580][n] : [498,612,266][n];
      filter.Q.value = i ? 1.13 : .62;
      const gain=audio.createGain();
      const z = i ? [.028,.037,.021][n] : [.136,.18,.099][n];
      gain.gain.value=z;
      const wave=audio.createOscillator();
      wave.frequency.value=(i ? .21 : .095)*[.82,.95,.57][n];
      const depth=audio.createGain();
      depth.gain.value=.52*z;
      wave.connect(depth).connect(gain.gain);
      src.connect(filter).connect(gain).connect(master);
      src.start(0,2.54*i);wave.start();
    }
  }
  function presence(visible) {
    present=visible;
    if (!audio || audio.state==='closed') return;
    if (enabled && visible) audio.resume().catch(mute);
    else audio.suspend().catch(()=>{});
  }
  function mute() {
    enabled=false;
    id('sound').setAttribute('aria-pressed','false');
    if (audio && audio.state !== 'closed') audio.suspend().catch(()=>{});
  }
  if (!window.AudioContext && !window.webkitAudioContext) id('sound').hidden=true;
  id('sound').addEventListener('click',async()=>{
    if (enabled) {mute(); return;}
    try {
      if (!audio) soundscape();
      enabled=true;
      await audio.resume();
      if (!enabled || !present) { presence(present);return; }
      id('sound').setAttribute('aria-pressed','true');
      tone([392,329.63,293.66][n],.063);
    } catch {
      mute();
      id('page-live').textContent = t('此浏览器无法播放环境音。','Ambient sound is unavailable in this browser.');
    }
  });

  let crest, saving=false, current, image;
  function illustration() {
    // file:// images may taint an export canvas. A small local, self-contained
    // print is loaded only on request. It contains no journal entries.
    if (!crest) crest = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.onload=()=>{
        const panel=new Image();
        panel.onload=()=>resolve(panel);
        panel.onerror=reject;
        panel.src=window.TripPostcardArt;
        delete window.TripPostcardArt;
        script.remove();
      };
      script.onerror=reject;
      script.src=document.body.dataset.assets+'scroll/'+city+'-print.js';
      document.head.append(script);
    }).catch(error=>{crest=undefined;throw error;});
    return crest;
  }
  const envelope = id('postcard');
  const paper = envelope.querySelector('canvas');
  const message=id('card-status');
  const save=id('save-card'), note=id('own-words');
  const ui = 'Human, "PingFang SC", "Microsoft YaHei", sans-serif';
  const brush = 'Pen, KaiTi, STKaiti, serif';
  function drawPrint(im, story) {
    const c=paper.getContext('2d');
    const ink=['#163d3c','#154552','#252e49'][n],red='#b43825',ivory='#faf3dc';
    const letter=(str,x,y,size,family,colour,width=1420,weight='400')=>{
      c.font=weight+' '+size+'px '+family;
      c.fillStyle=colour;
      c.fillText(str,x,y,width);
    };
    const rule=(x,y,X,Y,color,width=1.3)=>{
      c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    };
    c.fillStyle='#f6efdc';c.fillRect(0,0,1600,1080);
    // Paper fibres in the margins stay fixed across repeat downloads.
    c.fillStyle='rgba(105,78,43,.037)';
    for(let i=0;i<18500;i++) c.fillRect((i*373.849)%1600,(i*147.8854)%1080,1.5+(i%6),1.2);
    c.save();
    c.beginPath();c.rect(36,36,1528,615);c.clip();
    c.drawImage(im,36,23,1528,669);
    const shade = c.createLinearGradient(36,0,775,0);
    shade.addColorStop(0,'rgba(8,28,38,.68)');shade.addColorStop(1,'rgba(8,28,38,0)');
    c.fillStyle=shade;c.fillRect(36,36,1528,620);
    letter('0'+(n+1)+'    /    '+city.toUpperCase(),102,137,25,ui,ivory,440,'600');
    const head=en ? city.charAt(0).toUpperCase()+city.slice(1) : cityName;
    letter(head,88,314,en?142:185,en?'Book, serif':brush,ivory,668);
    rule(103,369,214,369,'#f5c578',3);
    letter(story.title,97,475,en?71:80,en?'Book, serif':brush,ivory,655);
    c.restore();
    const path=story.route.length ? story.route.join('   ·   ') : t('一路看风景','Taking in the view');
    letter(t('沿  途','THE WAY'),90,723,24,ui,red,164,'600');
    letter(path,88,790,en?50:45,en?'Book, serif':ui,ink,1045,'500');
    letter(story.footer,90,845,29,ui,ink,985);
    const words=note.value.trim();
    letter(words || t('行路有时','Before you go'),88,903,en?39:38,en?'Book, serif':(words?'"Kaiti SC", KaiTi, STKaiti, serif':brush),words?ink:red,1032);
    rule(86,934,1159,934,'#989c84');
    letter(t('出发','Departure')+'   '+story.start+'     →     '+t('抵达','Arrival')+'   '+story.end,88,1002,32,ui,ink,1006,'500');
    rule(1210,702,1210,1011,'#a0a38a');
    c.save();
    c.translate(1384,821);c.rotate(-.174);c.strokeStyle=red;c.lineWidth=4;
    for (const size of [95,85]) { c.beginPath();c.arc(0,0,size,0,Math.PI*2);c.stroke(); }
    c.textAlign='center';
    letter(cityName,0,20,64,brush,red,153);
    letter('VOL. 0'+(n+1),0,-47,18,ui,red,101,'600');
    letter(city.toUpperCase(),0,57,16,ui,red,118,'650');
    c.restore();
    c.textAlign='center';
    letter('TripVerify Lab',1384,985,27,ui,ink,242,'650');
    c.textAlign='start';
    paper.setAttribute('aria-label',[head, story.title, path, story.footer,story.start+' → '+story.end,words].filter(Boolean).join(' · '));
  }
  note.addEventListener('input',()=>{if(image && current) drawPrint(image,current);});
  function clearNote() {
    note.value='';
    current=null;
    paper.getContext('2d').clearRect(0,0,paper.width,paper.height);
    paper.setAttribute('aria-label',t('旅行手札','Travel journal'));
  }
  async function postcard(story) {
    saving=false;save.disabled=true;paper.hidden=true;
    message.textContent=t('正在铺开画纸…','Preparing the paper…');
    envelope.showModal();
    try {
      const [im] = await Promise.all([illustration(),document.fonts.load('85px Pen','行路有时'+cityName).catch(()=>{}),document.fonts.ready]);
      if (!envelope.open) return;
      image=im;current=story;
      drawPrint(image,story);
      message.textContent=t('心情和寄语会印在图上。只在本机生成。','Mood and note appear in the image. Made on your device.');
      paper.hidden=false;save.disabled=false;
    } catch {
      message.textContent=t('画面未载入。请检查离线包是否已完整解压，再重新打开。','Image unavailable. Extract the entire archive, then reopen the card.');
    }
  }
  save.addEventListener('click',()=>{
    if (saving) return;
    saving=true;
    const fallback=()=>{saving=false;message.textContent=t('请长按画面或右键另存图片。','Touch and hold or right-click the picture to save it.');};
    try {
      paper.toBlob(blob=>{
        if (!blob) return fallback();
        const a=document.createElement('a');
        const url=URL.createObjectURL(blob);
        a.href=url;a.download='TripVerify-'+city+'-'+(en?'en':'zh')+'.png';
        envelope.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        saving=false;
        message.textContent=t('已请求保存 PNG。也可以长按或右键保存。','PNG requested. You can also save the picture directly.');
      },'image/png');
    } catch {fallback();}
  });
  window.TripStudio={presence, tone, postcard, clearNote};
})();
