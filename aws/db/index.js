// The db Lambda. Connects to Postgres and runs the requested action.
const { Client } = require("pg");
const actions = { ...require("./queries"), ...require("./accounts") };

let client;

async function getClient() {
  if (client) return client;
  const c = new Client({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: "myjobs",
    ssl: true,
  });
  c.on("error", () => {
    client = null;
  });
  await c.connect();
  client = c;
  return c;
}

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  const action = Object.hasOwn(actions, event.action) && actions[event.action];
  if (!action) throw new Error("Unknown action");
  return action(await getClient(), event);
};
