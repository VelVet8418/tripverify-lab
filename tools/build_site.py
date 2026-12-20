"""Render the three scrolls, the community vignette and their bilingual index."""
from pathlib import Path
from html import escape
import argparse
import math
import os

if __package__:
    from . import rain_page
else:
    import rain_page

DOCS = Path(__file__).resolve().parents[1] / 'docs'
ORIGIN = 'https://velvet8418.github.io/tripverify-lab/'
GIT = 'https://github.com/VelVet8418/tripverify-lab'
CITIES = ('hangzhou', 'xiamen', 'beijing')
DESTINATIONS = (*CITIES, rain_page.CITY)
NAMES = dict(zip(CITIES, ('杭州', '厦门', '北京')))
TITLES = dict(zip(CITIES, ('借五分钟', '两张门票', '午门之前')))
ENGLISH = dict(zip(CITIES, ('Five <em>minutes</em>', 'Two <em>tickets</em>', 'At the <em>gate</em>')))
NAMES[rain_page.CITY] = '广州'
TITLES[rain_page.CITY] = '雨落骑楼'
ENGLISH[rain_page.CITY] = 'A break in <em>the rain</em>'
EXTRAS = dict(zip(CITIES, ('boat', 'ferry', 'pair')))
GARDEN = 'https://dpc.xm.gov.cn/xxgk/xxgkml/jggl/202308/t20230803_2778287.htm'
HILL = 'https://dpc.xm.gov.cn/xxgk/xxgkml/jggl/202610/t20261022_3022522.htm'
PALACE = 'https://www.dpm.org.cn/Visit.html#block3'
RULES = 'https://www.dpm.org.cn/singles_detail/259831.html'
CALENDAR = 'https://www.gov.cn/zhengce/content/202511/content_7047090.htm'
SANDBOX = 'https://huggingface.co/datasets/LAMDA-NeSy/ChinaTravel-Sandbox/tree/885c7dad143bf040238ddca263f4788d582ee0f4'
ARCHIVE = 'https://github.com/hangchill/Agentic-Travel-Planner-Ablation-of-Verifications-/tree/4c369c77cfeaa467d69fe8bd8ed12276bd667dbf'
DESCRIPTIONS = {
    'guangzhou': ('在广州的骑楼下听雨，过江的船还赶得上吗？改一改排队时间，出一道题给朋友。',
                  'How long can you shelter from the rain and still catch the ferry? Change the queue and send a friend your puzzle.'),
    'hangzhou': ('每段多留五分钟，两天还排得下吗？',
                 'Can you fit five extra minutes between every stop on a two-day trip?'),
    'xiamen': ('从植物园逛到胡里山，50 元够买两张票吗？',
               'Will ¥50 cover two tickets, from the botanical garden to the seaside?'),
    'beijing': ('离闭馆还有 55 分钟，你能走进故宫吗？',
                'The Palace Museum closes in 55 minutes. Can you still get in?'),
    '': ('走过杭州、厦门与北京。路上的一次选择，会改变抵达时的心情吗？', 'Three painted cities. How will a choice along the way affect the way you feel?')}
OPENINGS = {
    'hangzhou': ('如果走慢五分钟，你会看见什么？','What if you took five more minutes?'),
    'xiamen': ('两张门票，还是一碗热汤？','Two tickets or a bowl of soup?'),
    'beijing': ('等雪落满屋檐，还来得及吗？','Is there time to wait for the snow?')}
LEADS = {
    'hangzhou': ('晚霞只停一会儿。你愿意为它，向下一站借五分钟吗？', 'The light is fading. Would you borrow five minutes from your next stop?'),
    'xiamen': ('风里有花生汤的香气。喝完这一碗，手里的钱还够两张票吗？', 'You catch the scent of peanut soup. Will a bowl leave enough for two tickets?'),
    'beijing': ('若为这场初雪多等十分钟，午门还来得及进吗？', 'Ten more minutes for a photograph of the first snow. Will you still get in?')}
VIEWS = {
    'hangzhou': [('石桥晚霞','Sunset on the bridge','红伞走过石桥，晚霞映入湖中。','A red umbrella crosses a stone bridge at sunset.'),
                 ('三潭月色','Moonlit waters','湖心三座小石塔映着月光，岸上亭中亮起了灯。','Three stone pagodas and a pavilion in the moonlight.')],
    'xiamen': [('骑楼午后','Under the arcades','棕榈掩映骑楼，伞下是街边小店。','Palms shade the shopfronts of a coastal arcade.'),
               ('海上落日','Sundown at sea','海岸礁石上有一座灯塔，三角白帆驶过落日。','A lighthouse on the rocks and white sails at sunset.')],
    'beijing': [('朱墙午门','Meridian Gate','午门正面三道券门，游人沿积雪的栏杆前行。','Visitors pass snow-covered balustrades towards the three central arches of the Meridian Gate.'),
                ('雪夜灯火','Snow and lanterns','朱墙边的灯笼映入河面，月亮从宫檐旁升起。','Lanterns reflect in the moat as the moon rises behind the roofs.')]}
CTA = {'hangzhou':('重排行程','Try a new schedule'),
       'xiamen':('算算票钱','Check the budget'),
       'beijing':('拨动时钟','Turn back the clock')}
SCENES = {
    'hangzhou': ('湖山暮色', 'West Lake at dusk', '湖上有一叶摇橹船，夕阳照在石桥、塔和层叠的山脊上。', 'A wooden boat glides past a stone bridge at sunset. A pagoda rises above the hills.'),
    'xiamen': ('鹭江晨光', 'Morning on the Lujiang', '白鹭飞过八卦楼的朱红穹顶，海峡大厦双塔立在对岸。', 'White egrets fly above Bagua Mansion. The Shimao Straits Towers rise across the water.'),
    'beijing': ('角楼初雪', 'First snow by the moat', '朱墙金瓦映入筒子河，柿子挂在枝头，薄雪落在角楼和长廊上。', 'Snow settles on the Palace Museum’s corner tower and the dark tiles of a gallery beside the moat.')}
DETAILS = {
    'hangzhou': [(('湖上石桥','Stone bridge'),.34,.627,2.5),(('山间塔影','Hilltop pagoda'),.833,.32,2.25)],
    'xiamen': [(('鼓浪屿八卦楼','Bagua Mansion'),.531,.429,2.6),(('世茂双子塔','Twin towers'),.802,.397,1.64)],
    'beijing': [(('角楼飞檐','Gilded eaves'),.738,.27,2.35),(('筒子河畔','By the moat'),.735,.59,2.08)]}
