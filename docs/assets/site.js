/* The experiments run in the page. No requests or saved visitor state. */
(() => {
  'use strict';
  const city = document.body.dataset.city;
  if (!city) return;
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const id = key => document.getElementById(key);
  const put = (key, value) => { id(key).textContent = value; };
  const choice = (button, active) => button.setAttribute('aria-pressed', String(active));
  const fmt = n => n.toLocaleString('en-US');
  const pad = n => String(n).padStart(2, '0');
  const slide = document.querySelector('.console input[type="range"]');
  const presets = document.querySelectorAll('button[data-value]');
  const masks = document.querySelectorAll('button[data-mask]');
  const math = window.TripMath;
  const share = id('share').querySelector('input');
  const edition = document.querySelector('.language');
  const question = id('share-question').textContent;
  let hiddenSites = 3;

  // Only share the numeric settings. A fragment stays in the browser and
  // works with the same file opened locally or hosted under a subdirectory.
  function shareSettings() {
    const fields = new URLSearchParams();
    if (slide.value !== slide.defaultValue) fields.set(slide.id, slide.value);
    if (hiddenSites !== 3) fields.set('hide', hiddenSites);
    const fragment = fields.toString() ? '#try?' + fields.toString() : '';
    share.value = share.defaultValue + fragment;
    edition.hash = fragment;
    const setting = {
      hangzhou: t(`每段多留 ${slide.value} 分钟，遮去 ${hiddenSites} 处时段。`,
                  `${slide.value} extra min per transfer, ${hiddenSites} hidden ${hiddenSites === 1 ? 'site' : 'sites'}.`),
      xiamen: t(`两张门票，预算 ${slide.value} 元。`, `Two tickets on a ¥${slide.value} budget.`),
      beijing: t(`${id('amount').textContent} 轮到检票。`, `Ticket check at ${id('amount').textContent}.`)
    }[city];
    put('share-question', fragment ? setting + t(' 链接保留试算，海报从原题开始。', ' The link keeps your settings. The poster opens the original question.') : question);
  }

  function restoreSettings() {
    const custom = location.hash.startsWith('#try?');
    const fields = new URLSearchParams(custom ? location.hash.slice(5) : '');
    const raw = fields.get(slide.id);
    const v = Number(raw);
    const valid = /^\d{1,4}$/.test(raw) && v >= +slide.min && v <= +slide.max
      && (v - slide.min) % slide.step === 0;
    slide.value = valid ? String(v) : slide.defaultValue;
    const k = fields.get('hide');
    if (masks.length) hideHours(/^[123]$/.test(k) ? Number(k) : 3);
    update();
    if (custom && (valid || (masks.length && /^[123]$/.test(k)))) {
      const target = valid ? id('story') : document.querySelector('.evidence');
      requestAnimationFrame(() => target.scrollIntoView({behavior: 'instant'}));
    }
  }

  function lake(b) {
    const values = math.lake(b);
    for (const [key, v] of Object.entries(values)) {
      const node = id(key);
      const bar = id(key + '-bar');
      const fit = v !== null;
      node.classList.toggle('impossible', !fit);
      bar.className = fit ? 'fit' : 'no-fit';
      bar.style.width = ((v ?? 0) / 45) * 100 + '%';
      node.textContent = fit ? v : t('排不下', 'No fit');
      if (fit) {
        const unit = document.createElement('small');
        unit.textContent = t('分钟', 'min');
        node.append(unit);
      }
    }
    const { delay: d, either: e } = values;
    if (e === null) {
      return t('两种排法都排不下。第一天已经超出可用时间，即使允许提前也不够。', 'Neither schedule fits. Even earlier starts cannot rescue day one within the fixed time limits.');
    }
    if (d === null) {
      return t(`只推迟已经排不下。允许提前或推迟，每站到达时已开门至少 ${e} 分钟，离开时距关门也至少有 ${e} 分钟。`,
               `Delays alone no longer work. If visits can also start earlier, the best margin is ${e} minutes at both ends of every stop.`);
    }
    if (d === 0) {
      return t(`只往后挪，恰好压线。允许提前或推迟，每站到达时已开门至少 ${e} 分钟，离开时距关门也至少有 ${e} 分钟。`,
               `Delays alone leave zero margin. If visits can move earlier too, every stop can stay at least ${e} minutes from opening and closing.`);
    }
    return t(`只推迟，最紧的一站最多能留 ${d} 分钟。允许提前或推迟，最小余量可以增加到 ${e} 分钟。`,
             `With delays alone the tightest margin is ${d} minutes. Allowing earlier starts as well raises it to ${e} minutes.`);
  }

  function hideHours(k) {
    hiddenSites = k;
    const { total, a, b, tied, bounded } = math.mask(k);
    masks.forEach(btn => choice(btn, Number(btn.dataset.mask) === k));
    put('count', t(`${fmt(total)} 种组合里，会误判出 ${fmt(a + b)} 次胜负。`,
                   `${fmt(a+b)} false wins in ${fmt(total)} combinations.`));
    put('qa', fmt(a));
    put('qb', fmt(b));
    put('qt', fmt(tied));
    id('pa').style.width = (100 * a / total) + '%';
    id('pb').style.width = (100 * b / total) + '%';
    shareSettings();
    put('ambiguity', t(`剩余的 ${fmt(tied)} 组，假设全开或全关都会判平。若开门和关门时刻可分别前后调整至多 60 分钟，其中 ${fmt(bounded)} 组可能由平局变为 A 胜。`,
      `In the other ${fmt(tied)} combinations, assuming all hidden sites open or all closed gives a tie. If each opening and closing time can shift by up to an hour either way, ${fmt(bounded)} of those ties can become wins for A.`));
  }

  function tickets(budget) {
    const { gap, total } = math.tickets(budget);
    if (gap === 0) return t('55 元刚好覆盖两张票的上限。若两处实际都按上限收费，买完票正好花光。','¥55 covers the two caps exactly. If both places charge the maximum, you’ll spend the entire budget.');
    if (gap < 0) return t(`即使两张票都按上限收费，买完也还剩 ${-gap} 元。实际结余得看当天售价。`,
      `Even at both caps, you would have ¥${-gap} left. The actual balance depends on the prices that day.`);
    if (budget === 0) return t('只有两处都免费才够。这两份通知无法证明当天免费。', 'Both places would need to be free. The notices offer no evidence of free admission that day.');
    return t(`两张票的上限合计 ${total} 元。只要合计比上限低至少 ${gap} 元，${budget} 元就够。还得查当天售价。`,
      `The two caps add up to ¥${total}. If the combined price falls at least ¥${gap} below that, ¥${budget} will do. Check the actual prices for the day.`);
  }

  function palace(minute) {
    const turn = (key, degrees) => id(key).setAttribute('transform', `rotate(${degrees} 160 160)`);
    turn('hrs', minute / 2);
    turn('mins', minute * 6);
    const {status, remaining: r} = math.palace(minute);
    if (status === 'closed') return t('已到闭馆时间。今天的常规参观时段已经结束。','The museum has closed for the day under its regular schedule.');
    if (status === 'cutoff') return t(`晚了。离闭馆还有 ${r} 分钟，可已经停止入馆。这 ${r} 分钟留给了已经在里面的人。`,
      `Too late. The museum closes in ${r} minutes, but admission has already ended. Those minutes are for visitors inside.`);
    const first = t(`时间还赶得上。如果此刻入院，距闭馆最多还有 ${r} 分钟。`,
      `Within entry hours. If you get in now, you have at most ${r} minutes until closing. `);
    if (r < 120) return first + t('想逛两小时，时间不够。','A two-hour visit won’t fit.');
    if (r === 120) return first + t('刚好两小时，离院也要算在内。','Exactly two hours, including your exit.');
    return first + t(`逛两小时，还余 ${r - 120} 分钟。记得留出离院时间。`, `Two hours would leave ${r - 120} minutes to spare. Allow time to leave.`);
  }

  function update() {
    const value = slide.valueAsNumber;
    const label = city === 'beijing' ? pad(Math.floor(value / 60)) + ':' + pad(value % 60)
      : city === 'xiamen' ? '¥' + value : value + t(' 分钟', ' min');
    slide.setAttribute('aria-valuetext', label);
    slide.parentNode.style.setProperty('--portion', ((value - slide.min)/(slide.max - slide.min)) * 100 + '%');
    put('amount', label);
    put('verdict', {hangzhou: lake, xiamen: tickets, beijing: palace}[city](value));
    presets.forEach(btn => choice(btn, Number(btn.dataset.value) === value));
    shareSettings();
  }

  presets.forEach(btn => btn.addEventListener('click', () => {
    slide.value = btn.dataset.value;
    update();
  }));
  masks.forEach(btn => btn.addEventListener('click', () => hideHours(Number(btn.dataset.mask))));
  slide.addEventListener('input', update);
  // Wait until deferred scripts have given the scroll its full height.
  // A fragment can arrive while the later reader scripts are still loading.
  if (document.readyState === 'complete') restoreSettings();
  else document.addEventListener('DOMContentLoaded',restoreSettings,{once:true});
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#try?')) restoreSettings();
  });

  const art = id('art');
  const gallery = art.querySelector('.gallery');
  const scene = art.querySelector('.scene-frame');
  const print = scene.querySelector('.full-print');
  const focusPoints = art.querySelectorAll('[data-detail]');
  const sheets = art.querySelectorAll('[data-sheet]');
  const details = [...focusPoints].map(btn => [btn.dataset.detail, btn.textContent]);
  const closeups = {
    hangzhou: [
      [['.51,.49,2.65','过桥红伞','Red umbrella'],['.832,.54,2.6','湖边小亭','Pavilion']],
      [['.47,.71,2.58','水中石塔','Stone lantern'],['.78,.523,2.55','亭中灯影','Lamplight']]
    ],
    xiamen: [
      [['.63,.49,2.8','骑楼花窗','Arched windows'],['.49,.579,2.6','街边小店','Shops']],
      [['.781,.406,2.57','海岸灯塔','Lighthouse'],['.52,.70,2.55','白帆归港','Sails']]
    ],
    beijing: [
      [['.618,.31,2.5','重檐金瓦','Golden tiles'],['.616,.599,2.55','三道券门','Three arches']],
      [['.7,.49,2.5','门前红灯','Lanterns'],['.568,.23,2.57','檐上明月','Moonrise']]
    ]
  };
  function sheet(i, point = 0) {
    sheets.forEach((button, n) => choice(button, n === i));
    gallery.src = i ? document.body.dataset.assets + 'scroll/' + city + '-' + (i+1) + '.webp' : gallery.dataset.src;
    gallery.alt = document.querySelector('[data-plate="' + i + '"]').textContent;
    print.querySelector('.vessel').hidden = !!i;
    print.classList.toggle('later', !!i);
    focusPoints.forEach((button, j) => {
      if (!j) return;
      const [pos, label, english] = i ? closeups[city][i-1][j-1] : details[j];
      button.dataset.detail = pos;
      button.textContent = i ? t(label, english) : label;
    });
    showFocus(focusPoints[point]);
  }
  sheets.forEach((button, i) => button.addEventListener('click', () => sheet(i)));

  function showFocus(target) {
    const [x, y, focus] = target.dataset.detail.split(',').map(Number);
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    const aspect = 1600 / 930;
    const fit = Math.min(width, height * aspect);
    const scale = focus === 1 ? 1 : Math.min(focus * width, focus * height * aspect * 1.07) / fit;
    const w = fit * scale;
    const h = w / aspect;
    const clip = (pos, size, max) => size <= max ? 0.5 : Math.max(max / (2*size), Math.min(1-max/(2*size), pos));
    print.style.width = fit + 'px';
    print.style.transform = `scale(${scale}) translate(${-100*clip(x,w,width)}%,${-100*clip(y,h,height)}%)`;
    focusPoints.forEach(btn => choice(btn, btn === target));
  }
  focusPoints.forEach(btn => btn.addEventListener('click', () => showFocus(btn)));
  window.addEventListener('resize', () => {
    if (art.open) showFocus(art.querySelector('[data-detail][aria-pressed="true"]'));
  });
  document.querySelectorAll('[data-show]').forEach(opener => opener.addEventListener('click', () => {
    const dialog = id(opener.dataset.show);
    put('copy-message','');
    dialog.showModal();
    if (dialog === art) {
      const plate = +document.querySelector('.journey').dataset.art || 0;
      sheet(plate, opener.id === 'inspect' ? +opener.dataset.point || 1 : 0);
    }
  }));
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) dialog.close();
    });
  });
  share.addEventListener('click', () => share.select());
  id('copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(share.value);
      put('copy-message',t('地址已复制。','Link copied.'));
    } catch {
      share.focus();
      share.select();
      put('copy-message',t('地址已选中，请用设备的复制功能。','Link selected. Use your device’s copy command.'));
    }
  });
})();
