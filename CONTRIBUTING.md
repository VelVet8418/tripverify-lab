# 一起画下一卷

[English](CONTRIBUTING.en.md) · [三城游记](https://velvet8418.github.io/tripverify-lab/) · [社区约定](CODE_OF_CONDUCT.md)

你可以从一条可以核实的事实开始，或从旅途中犹豫的一分钟开始。公开投稿前，请删掉姓名、联系方式、订单、票证、精确住址、定位记录和未公开研究材料。图片也请先检查隐私和使用许可。

## 从广州的一分钟开始

[打开短篇](https://velvet8418.github.io/tripverify-lab/guangzhou/)后试着改变等雨时间或排队上限。选「复制题目链接」或「保存题目海报」，请朋友走一次。题目不记录你的答案。可以直接到[第一期共创讨论](https://github.com/VelVet8418/tripverify-lab/discussions/1)补充一条条件，或给另一个城市写一个场景。

想改画面，可以先看[新旧对照和实景来源](https://github.com/VelVet8418/tripverify-lab/tree/main/media/guangzhou)，再到[认景讨论](https://github.com/VelVet8418/tripverify-lab/discussions/2)写一句建议。比如「从江边看，西塔顶部的弧线更明显」。欢迎附公开来源，请保留原作者署名和许可信息。

广州是一个小型出题示例。可修改[题面](tools/rain_page.py)、[时刻判断](docs/assets/arrival.js)、[试算交互](docs/assets/rain.js)及其[边界测试](tests/arrival.test.js)。新增输入范围或更换站点根地址时，请同时重建二维码，按[时刻说明](TIMING.md)复算。预生成的图码直接指向本项目。更换部署地址时，先改 `ORIGIN`。可选的[二维码生成器](tools/puzzle_codes.py)需要 Node.js 和 Python 包 `segno`、`numpy`、`opencv-python-headless`。运行 `python tools/puzzle_codes.py --write`，重新生成网页，核对两种语言的扫码目标。另需按授权替换图稿、静态海报和预览。

## 不写代码也能参与

| 想做什么 | 从哪里开始 | 有用的补充 |
| --- | --- | --- |
| 票价、检票时间或来源变了 | [资料纠错](https://github.com/VelVet8418/tripverify-lab/issues/new?template=correction.yml) | 官方原文链接、适用日期、票种及原句所在位置。区分公示上限与当日售价 |
| 加一座城市或一个故事 | [Ideas 讨论区](https://github.com/VelVet8418/tripverify-lab/discussions/categories/ideas) | 城市、遇到的难题、两个可以选择的做法、各自会发生什么。标出哪些是想象 |
| 操作卡住、看不清或读屏困难 | [使用问题](https://github.com/VelVet8418/tripverify-lab/issues/new?template=experience.yml) | 页面、语言、设备、浏览器版本、操作步骤、实际结果与预期 |
| 讨论计算方法 | [Q&A](https://github.com/VelVet8418/tripverify-lab/discussions/categories/q-a) | 哪一个示例、假设和使你产生疑问的输入值 |

可以直接复制这段提纲发到 Ideas。假想示例足以描述难题，无需公开你的真实轨迹。

> **城市与一幕**　渡口起风，天色变暗。
>
> **犹豫**　还要不要等下一班船？
>
> **两条路**　等船，或者沿岸走。两条路分别多花多少时间？
>
> **资料与假设**　哪条信息有公开出处，哪条是故事设定？
>
> **留给读者的一问**　做完选择，你此刻感觉如何？

不要为读者预设某条路一定让人开心或失望。画卷允许只看风景，心情是可选的自我记录。请勿把读者的选择、心情或手札上传，或以此声称某种效应已经得到验证。

## 第一次改代码

装有 Python 3.10+ 和 Node.js 18+ 即可。普通浏览可直接打开 `docs/index.html`。开发预览从仓库根目录执行

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

在浏览器打开 `http://127.0.0.1:8000/`。这个命令仅服务本机。修改 [页面生成器](tools/build_site.py) 后执行 `python tools/build_site.py`，把生成的十个 HTML 文件里有变化的部分一并提交。手改生成页会被覆盖。

| 任务 | 修改位置 | 一个可独立完成的检查 |
| --- | --- | --- |
| 文案、翻译、地标替代文字 | [页面模板](tools/build_site.py)、[故事](docs/assets/journey-model.js) | 检查中英文的时间、条件和结论完全对应 |
| 心情、路径、翻页、键盘操作 | [交互](docs/assets/journey.js)、[样式](docs/assets/journey.css) | 返回前一幕重选，过期的后续答案应清空 |
| 绘图与声音 | [画卷](docs/assets/painting.js)、[声音与手札](docs/assets/studio.js) | 减弱动态时仍能逐幕走完，关闭声音后翻页保持安静 |
| 试算边界 | [计算](docs/assets/math.js)、[测试](tests/) | 比较 15:25 和 15:30，检查 50 元与 55 元所能保证的事项 |

新城市需补中文及英文、可跳过的两次选择、事实来源与假想条件、说明性的替代文字、可离线使用且有权分发的素材，以及至少一个能改变结论的输入。先讨论，也欢迎只贡献其中一部分。

## 提交与复核

1. 从当前 `main` 建分支，尽可能让一次修改只解决一个问题。先看[来源与许可](SOURCES.md)。请仅提交有权交付的内容。原创软件代码沿用 [MIT](LICENSE)，图稿、文字、字体、数据和论文另计。用到第三方素材或 AI 辅助时标明出处、权利及参与范围。
2. 涉及事实时，保留原来有日期的情境，另说明新规适用的日期、对象和来源。资料尚无定论时，清楚写出未知之处。
3. 在仓库根目录运行下面的检查。如只改文档，可说明实际检查了哪些链接。不要在提交中附私有路径、密钥、个人票证或原始预测。
4. 建立拉取请求，写明如何复现、如何验证及仍有的局限。页面变化请看中英文、电脑与窄屏、键盘、减少动态、离线打开和原有分享链接。涉及展品或来源的变动应在合并前复核许可和证据。

```sh
python tools/check_tables.py
python tools/build_site.py --check
python -m unittest discover -s tests
node --test tests/math.test.js tests/journey.test.js tests/arrival.test.js
```