ICONS = {
    'play': '<path d="M7 4l13 8-13 8Z"/>',
    'pause': '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    'back': '<path d="M21 12H4m7-7-7 7 7 7"/>',
    'ear': '<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-8v6"/>',
    'motion': '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3"/>',
    'eye': '<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3.2"/>',
    'again': '<path d="M4 4v6h6M4 10a8 8 0 1 1 2 8"/>',
    'letter': '<rect x="2" y="5" width="20" height="14" rx="1.2"/><path d="m3 6 9 7 9-7M3 18l6-7m12 7-6-7"/>',
    'pin': '<path d="m12 1 2 9 9 2-9 2-2 9-2-9-9-2 9-2Z" fill="currentColor" stroke="none"/>',
    'people': '<circle cx="10" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M17 3a4 4 0 0 1 0 8m2 3q3 1 3 6"/>',
    'arrow': '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    'down': '<path d="M12 3v17M5 13l7 7 7-7"/>',
    'out': '<path d="M5 19 19 5M6 5h13v13"/>',
    'close': '<path d="m5 5 14 14M19 5 5 19"/>',
    'enlarge': '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    'plus': '<path d="M4 12h16M12 4v16"/>',
    'minus': '<path d="M4 12h16"/>',
    'share': '<path d="M12 14V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3"/>',
    'copy': '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
    'download': '<path d="M12 3v12M6 10l6 6 6-6M3 16v5h18v-5"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.3" ry="9"/><path d="M3 12h18"/>',
}
def ico(name):
    return (f'<svg class="icon {name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.68" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')

def link(url, caption):
    return f'<a class="outside" href="{escape(url)}">{caption}{ico("out")}</a>'

def title(en, city):
    if not city:
        return 'Before <em>you go</em>' if en else '行路有时'
    return ENGLISH[city] if en else TITLES[city]

def route(en, city):
    return ('en/' if en else '') + (city+'/' if city else '')

def pageslug(en, city):
    return (city or 'cities') + ('-en' if en else '')

def plate(en, city, tag='h1'):
    seal = NAMES.get(city,'三城')
    return f'<{tag} class="lettering"><span>{title(en,city)}</span><span class="seal" lang="zh-CN" aria-hidden="true">{seal}</span></{tag}>'

def absolute(en, city):
    return ORIGIN+route(en,city)

def local(en, city, target_en, target):
    path = os.path.relpath((DOCS/route(target_en,target)),DOCS/route(en,city)).replace(os.sep,'/')
    return ('./' if path=='.' else path+'/')+'index.html'

def frame(en,city):
    t=lambda zh,us: us if en else zh
    url=absolute(en,city)
    sub=route(en,city)
    base='../'*sub.count('/')
    docs=base+'assets/'
    desc=DESCRIPTIONS[city][en]
    heading=title(en,city).replace('<em>','').replace('</em>','')
    citylabel=t(NAMES.get(city,''),city.capitalize())
    fullname=heading + (' · '+citylabel if city else '') + ' | TripVerify Lab'
    language=t("zh-CN","en")
    swap=local(en,city,not en,city)
    preview=ORIGIN+'assets/share/'+pageslug(en,city)+'.jpg'
    logo=f'<a class="brand" aria-label="{t("画卷首页","All cities")}" href="{local(en,city,en,"")}"><img width="42" height="42" src="{docs}mark.svg" alt="">TripVerify<span>Lab</span></a>'
    nav=''
    for k in DESTINATIONS:
        current=' aria-current="page"' if k==city else ''
        marker=' class="rain-tab"' if k==rain_page.CITY else ''
        nav+=f'<a{marker}{current} href="{local(en,city,en,k)}">{t(NAMES[k],k.capitalize())}</a>'
    rain=city==rain_page.CITY
    style=f'<link rel="stylesheet" href="{docs}rain.css">' if rain else ''
    scripts=('arrival','rain-paper','rain') if rain else ('math','site','journey-model','painting','studio','journey')
    imports='\n  '.join(f'<script src="{docs}{script}.js" defer></script>' for script in scripts)
    if style:imports=style+'\n  '+imports
    skip='rain-start' if rain else 'story' if city else 'choose'
    return f"""<!doctype html>
<html lang="{language}" class="{t('zh','en')} {city or 'cover'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{fullname}</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#f8f5eb">
  <meta name="referrer" content="no-referrer">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="zh-CN" href="{absolute(False,city)}">
  <link rel="alternate" hreflang="en" href="{absolute(True,city)}">
  <link rel="alternate" hreflang="x-default" href="{absolute(False,city)}">
  <meta property="og:site_name" content="TripVerify Lab">
  <meta property="og:title" content="{fullname}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="{t('zh_CN','en_US')}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{preview}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{heading}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{preview}">
  <link rel="icon" type="image/svg+xml" href="{docs}mark.svg">
  <link rel="stylesheet" href="{docs}site.css">
  <link rel="stylesheet" href="{docs}journey.css">
  <noscript><style>.scene-controls,.range,.ends,.console .options,.mask-control,.share-row button{{display:none}}.field{{margin-bottom:1em}}</style></noscript>
  {imports}
</head>
<body data-city="{city}" data-assets="{docs}">
<a class="skip" href="#{skip}">{t('跳至正文','Skip to content')}</a>
<header class="mast">
  {logo}
  <nav class="places" aria-label="{t('城市','Cities')}">{nav}</nav>
  <div class="utilities"><a class="join" href="#community" aria-label="{t('参与共建','Join the community')}">{ico('people')}<span>{t('参与共建','Contribute')}</span></a><a href="{swap}" class="language" lang="{t('en','zh-CN')}" hreflang="{t('en','zh-CN')}" aria-label="{t('English edition','切换到中文版')}">{ico('globe')}{t('EN','中文')}</a><a class="git" href="{GIT}">GitHub {ico("out")}</a></div>
</header>
<main>"""

def panel_control(key, svg, name, pressed=False):
    state=' aria-pressed="false"' if pressed else ''
    return f'<button type="button" id="{key}" aria-label="{name}" title="{name}"{state}>{ico(svg)}<span>{name}</span></button>'

