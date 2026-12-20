/* Six views of each illustrated itinerary. The only stored state is in the open page. */
(function () {
  'use strict';
  const math = typeof module === 'object' && module.exports ? require('./math.js') : window.TripMath;
  const cities = ['hangzhou', 'xiamen', 'beijing'];
  const emotions = [
    ['雀跃', 'Excited'], ['松快', 'Relaxed'], ['平静', 'Calm'], ['忐忑', 'Uneasy'], ['疲惫', 'Tired']
  ];
  const fresh = () => ({ start: null, first: null, second: null, end: null });

  function mark(state, key, value) {
    const mood = key === 'start' || key === 'end';
    if ((!mood && !['first', 'second'].includes(key)) ||
        (value !== null && (!Number.isInteger(value) || value < 0 || value >= (mood ? emotions.length : 2)))) {
      throw new RangeError('Invalid journal entry');
    }
    if (key === 'second' && state.first === null && value !== null) throw new RangeError('Choose a path first');
    const next = { ...state, [key]: value };
    if (key === 'first' && state.first !== value) { next.second = null; next.end = null; }
    if (key === 'second' && state.second !== value) next.end = null;
    return next;
  }

  function scene(city, state = fresh(), english = false) {
    const n = cities.indexOf(city);
    if (n < 0) throw new RangeError('Unknown city');
    const t = (zh, en) => english ? en : zh;
    const {first, second} = state;
    const paused = first === 0;
    const present = first !== null;
    const decided = present && second !== null;
    const a = second === 0;
    const opening = [
      t('船离岸了。橹声一紧一松，远山还浸在水里。', 'The oar dips and lifts. On the lake, the hills float upside down.'),
      t('渡轮轻轻一晃。风从甲板那头过来，带着一点盐味。', 'The ferry rocks. A breeze crosses the deck, bringing a taste of salt.'),
      t('雪落在围巾上。河里的角楼，比岸上那座多晃了一下。', 'Snow lands on your scarf. The tower stands still. Its reflection shivers.')
    ][n];
    let one, two, title, body, footer, test, value;
    if (!n) {
      one = {
        heading: t('一桥晚霞', 'A last patch of light'),
        body: t('16:00，朋友在十分钟路外的茶馆等你，约好 16:10 见。忽然，整座桥都被夕阳照亮了。',
                'It’s 16:00. You promised to meet a friend for tea at 16:10, a ten-minute walk away. Then the bridge catches fire in the sunset.'),
        options: [t('停下看五分钟', 'Stay five minutes'), t('边走边看', 'Keep walking')]
      };
      value = paused ? 5 : 0;
      two = paused ? {
        heading: t('茶会凉吗', 'A pot of tea'),
        body: t('16:05，红伞走过了桥顶。现在出发要 16:15 才到。朋友发来消息，问要不要把约定改到 16:20。', 'At 16:05 the red umbrella clears the arch. You’ll arrive at 16:15. Your friend offers to meet at 16:20 instead.'),
        options: [t('改约 16:20', 'Meet at 16:20'), t('说一声，晚到五分钟', 'Ask them to wait five')]
      } : {
        heading: t('风从哪来', 'The scent of tea'),
        body: t('近路正好十分钟。朋友说可以推迟到 16:20，沿湖那条路多走五分钟，还能听见船夫唱歌。', 'The shortcut takes ten minutes. Your friend can meet at 16:20 instead. The lake path takes five minutes longer, past a boatman singing.'),
        options: [t('改约，走湖边', 'Take the lake path'), t('照旧走近路', 'Keep the original time')]
      };
      const delta = (a ? 20 : 10) - (10 + value + (a && !paused ? 5 : 0));
      title = a ? t('等一盏茶', 'Time for tea') : paused ? t('替你温着', 'Still warm') : t('分秒不差', 'On the dot');
      body = a ? t('16:15 先到茶馆，还能等朋友五分钟。等到月亮升起，水面又多了三盏小灯。', 'At 16:15 you’re five minutes early. Later, as the moon climbs, three more lights appear on the lake.')
        : paused ? t('16:15 才到。朋友替你留了茶，等了五分钟。你把那片晚霞讲给了对方听。', 'You arrive at 16:15. Your friend has waited five minutes and kept your tea warm. You try to describe the sunset.')
        : t('16:10，你们一同推开茶馆的门。回来的路上，月光把桥又照亮了一次。', 'At 16:10 you both reach for the teahouse door. On the way back, moonlight picks out the bridge again.');
      footer = delta < 0 ? t('比约定晚 5 分钟', 'Five minutes late') : delta ? t('比约定早 5 分钟', 'Five minutes early') : t('16:10 如约到达', 'On time at 16:10');
      test = t('再试两日行程', 'Try the two-day plan');
    } else if (n === 1) {
      one = {
        heading: t('一碗花生汤', 'A bowl of soup'),
        body: t('骑楼下飘出花生香。今天留了 60 元买植物园和胡里山炮台的门票，眼前这碗热汤要 10 元。', 'Warm peanut soup scents the arcade. You set aside ¥60 for the garden and fortress tickets. A bowl here costs ¥10.'),
        options: [t('坐下喝一碗', 'Have a bowl'), t('先留着票钱', 'Save the ticket money')]
      };
      value = paused ? 50 : 60;
      const {gap, total} = math.tickets(value);
      two = gap > 0 ? {
        heading: t('还差多少', 'Enough for two?'),
        body: t('碗见底了，还剩 50 元。两张票的限价合计 55 元，今天卖多少还没查到。你另有 5 元买明信片。', 'You have ¥50 left. The price caps add up to ¥55, but you don’t know today’s prices. You also saved ¥5 for a postcard.'),
        options: [t('留出 5 元备用', 'Set aside another ¥5'), t('只逛植物园', 'Just the garden')]
      } : {
        heading: t('两张门票', 'Two tickets'),
        body: t('两张票的限价合计 55 元。手里的 60 元够覆盖上限。市集还没散，海边的风正好。', 'The two ticket caps add up to ¥55. Your ¥60 covers both. The market is still open, and there’s a breeze by the sea.'),
        options: [t('留足两张票钱', 'Budget for both'), t('只逛植物园', 'Just the garden')]
      };
      title = a ? t('海风作伴', 'The sea breeze') : t('空出半日', 'An open afternoon');
      body = a ? (gap > 0
        ? t('你替两张票备齐了 55 元。若有优惠，明信片还能买。黄昏的海面上，最后一片白帆正在变金。', 'You have ¥55 ready. A discount might still leave room for the postcard. Offshore, the last white sail turns gold.')
        : t('即使按上限买齐，至少还留 5 元。你坐在海边，把灯塔画在明信片上。', 'Even at both caps, at least ¥5 remains. You sit by the sea and draw the lighthouse on a postcard.'))
        : t('你只为植物园留了 30 元。原本赶第二站的下午，变成了沿岸数帆的一下午。', 'You set aside ¥30 for the garden alone. Instead of hurrying to the fortress, you spend the afternoon counting sails.');
      footer = a ? t('两张票预留 ' + total + ' 元', '¥' + total + ' reserved for two') : t('一张票预留 30 元', '¥30 reserved for one');
      test = t('再算两张票', 'Check both tickets');
    } else {
      one = {
        heading: t('等一场雪', 'Wait for snow'),
        body: t('下午票已经约好。径直走，预计 15:25 轮到你检票。雪忽然密了，等十分钟，也许能拍到白了头的角楼。', 'You have an afternoon ticket. Go straight on and it should be your turn at 15:25. Wait ten minutes and the roof might turn white for your photo.'),
        options: [t('等十分钟拍照', 'Wait for the photo'), t('收起相机往前走', 'Walk to the gate')]
      };
      value = paused ? 935 : 925;
      const allowed = math.palace(value).status === 'open';
      two = allowed ? {
        heading: t('门还开着', 'An open gate'),
        body: t('15:25，正轮到你。按冬季常规，15:30 停止入馆，16:30 闭馆。进去最多还有 65 分钟。', 'Your turn comes at 15:25. Regular winter admission ends at 15:30. Closing is at 16:30, at most 65 minutes away.'),
        options: [t('入院走一小段', 'Take a short visit'), t('沿筒子河看雪', 'Walk by the moat')]
      } : {
        heading: t('门已合上', 'The last entry'),
        body: t('15:35，角楼留在相机里。离闭馆还有 55 分钟，可常规入馆时间在 15:30 就结束了。接下来去哪儿？', 'It’s 15:35. You got the shot. The museum closes in 55 minutes, but regular admission ended at 15:30. Where now?'),
        options: [t('沿河等灯亮', 'Stay for lanterns'), t('回角楼看落雪', 'Return to the tower')]
      };
      if (allowed && a) {
        title = t('雪落宫墙', 'Inside the walls');
        body = t('只走了一小段，足够听一场落雪。闭馆前回到门外，天色渐暗，河面浮起灯影。', 'A short visit was long enough to hear snow fall. Back outside before closing, you watch lanterns appear in the water at dusk.');
        footer = t('15:25 赶上检票', 'In time at 15:25');
      } else {
        title = !allowed && !a ? t('回望角楼', 'One more look') : t('一河灯火', 'Lanterns on water');
        body = !allowed && !a
          ? t('你沿原路回去。这一回没有举起相机，只看雪从飞檐一点点落进河里。', 'You retrace your steps. This time you leave the camera down and watch snow slip from the eaves towards the moat.')
          : t('你留在了宫墙外。雪停之后，红灯笼一盏一盏映在水里。', 'You spend the rest of the afternoon outside. When the snow stops, lanterns appear in the water one by one.');
        footer = allowed ? t('15:25 自选沿河散步', 'A riverside walk at 15:25') : t('15:35 已过入馆时间', 'Past last entry at 15:35');
      }
      test = t('再拨一次时钟', 'Try another time');
    }
    if (!decided) {
      title = [t('月落湖心', 'Moon on the lake'), t('海上日落', 'Out to sea'), t('雪后灯火', 'After the snow')][n];
      body = [t('桥那头，月亮升起来了。三点灯火，在水中慢慢拉长。', 'Beyond the bridge the moon rises. Three points of light stretch out across the water.'),
              t('海面从蓝变成金色。帆船已经很远，岸上还听得见风。', 'Blue water turns to gold. The sails are far off now. The wind still reaches you.'),
              t('雪渐渐停了，朱墙下的灯笼亮了。河里比天上多了一个月亮。', 'Snow gives way to lantern light along the wall. There is another moon in the water.')][n];
      footer = t('沿途看景', 'The scenic way');
    }
    const moods = emotions.map(pair => pair[Number(english)]);
    const mood = key => state[key] === null ? t('未记', 'Unmarked') : moods[state[key]];
    const route = [present ? one.options[first] : '', decided ? two.options[second] : ''].filter(Boolean);
    return {opening, one, two: present ? two : null, title, body, footer, test, value: present ? value : null,
      route, moods, start: mood('start'), end: mood('end'), present, decided};
  }

  const api = Object.freeze({fresh, mark, scene});
  if (typeof window !== 'undefined') window.TripJourney = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
