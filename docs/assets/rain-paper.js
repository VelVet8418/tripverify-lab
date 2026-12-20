/* Print a puzzle, never a solution. QR symbols and art are local to this edition. */
(() => {
  'use strict';
  const en=document.documentElement.lang==='en';
  const t=(zh,us)=>en?us:zh;
  const base=document.body.dataset.assets+'rain/';
  const ink='#143b38', washed='#44635d', red='#a63621', ivory='#faf3de';
  const ui='Human, "PingFang SC", "Microsoft YaHei", sans-serif';
  const head=en?'Book, Georgia, serif':'Pen, KaiTi, serif';
  let loading;
  function load(name,key) {
    if (window[key]) return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const file=document.createElement('script');
      file.src=base+name+'.js';
      file.onload=()=>window[key]?resolve():reject(Error('Missing print data'));
      file.onerror=()=>{file.remove();reject(Error('Unavailable print data'));};
      document.head.append(file);
    });
  }
  async function prepare() {
    // A restricted font can fall back to the local typeface. A failed
    // illustration or QR table must still stop the export.
    const font = (family, sample) => document.fonts
      ? document.fonts.load(family, sample).catch(() => []) : [];
    await Promise.all([
      load('print-art','RainPrint'),load('codes-'+t('zh','en'),'RainCodes'),
      font('150px '+head,t('雨落骑楼','A break in the rain')),
      font('560 38px '+ui,'TripVerify Lab 08:57')
    ]);
    const painting=new Image();
    painting.src=window.RainPrint;
    await painting.decode();
    return painting;
  }
  function symbol(c, code, cx,cy) {
    const [size,data]=code;
    const bytes=atob(data);
    const r=7, side=(size+8)*r;
    const x0=Math.round(cx-side/2), y0=Math.round(cy-side/2);
    c.fillStyle='#fffcf0';
    c.fillRect(x0,y0,side,side);
    c.fillStyle='#112f2b';
    for(let i=0; i<size*size; i++) {
      if ((bytes.charCodeAt(i>>3)>>(7-(i&7)))&1) {
        c.fillRect(x0+r*(4+i%size),y0+r*(4+Math.floor(i/size)),r,r);
      }
    }
  }
  async function print({wait, queue}) {
    const id=window.TripArrival.encode(wait,queue);
    if (!loading) loading=prepare().catch(error=>{loading=null;throw error;});
    const art=await loading;
    const page=document.createElement('canvas');
    page.width=1080;
    page.height=1920;
    const c=page.getContext('2d');
    c.fillStyle=ivory;
    c.fillRect(0,0,1080,1920);
    function text(s,x,y,size,max=930,font=ui,weight=520,color=ink,align='left') {
      c.textAlign=align;
      c.fillStyle=color;
      c.font=weight+' '+size+'px '+font;
      const n=c.measureText(s).width;
      if(n>max)c.font=weight+' '+(size*max/n)+'px '+font;
      c.fillText(s,x,y);
    }
    function rule(x,y,end,color='#7b9383',width=2) {
      c.fillStyle=color;c.fillRect(x,y,end-x,width);
    }
    // Harbor skyline, unlabelled so there is no route or outcome to infer.
    c.drawImage(art,0,0,1080,628);
    c.fillStyle=ink;c.fillRect(0,627,1080,82);
    text('TripVerify Lab',60,681,36,470,ui,680,ivory);
    text(t('广州   /   共创短篇   01','GUANGZHOU    /    01'),1022,680,31,496,ui,560,ivory,'right');
    text(t('雨落骑楼','A break in the rain'),49,896,t(160,123),867,head,400);
    c.save();
    c.translate(965,839);c.rotate(.067);
    c.fillStyle=red;c.fillRect(-41,-73,82,145);
    c.strokeStyle=ivory;c.lineWidth=2;c.strokeRect(-34,-65,68,129);
    for(let i=0;i<2;i++)text('广州'[i],0,-9+i*56,46,60, 'KaiTi, SimSun, serif',600,ivory,'center');
    c.restore();
    text(t('你会把这十七分钟留给什么？','What would you do with seventeen minutes?'),62,990,47,964,ui,520,ink);
    rule(62,1045,1018);
    text(t('此刻','NOW'),65,1111,31,320,ui,650,washed);
    text(t('停止检票','GATE CLOSES'),1016,1111,31,365,ui,650,red,'right');
    text('08:40',56,1225,111,370,ui,600);
    text('08:57',1021,1225,111,370,ui,600,red,'right');
    rule(389,1183,670,'#bd7850',3);
    c.beginPath();c.moveTo(648,1166);c.lineTo(674,1184);c.lineTo(648,1202);
    c.strokeStyle=red;c.lineWidth=4;c.stroke();
    rule(62,1274,1018);
    const q=queue===null?t('排队上限未知','Queue length unknown'):
      queue?t('验票排队 0 至 '+queue+' 分钟','Queue at the pier 0–'+queue+' min'):t('验票不用排队','No queue at the pier');
    text(t('沿骑楼走 16 分钟。买栗子多花 3 分钟。','Walk under the arcades for 16 min. Chestnuts add 3 min.'),62,1360,42,954);
    text(t('等雨 '+wait+' 分钟后，可沿江走 10 分钟或回骑楼。','Wait '+wait+' min, then walk by the river for 10 min or take the arcades.'),62,1434,42,954);
    text(q,64,1554,42,568,ui,640,red);
    text(t('整分钟计算，须在 08:57 前验票。','Check in before 08:57. Whole minutes.'),64,1622,34,552,ui,500);
    text(t('扫码走一遍，换你出题。','Scan, choose, then make a puzzle.'),64,1743,37,552,ui,600,ink);
    text(t('虚构旅程   ·   艺术合景   ·   AI 辅助','Fictional trip   /   AI-assisted art and text'),64,1833,28,570,ui,500,washed);
    symbol(c,window.RainCodes[id],842,1693);
    return new Promise((resolve,reject)=>page.toBlob(blob=>blob?resolve(blob):reject(Error('Print failed')),'image/png'));
  }
  window.RainPaper=Object.freeze({print});
})();