def cover_scene(en):
    t=lambda zh,us:us if en else zh
    index=[]
    base=('../' if en else '')+'assets/'
    for i,c in enumerate(CITIES):
        current='true' if i==0 else 'false'
        index.append(f"""<button class="pick" type="button" data-place="{c}" data-lead="{OPENINGS[c][en]}" data-to="{local(en,'',en,c)}" data-start="{t('展开'+NAMES[c]+'卷','Begin in '+c.capitalize())}" aria-pressed="{current}">
          <i>0{i+1}</i><span>{t(NAMES[c],c.capitalize())}</span><small>{title(en,c)}</small></button>""")
    return f"""
<section class="frontispiece" data-view="hangzhou" aria-label="{t('三城画卷','Painted journeys')}">
  <picture class="cover-print"><source media="(max-aspect-ratio:83/100)" srcset="{base}scroll/hangzhou-opening-portrait.webp"><img src="{base}scroll/hangzhou-opening.webp" alt="{t('石桥旁的红伞，山间的塔与落日。','A red umbrella, a stone bridge and a hilltop pagoda in the light of sunset.')}" fetchpriority="high"></picture>
  <div class="surface"><canvas class="vista" aria-hidden="true"></canvas></div>
  <div class="invitation">
    <div class="byline"><i></i>{t('三城游记 &nbsp;·&nbsp; 互动长卷','AN INTERACTIVE TRAVELOGUE')}<i></i></div>
    {plate(en,'')}
    <p id="invitation-line" aria-live="polite">{OPENINGS['hangzhou'][en]}</p>
    <div class="entry"><a class="action" id="depart" href="{local(en,'',en,'hangzhou')}"><span>{t('展开杭州卷','Begin in Hangzhou')}</span>{ico('arrow')}</a>
    </div>
  </div>
  <div class="cover-dock">
    <div class="select-city" role="group" aria-label="{t('切换画面','Preview another city')}">{''.join(index)}</div>
    <div class="cover-keys">{panel_control('cover-back','back',t('上一城','Previous city'))}{panel_control('cover-next','arrow',t('下一城','Next city'))}</div>
  </div>
</section>"""

def community(en,city=''):
    t=lambda zh,us:us if en else zh
    docs=GIT+'/blob/main/CONTRIBUTING'+('.en' if en else '')+'.md'
    paths=[('01',t('纠正一条信息','Correct a detail'), t('附上官方链接和生效日，帮大家分清限价与售价、闭馆与停止入馆。','Bring a public source and an effective date. Help separate price caps from prices, or last entry from closing.'),GIT+'/issues/new?template=correction.yml'),
           ('02',t('写下一座城','Suggest a city'), t('说说你在路上犹豫的那一分钟。再给一个选择，看看故事会走向哪里。','Tell us about a moment when you hesitated on a trip. What would the other choice have changed?'),GIT+'/discussions/categories/ideas'),
           ('03',t('改画卷，改代码','Work on the scroll'),t('从一句译文、一次键盘操作或一个边界测试开始。贡献指南里有本地预览步骤。','Start with a translation, a keyboard interaction or a test. The guide shows how to preview your changes.'),docs)]
    steps=''.join(f'<a href="{url}"><i>{num}</i><h3>{name}{ico("out")}</h3><p>{note}</p></a>' for num,name,note,url in paths)
    assets='../'*route(en,city).count('/')+'assets/'
    invitation='' if city==rain_page.CITY else rain_page.invitation(en,local(en,city,en,rain_page.CITY),assets,ico)+'\n    '
    return f"""
<section id="community" class="commons" aria-labelledby="contribute-heading">
  <div class="page-width">
    <div class="commons-title"><div class="byline"><i></i>{t('开源共建','OPEN COMMUNITY')}</div>
    <h2 id="contribute-heading">{t('下一卷，一起写','The next city is yours')}</h2>
    <p>{t('你在路上遇到的一个小难题，也许就是下一卷的开头。','A small dilemma on your last trip could open our next story.')}</p></div>
    {invitation}<div class="ways">{steps}</div>
    <div class="terms"><p>{t('GitHub 上的讨论和提交会公开，请隐去个人行程与票证信息。原创软件代码采用 MIT 许可，插画与资料的使用范围见来源说明。','GitHub submissions are public. Leave out personal itineraries and ticket details. Original code uses MIT. See the source notes for art and data rights.')}</p>{link(GIT,t('打开项目','View on GitHub'))}</div>
  </div>
</section>"""

def walk(en,city):
    t=lambda zh,us:us if en else zh
    names=t(('开卷','出发','岔路','再选','抵达','手札'),('Open','Depart','A choice','A turn','Arrive','Journal'))
    points=''.join(f'<button type="button" data-step="{i}" aria-label="{i+1} · {name}" title="{name}"><i></i></button>' for i,name in enumerate(names))
    scenes=[SCENES[city],*VIEWS[city]]
    details=''.join(f'<span data-plate="{i}" data-name="{s[en]}">{s[en+2]}</span>' for i,s in enumerate(scenes))
    return f"""
  <div class="surface"><canvas class="vista" aria-hidden="true"></canvas></div>
  <div class="reader" hidden>
    <div class="roadhead">
      <a href="{local(en,city,en,'')}" class="return">{ico('back')} {t(NAMES[city],city.capitalize())}<i></i><span>{title(en,city)}</span></a>
      <a href="#story" class="to-study">{t('直接试算','To the experiment')}{ico('down')}</a>
    </div>
    <div class="passage-copy">
      <div class="byline"><i></i><span id="chapter-no"></span><span id="memory"></span></div>
      <h2 id="chapter-title" tabindex="-1"></h2>
      <p id="chapter-line"></p>
      <div class="responses" id="responses"></div>
      <p class="fine" id="fine"></p>
    </div>
    <div class="screen-only" role="status" id="page-live"></div>
    <div class="routebar">
      <div class="index-strip"><span id="folio-num">01</span>
        <div class="stops" role="group" aria-label="{t('画卷章节','Chapters')}"><s></s><b></b>{points}</div><span>06</span>
      </div>
      <div class="advance"><button id="prior" aria-label="{t('上一幕','Previous scene')}">{ico('back')}</button>
        <button id="forward"><span>{t("向下展开","Scroll to begin")}</span>{ico("arrow")}</button>
      </div>
    </div>
    <div class="screen-only">{details}</div>
    <button class="glint" id="inspect" aria-label="{t('看画中细节','Inspect the painting')}" data-show="art">{ico('pin')}<span></span></button>
  </div>"""

