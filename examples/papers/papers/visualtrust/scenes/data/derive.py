"""Run with the VisualTrust ICLR revision directory as the sole argument."""
import json
import re
import sys
from pathlib import Path
from statistics import mean

root = Path(sys.argv[1]) / "sec"


def read(name):
    src = next(root.glob(f"{name}_*.tex")).read_text()
    for _ in range(2):
        src = re.sub(r"\\(?:rev|textbf)\{([^{}]*)\}", r"\1", src).replace("~", " ")
    return src


def rows(src, name):
    table = src.split(r"\label{tab:" + name + "}", 1)[1].split(r"\bottomrule", 1)[0]
    for line in table.splitlines():
        if "&" in line and line.endswith(r"\\"):
            label, *fields = map(str.strip, line[:-2].split("&"))
            if re.fullmatch(r"[\d.]+", fields[-1]):
                yield label, [float(f) for f in fields]


experiments, methods, appendix = read(5), read(6), read(8)
models = [dict(name=name, base=b, accurate=a, misleading=m, flip=f)
          for name, (b, a, m, f) in rows(experiments, "models")]
summary = {k: round(mean(row[k] for row in models), 1)
           for k in ["base", "accurate", "misleading", "flip"]}
print("Means from the 12 printed rows", summary)
# Values in the paper can be rounded independently from each model's row.
for key, value in dict(base=90.3, accurate=98.5, misleading=53.9, flip=40.9).items():
    assert abs(summary[key] - value) < .11 and str(value) + r"\%" in experiments
    summary[key] = value
other = float(re.search(r"only ([\d.]+)\\% move", experiments)[1])
summary.update(other=other, retained=round(100 - summary["flip"] - other, 1))

# Preserve the paper's backbone order. Trap here uses ALL misleading cases.
names = iter(re.findall(r"\\multicolumn\{5\}\{@\{\}l\}\{\\itshape ([^}]+)\}", methods))
comparison = []
for method, (b, a, m, t) in rows(methods, "dear-acd"):
    if method == "Direct (benchmark prompt)":
        comparison.append(dict(name=next(names)))
        key = "direct"
    elif method == "DEAR":
        key = "dear"
    else:
        continue
    comparison[-1][key] = dict(base=b, accurate=a, misleading=m, trap=t)

ablation = [[float(x) for x in re.findall(r"(\d+\.\d+) /", line)]
            for line in appendix.splitlines() if "video & " in line and " / " in line]
assert ablation[1][0] == comparison[0]["dear"]["misleading"]
conflict = re.search(r"All & (\d+) & (\d+) & ([\d.]+)", appendix)
noticed, explained, share = map(float, conflict.groups())
assert round(100 * explained / noticed, 1) == share
ocr = {name: values[2] for name, values in rows(appendix, "dear-masking")}
assert len(comparison) == 3 and all(any(m['name'] == c['name'] for m in models) for c in comparison)
out = dict(ocr=dict(mask=ocr["Direct masking"], dear=ocr["DEAR"]), models=models, summary=summary, comparison=comparison, ablation=ablation,
           traces=dict(noticed=int(noticed), explained=int(explained), share=share))
print("Reported and derived values", {k: v for k, v in out.items() if k != "models"})
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=2) + "\n")
