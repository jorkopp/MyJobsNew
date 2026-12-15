// Runs the API on AWS Lambda.
const serverless = require("serverless-http");
const { app } = require("./app");

const handler = serverless(app, { binary: ["image/*", "font/*"] });

/** Requests through CloudFront come from its address, so find the visitor's for the rate limiter. */
function findVisitorIp(event) {
  const { headers } = event;
  const address = headers["cloudfront-viewer-address"];
  // anyone can send that header straight to the Lambda URL, so check it really came from CloudFront
  if (address && process.env.EDGE_SECRET && headers["x-myjobs-secret"] === process.env.EDGE_SECRET) {
    return address.slice(0, address.lastIndexOf(":"));
  }
  return event.requestContext.http.sourceIp;
}

exports.handler = (event, context) => {
  event.requestContext.http.sourceIp = findVisitorIp(event);
  return handler(event, context);
};
