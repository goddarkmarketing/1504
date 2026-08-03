// Plesk Node.js startup when Application Root is the monorepo root
// (Git deploys the whole repo into e.g. httpdocs/cms → app lives in ./cms)
const path = require("path");

process.env.NODE_ENV = "production";
process.chdir(path.join(__dirname, "cms"));
require(path.join(__dirname, "cms", "start.js"));