def hero(en,city):
    t=lambda zh,us:us if en else zh
    tag=SCENES[city]
    image='../'*(1+en)+'assets/'
    bg=image+city
    extras=image+EXTRAS[city]+'.svg'
    return f"""
<section class="journey" id="journey" aria-label="{t('互动游记','Interactive travelogue')}">
<div class="hero">
  <picture class="painting">
    <source media="(max-aspect-ratio: 18/25)" srcset="{bg}-phone.webp">
    <source media="(max-aspect-ratio: 5/4)" srcset="{bg}-tall.webp">
    <img src="{bg}-s.webp" srcset="{bg}-s.webp 1600w, {bg}.webp 2656w" sizes="100vw" fetchpriority="high" width="1600" height="930" alt="{tag[2+en]}">
  </picture>
  <img class="vessel" src="{extras}" alt="">
{walk(en,city)}
  <div class="intro">
    <div class="folio"><span>0{CITIES.index(city)+1}</span><i></i>{city.upper()} &nbsp;·&nbsp; {t(tag[0],tag[1])}</div>
    {plate(en,city)}
    <p>{LEADS[city][en]}</p>
    <div class="entry"><button class="action" id="set-out" hidden>{t('入画同行','Step inside')}{ico('arrow')}</button>
        <a href="#story" class="subtle">{t('直接试算','Skip to the experiment')}{ico('down')}</a></div>
  </div>
  <div class="scene-controls">
    {panel_control('sound','ear',t('环境音','Sound'),True)}
    {panel_control('calm','motion',t('减少动态','Reduce motion'),True)}
    <button id="travel" type="button" aria-pressed="false" hidden>{ico('play')}{ico('pause')}<span>{t('自动展卷','Play the scroll')}</span></button>
    {panel_control('watch','eye',t('只看风景','Scenery only'),True)}
    <button class="show-plate" data-show="art" title="{t('看画卷','Explore the print')}" aria-label="{t('看画卷','Explore the print')}">{ico('enlarge')}<span>{t("看画卷","Explore the print")}</span></button>
    <button data-show="share" title="{t('分享','Share')}" aria-label="{t('分享','Share')}">{ico('share')}<span>{t("分享","Share")}</span></button>
  </div>
</div>
</section>"""

def contents(en):
    t=lambda zh,us:us if en else zh
    base=('../' if en else '')+'assets/'
    links=[]
    for i,city in enumerate(CITIES):
        img=base+city
        vessel=base+EXTRAS[city]+'.svg'
        links.append(f"""
  <a class="leaf {city}" href="{local(en,'',en,city)}">
    <picture><source media="(min-width:681px)" srcset="{img}-leaf.webp"><img class="city-art" width="1600" height="930" src="{img}-s.webp" alt=""></picture>
    <img class="mini-vessel" src="{vessel}" alt="">
    <div class="leaf-top"><span>0{i+1}</span><i></i>{t(city.upper(),NAMES[city])}</div>
    <h2>{t(NAMES[city],city.capitalize())}</h2>
    <div class="leaf-bottom"><span>{title(en,city)}</span>{ico("arrow")}</div>
  </a>""")
    return f"""
{cover_scene(en)}
<div class="foreword" id="choose">
  <h2>{t("你想去哪一座城？","Where will you go?")}</h2>
  <p>{t("沿路做两次选择，或只看风景。抵达时，给自己留一张明信片。","Make two choices or simply watch the scenery. Keep a postcard at the end.")}</p>
</div>
<div class="triptych">{''.join(links)}
</div>
<section class="about">
   <h2>{t("翻开 AI 的行程单","Inside an AI itinerary")}</h2>
   <p>{t("桥上的晚霞，小店里的一碗汤，角楼上落下的雪。行程单没有写进这些事，路上的人却要做决定。走完一卷，试着改一个数字，看看原来的计划还能不能成行。","Light on a bridge. A bowl of soup. A dusting of snow on a roof. None of them appear on the itinerary, but each gives you a choice. At the end of the scroll, change a number to see what the plan can bear.")}</p>
   <p>{t("杭州从两份 AI 行程出发。厦门和北京先读公开的票价或入馆规则，再用独立的行程实验追问，信息不全时我们究竟能判断什么。","Hangzhou starts with two AI itineraries. Xiamen and Beijing open with public pricing or admission rules, then use separate experiments to ask what we can still tell when information is missing.")}</p>
   {link(GIT,t("查看方法和数据","Read the methods and data"))}
</section>"""

def dial():
    bits=[]
    for i in range(60):
        if i % 5:
            bits.append(f'<path transform="rotate({i*6} 160 160)" d="M160 22v5" stroke-width="1"/>')
        else:
            angle=math.radians(i*6)
            x=160+106*math.sin(angle)
            y=160-106*math.cos(angle)
            bits.append(f'<path transform="rotate({i*6} 160 160)" d="M160 20v12" stroke-width="2.5"/>')
            bits.append(f'<text stroke="none" x="{x:.2f}" y="{y+6:.2f}" text-anchor="middle">{i//5 or 12}</text>')
    return f"""<svg class="face" viewBox="0 0 320 320" aria-hidden="true">
    <circle cx="160" cy="160" r="151" stroke="currentColor" stroke-width="1.7" fill="none"/>
    <circle cx="160" cy="160" r="145" stroke="currentColor" stroke-width=".7" fill="none"/>
    <g fill="currentColor" stroke="currentColor">{''.join(bits)}</g>
    <path d="M293.34 195.73A138 138 0 0 1 257.58 257.58" stroke="var(--vermilion)" fill="none" stroke-width="4"/>
    <path id="hrs" d="M160 75l6 81-4 32h-4l-4-32Z" fill="currentColor" transform="rotate(107.5 160 160)"/>
    <path id="mins" d="M160 34l3 126-1 36h-4l-1-36Z" fill="var(--vermilion)" transform="rotate(210 160 160)"/>
    <circle cx="160" cy="160" r="8" fill="currentColor"/><circle cx="160" cy="160" r="3" fill="#eac884"/>
    </svg>"""

