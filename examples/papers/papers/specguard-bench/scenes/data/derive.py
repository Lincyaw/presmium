#!/usr/bin/env python3
"""Every number the results page draws, computed from the paper's own tables.

Values are copied from Table 1 (main results, 291 tasks), Figure 3 (failure distribution and witness
replacement) of "SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural
Language Specifications?" (ICLR 2027 submission). Derived values (gaps, ranges, false-alarm shares,
persistent majority) are printed next to the paper's wording so a mismatch shows here, not on screen.

    python3 -I papers/specguard-bench/scenes/data/derive.py
"""
import json
from pathlib import Path

# Table 1: Detection, False Alarm, Faithfulness, Edge Cov. (%); 291 tasks.
AGENTS = [
    ("sol", "Codex · GPT-5.6-sol", "Codex", "GPT-5.6-sol", 81.8, 23.0, 61.9, 82.0, 0.74),
    ("terra", "Codex · GPT-5.6-terra", "Codex", "GPT-5.6-terra", 74.6, 16.5, 62.5, 80.8, 0.34),
    ("opus", "Claude Code · Opus 5", "Claude Code", "Opus 5", 65.3, 20.6, 50.2, 72.4, 1.79),
    ("sonnet", "Claude Code · Sonnet 5", "Claude Code", "Sonnet 5", 57.0, 23.7, 42.3, 70.6, 2.00),
    ("deepseek", "OpenCode · DeepSeek-V4-Pro", "OpenCode", "DeepSeek-V4-Pro", 66.7, 26.8, 45.0, 75.1, 0.43),
    ("glm", "OpenCode · GLM-5.3", "OpenCode", "GLM-5.3", 74.2, 15.1, 62.9, 84.3, 1.48),
    ("kimi", "OpenCode · Kimi K3", "OpenCode", "Kimi K3", 76.6, 31.6, 51.2, 86.4, 0.60),
    ("gemini", "OpenCode · Gemini 3.7 Flash", "OpenCode", "Gemini 3.7 Flash", 57.4, 17.2, 45.7, 74.5, 0.38),
]

# Figure 3: share of each agent's failures (%), and the share of missed violations repaired by the
# differential witness scenarios (%).
FAILURE = {
    "sol": (40, 51, 9, 63),
    "terra": (56, 40, 4, 54),
    "opus": (58, 32, 10, 26),
    "sonnet": (58, 38, 4, 16),
    "deepseek": (51, 27, 22, 23),
    "glm": (58, 42, 0, 48),
    "kimi": (34, 63, 3, 29),
    "gemini": (66, 30, 4, 40),
}

rows = []
for (id_, name, harness, model, det, fa, faith, edge, cost) in AGENTS:
    missed, alternative, reject_all, repaired = FAILURE[id_]
    false_alarm_share = alternative + reject_all
    row = {
        "id": id_, "name": name, "harness": harness, "model": model,
        "detection": det, "falseAlarm": fa, "faithfulness": faith, "edge": edge, "cost": cost,
        "gap": round(det - faith, 1),
        "missed": missed, "alternative": alternative, "rejectAll": reject_all,
        "falseAlarmShare": false_alarm_share,
        "repaired": repaired, "persistent": 100 - repaired,
        "persistentMajority": (100 - repaired) > 50,
    }
    rows.append(row)

faiths = [r["faithfulness"] for r in rows]
gaps = [r["gap"] for r in rows]
edges = [r["edge"] for r in rows]
fa_shares = [r["falseAlarmShare"] for r in rows]
majority = [r["id"] for r in rows if r["persistentMajority"]]

summary = {
    "tasks": 291, "repos": 13, "agents": len(rows),
    "faithfulMin": min(faiths), "faithfulMax": max(faiths),
    "gapMin": min(gaps), "gapMax": max(gaps),
    "edgeMin": min(edges), "edgeMax": max(edges),
    "falseAlarmShareMin": min(fa_shares), "falseAlarmShareMax": max(fa_shares),
    "persistentMajorityCount": len(majority),
    "persistentMajorityIds": majority,
    "scenarioShareMax": [19, 46],
}

data = {"agents": rows, "summary": summary}

# Print the derived numbers against the paper's wording.
print("faithfulness range:", min(faiths), "-", max(faiths), "| paper: 42% to 63%")
print("detection - faithfulness:", min(gaps), "-", max(gaps), "| paper: 11 to 25 points")
print("edge coverage:", min(edges), "-", max(edges), "| paper: 71 to 86%")
print("false alarm share of failures:", min(fa_shares), "-", max(fa_shares), "| paper: 34 to 66%")
print("most missed persist (6 of 8):", len(majority), majority)
for r in rows:
    assert r["falseAlarmShare"] == 100 - r["missed"], r["id"]
    assert r["falseAlarmShare"] in (r["alternative"] + r["rejectAll"],)

out = Path(__file__).with_name("results.json")
out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
print("wrote", out)
