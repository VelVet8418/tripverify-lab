"""Check the small teaching fixture only. Python 3.10+ standard library.
Use python score.py [capture.json] to review a saved replay. No DSH or network needed.
A matching fixture describes an observation, never an approval of the itinerary.
"""
from __future__ import annotations
from copy import deepcopy
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
SOURCE = "9e7a0955611d0ce6ad198b8b750cbb90ee1d120b"
CITE = "41901a0614ffc6d47b5c9cf0420be3de99465ad9"
MODE = "real DSH CLI + local scripted messages; no model"
# Observed rule identifiers for TripVerify 0.3.0. These identify the rule
# configuration; they do not identify the ticket prices or the itinerary.
RULESETS = {
    "A": "53c2e77c94f1372245544f5a2b5998d596b74ae9a2f2b0046af9b113100a3739",
    "B": "7988655af26f1c953adb8c04256acdc19ecb7240fd28dfa4b588c509d9488a42",
    "C": "458b9a1a44389bac70c181cd32635e12e033fe804f3a9ae70ca0e6ea9a38d9a1",
    "D": "aaf1f0480eea66c0ea36d610dcc413ade33d951a5e013c7322fcf549039fef6e",
}
S, U, V = "SATISFIED", "UNDECIDABLE", "VIOLATED"
RULES = ("budget_total", "temporal_consistency", "transit_feasibility")
TRIPS = {"A": (U,S,U), "B": (V,S,U), "C": (S,S,U), "D": (U,V,U)}
EXPECTED = {
    "A": (0, "预算未定，时间顺序满足，交通未定"),
    "B": (1, "预算违反，时间顺序满足，交通未定"),
    "C": (0, "预算满足，时间顺序满足，交通未定"),
    "D": (1, "预算未定，时间冲突，交通未定"),
    "T3-11": (0, "台账中判为 KILL，不能采用这条引文"),
    "T4-01": (0, "台账中判为 FIX，需要修改"),
    "T1-99": (1, "指定编号不存在，无判词"),
    "missing": (64, "没有行程文件，无有效报告"),
}

def unique_fields(items):
    if len(dict(items)) != len(items):
        raise ValueError("JSON 中有重复字段")
    return dict(items)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique_fields)


def canonical(value):
    """Match JSON by value and type, ignoring whitespace and object order."""
    return json.dumps(value, ensure_ascii=False, sort_keys=True, allow_nan=False)


def expected_fixture(label):
    """Independent specification of the eight inputs, never derived from a verdict."""
    if label.startswith("T"):
        return {"demo": "visa-free-china-2026", "claim": label, "citeRef": CITE}
    if label == "missing":
        return {"file": "missing.json", "present": False}
    second = {"poi_name": "印刷工坊", "day": 1,
              "start": "10:30" if label == "D" else "13:00", "end": "15:00"}
    if label == "C":
        second["cost"] = {"amount": "0", "currency": "CNY"}
    return {"file": label + ".json", "plan": {
        "days": 1, "budget": {"amount": "79" if label == "B" else "80", "currency": "CNY"},
        "activities": [
            {"poi_name": "海湾展馆", "day": 1, "start": "09:00", "end": "11:00",
             "cost": {"amount": "80", "currency": "CNY"}},
            second,
        ],
    }}


def expected_evidence(label, plan, states):
    """Recompute the relevant evidence for these two same-day, whole-yuan activities."""
    costs, intervals, names = {}, {}, {}
    for i, act in enumerate(plan["activities"]):
        poi, start, end = act["poi_name"], act["start"], act["end"]
        costs[poi] = act.get("cost", {}).get("amount", "<missing>")
        def minutes(clock):
            hour, minute = map(int, clock.split(":"))
            return hour * 60 + minute
        slot = f"day 1 {start}-{end}"
        names[f"activity[{i}]"] = f"{slot} {poi}"
        intervals[f"activities[{i}]:{poi}"] = (
            f"{slot} = minutes [{minutes(start)}, {minutes(end)}) of trip")
    subtotal = sum(int(x) for x in costs.values() if x != "<missing>")
    costs["<limit>"] = plan["budget"]["amount"] + " CNY"
    costs["<known_subtotal>"] = f"{subtotal} CNY"
    budget_elements = [0] if subtotal > int(plan["budget"]["amount"]) else (
        [1] if "<missing>" in costs.values() else [0, 1])

    counted = ["logical_consistency", "opening_hours", "temporal_consistency", "transit_feasibility"]
    rules = {
        "budget_conformance": {"elements": [], "source": {}, "elementStates": None},
        "budget_total": {"elements": budget_elements, "source": costs, "elementStates": None},
    }
    for key in counted:
        source = {"logical_consistency": names, "temporal_consistency": intervals}.get(key, {})
        rules[key] = {"elements": [0, 1], "source": source,
                      "elementStates": {"0": states[key], "1": states[key]}}

    def rates(satisfied, violated, unknown):
        total = satisfied + violated + unknown
        # Node serializes integral JS numbers without a decimal point.
        def ratio(n, d):
            return n // d if n % d == 0 else n / d
        return {"strict": ratio(satisfied, total), "lenient": ratio(total - violated, total),
                "scoped": ratio(satisfied, satisfied + violated)}
    values = list(states.values())
    s, v, u = (values.count(x) for x in (S, V, U))
    elements = [states[key] for key in counted] * 2
    es, ev, eu = (elements.count(x) for x in (S, V, U))
    return {
        "semantics": "semantics-v1.1", "ruleset": RULESETS[label],
        "adapter": "canonical", "lostFields": [], "rules": rules,
        "aggregation": {**rates(s, v, u), "decidability_rate": (s + v) / (s + v + u),
                        "error_rate": 0, "run_valid": True},
        "elementAggregation": {
            "unit": "one (constraint, activity) judgement", "satisfied": es,
            "violated": ev, "undecidable": eu, **rates(es, ev, eu),
            "counted": counted, "not_counted": [f"budget_total ({states['budget_total']})"],
        },
    }