def tickets(en,assets):
    t=lambda zh,us:us if en else zh
    tickets=''
    for num,site,us,pattern,price in [('A','园林植物园','Botanical Garden','flora',30),('B','胡里山炮台','Hulishan Fortress','fort',25)]:
        tickets+=f"""
        <div class="admission {pattern}">
          <div class="slip-main">
            <div><span>{t('成人 · 单次','ADULT · ONE VISIT')}</span><span>XM {num}</span></div>
            <h3>{t(site,us)}</h3>
            <p>{t('限价','Cap')} <strong><small>¥</small>{price}</strong></p>
            <img src="{assets}{pattern}.svg" alt="">
          </div>
          <div class="stub"><span>12 . 29</span><b>{t('示意票','SPECIMEN')}</b></div>
        </div>"""
    return f'<div class="wallet">{tickets}</div>'

def lake_chart(en):
    t=lambda zh,us:us if en else zh
    graphs=''
    for k,caption,val in [('delay',t('只能推迟','Later only'),0),('either',t('可早可晚','Earlier or later'),18)]:
        graphs+=f"""
        <div class="hbar {k}">
          <div class="readout"><span>{caption}</span><div id="{k}" class="large">{val}<small>{t('分钟','min')}</small></div></div>
          <div class="rail" aria-hidden="true"><div id="{k}-bar" style="width:{val/45*100:.2f}%"></div></div>
        </div>"""
    return f"""<div class="margins">
        <h3>{t('最紧的一站，还能留几分钟？','Best margin from opening and closing')}</h3>
        {graphs.lstrip()}
        <div class="ruler" aria-hidden="true"><span>0</span><span>15</span><span>30</span><span>45 {t("分钟","min")}</span></div>
        <p>{t('每站最早在开门时进，最晚在关门时离开。取所有站这两段余量里的最小值，再把它尽量增大。','For each stop, measure the time after opening on arrival and before closing on departure. We make the smallest of these margins as large as possible.')}</p>
    </div>"""

def experiment(en,city):
    t=lambda zh,us:us if en else zh
    assets='../'*(1+en)+'assets/'
    slider_id={"hangzhou":"buffer","xiamen":"budget","beijing":"clock"}[city]
    if city=='hangzhou':
        caption=t('两日行程 · 同一道题','Two days · One task')
        line=t('上一站刚结束，下一站就要到？','No time to walk?')
        text=t('两份 AI 行程里，每一站都在题设的开放时段内。把路程也算进去，A 的 8 段转场都留够了时间。B 的 16 段里有 7 段短于它自己写的步行时间，其中 6 段连一分钟都没留。','Two AI itineraries fit every opening window in the exercise. Plan A allowed enough time for all eight transfers. In B, seven of 16 gaps were shorter than its own walking estimates. Six left no time at all.')
        note=t('试着重排 B 的 18 站。保持顺序和停留时长，每天不早于原首站开始，不晚于原末站结束。只算同日相邻两站，按自报路程再多留几分钟。','Reschedule B’s 18 stops. Keep the order and visit lengths within each day’s original start and end. Add the same buffer to each estimated transfer between consecutive stops on the same day.')
        label=t('每段路额外留','Extra time per transfer')
        lo,mi,hi,step='0','5','8','1'
        start,end=t('0 分','0 min'),t('8 分','8 min')
        initial=t('5 分钟','5 min')
        graphic=lake_chart(en)
        buttons=[('0',t('只补路程','Travel only')),('5',t('留五分钟','Add five')),('7',t('试试七分钟','Try seven'))]
        result=t('只往后挪，恰好压线。允许提前或推迟，每站到达时已开门至少 18 分钟，离开时距关门也至少有 18 分钟。','Delays alone leave zero margin. If visits can move earlier too, every stop can stay at least 18 minutes from opening and closing.')
        assumption=t('零分钟表示刚好压线。排不下表示连压线的排法都没有。路程耗时来自行程自报，实际交通尚未核实。','Zero means a visit touches a boundary. “No fit” means even that is impossible. The travel times come from the plans. Actual journeys remain unverified.')
    elif city=='xiamen':
        caption=t('假想行程 · 2026 年 12 月 29 日','Hypothetical visit · 29 Dec 2026')
        line=t('买完第一张，还够第二张吗？','Enough for both?')
        text=t('上午进植物园，下午到海边逛胡里山炮台。一个人，两张普通成人票。交通、观光车和其他项目另算。','A morning at Xiamen Botanical Garden, then an afternoon by the sea at Hulishan Fortress. One adult, two standard tickets. Leave transport, sightseeing shuttles and extras out.')
        note=t('市发改委给出了两处的门票上限，两处都可以卖得更便宜。试着调一调预算。','The city sets a price cap for each ticket. Both places can charge less. How much would you set aside for admission?')
        label=t('门票预算','Ticket budget')
        lo,mi,hi,step='0','50','80','1'
        start,end='¥0','¥80'
        initial='¥50'
        graphic=tickets(en,assets)
        buttons=[('30','¥30'),('50','¥50'),('55','¥55')]
        result=t('两张票的上限合计 55 元。只要合计比上限低至少 5 元，50 元就够。还得查当天售价。','The two caps add up to ¥55. If the combined price falls at least ¥5 below that, ¥50 will do. Check the actual prices for the day.')
        assumption=t('以两份通知届时均适用为前提。以上限不能推算最低价或实际售价。是否有票、要不要预约、最晚几点检票，需要另查。','This assumes both notices apply on the visit date. The caps tell us neither the lowest price nor the actual price. Check availability, reservations and last entry separately.')
    else:
        caption=t('假想行程 · 2026 年 12 月 29 日，周二','Hypothetical visit · Tue 29 Dec 2026')
        line=t('最后一小时，留给了谁？','Who gets the last hour?')
        text=t('你已约好故宫博物院下午的普通成人大门票，带齐购票所用的证件原件。现在轮到你在午门检票。','You’ve booked a standard adult afternoon ticket to the Palace Museum and brought the original ID you booked with. It’s your turn at the Meridian Gate.')
        note=t('按淡季常规时间，15:30 停止入馆，16:30 闭馆。把钟往前拨十分钟，答案会变吗？','In winter, regular admission ends at 15:30 and the museum closes at 16:30. Would arriving ten minutes earlier change the answer?')
        label=t('轮到检票的时刻','Time at the ticket check')
        lo,mi,hi,step='660','935','1020','5'
        start,end='11:00','17:00'
        initial='15:35'
        graphic=f"""<div class="timepiece">{dial()}<div class="clock-key"><span>{t("停止入馆","Last entry")} <b>15:30</b></span><span>{t("闭馆","Closing")} <b>16:30</b></span></div></div>"""
        buttons=[('860','14:20'),('925','15:25'),('935','15:35')]
        result=t('晚了。离闭馆还有 55 分钟，可已经停止入馆。这 55 分钟留给了已经在里面的人。','Too late. The museum closes in 55 minutes, but admission has already ended. Those minutes are for visitors inside.')
        assumption=t('下午票最早 11:00 检票。示例从 15:30 起按停止入馆处理，假定没有临时调整。队尾到达时间、余票和实际放行情况均未核实。','Afternoon tickets allow checks from 11:00. The example treats 15:30 as the cutoff and assumes regular hours. It cannot predict queues, admission or ticket availability.')
    cta=''.join(f'<button data-value="{v}" type="button" aria-pressed="{str(v==mi).lower()}">{s}</button>' for v,s in buttons)
    return f"""
<section id="story" class="story page-width">
  <div class="intro-note">
    <p class="passage">{caption}</p><h2>{line}</h2>
    <p>{text}</p>
    <p>{note}</p>
  </div>
  <div class="experiment">
    <div class="figure">{graphic}</div>
    <div class="console">
      <div class="field"><label for="{slider_id}">{label}</label><output for="{slider_id}" id="amount">{initial}</output></div>
      <div class="range"><input id="{slider_id}" type="range" min="{lo}" max="{hi}" step="{step}" value="{mi}" aria-valuetext="{initial}"></div>
      <div class="ends" aria-hidden="true"><span>{start}</span><span>{end}</span></div>
      <div class="options">{cta}</div>
      <p class="verdict" id="verdict" aria-live="polite">{result}</p>
    </div>
  </div>
  <noscript>{t("此处展示初始结果。启用 JavaScript 可调节数值。","The initial result is shown. Enable JavaScript to change the inputs.")}</noscript>
  <p class="assumption">{assumption}</p>
</section>"""

