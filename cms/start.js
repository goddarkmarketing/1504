// Plesk Node.js startup — keeps production mode and uses Plesk PORT
const path = require("path");
const fs = require("fs");

process.env.NODE_ENV = "production";

const nextStartFile = path.join(
  __dirname,
  "node_modules",
  "next",
  "dist",
  "cli",
  "next-start.js"
);

if (!fs.existsSync(path.join(__dirname, ".next"))) {
  console.error("[cms/start.js] Missing .next — run: npm run build");
  process.exit(1);
}
if (!fs.existsSync(nextStartFile)) {
  console.error("[cms/start.js] Missing next — run: npm install");
  process.exit(1);
}

const { nextStart } = require(nextStartFile);

nextStart({
  port: Number(process.env.PORT) || 3000,
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
