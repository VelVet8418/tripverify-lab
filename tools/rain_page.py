"""The community vignette and the small invitation on the original three scrolls."""

CITY = "guangzhou"
THREAD = "/discussions/1"


def invitation(en, href, assets, ico):
    t=lambda zh,us:us if en else zh
    return f"""<a class="rain-invite" href="{href}">
      <img src="{assets}rain/invite.webp" alt="" loading="lazy" width="820" height="477">
      <div><span>{t('共创试题 01　·　广州','COMMUNITY PUZZLE 01　·　GUANGZHOU')}</span>
      <h3>{t('雨落骑楼','A break in the rain')}</h3>
      <p>{t('离停检还有十七分钟。你愿意留几分钟听雨？','Seventeen minutes to last entry. How many will you spend listening to the rain?')}</p></div>
      <strong>{t('去广州出题','Try the puzzle')}{ico('arrow')}</strong>
    </a>"""


def body(en, assets, url, poster, repo, ico):
    t=lambda zh,us:us if en else zh
    button_pair=''.join(
        f'<button type="button" id="path-{i}"><i aria-hidden="true">{label}</i><span></span>{ico("arrow")}</button>'
        for i,label in enumerate("AB"))
    rows=''.join(f"""
      <button type="button" class="sailing" data-index="{i}" aria-pressed="false">
        <span class="way-title"></span><span class="sailing-status"></span>
        <span class="clock-line"><span class="arrival"></span><span class="walking"></span></span>
        <span class="score-track" aria-hidden="true"><b></b><em></em><s></s></span>
      </button>""" for i in range(4))
    presets=''.join(
        f'<button type="button" data-challenge="{i}">{label}</button>'
        for i,label in enumerate(t(('刚好来得及','再等一分钟','队伍有多长'),('Just in time','One minute later','A longer line'))))
    poster_url=assets+'share/'+poster+'-poster.png'
    return f"""
<section id="rain-start" class="rain-stage" data-scene="intro" aria-labelledby="rain-title">
  <div class="rain-window">
    <div class="rain-film">
      <picture>
        <source media="(max-width:820px)" srcset="{assets}rain/river-small.webp">
        <img width="2544" height="1479" src="{assets}rain/river.webp" fetchpriority="high" alt="{t('雨中的广州，骑楼下栗子铺亮着灯。红伞前方，渡船驶过珠江，远处是广州塔。','A red umbrella on the wet stone promenade, warm shops under the arcades, a ferry on the Pearl River and Canton Tower beyond.')}" class="rain-landscape">
      </picture>
      <img class="pearl-ferry" src="{assets}rain/pearl.svg" width="340" height="158" alt="">
    </div>
    <canvas class="rain-curtain" aria-hidden="true"></canvas>
    <div class="rain-controls" hidden>
      <button type="button" id="drizzle" aria-pressed="false" hidden>{ico('ear')}<span>{t('听雨','Rain sound')}</span></button>
      <button type="button" id="still" aria-pressed="false">{ico('pause')}<span>{t('静画','Pause')}</span></button>
    </div>
    <span id="rain-sound-status" class="screen-only" role="status"></span>
  </div>
  <div class="rain-copy">
    <div class="rain-eyebrow">{t('广州　·　共创短篇 01','GUANGZHOU　 /　 COMMUNITY STORY 01')}</div>
    <h1 id="rain-title" class="lettering"><span>{t('雨落骑楼','A break in <em>the rain</em>')}</span><span class="seal" aria-hidden="true" lang="zh-CN">广州</span></h1>
    <div id="scene-text" tabindex="-1" role="group" aria-labelledby="scene-clock scene-line">
      <div class="scene-clock" id="scene-clock"><span>08:40</span><i></i><b>{t('08:57 停止检票','Gate closes at 08:57')}</b></div>
      <p id="scene-line">{t('檐下的雨连成了线。过江的船还在等，沿骑楼去渡口要走十六分钟。要不要再听一会儿雨？','Rain threads down from the eaves. The ferry is still there. It’s a sixteen-minute walk under the arcades. Will you stop to listen?')}</p>
      <p id="rain-condition">{t('虚构题设 · 验票不用排队','Fictional crossing · No queue')}</p>
    </div>
    <div class="rain-choices" hidden>{button_pair}</div>
    <div id="rain-mood" hidden>
      <p>{t('此刻的心情？可跳过，只留在本页。','How do you feel now? Optional, kept on this page.')}</p>
      <div>{''.join(f'<button type="button" aria-pressed="false">{name}</button>' for name in t(('松快','平静','着急','惋惜'),('Relaxed','Calm','Rushed','Wistful')))}</div>
    </div>
    <div class="rain-nav" hidden>
      <button type="button" id="rain-back" hidden>{ico('back')}<span>{t('退回一步','Go back')}</span></button>
      <a href="#workbench" id="rain-skip">{t('直接试算','See the timings')}{ico('down')}</a>
    </div>
    <noscript>
      <p class="static-note">{t('未启用脚本，按默认题设阅读。没有队伍，08:56 是最后一个能验票的整分钟。沿檐走 16 分钟，08:56 到。多用 3 分钟买栗子，08:59 到。等 4 分钟雨再沿江走 10 分钟，08:54 到。等雨后走骑楼，09:00 到。','With scripting off, here is the default puzzle. There is no queue. The last usable minute is 08:56. The covered walk takes 16 minutes and gets you there at 08:56. Buy chestnuts for three minutes and you arrive at 08:59. Wait four minutes for rain, then take the ten-minute riverside walk to arrive at 08:54, or use the arcades and arrive at 09:00.')}</p>
    </noscript>
  </div>
</section>
<section class="rain-work" id="workbench" hidden aria-labelledby="rain-question">
  <div class="rain-folio">
    <div class="rain-settings">
      <div class="rain-eyebrow">{t('出一道题　·　整分钟计时','MAKE A PUZZLE　 /　 WHOLE MINUTES')}</div>
      <h2 id="rain-question" tabindex="-1">{t('这一分钟，留给谁？','One more minute?')}</h2>
      <p>{t('从 08:40 算起，必须在 08:57 之前验票。你可以改动两件事。','Start at 08:40. You must reach the ticket checker before 08:57. Change either condition and see what shifts.')}</p>
      <div class="rain-field">
        <label for="wait">{t('等雨的时间','Time spent waiting for rain to ease')}<output id="wait-display" for="wait">4</output></label>
        <input type="range" min="0" max="12" value="4" id="wait" step="1" aria-describedby="wait-note">
        <small id="wait-note">{t('只影响先等雨的两条路。','Only the two routes that start by waiting change.')}</small>
      </div>
      <div class="rain-field">
        <label for="queue">{t('最多排多久','Longest possible queue')}<output id="queue-display" for="queue">0</output></label>
        <input type="range" min="0" max="10" value="0" id="queue" step="1">
        <label class="no-bound"><input id="unset" type="checkbox">{t('还不知道排队上限','I don’t know the upper bound')}</label>
      </div>
      <div class="rain-limit">
        <h3>{t('走江边，最多能等几分钟雨？','How long can I wait before the river walk?')}</h3>
        <p id="river-limit"></p>
        <button type="button" id="river-test"></button>
      </div>
      <div class="rain-examples"><span>{t('换一题','Try')}</span>{presets}</div>
    </div>
    <div class="rain-planner">
      <div class="rain-key"><span>{t('预计轮到验票的时刻 · 点选看原因','Time at the gate · Pick a route')}</span>
        <div><span>{t('停留','Stop')}</span><span>{t('步行','Walk')}</span><span>{t('排队','Queue')}</span></div>
      </div>
      <div class="rain-schedule">
        <div class="gate-axis" aria-hidden="true"><span>08:40</span><b>08:57</b><span id="axis-end"></span></div>
      {rows.lstrip()}
      </div>
      <div class="proof" role="status" aria-atomic="true">
        <h3 id="proof-title"></h3><p id="proof-math"></p><p id="proof-next"></p>
      </div>
      <details class="assumptions">
        <summary>{t('为什么刚好 08:57 也来不及？','Why is 08:57 already too late?')}</summary>
        <p>{t('这道题只算整分钟，08:57 起停止检票。最后一个可用时刻是 08:56。沿骑楼步行 16 分钟，沿江步行 10 分钟，买栗子另用 3 分钟。到渡口后排队，轮到即可验票。','The puzzle uses whole minutes. The gate closes at 08:57, making 08:56 the last usable minute. The covered walk takes 16 minutes, the river walk 10 and buying chestnuts another 3. Join the queue at the pier. Checking in takes no extra time.')}</p>
        <p>{t('下限是假设不用排队，上限按你给出的最长等候时间算。若上限未知，只在不排队也赶不上时判定迟到。不同颜色代表时间与条件，不代表赶上的概率。广州景物为艺术合景，时刻和路线均为虚构，不用于实际出行。','The earliest check assumes no queue. The latest uses the bound you set. Without a bound we can still identify trips that miss even with no queue. The chart gives time limits, not probabilities. The artwork is a composite. The timetable and routes are invented.')}</p>
        <a href="{repo}/blob/main/docs/assets/arrival.js">{t('看计算代码','Read the calculation')}{ico('out')}</a>
      </details>
    </div>
    <div class="rain-send">
      <div><h3>{t('把这场雨寄给朋友','Send a friend this puzzle')}</h3>
        <p>{t('网址和海报只带题设，路线和心情留给自己。','The link and poster carry only the conditions. Your path and mood stay here.')}</p></div>
      <div class="rain-actions">
        <button type="button" id="send-rain">{ico('copy')}{t('复制题目链接','Copy puzzle link')}</button>
        <button type="button" id="save-rain">{ico('download')}{t('保存题目海报','Save puzzle poster')}</button>
      </div>
      <div class="rain-feedback">
        <input type="text" readonly id="rain-url" aria-label="{t('题目网址','Puzzle link')}" value="{url}" hidden>
        <span id="rain-notice" role="status"></span>
      </div>
    </div>
    <div class="again-line">
      <button type="button" id="retry-rain">{ico('again')}{t('带着新条件再走一次','Walk it with these settings')}</button>
      <button type="button" id="reset-rain">{t('恢复原题','Reset puzzle')}</button>
    </div>
  </div>
</section>
<section class="rain-close" aria-labelledby="rain-write">
  <div class="rain-folio">
    <div><div class="rain-eyebrow">{t('邀请你续写','WRITE THE NEXT SCENE')}</div>
      <h2 id="rain-write">{t('要是又下起了雨呢？','What if it starts raining again?')}</h2>
      <p>{t('把沿江步行的十分钟改成十二分钟，你会改走哪条路？在讨论区留下一条新条件，或者带来你所在城市的一刻犹豫。','If the river walk takes twelve minutes instead of ten, which way would you go? Suggest one change or a dilemma from your city.')}</p>
      <div class="rain-links"><a class="thread" href="{repo+THREAD}">{t('到 GitHub 接题','Join the discussion')}{ico('out')}</a>
      <a href="{poster_url}" download>{t('下载原题海报','Original poster')}{ico('download')}</a></div></div>
    <div class="rain-imprint" lang="zh-CN" aria-hidden="true">广州</div>
  </div>
</section>"""