def study(en,city):
    t=lambda zh,us:us if en else zh
    if city=='hangzhou':
        label=t('同一对行程 · 再看一次原始时刻','Same plans · Original times')
        head=t('查不到，就算没开门？','What if the hours are missing?')
        intro=t('回到两份行程原来的时间，只查开放时段。两份都通过了。A 到访 10 处，B 到访 18 处，其中 6 处相同。现在从这 22 处里遮去几处的开放时间，仍然能分出高下吗？','Return to the original times and check opening hours alone. Both plans passed. A visited ten places and B visited 18, with six in common. What happens when we hide the hours for some of the 22 places?')
        words=t('把未知直接算成失败，碰到缺失地点的行程就出局。原先两份都通过，出现任何赢家都是误判。','Count a missing record as failure and every plan visiting that place fails. Both plans originally passed, so any winner is a false one.')
        addition=t('每组只遮一批地点，两个行程共享同一份时刻表。组合再多，也只有这一对行程。','Each combination hides one subset of places in the same timetable. All the combinations come from just one pair of plans.')
        group=t('遮去几处开放时间','Number of places hidden')
        cases=''.join(f'<button data-mask="{k}" aria-pressed="{str(k==3).lower()}">{k}{t(" 处","")}</button>' for k in (1,2,3))
        diagram=f"""<div class="mask-control"><span>{group}</span><div class="options" role="group" aria-label="{group}">{cases}</div></div>
        <div class="observation" id="count" aria-live="polite">{t('1,540 种组合里，会误判出 224 次胜负。','224 false wins in 1,540 combinations.')}</div>
        <div class="segments" aria-hidden="true"><span id="pa" style="width:14.286%"></span><span id="pb" style="width:.26%"></span></div>
        <dl class="breakdown"><div><dt>{t('误判 A 胜','False A wins')}</dt><dd id="qa">220</dd></div><div><dt>{t('误判 B 胜','False B wins')}</dt><dd id="qb">4</dd></div><div><dt>{t('仍判平局','Ties by default')}</dt><dd id="qt">1,316</dd></div></dl>
        <p id="ambiguity">{t('剩余的 1,316 组，假设全开或全关都会判平。若开门和关门时刻可分别前后调整至多 60 分钟，其中 516 组可能由平局变为 A 胜。','In the other 1,316 combinations, assuming all hidden sites open or all closed gives a tie. If each opening and closing time can shift by up to an hour either way, 516 of those ties can become wins for A.')}</p>"""
    elif city=='xiamen':
        label=t('另一个实验 · 厦门的 12 份 AI 行程','A separate experiment · 12 AI plans in Xiamen')
        head=t('还有一站没查清，整趟能下结论吗？','One stop unresolved. What about the trip?')
        intro=t('门票够不够，取决于两张票一共多少钱。行程能不能全部按时完成，判断方式又不同。我们给三道厦门题各生成四份行程，用题设的时段检查了 50 次活动。','For tickets, the sum matters. For a schedule, one violation can settle the question. We checked 50 activities against the hours in three Xiamen exercises, each with four generated plans.')
        words=t('44 次符合，3 次违反，3 次未知。恰好有三份行程各含一次违反和一次未知。只要其中一站已越界，剩下那站即便查清，也改变不了整份行程无法全部按时完成的结论。','44 activities fit, three violated a window and three were unresolved. Each of three itineraries had both a violation and an unresolved stop. Resolving that stop could never make every activity fit.')
        addition=t('这里只查题设的开放时段。前面的两则票价通知没有参与这项判断。','This exercise uses hypothetical hours. The ticket notices play no role in the check.')
        diagram=''
        for caption,value in [(t('整份有结论','Whole trip decided'),12),(t('每站有结论','Every stop decided'),9)]:
            symbols=''.join(f'<i class="{"ok" if n<value else "unknown"}"></i>' for n in range(12))
            diagram+=f'<div class="strip"><div><span>{caption}</span><b>{value} <small>/ 12</small></b></div><div class="stubs" aria-hidden="true">{symbols}</div></div>'
        diagram+=f'<p>{t("整份有结论，既包括全部符合的 9 份，也包括已知至少一站违反的 3 份。","A trip verdict counts both the nine that fit every window and the three known to violate at least one.")}</p>'
    else:
        label=t('另一个实验 · 北京的一对归档行程','A separate experiment · Two archived Beijing plans')
        head=t('知道是平局，就知道都能去吗？','A tie. But did either plan pass?')
        intro=t('在午门，知道何时闭馆，还得再查何时停止入馆。换成两条路线，有时能判断它们打成平手，却没法确定哪条能按时走完。','Closing time and last entry answer different questions. Comparing two plans and deciding whether each fits can also call for different information.')
        words=t('一道北京题里的两条行程都符合题设时段。把 17 处地点的开放时间逐一遮住，每次只遮一处。有一次仍能确定平局，原因是两条行程在那一站需要的时间一致。它们要么一起通过，要么一起失败。','Both routes in one Beijing task fitted the reference hours. We hid the hours of one place at a time across 17 places. Once, the tie was certain because both routes needed the same time window there. They would pass together or fail together.')
        addition=t('17 次模拟都用同一对行程。同一地点共用一个开放时段，缺失时允许任意有效时段或全天关闭。这里只查题设时段，不推断实际预约，也未假定行程包含故宫。','All 17 cases use one pair of routes. Both share each site’s hours. Hidden hours can be any valid daily interval or a full closure. The exercise says nothing about bookings or a visit to the Palace Museum.')
        marks='<i></i>'*16+'<i class="distinct"></i>'
        diagram=f"""<div class="seventeen" aria-hidden="true">{marks}</div>
        <div class="observation">{t('16 次胜负未定，1 次确定平局。','16 comparisons open. One guaranteed tie.')}</div>
        <p>{t('换一种做法，如果一律把未知算作失败，同样的 17 次里，有 12 次会把原来的平局误判成一方获胜。','A different rule changes the answer. If every missing record means failure, 12 of the same 17 cases produce a false winner.')}</p>"""
    return f"""
<section class="evidence"><div class="page-width">
  <div class="essay"><p class="passage">{label}</p><h2>{head}</h2><p>{intro}</p><p>{words}</p></div>
  <div class="specimen">{diagram}</div>
  <p class="caption">{addition}</p>
</div></section>"""

