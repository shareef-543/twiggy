const path = require("node:path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const app = require("./app");
const prisma = require("./config/database");

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => {
  console.log(`Twiggy Genie API listening on port ${port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received; shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
