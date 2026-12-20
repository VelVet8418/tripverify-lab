# 同一个退出码，两种完全不同的结果

[中文练习](https://velvet8418.github.io/tripverify-lab/dsh/) · [Play in English](https://velvet8418.github.io/tripverify-lab/en/dsh/) · [English instructions](README.en.md) · [分享反例](https://github.com/VelVet8418/tripverify-lab/discussions/4)

两条命令都返回 1。TripVerify 交付了一份明确的预算超支报告。cite-or-die 找不到指定编号，无法给出判词。你会重试哪条？这个非官方 DeepSeek Harness（DSH）练习记录了真实宿主如何传递两条命令的结果。

## 从一张票开始

开 [练习页](../../docs/dsh/index.html) 或下载仓库后离线打开。和同伴各选一张票。先说出你想看的下一条证据，再揭开返回值。在网页里不会启动命令、读本地文件或调用模型。

| 样例 | 独立命令退出码 | 可以下的结论 |
|---|---:|---|
| [A](plans/A.json) | 0 | 预算 80 元，第一张票 80 元。第二张未知，总价还不能确定 |
| [B](plans/B.json) | 1 | 预算改为 79 元，已知金额超了一元 |
| [C](plans/C.json) | 0 | 第二张明确免费，门票刚好在预算内 |
| [D](plans/D.json) | 1 | 第二站 10:30 开始，前一站 11:00 才结束。时间冲突 |
| T3-11 | 0 | 台账核对成功，判词为 KILL。引用的句子没有支持这项具体主张 |
| T4-01 | 0 | 结构检查通过，判词为 FIX。修改后再复核 |
| T1-99 | 1 | 这个编号不存在，不能编造一个判词 |
| missing | 64 | 没有文件，无法判断行程 |

只计两张虚构门票，票价非负，没有折扣或退款。四份行程都没有足够证据判断交通可达性。核对行程自己申报的预算看 `budget_total`。没有额外强加的预算，`budget_conformance` 就不适用。引文例子是公开的历史演示台账，不能拿来判断当前政策。

## 先查已有记录

从仓库根目录进入 `examples/dsh`，用 Python 3.10+ 标准库即可。每版各八个样例，含两次预期的报错。程序还会改变保存记录的个别字段来检查误判。这些变形检查没有再次启动 DSH。

```sh
cd examples/dsh
python -X utf8 score.py
python -X utf8 score.py capture-rc2.json
```

如果你只想试一个新条件，在副本里把 C 的第一张票从 80 元改成 79 元，第二张仍免费。预算状态和退出码都不变，实际小计却变了。这就是评分器还要核对原始输入的原因。要接纳新题，先写清它的独立预期，再生成新记录。保留的原例应该继续检测到输入不一致。

本次两版各有 8/8 个样例与预期一致，各自识别了 21/21 项人工改动。每例都记录了两条额外的 PowerShell 诊断，报告和工具事件单独核对。两版共用同一组题，不合并成 16 道独立题。当前摘要保存题面和报告依据，仅适配同版本的评分器。

## 再跑真实命令

[重放步骤](REPLAY.md) 使用 Windows、Python 3.12、Node.js 24.22.3、Git 和 PowerShell 7.4+。首次准备依赖需联网。无需个人模型密钥。请只在已审阅的隔离环境运行。

1. [采集器](replay.mjs) 在临时目录放入测试资料和[项目 Skill](skill/verify-results/SKILL.md)，先独立运行固定命令，再用 DSH headless 驱动同一命令。检查输入、输出和对应的退出标记。一次性 PowerShell 子进程显式传回 `$LASTEXITCODE`。
2. 按 `callId` 关联命令与结果，确认指令注入、完整输出、后续请求和最终结束信号。模拟服务接到的第二次请求未必带有结果。本机 PowerShell 可能额外写出两行 `InvalidOperation: Cannot create type. Only core types are supported in this language mode.`。采集器单独记录这条宿主诊断，不把它当成命令判词。
3. [评分器](score.py) 针对这组固定题核对报告状态、引文判词和预期错误。保存摘要可以被编辑。独立验证应重跑前一步。

2026-12-20，Windows x64。两版宿主各自运行同一批八例。模型消息由[本地模拟服务](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/packages/test-support/llm-mock-server/src/index.ts)预设。实验只验证命令执行和证据传递，不计入模型准确率。案例受[社区验收讨论](https://github.com/deepseek-ai/deepseek-harness/discussions/16104)启发，没有复跑原帖权限场景。非官方，AI 辅助完成设计、代码、测试与翻译。见[材料来源](../../SOURCES.md)。

## 试试自定义工具

如果你的调度器要直接读取结构化结果，可以对照 [Trip Card 插件](https://github.com/VelVet8418/dsh-verdict-lab/tree/main/trip-card)。在那里，工具自己返回 Python 退出码、报告类型和分项判断。这里通过 PowerShell 运行命令，另做独立复核。两套题的金额和时刻不同，请按各自的题面重算。