def notes(en,city):
    t=lambda zh,us:us if en else zh
    items=[]
    if city=='hangzhou':
        items.append((t('五分钟从哪里来？','Why five minutes?'),
            t('五分钟是一次试算。按每段路等量增加的整数分钟算，只往后挪最多能加 5 分钟，允许提前时最多能加 7 分钟。前者加到 5 分钟时，有站点刚好碰到开放边界。两种排法都不能删站或缩短停留。','Five minutes is an example. In whole minutes, the largest equal buffer is five if visits can only move later, or seven if they can also move earlier. At five, delaying alone forces a visit onto an opening or closing boundary. Both options keep every stop and its duration.')))
        items.append((t('遮掉的时段能怎样改变？','What can the missing hours be?'),
            t('一小时的试算中，每处开门和关门时刻各自在原值前后 60 分钟内变动，保留同一天内的有效时段。若放宽到当天任意时段或全天关闭，所有默认平局都有可能被打破。两种设定都没有给出现实发生概率。','In the one-hour test, opening and closing can each change independently by up to 60 minutes within the day, with a valid interval. If any interval or a full closure is allowed, every default tie can break. Neither test assigns a real-world probability.')))
        items.append((t('这两份行程代表什么？','How far can this result travel?'),
            t('一次自编杭州题，使用沙盒里的 377 个候选地点和两份同系列 AI 生成的行程。A 和 B 各一份。读者可从汇总重算组合数和时间上限。原始行程未发布，无法仅凭汇总反查逐站判定。','One custom Hangzhou task used 377 candidates and two AI-generated plans from the same model family, one per condition. You can recover the counts and time limits from the summaries. The original routes are omitted, so the summaries cannot verify individual visits.')+' '+link(GIT+'/tree/main/data',t("复算用表格","Tables and checks"))))
        credits=link(SANDBOX,'ChinaTravel Sandbox · CC BY 4.0')
    elif city=='xiamen':
        items.append((t('55 元能保证什么？','What does ¥55 guarantee?'),
            t('若示例日期两则通知均适用，普通成人各买一张常规门票，55 元覆盖两处的限价总和。通知允许降价，50 元未必不够。两则通知都不能证明你那天能买到票。','If both notices apply, ¥55 covers the sum of the two standard adult caps. Discounts are permitted, so ¥50 might work too. Neither notice establishes availability.')))
        items.append((t('换个日期还适用吗？','What if I change the date?'),
            t('园林植物园的通知自 2024 年 1 月 1 日起有效三年，胡里山炮台的通知自 2026 年 10 月 25 日起有效三年。示例只讨论 2026 年 12 月 29 日，更换日期请重新核对。','The garden notice runs for three years from 1 January 2024. The fortress notice runs for three years from 25 October 2026. Check again for visits on dates other than 29 December 2026.')))
        credits=link(GARDEN,t('厦门市发改委 · 园林植物园','Xiamen price notice · Garden'))+' '+link(HILL,t('厦门市发改委 · 胡里山炮台','Xiamen price notice · Fortress'))
    else:
        items.append((t('换到前一天呢？','What about the previous day?'),
            t('2026 年 12 月 28 日是非节假日的周一。按常规，故宫博物院周一闭馆，周二的票也不能提前使用。','Monday, 28 December 2026 is outside the public holidays. The museum normally closes on Mondays. Tuesday’s ticket is valid only on Tuesday.')))
        items.append((t('如果还没订票呢？','What if I haven’t booked?'),
            t('这张周二的票最早可在 12 月 22 日 20:00 开始预约。故宫博物院不售当日票。知道何时开约，仍不知道能不能约到。','Booking for Tuesday opens at 20:00 on 22 December. The Palace Museum does not sell same-day tickets. The release time tells you when you can try, with no guarantee of availability.')))
        credits=link(PALACE,t('故宫博物院 · 开放时间','Museum hours'))+' '+link(RULES,t('参观须知','Visitor rules'))+' '+link(CALENDAR,t('2026 年节假日','2026 holidays'))+' '+link(ARCHIVE,t('研究示例 · 归档行程','Archived itineraries'))
    body=''.join(f'<details><summary>{q}{ico("plus")}</summary><p>{a}</p></details>' for q,a in items)
    note=t('2026 年 12 月 18 日核对。页面不提供实时查询或订票服务。','Checked on 18 December 2026. The site has no live booking or availability feed.')
    if city=='hangzhou':
        note=t('2026 年 12 月 18 日复算。单题演示无法比较模型总体表现。','Recalculated on 18 December 2026. One example cannot rank models.')
    return f"""
<section class="notes page-width">
  <h2>{t("出发前，再问一句","One more question")}</h2>
  <div>{body}
    <details><summary>{t('方法与出处','Methods and sources')}{ico('plus')}</summary>
      <p>{note}</p><div class="refs">{credits} {link(GIT+'/blob/main/SOURCES.md',t('完整来源与使用说明','Full sources and reuse'))}</div>
    </details>
  </div>
</section>"""

