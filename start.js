// Plesk Node.js startup when Application Root is the monorepo root
// (Git deploys the whole repo into e.g. httpdocs/cms → app lives in ./cms)
const path = require("path");
const fs = require("fs");

const cmsDir = path.join(__dirname, "cms");
const nextDir = path.join(cmsDir, ".next");
const nextStartFile = path.join(
  cmsDir,
  "node_modules",
  "next",
  "dist",
  "cli",
  "next-start.js"
);

function fail(message) {
  console.error("[start.js]", message);
  process.exit(1);
}

if (!fs.existsSync(path.join(cmsDir, "package.json"))) {
  fail(`ไม่พบแอป CMS ที่ ${cmsDir}`);
}
if (!fs.existsSync(path.join(cmsDir, "node_modules", "next"))) {
  fail(`ไม่พบ next ใน ${cmsDir}/node_modules — รัน NPM Install ใหม่`);
}
if (!fs.existsSync(nextDir)) {
  fail(`ไม่พบโฟลเดอร์ .next — รัน Run script → build ก่อน แล้ว Restart`);
}
if (!fs.existsSync(nextStartFile)) {
  fail(`ไม่พบ next-start ที่ ${nextStartFile}`);
}

process.env.NODE_ENV = "production";
process.chdir(cmsDir);

const { nextStart } = require(nextStartFile);

nextStart({
  port: Number(process.env.PORT) || 3000,
}).catch((err) => {
  console.error("[start.js] nextStart failed:", err);
  process.exit(1);
});
