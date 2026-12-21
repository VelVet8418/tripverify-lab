# 行路有时 · TripVerify Lab

**共创短篇 01 · [广州，雨落骑楼](https://velvet8418.github.io/tripverify-lab/guangzhou/)**　[English](https://velvet8418.github.io/tripverify-lab/en/guangzhou/) · [改一个条件](https://github.com/VelVet8418/tripverify-lab/discussions/1) · [算法与复算](TIMING.md)

[![骑楼下的雨，珠江上的渡船，还有十七分钟停止检票](docs/assets/share/guangzhou.jpg)](https://velvet8418.github.io/tripverify-lab/guangzhou/)

[沿江认景](https://velvet8418.github.io/tripverify-lab/guangzhou/#landmarks) · [重绘前后与实景出处](https://github.com/VelVet8418/tripverify-lab/tree/main/media/guangzhou) · [广州人来认景](https://github.com/VelVet8418/tripverify-lab/discussions/2)

从广州塔沿着海心桥往左看，哪一座是东塔？点「看细部」，找找塔顶的小球舱和楼面的折角。可以左右滑动或用方向键切换，按 Esc 回到刚才的故事。

先听四分钟雨，再撑伞沿江走十分钟。如果还要[排两分钟](https://velvet8418.github.io/tripverify-lab/guangzhou/#rain?wait=4&queue=2)，赶得上吗？把上限改成[三分钟](https://velvet8418.github.io/tripverify-lab/guangzhou/#rain?wait=4&queue=3)再看一遍。你可以改写这道题，生成一张带二维码的 [中文](docs/assets/share/guangzhou-poster.png)或[英文](docs/assets/share/guangzhou-en-poster.png)海报。链接和题目海报只包含条件，没有答案和心情。所有广州时刻与路线均为虚构。

## 三城互动长卷

[打开三城画卷](https://velvet8418.github.io/tripverify-lab/) · [Explore in English](https://velvet8418.github.io/tripverify-lab/en/) · [English documentation](README.en.md)

[![杭州西湖、厦门鹭江与北京故宫角楼的三幅插画](docs/assets/share/cities.jpg)](https://velvet8418.github.io/tripverify-lab/)

你在桥上停了五分钟看晚霞，茶馆里的朋友要等多久？一碗热汤、一次停步，也可能改变整段旅程。

选一座城，沿画卷滚动、左右拖动，或用方向键逐幕前进。可以做两次选择，也可以点「只看风景」再点「自动展卷」，用约 42 秒看完一座城。轻触画面或滚动即可暂停。抵达时，给自己留一张有风景、选择和寄语的明信片。声音默认关闭，减少动态模式下逐幕切换。

**心情由你自己记录。** 选择、心情和寄语只留在当前页面，关闭或刷新后不再保留。下载的图片会包含你选填的内容。试算后点「分享」，链接只带试算数字。站点不设访客账户、统计脚本或问卷后端。

[参与共建](CONTRIBUTING.md) · [提议下一座城](https://github.com/VelVet8418/tripverify-lab/discussions/categories/ideas) · [纠正一条资料](https://github.com/VelVet8418/tripverify-lab/issues/new?template=correction.yml) · [下载离线版](https://github.com/VelVet8418/tripverify-lab/releases/latest)

## 从故事走到试算

三个故事都是创作，画面经过合景处理。下方的试算使用注明出处的资料或研究题设。杭州的两份 AI 行程里，景点都在开放时段内，其中一份却有六段路没留一分钟。可以从「直接试算」进入，或从这里改动一个条件。

| 画卷 | 试一下 | 竖版海报 |
| --- | --- | --- |
| [杭州 · 借五分钟](https://velvet8418.github.io/tripverify-lab/hangzhou/) | [每段多留 7 分钟](https://velvet8418.github.io/tripverify-lab/hangzhou/#try?buffer=7)，最紧的一站还能留多少余量？ | [中文](docs/assets/share/hangzhou-poster.png) · [EN](docs/assets/share/hangzhou-en-poster.png) |
| [厦门 · 两张门票](https://velvet8418.github.io/tripverify-lab/xiamen/) | [把预算调到 55 元](https://velvet8418.github.io/tripverify-lab/xiamen/#try?budget=55)，哪些问题还得另查？ | [中文](docs/assets/share/xiamen-poster.png) · [EN](docs/assets/share/xiamen-en-poster.png) |
| [北京 · 午门之前](https://velvet8418.github.io/tripverify-lab/beijing/) | [15:25 轮到检票](https://velvet8418.github.io/tripverify-lab/beijing/#try?clock=925)，还够逛两小时吗？ | [中文](docs/assets/share/beijing-poster.png) · [EN](docs/assets/share/beijing-en-poster.png) |

## 同一个退出码，能下同一个结论吗？

第一张票 80 元，预算只有 79 元。一个工具指出超支，另一个没找到你要查的引文。两条命令都返回 1。你会重试哪一条？

[揭开四组证据](https://velvet8418.github.io/tripverify-lab/dsh/) · [English](https://velvet8418.github.io/tripverify-lab/en/dsh/) · [复跑八个例子](examples/dsh/README.md) · [给同伴出一道题](https://github.com/VelVet8418/tripverify-lab/discussions/4)

这是独立的非官方 DeepSeek Harness 教学练习。真实命令在两版宿主中运行，模型回复由本地脚本预设。只涉及虚构行程和公开示例。

**[四次作答，能交分数吗？](https://velvet8418.github.io/tripverify-lab/score/)**　船票题收到两份对答，预算题只收到一份错答。把缺的一份补成错答，评分命令仍退出 0。哪个分数会变？能向读者报告什么？试着改一格交给同伴。可用 [DeepInfer 规则评分器复算](examples/score/README.md)。这是独立的非官方练习，AI 助手用合成答卷做了本机对照，没有运行模型。

## 从一段空档开始

同一天两站之间，下一站开始时刻减上一站结束时刻，至少要容得下行程自报的交通时间。杭州的 A 有 8 段，全部满足。B 有 16 段，7 段不足。保留 B 每天的起止范围、景点顺序和停留时长，给每段交通再加相同的缓冲，可以算出最紧的一站离开放边界还有多少余量。

| 每段额外缓冲 | 只能推迟 | 可以提前或推迟 |
| ---: | ---: | ---: |
| 5 分钟 | 0 分钟，刚好压线 | 18 分钟 |
| 6 分钟 | 排不下 | 12 分钟 |
| 7 分钟 | 排不下 | 4 分钟 |
| 8 分钟 | 排不下 | 排不下 |

回到原始时刻，只检查开放时间。两份行程共去了 22 处，A 独有 4 处，B 独有 12 处，重合 6 处。遮去任意三处的开放时间，把查不到一律记为失败，1,540 种遮法中就有 224 次把平局判出了胜负。遮掉的三处都在 B 独有的 12 处里，A 就赢，共 220 种。反向只有 4 种。**这 1,540 种遮法来自同一对行程。** 不能由此给模型排名，或推断现实中有多少行程会失败。

厦门和北京用 2026 年 12 月 29 日的假想出游说明限价、检票与闭馆的区别。两页后半段另列独立的行程实验。公告没有参与实验计分。实际票价、余票、交通和临时安排请另行核实。

## 离线使用与复算

下载仓库，解压后打开 [docs/index.html](docs/index.html)。网站使用本地字体、插画和原生 JavaScript，无需构建、账号或模型接口。试算在浏览器中完成，链接只在井号后记录选定的数字，三城海报二维码打开原题。广州网页新生成的海报二维码带上出题时的两个条件。

在仓库根目录用 Python 3.10 以上版本执行下列命令。最后一项使用 Node.js 18 以上版本。均无需安装第三方包。

```sh
python tools/check_tables.py
python tools/missing_hours.py data/group-inventory.csv --k 3
python tools/build_site.py --check
python -m unittest discover -s tests
node --test tests/math.test.js tests/journey.test.js tests/arrival.test.js
```

- [汇总数据说明](data/README.md)列出分组、时间约束和可以重算的范围。表格不含原始行程，无法据此重建逐站记录。
- [调时求解器](tools/lake_hours.py)可传入自定义的一日行程。用 `start_windows` 查看每站在最佳余量下的可行开始范围和限制它的关门时刻。[验票工具](docs/assets/arrival.js)另可倒推最迟动身时刻。[遮蔽计数](tools/missing_hours.py)按共享地点分组，计算可能的胜负关系。
- 修改页面时编辑[生成器](tools/build_site.py)或[广州模板](tools/rain_page.py)，再执行 `python tools/build_site.py`。样式和交互在 [docs/assets](docs/assets/) 下。若另行部署，请先更换站点地址、仓库链接与二维码，并核对所用素材的授权。

## 来源与权利

行程含 AI 生成内容。分析、制作、插画与双语写作有 AI 辅助。城市画面为艺术合景。项目使用 LAMDA-NeSy 的 ChinaTravel 数据及公开研究档案，详见[来源、版本、转换与使用说明](SOURCES.md)。

[MIT](LICENSE) 仅覆盖本仓库的原创软件代码。文字、插画、数据、论文和第三方材料不在这项授权内。字体许可随文件保留。