def exit_panel(en,city):
    t=lambda zh,us:us if en else zh
    after=CITIES[(CITIES.index(city)+1)%len(CITIES)]
    tag=title(en,after)
    assets='../'*(1+en)+'assets/'
    url=local(en,city,en,after)
    return f"""
<div class="share-row page-width">
  <a href="{assets}share/{pageslug(en,city)}-poster.png" download>{ico("download")}{t("保存海报","Save poster")}</a>
  <button data-show="share">{ico('share')}{t("分享这座城","Share this story")}</button>
</div>
<a class="onward {after}" href="{url}">
  <img loading="lazy" src="{assets}{after}-s.webp" width="1600" height="930" alt="">
  <div><span>{t("下一站","Next stop")} &nbsp;·&nbsp; {t(NAMES[after],after.capitalize())}</span>
  <span class="after-title">{tag}{ico("arrow")}</span></div>
</a>"""

def dialogs(en,city):
    t=lambda zh,us:us if en else zh
    assets='../'*(1+en)+'assets/'
    options=f'<button type="button" data-detail="0.5,0.5,1" aria-pressed="true">{t("全景","Full print")}</button>'
    for label,x,y,z in DETAILS[city]:
        options+=f'<button type="button" data-detail="{x},{y},{z}" aria-pressed="false">{label[en]}</button>'
    close=f'<button class="shut" type="button" data-close aria-label="{t("关闭","Close")}">{ico("close")}</button>'
    disclaimer=t("风景为艺术合景，地标位置和距离经过取舍。","An illustrated composite with compressed distances.")
    plates=''.join(f'<button type="button" data-sheet="{i}" aria-pressed="{str(not i).lower()}">{s[en]}</button>' for i,s in enumerate([SCENES[city],*VIEWS[city]]))
    return f"""
<dialog id="art" aria-labelledby="art-title">
  <div class="art-head"><h2 id="art-title" class="screen-only">{t('三幅画卷','Three prints')}</h2><div class="options sheets" role="group" aria-label="{t('选择画面','Choose a print')}">{plates}</div>{close}</div>
  <div class="scene-frame"><div class="full-print"><img class="gallery" width="2656" height="1544" data-src="{assets}{city}.webp" alt="{SCENES[city][2+en]}"><img class="vessel" src="{assets}{EXTRAS[city]}.svg" alt=""></div></div>
  <div class="art-foot"><p>{disclaimer}</p><div class="options">{options}</div></div>
</dialog>
<dialog id="share" aria-labelledby="share-title">
  {close}<h2 id="share-title">{t("把这座城寄给朋友","Send a city to a friend")}</h2>
  <p id="share-question">{DESCRIPTIONS[city][en]}</p>
  <input type="text" aria-label="{t('页面地址','Page address')}" value="{absolute(en,city)}" readonly>
  <div class="share-actions">
    <button type="button" id="copy-link">{ico("copy")}{t("复制网址","Copy link")}</button>
    <a href="{assets}share/{pageslug(en,city)}-poster.png" download>{ico("download")}{t("保存海报","Save poster")}</a>
  </div>
  <div id="copy-message" role="status"></div>
</dialog>
<dialog id="postcard" aria-labelledby="postcard-title">
  <div class="art-head"><h2 id="postcard-title">{t("寄给自己的明信片","A postcard to yourself")}</h2>{close}</div>
  <canvas width="1600" height="1080" role="img" aria-label="{t('旅行手札','Travel journal')}"></canvas>
  <div class="inscription">
    <label for="own-words">{t('哪一刻影响了你的心情？','What stayed with you?')}</label>
    <input id="own-words" type="text" autocomplete="off" autocapitalize="sentences" spellcheck="false" maxlength="48" placeholder="{t('可选，给自己留一句话','Optional note to yourself')}">
  </div>
  <div class="save-line"><p id="card-status" role="status">{t("只在本机制作。","Made on your device.")}</p><button type="button" id="save-card">{ico('download')}{t('保存明信片','Save postcard')}</button></div>
</dialog>"""

def render(en,city):
    t=lambda zh,us:us if en else zh
    html=frame(en,city)
    if city==rain_page.CITY:
        assets='../'*route(en,city).count('/')+'assets/'
        html+=rain_page.body(en,assets,absolute(en,city),pageslug(en,city),GIT,ico)+community(en,city)
    elif city:
        html+=hero(en,city)+experiment(en,city)+study(en,city)+notes(en,city)+community(en,city)+exit_panel(en,city)
    else:
        html+=contents(en)+community(en)
    legal=t("行程含 AI 生成内容。分析、文字和插画有 AI 辅助。画面为艺术合景。","AI-generated plans and AI-assisted analysis, writing and illustration. Scenes are artistic composites.")
    html+=f"""
</main>
<footer>
  <a href="{local(en,city,en,'')}" class="foot-logo">TripVerify Lab</a>
  <p>{legal}</p>
  <div>{link(GIT+'/blob/main/SOURCES.md',t("来源与许可","Sources and reuse"))} {link(GIT,"GitHub")}</div>
</footer>"""
    html+=dialogs(en,city) if city in CITIES else ''
    return html+'\n</body>\n</html>\n'

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='fail if a generated page is out of date')
    args=parser.parse_args()
    for city in ('',*DESTINATIONS):
        for en in (False,True):
            target=DOCS/route(en,city)/'index.html'
            page=render(en,city).encode('utf-8')
            if args.check:
                if not target.exists() or target.read_bytes()!=page:
                    raise SystemExit(f'Out of date: {target.relative_to(DOCS)}')
            else:
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(page)
    print(('Checked' if args.check else 'Rendered'),2*(1+len(DESTINATIONS)),'pages.')

if __name__=='__main__':
    main()
