# 一分钟的边界 · Working backwards from the gate

[广州短篇](https://velvet8418.github.io/tripverify-lab/guangzhou/) · [English puzzle](https://velvet8418.github.io/tripverify-lab/en/guangzhou/) · [English guide](#english-guide)

## 先给这班船定规则

所有时间都是故事设定。08:40 出发，08:57 起停止检票，按整分钟计算。实际轮到验票的时刻必须 **早于** 08:57，最后可用的分钟是 08:56。一次停留和一次步行都算进抵达时间，排队算在抵达之后。验票本身不再占用时间。

| 走法 | 无需排队时，几点轮到 | 最多能排多久 |
| --- | --- | --- |
| 沿骑楼走 16 分钟 | 08:56 | 0 分钟 |
| 买栗子花 3 分钟，再沿骑楼走 | 08:59 | 已过停检时刻 |
| 听 4 分钟雨，再沿江走 10 分钟 | 08:54 | 2 分钟 |
| 听 4 分钟雨，再沿骑楼走 | 09:00 | 已过停检时刻 |

沿江步行 10 分钟。把最长排队时间记成 `q`，最多可以先等 `16 − 10 − q` 分钟雨。负数表示即刻出发也无法保证赶上。上限未知时，先算不排队的情况。连这样都来不及，可确定错过。否则需要更多信息才能作保证。区间没有附带概率分布。

[最长排 2 分钟](https://velvet8418.github.io/tripverify-lab/guangzhou/#rain?wait=4&queue=2)和[最长排 3 分钟](https://velvet8418.github.io/tripverify-lab/guangzhou/#rain?wait=4&queue=3)只差一个数字。试着把前者再改成[排队上限未知](https://velvet8418.github.io/tripverify-lab/guangzhou/#rain?wait=4&known=0)。

## 把算法借给新城市

[浏览器算法](docs/assets/arrival.js)也可以在 Node.js 中运行。时间用午夜起算的整分钟。每一段走完后可以等开门。最后一站必须提供停止时刻。各段耗时可以同时取到下界，也可以同时取到上界。

```js
const { analyze } = require('./docs/assets/arrival.js');
const gate = analyze(8*60+44, [
  {min: 10},
  {min: 0, max: 2, before: 8*60+57}
]);
console.log(gate.status, gate.earliest, gate.latest, gate.safeStart);
// safe 534 536 524
```

- `min` 为最短耗时。省略 `max` 表示固定耗时，`max: null` 表示上限未知。`opens` 是最早可办事的时刻，默认 0。`before` 是不能取到的停止时刻。
- `safe` 表示给定上限内都赶得上，`depends` 表示既可能赶上也可能错过，`miss` 表示最快也来不及。缺少上限且最快仍有可能时返回 `unknown`。若另一关已有明确风险，可另看 `conditional` 指向的第一处无法保证的检查点。
- `earliest` 和 `latest` 表示走完全程所需的时钟读数，即使途中已错过门限，仍保留理论读数便于解释。`failure` 是最短耗时下首个错过的检查点，从 0 起算。
- `possibleStart` 是所有耗时取下界时最晚可以动身的分钟，`safeStart` 则按上界倒推。没有非负解，或后者所需的上限未知时，对应值为 `null`。上面的 524 是 08:44，正好够走完和排队。

为什么只需要两趟扫描？到下一站的时间是「本站时间加耗时」与下站开门时刻中的较大者。两项单调，最快与最慢能由全部下界和全部上界分别达到。倒推时，同时满足后续时间限制和本站最后可用分钟，取较小者。若开门晚于这个分钟，任何动身时间都无法满足。否则减去这一段的耗时，就得到前一站的最迟时刻。给定顺序的 n 段只需 O(n) 时间和 O(1) 额外空间。若各段时长互相制约，或有中途改变路线的策略，应另建模型。

## 哪些站还有挪动的空间

[日程工具](tools/lake_hours.py)的 `start_windows` 保留原 `solve` 求出的最大公共营业余量。这里每站停留必须完整落入开放时段，允许在关门那一分钟结束。这个规则与广州的停止验票不同。下面是一个独立的合成例子。

```python
from tools.lake_hours import Visit, start_windows
day = [Visit(60,80,30,110),
       Visit(90,110,75,140,8),
       Visit(150,170,120,200,10)]
f = start_windows(day, buffer=5)
print(f.solution.reserve, f.windows, f.limited_by)
# 22 ((60, 65), (97, 98), (150, 150)) (1, 1, None)
```

从最早安排开始，以原来的一日结束时刻为上限倒推。每站最晚结束不能晚于「关门减余量」和「下一站最晚开始减转场与缓冲」中的较早者。再减停留时长即得本站最晚开始。`limited_by` 记录限制来自哪一站的关门约束，编号从 0 起。相同上限优先记较近的一站，`None` 表示一日结束时刻。

每一站的闭区间内，任一整分钟都能通过拼接最早前缀和最晚后缀达到。**不同站的时间不能任意组合。** 例中第一站 65 开始，85 结束，下一段要走 8 分钟并留 5 分钟，第二站最早 98 才能开始。单独看第二站，97 也可行。全部范围连同最早和最晚两份可行安排用 O(n) 时间、O(n) 空间算出。

## English guide

The Guangzhou crossing uses invented whole-minute times. The gate closes at 08:57, so 08:56 is the last possible check. Wait four minutes from 08:40, then walk ten. You reach the pier at 08:54. With a queue of up to two minutes, you make it. With up to three, the outcome depends on the queue. If the upper bound is unknown, the earliest case can rule a trip out but cannot guarantee it.

For a fixed sequence, `analyze` in [arrival.js](docs/assets/arrival.js) propagates earliest and latest times. Each step uses `max(opens, previous + duration)`. Omit `max` to use a fixed duration. Supply `max: null` to mark a missing upper bound. The final step needs an exclusive `before` minute. Both extreme duration vectors must be allowed together with waiting for openings. The resulting `safe`, `depends`, `miss` and `unknown` labels describe the supplied bounds. There is no probability model.

For the inverse pass take the earlier of the suffix limit and the local deadline minus one minute. Check that opening still fits, then subtract duration. The low and high durations yield the latest possible and latest guaranteed starts. A missing upper bound gives no guarantee. Both scans together take linear time and constant extra space.

The independent Python example above allows a visit to finish exactly at closing. [start_windows](tools/lake_hours.py) keeps the best common reserve, original day limits, visit durations and order. A single reverse pass after the earliest solution finds the latest starts and the closing constraint responsible for each. Each inclusive interval is individually attainable. Combining starts from different intervals still requires checking transfers. The example's first visit can start at 65, but doing so rules out minute 97 for the second. Total time and space are linear.

## Reproduce · 复核

```sh
python -m unittest discover -s tests
node --test tests/math.test.js tests/journey.test.js tests/arrival.test.js
```

[时间窗测试](tests/test_flexibility.py)枚举合成小行程的全部最佳安排。[验票测试](tests/arrival.test.js)逐分钟枚举小样本，核对正向时间、逆向时刻、全部广州参数和分享边界。这些测试检验软件逻辑，不能代表真实旅客的到达率。

The tests enumerate small synthetic schedules and every Guangzhou input. Counts measure software coverage. They carry no estimate of a real traveller’s chance of catching a ferry.