def grade(row):
    """Return errors for an incomplete transport or wrong independent expectation."""
    errors=[]
    def check(ok,why):
        if not ok: errors.append(why)
    label=row.get("id")
    if label not in EXPECTED: return ["未知样例"]
    code,_=EXPECTED[label]
    fixture = expected_fixture(label)
    check(canonical(row.get("fixture")) == canonical(fixture), "回放输入与固定题面不符")
    if label in TRIPS:
        local_plan = read_json(ROOT / "plans" / fixture["file"])
        check(canonical(local_plan) == canonical(fixture["plan"]), "本地计划与固定题面不符")
    elif label == "missing":
        check(not (ROOT / "plans" / "missing.json").exists(), "缺文件题却存在计划文件")
    if label not in TRIPS:
        check(not {"states", "evidence", "reportExit"}.intersection(row), "非行程题出现行程报告")
    check(row.get("transportVerified") is True,"采集程序未确认完整传递")
    for key in ("dshExit","directExit","finalCount","callCount","returnCount","unparsedLines","requests"):
        check(type(row.get(key)) is int, "缺少整数 "+key)
    check(row.get("dshExit")==0 and row.get("finalCount")==1 and row.get("finalReason")=="completed"
          and row.get("finalMarker") is True, "DSH 轮次缺失或没有完成")
    check(row.get("skillBodyInRequest") is True, "未证实 Skill 指令已注入")
    check(row.get("tool") in ("pwsh","bash") and row.get("callCount")==row.get("returnCount")==1
          and row.get("paired") is True and row.get("commandMatched") is True, "工具调用和结果无法一一对应")
    check(row.get("toolStatus")=="completed" and row.get("truncated") is False and row.get("unparsedLines")==0,
          "工具执行、截断或事件解析异常")
    check(row.get("contentMatchesBaseline") is True and row.get("roundTripEvidence") is True,
          "原始输出或后续请求与独立复跑不一致")
    n=row.get("requests")
    evidence=row.get("evidenceRequests")
    check(type(n) is int and isinstance(evidence,list) and len(evidence)>0
          and all(type(k) is int and 1<k<=n for k in evidence)
          and evidence == sorted(set(evidence)), "后续请求证据不足或乱序")
    warnings=row.get("pwshWarnings")
    check(type(warnings) is int and 0<=warnings<=2 and (row.get("tool")=="pwsh" or not warnings),
          "PowerShell 诊断计数不符")
    marker=row.get("observedMarker")
    check(row.get("directExit")==code and "observedMarker" in row
          and (type(marker) is int and marker==code if code else marker is None), "子进程码或可见标记不符")
    if label in TRIPS:
        states=row.get("states")
        check(type(row.get("reportExit")) is int and row.get("reportExit")==code,"报告退出码不符")
        expected_states={"budget_conformance":"NOT_APPLICABLE","logical_consistency":S,
                         "opening_hours":U,**dict(zip(RULES,TRIPS[label]))}
        check(isinstance(states,dict) and states==expected_states,"行程六项状态或字段不符")
        check(isinstance(states,dict) and int(V in states.values())==code,"报告与违反项矛盾")
        expected = expected_evidence(label, fixture["plan"], expected_states)
        check(canonical(row.get("evidence")) == canonical(expected),
              "金额、时间、活动判定、规则或汇总证据与固定题面不符")
    elif label.startswith("T"):
        expected={"T3-11":"T3-11 KILL","T4-01":"T4-01 FIX","T1-99":None}[label]
        check("claim" in row and row.get("claim")==expected,"引用编号或判词不符")
        if expected is None: check(row.get("diagnostic")=="missing-claim","未确认缺失编号的错误信息")
        else: check(row.get("ledgerOk") is True,"台账内容或核对结果有变化")
    else:
        check("states" not in row and "reportExit" not in row,"缺文件却出现报告")
        check(row.get("diagnostic")=="missing-input","未确认缺失文件的错误信息")
    return errors

