// Times the exact and HNSW searches for the experiment.

// API_URL=https://... node run.js
const fs = require("fs");
const path = require("path");
const { randomBytes } = require("crypto");
const { callDb } = require("../server/services/dbService");
const { embedText } = require("../server/services/embeddingService");
const resumes = require("./resumes");

const API = (process.env.API_URL || "").replace(/\/$/, "");
const RUNS = 5;
const REPEATS = 10;
const WARMUP = 12;
const OUT = path.join(__dirname, "results");

let cookie;

async function post(url, body) {
  const res = await fetch(`${API}/api${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie && { Cookie: cookie }) },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${url} ${res.status}: ${JSON.stringify(data)}`);
  return { res, data };
}

async function runArm(run, position, mode, csv) {
  for (let i = 0; i < WARMUP; i++) {
    await post("/resume/match", { resumeText: resumes[i % resumes.length], mode });
  }
  for (let rep = 0; rep < REPEATS; rep++) {
    for (let r = 0; r < resumes.length; r++) {
      const start = performance.now();
      const { data } = await post("/resume/match", { resumeText: resumes[r], mode });
      const totalMs = performance.now() - start;
      const { embedMs, dbCallMs, queryMs } = data.timings;
      const ids = data.matches.map((m) => m.id).join(" ");
      csv.write(
        [run, position, mode, rep, r, totalMs, embedMs, dbCallMs, queryMs, ids].join(",") + "\n"
      );
    }
  }
}

async function main() {
  if (!API) throw new Error("Set API_URL first");
  const file = path.join(OUT, "raw.csv");
  if (fs.existsSync(file)) throw new Error(`${file} already exists, move it first`);
  fs.mkdirSync(OUT, { recursive: true });

  const embedding = await embedText(resumes[0]);
  const config = {
    started: new Date().toISOString(),
    region: process.env.AWS_REGION || "us-east-1",
    runs: RUNS,
    requestsPerArm: REPEATS * resumes.length,
    warmup: WARMUP,
    database: await callDb("stats"),
    plans: {
      exact: await callDb("match", { embedding, limit: 10, mode: "exact", explain: true }),
      hnsw: await callDb("match", { embedding, limit: 10, mode: "hnsw", explain: true }),
    },
  };
  fs.writeFileSync(path.join(OUT, "config.json"), JSON.stringify(config, null, 2));

  const { res } = await post("/auth/register", {
    email: `experiment-${Date.now()}@example.com`,
    password: randomBytes(12).toString("hex"),
  });
  cookie = res.headers.get("set-cookie").split(";")[0];

  const csv = fs.createWriteStream(file);
  csv.write("run,position,mode,rep,resume,total_ms,embed_ms,db_call_ms,query_ms,ids\n");
  for (let run = 1; run <= RUNS; run++) {
    // coin flip for which arm goes first
    const order = Math.random() < 0.5 ? ["exact", "hnsw"] : ["hnsw", "exact"];
    for (const [position, mode] of order.entries()) {
      console.log(`run ${run}: ${mode}`);
      await runArm(run, position + 1, mode, csv);
    }
  }
  csv.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
