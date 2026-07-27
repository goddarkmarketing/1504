// Plesk Node.js startup — keeps production mode and uses Plesk PORT
process.env.NODE_ENV = "production";

const { nextStart } = require("next/dist/cli/next-start");

nextStart({
  port: process.env.PORT || 3000,
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
