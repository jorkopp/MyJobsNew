// turns server/.env into a CloudFormation parameter file
const fs = require("fs");
const path = require("path");
const { randomBytes } = require("crypto");

const root = path.join(__dirname, "..");
const dotenv = require(path.join(root, "server/node_modules/dotenv"));

const envFile = path.join(root, "server/.env");
if (!fs.existsSync(envFile)) {
  console.error("server/.env is missing. Copy server/.env.example and fill it in.");
  process.exit(1);
}
let env = dotenv.parse(fs.readFileSync(envFile));
for (const name of ["DB_PASSWORD", "EDGE_SECRET"]) {
  if (!env[name]) fs.appendFileSync(envFile, `\n${name}=${randomBytes(16).toString("hex")}\n`);
}
env = dotenv.parse(fs.readFileSync(envFile));
if (!env.JWT_SECRET || env.JWT_SECRET.startsWith("change-me")) {
  console.error("Set a real JWT_SECRET in server/.env first.");
  process.exit(1);
}

const params = {
  DbPassword: env.DB_PASSWORD,
  JwtSecret: env.JWT_SECRET,
  FirebaseProjectId: env.FIREBASE_PROJECT_ID || "",
  EdgeSecret: env.EDGE_SECRET,
  ApiRateLimit: process.env.API_RATE_LIMIT || "300",
  Domains: env.DOMAINS || "",
  CertificateArn: env.CERTIFICATE_ARN || "",
};
fs.writeFileSync(
  path.join(root, "build/params.json"),
  JSON.stringify(
    Object.entries(params).map(([ParameterKey, ParameterValue]) => ({ ParameterKey, ParameterValue }))
  ),
  { mode: 0o600 }
);
