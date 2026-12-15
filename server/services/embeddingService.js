// Turns text into an embedding with Amazon Bedrock.
const { BedrockRuntimeClient, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");

const MODEL_ID = "amazon.titan-embed-text-v2:0";
const DIMENSIONS = 1024;
const MAX_CHARS = 20000;

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
  maxAttempts: 6,
});

async function embedText(text) {
  const res = await client.send(
    new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        inputText: text.slice(0, MAX_CHARS),
        dimensions: DIMENSIONS,
        normalize: true,
      }),
    })
  );
  return JSON.parse(Buffer.from(res.body).toString()).embedding;
}

module.exports = { embedText };
