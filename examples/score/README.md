# 四次作答，能交分数吗？

[先做题](https://velvet8418.github.io/tripverify-lab/score/)　·　[离线页面](../../docs/score/index.html)　·　[复跑代码](check.py)

两题各答两次。A 问两张船票用掉一张还剩几张，B 问门票 80 元、预算 79 元超出几元。两题都答 1。假设 A 的两次都答对，B 只收回一份错答。先各自写下逐条正确率、每道有记录的题等权的 Pass@1，以及能否按原计划报分。再把缺失的一格改成错答。哪一个数字没动，哪一个决定变了？

四格依次对应 A0、A1、B0、B1。C 为答对，X 为答错，M 为缺失，T 为文本出现了正确答案但因长度限制而截断。点“复制这道题的链接”可把四个状态交给同伴，链接里没有你的判断。网页在本机计算，不会上传答卷。

<details>
<summary>展开手算与对照</summary>

| 题面 | 收到 | 逐条正确率 | 按题平均的 Pass@1 | 汇总决定 |
|---|---:|---:|---:|---|
| [CCXM](https://velvet8418.github.io/tripverify-lab/score/#CCXM) | 3 | 2/3 | (2/2 + 0/1) ÷ 2 = 1/2 | 缺 B1 |
| [CMXX](https://velvet8418.github.io/tripverify-lab/score/#CMXX) | 3 | 1/3 | (1/1 + 0/2) ÷ 2 = 1/2 | 缺 A1 |
| [CCXX](https://velvet8418.github.io/tripverify-lab/score/#CCXX) | 4 | 2/4 | 1/2 | 记录齐全 |
| [CTXX](https://velvet8418.github.io/tripverify-lab/score/#CTXX) | 4 | 1/4 | 1/4 | 齐全，注明 1 次截断 |
| [CCMM](https://velvet8418.github.io/tripverify-lab/score/#CCMM) | 2 | 2/2 | 1 | 整道 B 缺失，两个数都仅覆盖 A |
| [MMMM](https://velvet8418.github.io/tripverify-lab/score/#MMMM) | 0 | 无 | 无 | 拒绝生成空分数 |

同一题的答卷越多，它在逐条平均里权重越大。缺失的记录不进入分母。如果先把缺失改成错答，两组都会看似收齐，遗漏就被掩盖了。截断有记录，固定版本的规则将它按错误处理。样本覆盖齐全只描述这四个固定位置，不代表评分质量或可推广性。

</details>

## 独立复跑

只检查本仓库时，在根目录用 `python -B -X utf8 -m unittest discover -s tests -p "test_score_sheet.py"` 检查题面与手算，用 `node --test tests/score.test.js` 核对网页内的算法。以下步骤再拿上游结果做独立对照。

运行 DeepInfer 对照只需 Git 和 Python 3.10 以上。已用 Windows、Python 3.12.4 复验。先自行准备 [DeepInfer 固定提交](https://github.com/deepseek-ai/DeepInfer/tree/cdd32f0ce5827ccdb817745d961d27c5353ec61e) 的干净副本。以下前两条命令用于新目录，下载源码需联网，已有该版本可跳过。在 TripVerify Lab 根目录运行。

```sh
git clone --no-checkout https://github.com/deepseek-ai/DeepInfer.git ../DeepInfer-score-demo
git -C ../DeepInfer-score-demo checkout --detach cdd32f0ce5827ccdb817745d961d27c5353ec61e
python -B -X utf8 examples/score/check.py ../DeepInfer-score-demo --case CCXM
python -B -X utf8 examples/score/check.py ../DeepInfer-score-demo
python -B -X utf8 examples/score/check.py ../DeepInfer-score-demo --all
```

单题、默认六题和全部 256 组均使用两道自编题，按 AIME 数据格式写入临时目录，再调用上游 `eval/score.py --judge rule`。只用标准库，无须下载数据集、模型、调用服务或使用 GPU。每次检查对应的题号、采样序号、逐条判词、覆盖与截断统计，并用分数运算复核两个指标。空样本必须明确拒绝且不产生分数。正常检查把 JSON 写到标准输出，全部用例的进度写到标准错误。

## 来源与范围

[覆盖及截断规则](https://github.com/deepseek-ai/DeepInfer/blob/cdd32f0ce5827ccdb817745d961d27c5353ec61e/eval/score.py) · [分组与汇总](https://github.com/deepseek-ai/DeepInfer/blob/cdd32f0ce5827ccdb817745d961d27c5353ec61e/eval/common/passk.py) · [答案提取](https://github.com/deepseek-ai/DeepInfer/blob/cdd32f0ce5827ccdb817745d961d27c5353ec61e/eval/aime/bench.py)

2026 年 12 月 21 日，AI 助手在本机核对 4⁴ 种合成组合。81 组记录齐全，174 组有分数但缺记录，1 组全空未出分。256 个组合共享同两道题。网页只模拟固定位置与四种状态，未覆盖重复编号、越界序号、其他评测集、真实推理或模型裁判。

本练习由 AI 助手设计、编写与测试，独立于 DeepSeek。此处只记录助手代跑结果。无真人独立复用或上游认可的主张。上游源码由复跑者按其原许可单独取得。本站原创程序代码按[项目许可](../../LICENSE)提供。
