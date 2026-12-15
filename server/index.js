// Runs the API on your own computer. On AWS, lambda.js is used instead.
require("dotenv").config();
const { app } = require("./app");

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`MyJobs API listening on port ${PORT}`);
});
