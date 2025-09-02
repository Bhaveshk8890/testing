const express = require("express");
const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hello from My App 🚀 Deployed via Jenkins + Helm!");
});

app.listen(port, () => {
  console.log(`App running at http://0.0.0.0:${port}`);
});
