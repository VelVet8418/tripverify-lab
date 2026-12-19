# 行路有时 · TripVerify Lab

[打开三城画卷](https://velvet8418.github.io/tripverify-lab/) · [Explore in English](https://velvet8418.github.io/tripverify-lab/en/) · [English documentation](README.en.md)

[![杭州西湖、厦门鹭江与北京故宫角楼的三幅插画](docs/assets/share/cities.jpg)](https://velvet8418.github.io/tripverify-lab/)

两份 AI 行程，所有景点都在营业时间内。其中一份却有六段路，上一站刚结束，下一站就得到了。

在杭州，试试多给每一段路五分钟。在厦门，拿 50 元去买两张票。在北京，把午门前的钟拨回十分钟。每一页都能改数值、看局部、保存海报。试算后点「分享」，朋友打开链接就能看到你选的条件。

| 画卷 | 试一下 | 竖版海报 |
| --- | --- | --- |
| [杭州 · 借五分钟](https://velvet8418.github.io/tripverify-lab/hangzhou/) | [每段多留 7 分钟](https://velvet8418.github.io/tripverify-lab/hangzhou/#try?buffer=7)，最紧的一站还能留多少余量？ | [中文](docs/assets/share/hangzhou-poster.png) · [EN](docs/assets/share/hangzhou-en-poster.png) |
| [厦门 · 两张门票](https://velvet8418.github.io/tripverify-lab/xiamen/) | [把预算调到 55 元](https://velvet8418.github.io/tripverify-lab/xiamen/#try?budget=55)，哪些问题还得另查？ | [中文](docs/assets/share/xiamen-poster.png) · [EN](docs/assets/share/xiamen-en-poster.png) |
| [北京 · 午门之前](https://velvet8418.github.io/tripverify-lab/beijing/) | [15:25 轮到检票](https://velvet8418.github.io/tripverify-lab/beijing/#try?clock=925)，还够逛两小时吗？ | [中文](docs/assets/share/beijing-poster.png) · [EN](docs/assets/share/beijing-en-poster.png) |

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

下载仓库，解压后打开 [docs/index.html](docs/index.html)。网站使用本地字体、插画和原生 JavaScript，无需构建、账号或模型接口。试算在浏览器中完成，链接只在井号后记录选定的数字，海报二维码始终打开原题。

在仓库根目录用 Python 3.10 以上版本执行下列命令。最后一项使用 Node.js 18 以上版本。均无需安装第三方包。

```sh
python tools/check_tables.py
python tools/missing_hours.py data/group-inventory.csv --k 3
python tools/build_site.py --check
python -m unittest discover -s tests
node --test tests/math.test.js
```

- [汇总数据说明](data/README.md)列出分组、时间约束和可以重算的范围。表格不含原始行程，无法据此重建逐站记录。
- [调时求解器](tools/lake_hours.py)可传入自定义的一日行程。[遮蔽计数](tools/missing_hours.py)按共享地点分组，计算可能的胜负关系。
- 修改页面时编辑 [生成器](tools/build_site.py)，再执行 `python tools/build_site.py`。样式和交互在 [docs/assets](docs/assets/) 下。若另行部署，请先更换站点地址、仓库链接与二维码，并核对所用素材的授权。

## 来源与权利

行程含 AI 生成内容。分析、制作、插画与双语写作有 AI 辅助。城市画面为艺术合景。项目使用 LAMDA-NeSy 的 ChinaTravel 数据及公开研究档案，详见[来源、版本、转换与使用说明](SOURCES.md)。

[MIT](LICENSE) 仅覆盖本仓库的原创软件代码。文字、插画、数据、论文和第三方材料不在这项授权内。字体许可随文件保留。
