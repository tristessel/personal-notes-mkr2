const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "db.json");

function readDatabase() {
  const rawData = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(rawData);
}

function writeDatabase(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

module.exports = {
  readDatabase,
  writeDatabase,
};