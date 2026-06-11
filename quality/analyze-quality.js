const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.join(__dirname, "..");

const TARGET_DIRS = [
  path.join(PROJECT_ROOT, "backend"),
  path.join(PROJECT_ROOT, "frontend", "src"),
];

const IGNORED_DIRS = ["node_modules", "dist", ".git"];

function getFiles(dir, files = []) {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!IGNORED_DIRS.includes(item)) {
        getFiles(fullPath, files);
      }
    } else if (/\.(js|jsx)$/.test(item)) {
      files.push(fullPath);
    }
  }

  return files;
}

function calculateCyclomaticComplexity(code) {
  const matches = code.match(/\b(if|for|while|case|catch|&&|\|\||\?)\b/g);
  return 1 + (matches ? matches.length : 0);
}

function getCodeLines(code) {
  return code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("//"));
}

function calculateDuplicates(allLines) {
  const map = new Map();

  for (const line of allLines) {
    map.set(line, (map.get(line) || 0) + 1);
  }

  let duplicatedLines = 0;

  for (const count of map.values()) {
    if (count > 1) {
      duplicatedLines += count;
    }
  }

  return {
    duplicatedLines,
    duplicationPercent: allLines.length
      ? Number(((duplicatedLines / allLines.length) * 100).toFixed(2))
      : 0,
  };
}

function calculateMaintainabilityIndex(lines, complexity) {
  const index = Math.max(0, 100 - complexity * 2 - lines / 20);
  return Number(index.toFixed(2));
}

function runAnalysis() {
  const files = TARGET_DIRS.flatMap((dir) => getFiles(dir));
  const allLines = [];

  const fileReports = files.map((file) => {
    const code = fs.readFileSync(file, "utf-8");
    const lines = getCodeLines(code);
    const complexity = calculateCyclomaticComplexity(code);
    const maintainability = calculateMaintainabilityIndex(
      lines.length,
      complexity
    );

    allLines.push(...lines);

    return {
      file: path.relative(PROJECT_ROOT, file),
      lines: lines.length,
      complexity,
      maintainability,
    };
  });

  const duplication = calculateDuplicates(allLines);

  const averageComplexity =
    fileReports.reduce((sum, item) => sum + item.complexity, 0) /
    fileReports.length;

  const averageMaintainability =
    fileReports.reduce((sum, item) => sum + item.maintainability, 0) /
    fileReports.length;

  console.log("QUALITY ANALYSIS REPORT");
  console.log("=======================");
  console.log(`Files analyzed: ${fileReports.length}`);
  console.log(`Total code lines: ${allLines.length}`);
  console.log(`Average cyclomatic complexity: ${averageComplexity.toFixed(2)}`);
  console.log(`Duplicated lines: ${duplication.duplicatedLines}`);
  console.log(`Duplication percent: ${duplication.duplicationPercent}%`);
  console.log(
    `Average maintainability index: ${averageMaintainability.toFixed(2)}`
  );
  console.log("");

  console.log("Files:");
  for (const report of fileReports) {
    console.log(
      `${report.file} | lines: ${report.lines} | complexity: ${report.complexity} | maintainability: ${report.maintainability}`
    );
  }
}

runAnalysis();