# Makes the tables and plots from the experiment results.
# python analyze.py [results folder]
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

MIN_REDUCTION = 30
MIN_RECALL = 0.90
COLORS = {"exact": "#257de0", "hnsw": "#f47230"}
NAMES = {"exact": "Exact scan", "hnsw": "HNSW index"}

out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent / "results"
df = pd.read_csv(out / "raw.csv")

counts = df.groupby(["run", "mode"]).size()
print("requests per run and arm:\n", counts.unstack(), "\n")

# latency
rows = []
for (run, mode), g in df.groupby(["run", "mode"]):
    row = {"run": run, "mode": mode}
    for col in ["total_ms", "embed_ms", "db_call_ms", "query_ms"]:
        row[col + "_p50"] = g[col].quantile(0.50)
        row[col + "_p95"] = g[col].quantile(0.95)
    rows.append(row)
summary = pd.DataFrame(rows)
summary.round(2).to_csv(out / "summary.csv", index=False)
print(summary.round(1).to_string(index=False), "\n")

wide = summary.pivot(index="run", columns="mode")
per_run = pd.DataFrame({
    "p50_reduction_pct": 100 * (1 - wide["total_ms_p50"]["hnsw"] / wide["total_ms_p50"]["exact"]),
    "p95_reduction_pct": 100 * (1 - wide["total_ms_p95"]["hnsw"] / wide["total_ms_p95"]["exact"]),
    "query_p95_reduction_pct": 100 * (1 - wide["query_ms_p95"]["hnsw"] / wide["query_ms_p95"]["exact"]),
})

# recall@10 against the exact results for the same run and resume
truth = df[df["mode"] == "exact"].groupby(["run", "resume"])["ids"].first()
hnsw = df[df["mode"] == "hnsw"].copy()
hnsw["recall"] = [
    len(set(ids.split()) & set(truth[(run, resume)].split())) / len(truth[(run, resume)].split())
    for run, resume, ids in zip(hnsw["run"], hnsw["resume"], hnsw["ids"])
]
per_run["recall_at_10"] = hnsw.groupby("run")["recall"].mean()
per_run.round(3).to_csv(out / "per_run.csv")
print(per_run.round(3).to_string(), "\n")
print("recall by resume:\n", hnsw.groupby("resume")["recall"].mean().round(2).to_string(), "\n")

reduction = per_run["p95_reduction_pct"].median()
recall = per_run["recall_at_10"].mean()
fast = reduction >= MIN_REDUCTION
accurate = recall >= MIN_RECALL
verdict = "supported" if fast and accurate else "conditional" if fast or accurate else "refuted"
result = (
    f"median p95 reduction {reduction:.1f}% (need {MIN_REDUCTION}%), "
    f"range {per_run['p95_reduction_pct'].min():.1f} to {per_run['p95_reduction_pct'].max():.1f}\n"
    f"mean recall@10 {recall:.3f} (need {MIN_RECALL})\n"
    f"hypothesis: {verdict}\n"
)
(out / "result.txt").write_text(result)
print(result)

# plots
plt.rcParams.update({
    "font.size": 10, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": "#e6e6e6", "axes.axisbelow": True,
    "axes.edgecolor": "#999999", "legend.frameon": False,
})

fig, axes = plt.subplots(1, 2, figsize=(9, 4), sharey=True)
for ax, p in zip(axes, ["p50", "p95"]):
    for x, mode in enumerate(NAMES):
        values = summary[summary["mode"] == mode][f"total_ms_{p}"]
        offsets = [x + 0.06 * (i - (len(values) - 1) / 2) for i in range(len(values))]
        ax.scatter(offsets, values, s=50, color=COLORS[mode], edgecolor="white", label=NAMES[mode])
        ax.hlines(values.median(), x - 0.25, x + 0.25, color="#191919", linewidth=2)
        ax.annotate(f"{values.median():.0f} ms", (x + 0.28, values.median()), va="center")
    ax.set_xticks([0, 1], NAMES.values())
    ax.set_xlim(-0.5, 1.7)
    ax.grid(axis="x", visible=False)
    ax.set_title(f"{p} per run (line = median of runs)")
axes[0].set_ylim(0, summary["total_ms_p95"].max() * 1.1)
axes[0].set_ylabel("End-to-end latency (ms)")
fig.tight_layout()
fig.savefig(out / "latency_by_run.png", dpi=200)

fig, ax = plt.subplots(figsize=(7, 4))
for mode, name in NAMES.items():
    for i, (_, g) in enumerate(df[df["mode"] == mode].groupby("run")):
        values = g["total_ms"].sort_values()
        ax.plot(values, [(n + 1) / len(values) for n in range(len(values))], color=COLORS[mode],
                linewidth=1.5, alpha=0.7, label=name if i == 0 else None)
ax.axhline(0.95, color="#666666", linewidth=1, linestyle="--")
ax.annotate("p95", (1, 0.95), xycoords=("axes fraction", "data"), ha="right", va="bottom")
ax.set_xlabel("End-to-end latency (ms)")
ax.set_ylabel("Share of requests")
ax.set_title("All requests, one line per run")
ax.legend()
fig.tight_layout()
fig.savefig(out / "latency_cdf.png", dpi=200)

fig, ax = plt.subplots(figsize=(7, 4))
stages = {"embed_ms": "Bedrock\nembedding", "db_call_ms": "db Lambda call\n(includes query)", "query_ms": "Postgres\nquery only"}
for j, (mode, name) in enumerate(NAMES.items()):
    s = summary[summary["mode"] == mode]
    mid = [s[f"{c}_p50"].median() for c in stages]
    low = [m - s[f"{c}_p50"].min() for m, c in zip(mid, stages)]
    high = [s[f"{c}_p50"].max() - m for m, c in zip(mid, stages)]
    xs = [i + (j - 0.5) * 0.36 for i in range(len(stages))]
    ax.bar(xs, mid, 0.34, color=COLORS[mode], label=name)
    ax.errorbar(xs, mid, yerr=[low, high], fmt="none", ecolor="#191919", capsize=3)
    for x, m, h in zip(xs, mid, high):
        ax.annotate(f"{m:.0f}", (x, m + h), ha="center", va="bottom", xytext=(0, 3), textcoords="offset points")
ax.set_xticks(range(len(stages)), stages.values())
ax.grid(axis="x", visible=False)
ax.set_ylabel("p50 latency (ms)")
ax.set_title("Where the time goes (whiskers = min and max run)")
ax.legend()
fig.tight_layout()
fig.savefig(out / "latency_stages.png", dpi=200)
