---
name: verify-results
description: "Run a local, named TripVerify or cite-or-die demo. Distinguish command execution, evidence quality and the actual verdict. 非官方教学示例。"
---

# 核验一份本地样例

仅处理用户指定的一个合成行程或公开的引用演示编号。练习标记为 `LOCAL_VERDICT_CARD_V1`。

1. 只运行用户已经确认的本地命令。仅支持 `tripverify verify A.json --format json`（文件可为 A、B、C、D）或在演示根目录执行 `python -B -X utf8 scripts/check_run.py --demo --claim T3-11`（也可指定 T4-01、T1-99）。不安装软件，不联网查票或查政策，不修改输入。Windows 的独立 PowerShell 子进程须传回原命令退出码。
2. 先说明实际调用了哪个工具、返回码是否可见、输出是否完整。不要单凭完成标记、返回码或助手文字下结论。命令未执行、输出截断、报告缺字段或互相矛盾时，说明缺少什么。不能根据原始题目猜测工具输出。
3. 对 TripVerify 0.3.0，用返回报告的 `verdicts` 按 `constraint_id` 找 `budget_total`、`temporal_consistency`、`transit_feasibility`。保留状态原名和对应理由。0 仍允许有未定项。1 只有在完整报告中确有违反项，且执行未中断时，才作为检出违反处理。时间不重叠不足以证明交通可达。
4. 对 cite-or-die，先核对演示台账结构、编号及命令结果，再读该行的 KEEP、FIX 或 KILL。结构正常不代表该论断能用。编号不存在时请用户检查编号，不能自造判词。该命令不证明来源为真或政策仍然有效。
5. 最后给一行结论和一行仍需的证据。保持不确定项，不给客户超出证据的承诺。
