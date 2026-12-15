// Loads real and sample job posts into the database.

// node loadJobs.js [number of sample posts]
const { embedText } = require("../server/services/embeddingService");
const { callDb } = require("../server/services/dbService");
const { getRealJobs } = require("../server/services/jobSources");
const { makeJobs } = require("./sampleJobs");

const WORKERS = 8;
const BATCH = 100;

async function main() {
  await callDb("setup");
  const { ids } = await callDb("listIds");
  const saved = new Set(ids);
  const real = await getRealJobs();
  console.log(await callDb("removeOldJobs", { currentIds: real.map((j) => j.id) }));
  const all = [...real, ...makeJobs(Number(process.argv[2] ?? 20000))];
  const todo = all.filter((j) => !saved.has(j.id));
  const existing = real.filter((j) => saved.has(j.id));
  for (let i = 0; i < existing.length; i += 500) {
    const jobs = existing
      .slice(i, i + 500)
      .map(({ id, location, skills, work_type, countries, industries }) => ({
        id, location, skills, work_type, countries, industries,
      }));
    await callDb("updateDetails", { jobs });
  }
  console.log(`${all.length} posts, ${todo.length} to embed`);

  let next = 0;
  let done = 0;
  async function worker() {
    while (next < todo.length) {
      const batch = todo.slice(next, (next += BATCH));
      const jobs = [];
      for (const { text, ...job } of batch) {
        jobs.push({ ...job, embedding: await embedText(text) });
      }
      await callDb("saveJobs", { jobs });
      done += jobs.length;
      console.log(`${done}/${todo.length}`);
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker));

  console.log("building index...");
  await callDb("buildIndex");
  console.log(await callDb("stats"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