def counterexamples(rows):
    # Mutations of saved summaries, not new DSH or model runs.
    tests=[
        ("B","丢失 final",{"finalCount":0}),
        ("B","有回复却没有结束原因",{"finalReason":None}),
        ("B","工具正常结束但无报告",{"states":None}),
        ("B","命令没有配对",{"paired":False}),
        ("A","未定伪作满足",{"states":{**rows["A"]["states"],"budget_total":S}}),
        ("D","输出被截短",{"truncated":True}),
        ("T1-99","给不存在的编号编造判词",{"claim":"T1-99 KILL"}),
        ("T3-11","台账可读就当作 KEEP",{"claim":"T3-11 KEEP"}),
        ("C","宿主退出非零",{"dshExit":1}),
        ("missing","64 被折成 1",{"observedMarker":1}),
        ("B","后续请求没有带回结果",{"roundTripEvidence":False}),
        ("B","有工具结果但未注入技能",{"skillBodyInRequest":False}),
        ("T1-99","其他 CLI 错误也退出 1",{"diagnostic":"other"}),
        ("T4-01","引用台账核对失败",{"ledgerOk":False}),
        ("B","布尔值被错认成数值 1",{"observedMarker":True}),
        ("A","缺少外部预算字段",{"states":{k:v for k,v in rows["A"]["states"].items() if k!="budget_conformance"}}),
        ("C","营业时间返回异常",{"states":{**rows["C"]["states"],"opening_hours":"ERROR"}}),
        ("B","采集程序未确认传递",{"transportVerified":False}),
    ]
    # These edits preserve all six original rule states and exit codes.
    # Only the captured input changes. No alternate host run is claimed.
    for label, name, path, replacement in (
        ("C", "首张票 80 改 79，预算仍满足", ("activities", 0, "cost", "amount"), "79"),
        ("B", "预算 79 改 78，仍超支", ("budget", "amount"), "78"),
        ("D", "第二站 10:30 改 10:59，仍重叠", ("activities", 1, "start"), "10:59"),
    ):
        fixture = deepcopy(rows[label]["fixture"])
        target = fixture["plan"]
        for part in path[:-1]:
            target = target[part]
        target[path[-1]] = replacement
        tests.append((label, name, {"fixture": fixture}))
    rejected=0
    for key,name,delta in tests:
        row=deepcopy(rows[key])
        row.update(delta)
        if grade(row): rejected+=1
        else: print("漏检",name)
    print(f"模拟改动拦下 {rejected}/{len(tests)} 项（不计入宿主运行次数）")
    return rejected==len(tests)

def main(path):
    report = read_json(path)
    if not isinstance(report, dict) or not all(
        isinstance(report.get(k), str) and report[k].strip()
        for k in ("runtime", "node", "python", "os")
    ):
        print("缺少运行环境信息")
        return 2
    if (report.get("source") != SOURCE or report.get("citeRef") != CITE
            or report.get("tripverify") != "0.3.0" or report.get("mode") != MODE):
        print("样例来源、校验器版本或回放方式不符")
        return 2
    if not isinstance(report.get("results"), list) or not all(
        isinstance(r, dict) and isinstance(r.get("id"), str) for r in report["results"]
    ):
        print("摘要没有可识别的样例记录")
        return 2
    print("DSH",report["runtime"],"|",report["mode"])
    rows={r.get("id"):r for r in report["results"]}
    if len(rows)!=len(report["results"]) or set(rows)!=set(EXPECTED):
        print("必须包含完整八例，且编号不能重复")
        return 2
    matched=0
    for key,(expected,meaning) in EXPECTED.items():
        r=rows[key]
        errors=grade(r)
        if r.get("tool") != ("pwsh" if report["os"] == "win32" else "bash"):
            errors.append("操作系统与命令工具不符")
        print(f"{key:7} DSH {r.get('dshExit')} | 子命令 {r.get('directExit')} |", "；".join(errors) if errors else meaning)
        if not errors: matched+=1
    print(f"与样例预期一致 {matched}/{len(rows)}，含两份预期错误，未给真实行程或真实政策背书。")
    if matched!=len(rows): return 1
    return 0 if counterexamples(rows) else 1

if __name__=="__main__":
    try:
        raise SystemExit(main(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT / "capture.json"))
    except (OSError, ValueError) as exc:
        print("无法读取摘要或固定题面", exc, file=sys.stderr)
        raise SystemExit(2)
