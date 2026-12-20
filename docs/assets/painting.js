/* A camera moving along three overlapping prints. The static canvas is repainted
   on camera changes only. Water, birds, boats and snow use a separate plane. */
(() => {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (x, y, f) => x + (y - x) * f;
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const { sin, cos, PI } = Math;
  const names = ['hangzhou', 'xiamen', 'beijing'];
  const boats = ['boat', 'ferry', 'pair'];
  const hullRatio = [160/340, 170/330, 100/236];
  const asset = document.body.dataset.assets;
  const normalize = v => (v % 1 + 1) % 1;
  const randomAt = k => normalize(sin(k * 286.491 + 6) * 28529.7814);
  const cache = new Map();
  function ready(im) { return im && im.complete && im.naturalWidth > 0; }

  function create(root, home, onEnter, hit) {
    const canvas = root.querySelector('.vista');
    const stage = canvas.parentElement;
    const paint = canvas.getContext('2d', {alpha:false});
    if (!paint) return null;
    const air = document.createElement('canvas');
    air.className = 'life';
    air.setAttribute('aria-hidden', 'true');
    stage.append(air);
    const ctx = air.getContext('2d');
    const introArt = root.querySelector('picture img');
    const mark = root.querySelector('#inspect');
    let w = 0, h = 0, ratio = 1, tall = false, short = false;
    let city = document.body.dataset.city || 'hangzhou', n = names.indexOf(city);
    let p = 0, branch = null, ending = null, last = 0, elapsed = 0, frame = 0, running = false;
    let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let watching = false, dirty = true, visible = true, active = true, foreground = true;
    let camera, lastCity, lastPlate, wipe = null, waterline = 0;
    const circles = [];
    function image(file) {
      if (cache.has(file)) return cache.get(file);
      const img = new Image();
      img.decoding = 'async';
      img.onload = refresh;
      img.src = asset + file;
      cache.set(file, img);
      return img;
    }
    const part = (k, c = city) => image('scroll/' + c + '-' + k + '.webp');
    const first = (c = city) => image(c + (w*ratio >= 1850 ? '' : '-s') + '.webp');
    const boat = () => image(boats[n] + '.svg');
    function intro() {
      if (home && city !== 'hangzhou') {
        return image('scroll/' + city + '-opening' + (w/h <= .83 ? '-portrait' : '') + '.webp');
      }
      return ready(introArt) ? introArt : (w/h > 1.25 ? first() : introArt);
    }
    function prime() {
      if (home || !w) return;
      first();
      if (p > 2.12) part(3);
      part(2);
      part('near'); part('bank');
      if (p <= 2.12) part(3);
    }
    function schedule() {
      if (!frame && active && visible) frame = requestAnimationFrame(tick);
    }
    function refresh() { dirty = true; schedule(); }

    function fit() {
      w = stage.clientWidth; h = stage.clientHeight;
      if (w <= 0 || h <= 0) return;
      // Clamp memory on high-density, very large displays.
      ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3100000 / (w*h)));
      tall = w/h < .83 || w <= 680 && h > w;
      short = h <= 525 && !tall;
      for (const layer of [canvas,air]) {
        layer.width = Math.round(w*ratio);
        layer.height = Math.round(h*ratio);
        layer.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
      }
      paint.imageSmoothingQuality = 'high';
      wipe = null;
      if (mark) mark.hidden=true;
      if (ready(lastPlate)) cover(lastPlate,1);
      refresh();
    }

    function cover(im, alpha) {
      const f = Math.max(w / im.naturalWidth, h / im.naturalHeight);
      const W = im.naturalWidth * f, H = im.naturalHeight * f;
      paint.globalAlpha = alpha;
      const y = home ? (tall ? .71 : .39) : (w/h < 1.24 ? .74 : .48);
      if (home && w/h > .83 && w/h < 1.28) {
        const fh = w*.58125, top = h - fh;
        paint.drawImage(im, 0,0,im.naturalWidth,24,0,0,w,top+1);
        paint.drawImage(im,0,top,w,fh);
      } else paint.drawImage(im,(w-W)*.5,(h-H)*y,W,H);
      paint.globalAlpha = 1;
    }
    // Each stop specifies a focal point, the field of view and the height of
    // the horizon. Interpolate continuously in world space, even during a drag.
    function lens() {
      const compact = tall && !watching;
      const H = compact ? Math.min(h*.633, Math.max(w*.96, h - 286)) : h;
      const fit = Math.min(1600, 930*w/H);
      const focal = [1104,1084,1060][n];
      const center = w/h>1.25 ? 800 : Math.max(fit/2, Math.min(1600-fit/2, focal));
      const lean = branch === 0 ? -36 : branch === 1 ? 38 : 0;
      const x = compact ? [center, focal, 1440+[988,957,987][n],1440+[949,994,972][n]+lean,2880+[1064,1032,1064][n],2880+[1110,1058,1056][n]+lean*.33]
          : [center, 865, 2238, [2244,2278,2254][n]+lean, 3745, [3761,3672,3778][n]+lean];
      const zoom = [1, 1.17, 1.13, [1.41,1.48,1.37][n], 1.115, 1.27];
      if (tall && watching) {
        x[1]=[1215,1095,1148][n];x[2]=[2424,2410,2427][n];x[3]=[2374,2423,2427][n];
        x[4]=[3886,3818,3941][n];x[5]=[4072,4038,4003][n];
        zoom.fill(1);
      }
      if (ending!==null && !watching) {
        const focus=ending===0?[1127,1180,1135][n]:[898,911,923][n];
        x[5] = 2880 + focus - (compact ? 0 : 134);
        zoom[5]=ending===0 ? 1.37 : 1.24;
      }
      const at = list => {
        const start = Math.min(4,Math.floor(p)), t = p-start;
        return lerp(list[start],list[start+1], .57*t+.43*ease(t));
      };
      const span = fit / (compact ? 1+(at(zoom)-1)*(n===1 && p<1.5 ? .17 : .62) : at(zoom));
      const k = w/span, visible = H/k;
      const pivot = at([464,462,456, [461,473,421][n],469,[453,467,410][n]]);
      const top = clamp(pivot - visible/2,0,Math.max(0,930-visible));
      let centerX = clamp(at(x),span/2,4480-span/2);
      if (p <= 1) centerX = clamp(centerX,span/2,1600-span/2);
      const left = centerX - span/2;
      return {H, k, cy: -top*k, left, span, centerX, X: u => (u-left)*k, Y:v => (v-top)*k};
    }
    function landscape(cam) {
      const {k, H, centerX, X, Y} = cam;
      paint.save();
      paint.beginPath(); paint.rect(0,0,w,H+1);paint.clip();
      // Always show a complete, locally available plate while a later one decodes.
      const plates = [first(), part(2), part(3)];
      const fallback = plates.find(ready) || intro();
      if (!ready(fallback)) { paint.restore(); return; }
      for (let j = 0; j < 3; j++) {
        const left = X(1440*j);
        if (left >= w || left+1600*k < 0) continue;
        const panel = ready(plates[j]) ? plates[j] : fallback;
        paint.drawImage(panel,left,Y(0),1600*k+.8,930*k+1);
      }
      // A branch passes the reader faster than a tower across the water.
      for (const [i,join] of [1516,2954].entries()) {
        const d = (centerX-join)*k;
        const tx = w*.5-d*1.26;
        const amount = (1 - ease((Math.abs(centerX-join) - 167)/540)) * clamp((p-.72)*2.7);
        if (amount <= .002) continue;
        for (const side of [0,1]) {
          const im = part(side ? 'bank' : 'near');
          if (!ready(im)) continue;
          const width = Math.min((side ? 714 : [768,1050,763][n])*k, w*(tall ? 1.18 : .78));
          const height = width*im.naturalHeight/im.naturalWidth;
          const x = tx-width*.5 - d*(side ? .41 : .16);
          const y = side ? H-height+2 : -2;
          paint.globalAlpha = amount;
          paint.save();
          paint.translate(x + (i ? width : 0), y);
          if (i) paint.scale(-1,1);
          paint.drawImage(im,0,0,width,height);
          paint.restore();
        }
        paint.globalAlpha = 1;
      }
      // Small echoes of the near shore edge the closing spread.
      const end = ease((p-3.47)/.77);
      const edge = part('near'), bank=part('bank');
      if (end && ready(edge) && ready(bank)) {
        const size = Math.min(640*k,w*.65);
        const high = size*edge.naturalHeight/edge.naturalWidth;
        paint.globalAlpha = end*.96;
        paint.drawImage(edge,w-size*(.24+ease(p-4)*.15),-high*.18,size,high);
        const bw = Math.min(w*.48,565*k), bh = bw*bank.naturalHeight/bank.naturalWidth;
        paint.drawImage(bank,w-bw*(.43+ease(p-4)*.15),H-bh*.83,bw,bh);
        paint.globalAlpha = 1;
      }
      paint.restore();
    }

    function staticLayer() {
      const candidate = intro();
      const base = ready(candidate) ? candidate : (home ? candidate : lastPlate);
      if (ready(candidate)) lastPlate=candidate;
      boat();
      if (!ready(base) && (home || !ready(first()))) return false;
      const blend = home ? 0 : (w/h>1.25 ? Number(p>0 && ready(first())) : ease((p-.05)/.9));
      paint.fillStyle = p > 3.45 ? '#142d3b' : '#f9f1df';
      if (blend || ready(base)) paint.fillRect(0,0,w,h);
      camera = lens();
      if (blend > 0) landscape(camera);
      if (blend < 1) cover(ready(base) ? base : first(),1-blend);
      const wh = n===2 && p>=1.52 && p<3.52 ? 1200 : 614;
      waterline = lerp(h*(home ? (tall ? .84 : w/h<1.28 ? 1-.18*w/h : .699) : w/h<=.72 ? .82 : .67),camera.Y(wh),blend);
      if (lastCity && lastCity !== city && home) root.dataset.view = city;
      lastCity = city;
      root.classList.add('painted');
      if (mark) {
        const view=+root.dataset.plate || 0;
        const spot=[
          [[1234,301],[957,351],[1285,241]],
          [[2324,389],[2517,364],[2562,264]],
          [[4064,420],[4017,349],[4150,437]]
        ][view][n];
        const sx = camera.X(spot[0]), sy = camera.Y(spot[1]);
        const low = tall ? camera.H-90 : h*.8;
        const show = p>.58 && sx > (tall ? 25 : w*.545) && sx < w-32 && sy > Math.max(h*.144,62) && sy<low;
        mark.hidden = !show;
        mark.style.left = sx+'px'; mark.style.top = sy+'px';
      }
      return true;
    }
    function skiff(t, H) {
      const ship = boat();
      if (!ready(ship)) return;
      const f = home ? 0 : ease((p-.08)/.86);
      const original = w/h < .72 ? [.39,.38,.26][n] : w/h<1.24 ? [.29,.31,.20][n] : [.197,.204,.136][n];
      const width = lerp(Math.min(w*original,h*.49),camera.k*[311,310,198][n],f);
      let center = lerp(w*(tall ? [.314,.335,.293][n] : [.473,.405,.341][n]),camera.X([914,882,882][n]),f);
      let y = lerp(h*(tall ? .866 : .781),camera.Y(n===2 ? 729 : 726),f);
      if (home) {
        center = w*(tall ? .386 : .52);
        y = h*(tall ? .86 : w/h<1.28 ? 1-.113*w/h : .776);
      }
      let opacity = p <= 1.5 ? 1-ease((p-1.1)/.35) : 0;
      if (p>1.5 && n!==2) {
        opacity = (1-ease((p-3.12)/.28))*ease((p-1.52)/.37);
        center = camera.X(1440+(n===0 ? 923 : 765));
        y = camera.Y(718);
      }
      if (!opacity || y >= H || center < -width || center>w+width) return;
      const cb = width*(f && p>1.5 ? .7 : .94);
      center += sin(t*.162)*width*.144 + Math.min(t,8)*width*.002;
      const high = cb*hullRatio[n];
      ctx.save();
      ctx.translate(center,y+sin(t*1.75)*Math.min(1.27,cb*.009));
      ctx.rotate(.006*sin(t*1.47));
      ctx.globalAlpha = opacity*(p>1.5 ? .90 : 1);
      ctx.drawImage(ship,-cb*.5,-high*.5,cb,high);
      ctx.restore();
    }
    function flock(t,H) {
      if (p>3.88) return;
      const drift = normalize(t/66+.57);
      const x = w*(drift*1.52-(home ? .148 : .265)) - w*.12*sin(p*PI*.91);
      const y = H*((home ? .232 : .165)+sin(t*.188)*.028+(.25*(tall && p<.58 ? 1 : 0)));
      const clear = home && !tall ? ease((Math.abs(x/w-.512)-.17)/.106) : 1;
      ctx.save();
      ctx.globalAlpha=.75*clear*(1-ease((p-3.35)/.52));
      ctx.strokeStyle = n===1 ? '#fffbe6' : '#24353c';
      ctx.lineCap='round';
      for (let i=0;i<4;i++){
        const span = Math.max(4,Math.min(w*.012,17))*[.96,.56,.75,.38][i];
        const dx=x- [0,2,5,8][i]*span, dy=y+[0,1.25,-1.65,-2.4][i]*span;
        const flap=(.42+.38*sin(3.2*t+i*.79))*span;
        ctx.lineWidth = Math.max(1,span*.142);
        ctx.beginPath();ctx.moveTo(dx-span,dy-flap);
        ctx.quadraticCurveTo(dx-span*.49,dy-flap-1,dx,dy);
        ctx.quadraticCurveTo(dx+span*.39,dy-flap-2,dx+span,dy-flap);ctx.stroke();
      }
      ctx.restore();
    }
    function gleam(t,H) {
      const delta = H - waterline;
      if (delta < 4) return;
      const shade = n===1 && p<3.52 ? '#e9ffff' : '#fff3bf';
      ctx.save();
      ctx.lineCap='round'; ctx.strokeStyle=shade;
      for (let j=0;j<125;j++){
        const y = randomAt(j+128);
        const xx = w*normalize(randomAt(j+1273)+.007*sin(t*1.1+j)-p*.29);
        const yy = waterline+delta*y;
        const alpha = .5 + sin(t*(1.03+y)+28*j)*.5;
        const length = (.9+y)*(.64+randomAt(j+87)*8)*alpha;
        ctx.globalAlpha = alpha*.65;
        ctx.lineWidth = Math.max(.6,Math.min(1.65,delta*.0047))*(.5+y);
        ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+length,yy+.11);ctx.stroke();
      }
      ctx.restore();
    }
    function snow(t,H) {
      const count = Math.round(Math.min(178,w*.16)*(p>1&&p<3.47 && branch===0 ? 1.55 : .91));
      ctx.save();ctx.fillStyle='#fffdfa';
      for (let j=0;j<count;j++) {
        const size=randomAt(1893+j);
        const y=normalize(randomAt(j*3+13)+t*(.021+.055*size));
        const x=normalize(randomAt(10+j)-p*(.19+.14*size)-t*(.006+.008*size)+.011*sin(t*.88+j));
        ctx.globalAlpha = .37+size*.56;
        ctx.beginPath();ctx.arc(x*w,y*H,.48+size**2*1.97,0,2*PI);ctx.fill();
      }
      ctx.restore();
    }
    function touches(t) {
      const shade = n===1 ? '#e2fff0' : '#fff4bd';
      ctx.save();
      for (let j=circles.length-1;j>=0;j--) {
        const {x,y,when,wet} = circles[j];
        const age = t-when;
        if (age >= 1.79) { circles.splice(j,1); continue; }
        ctx.strokeStyle=shade;ctx.fillStyle=shade;
        if (wet) {
          for(let k=0;k<3;k++) {
            const f = clamp((age-.17*k)/1.38);
            if (f <= 0 || f >= 1) continue;
            const r = (1-(1-f)**2)*Math.min(w*.2,79);
            ctx.lineWidth = 1.6-f;
            ctx.globalAlpha = (1-f)**1.32;
            ctx.beginPath();ctx.ellipse(x,y,r,r*.244,0,0,Math.PI*2);ctx.stroke();
          }
        } else {
          for (let i=0;i<13;i++) {
            const f=age/1.8, r=44*f**.65, a=2*PI*i/13;
            ctx.globalAlpha=(1-f)**2;
            ctx.beginPath();ctx.arc(x+r*cos(a),y+r*sin(a)-12*f,2.36-f,0,2*PI);ctx.fill();
          }
        }
      }
      ctx.restore();
    }
    function tick(now) {
      frame=0;
      if (!visible || !active || !w || !h) return;
      if (!dirty && last && now-last < 31) { schedule(); return; }
      const delta=Math.min(64,now-(last||now));
      last=now;
      if (!reduced) elapsed+=delta/1000;
      if (dirty && !staticLayer()) return;
      dirty=false;
      const time = reduced ? 0 : elapsed;
      const H = lerp(h,camera.H,ease((p-.05)/.9));
      ctx.clearRect(0,0,w,h);
      ctx.save();
      ctx.beginPath();ctx.rect(0,0,w,H);ctx.clip();
      gleam(time,H);
      skiff(time,H);
      flock(time,H);
      if (n===2) snow(time,H);
      if (!reduced) touches(time);
      ctx.restore();
      if (wipe) {
        if (lastCity === city && !wipe.time) wipe.time=now;
        const a = wipe.time ? ease((now-wipe.time)/770) : 0;
        if (a>=1 || reduced) wipe=null;
        else {
          ctx.save();
          ctx.globalAlpha=1-a;
          ctx.drawImage(wipe.layer,-a*w*.036,0,w,h);
          ctx.restore();
        }
      }
      if (!reduced && running) schedule();
    }
    function preview(next) {
      if (!names.includes(next) || next === city) return;
      const lastFrame=document.createElement('canvas');
      lastFrame.width=canvas.width;lastFrame.height=canvas.height;
      const copy=lastFrame.getContext('2d');
      copy.drawImage(canvas,0,0);copy.drawImage(air,0,0);
      city=next;n=names.indexOf(next);
      if (!reduced) wipe={layer:lastFrame,time:0};
      circles.length=0;
      refresh();
    }
    function cameraAt(count, path, only, next) {
      const f = reduced ? Math.round(count) : count;
      if (p===f && branch===path && only===watching && next===ending) return;
      p=f;branch=path;watching=only;ending=next;
      if (p>.07) prime();
      refresh();
    }
    function start() {
      active=!document.hidden && !document.querySelector('dialog[open]');
      running=visible && active && foreground;
      if (!running && frame) { cancelAnimationFrame(frame); frame=0; }
      if (onEnter) onEnter(running);
      if (running) {last=0;refresh();}
    }
    document.addEventListener('visibilitychange',start);
    const dialogs = new MutationObserver(start);
    for (const d of document.querySelectorAll('dialog')) dialogs.observe(d,{attributeFilter:['open']});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries=>{visible=entries[0].isIntersecting; start();}).observe(stage);
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
    window.addEventListener('resize',fit);
    window.addEventListener('pagehide',()=>{foreground=false;start();});
    window.addEventListener('pageshow',()=>{foreground=true;start();});
    introArt.addEventListener('load',refresh);
    fit();start();
    return {
      preview, cameraAt, prime,
      calm(flag) { reduced=flag; circles.length=0; wipe=null;refresh(); },
      dot(x,y) {
        if (reduced || circles.length>9) return;
        const wet = y >= waterline;
        circles.push({x,y,when:elapsed,wet});
        if (hit) hit(wet);
        schedule();
      }
    };
  }
  window.TripPainting = {create};
})();
