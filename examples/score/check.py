"""用固定版本的 DeepInfer 和合成记录核对分母。只用标准库，不启动模型。"""
from __future__ import annotations

import argparse
from fractions import Fraction
import itertools
import json
from math import isclose
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

PIN = "cdd32f0ce5827ccdb817745d961d27c5353ec61e"
TASKS = [
    {"task_id": "A", "question": "两张船票用掉一张，还剩几张？", "answer": "1"},
    {"task_id": "B", "question": "门票要 80 元，预算 79 元。超出几元？", "answer": "1"},
]
EXAMPLES = ("CCXM", "CMXX", "CCXX", "CTXX", "CCMM", "MMMM")


def reference(pattern):
    """在固定四格里用分数手算。没有收到整道题时，只在已见题目上计算。"""
    if len(pattern) != 4 or not set(pattern) <= set("CXMT"):
        raise ValueError("题目代码须为四位，只可用 C、X、M、T")
    groups = [row.replace("M", "") for row in (pattern[:2], pattern[2:])]
    means = [Fraction(g.count("C"), len(g)) for g in groups if g]
    if not means:
        return None
    n = sum(map(len, groups))
    return {
        "num_tasks": len(means),
        "num_rollouts": n,
        "expected_rollouts": 4,
        "score": float(Fraction(pattern.count("C"), n)),
        "Pass@1": float(sum(means) / len(means)),
        "coverage_complete": n == 4,
        "truncated_rollouts": pattern.count("T"),
        "missing_tasks": 2 - len(means),
    }


def records(pattern):
    for i, char in enumerate(pattern):
        if char != "M":
            yield dict(task_id="AB"[i // 2], sample_idx=i % 2,
                       raw_text=r"\boxed{0}" if char == "X" else r"\boxed{1}",
                       finish_reason="length" if char == "T" else "stop")


def write_rows(path, rows):
    path.write_text("".join(json.dumps(row, ensure_ascii=True)+"\n" for row in rows),encoding="utf8")


def check_revision(repo):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(repo), *args], text=True).strip()
    if git("rev-parse", "HEAD") != PIN:
        raise SystemExit("请使用 README 中指定的 DeepInfer 提交。")
    if git("status", "--porcelain", "--untracked-files=all", "--", "eval"):
        raise SystemExit("eval 目录有未提交变更。请单独准备干净的固定版本。")


def run(repo, pattern, root):
    expected = reference(pattern)
    path = root / pattern
    path.mkdir()
    data = path / "questions.jsonl"
    write_rows(data, TASKS)
    (path / "meta.json").write_text(json.dumps({"bench": "aime", "n_sample": 2}), encoding="utf8")
    write_rows(path / "raw_rank000.jsonl", records(pattern))
    env = {k: v for k, v in os.environ.items() if k.upper() in {
        "SYSTEMROOT", "TEMP", "TMP", "TMPDIR", "WINDIR", "PATH", "PATHEXT", "LANG", "LC_ALL"
    }}
    command = [sys.executable, "-I", "-B", "-S", "-X", "utf8", str(repo / "eval" / "score.py"),
               "--out-dir", str(path), "--data-file", str(data), "--judge", "rule"]
    proc = subprocess.run(command, cwd=repo, env=env, capture_output=True, encoding="utf8", timeout=45)
    summary = path / "summary.json"
    if expected is None:
        if (proc.returncode == 0 or "no rollout at all" not in proc.stderr
                or summary.exists() or (path / "scored.jsonl").exists()):
            raise RuntimeError(f"{pattern} 应拒绝空样本并且不写结果。{proc.stderr[-300:]}")
        return None
    if proc.returncode != 0:
        raise RuntimeError(f"{pattern} 执行失败。{proc.stderr[-500:]}")
    actual = json.loads(summary.read_text(encoding="utf8"))
    if actual.get("judge") != "rule" or actual.get("judge_model") is not None:
        raise RuntimeError("评分方式与预期不一致。")
    for field, want in expected.items():
        got = actual[field]
        matched = (isclose(want, got, abs_tol=1e-12, rel_tol=1e-12)
                   if isinstance(want, float) else type(want) is type(got) and want == got)
        if not matched:
            raise AssertionError((pattern, field, want, got))
    rows = [json.loads(line) for line in (path / "scored.jsonl").read_text(encoding="utf8").splitlines()]
    observed = [(r["task_id"], r["sample_idx"], r["correct"]) for r in rows]
    want_rows = [("AB"[i // 2], i % 2, c == "C") for i, c in enumerate(pattern) if c != "M"]
    if observed != want_rows:
        raise AssertionError((pattern, want_rows, observed))
    if ("incomplete coverage" in proc.stdout) == expected["coverage_complete"]:
        raise AssertionError((pattern, "覆盖警告与汇总结果不一致"))
    return {field: actual[field] for field in expected}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", type=Path, help="本地 DeepInfer 根目录")
    which = parser.add_mutually_exclusive_group()
    which.add_argument("--all", action="store_true", help="遍历四格的全部 256 种状态")
    which.add_argument("--case", type=str.upper, help="只检查指定四格，如 CCXM")
    args = parser.parse_args()
    repo = args.repo.resolve()
    check_revision(repo)
    patterns = EXAMPLES
    if args.all:
        patterns = ["".join(p) for p in itertools.product("CXMT", repeat=4)]
    if args.case:
        try:
            reference(args.case)
        except ValueError as exc:
            parser.error(str(exc))
        patterns = [args.case]
    rows = {}
    with TemporaryDirectory(prefix="score-sheet-") as directory:
        for p in patterns:
            rows[p] = run(repo, p, Path(directory))
            if args.all and len(rows) % 32 == 0:
                print(f"已核对 {len(rows)}/256", file=sys.stderr, flush=True)
    check_revision(repo)
    print(json.dumps(dict(commit=PIN, judge="rule", synthetic=True, model_run=False,
                          checked=len(rows), cases=rows), indent=None if args.all else 2))


if __name__ == "__main__":
    main()
