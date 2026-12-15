// Sends database requests to the db Lambda.
const { LambdaClient, InvokeCommand } = require("@aws-sdk/client-lambda");

const client = new LambdaClient({ region: process.env.AWS_REGION || "us-east-1" });

/** RDS is private, so all queries go through the db Lambda inside the VPC. */
async function callDb(action, data = {}) {
  const res = await client.send(
    new InvokeCommand({
      FunctionName: process.env.DB_FUNCTION || "myjobs-db",
      Payload: JSON.stringify({ action, ...data }),
    })
  );
  const result = JSON.parse(Buffer.from(res.Payload).toString());
  if (res.FunctionError) {
    throw new Error(`db ${action} failed: ${result.errorMessage}`);
  }
  return result;
}

module.exports = { callDb };
