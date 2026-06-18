import fs from "node:fs";

const input = new URL("../data/productivity.csv", import.meta.url);
const output = new URL("../outputs/summary.json", import.meta.url);
const rows = fs.readFileSync(input, "utf8").trim().split("\n").slice(1).map((line) => {
  const [year, investment, productivity] = line.split(",").map(Number);
  return { year, investment, productivity };
});

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const summary = {
  observations: rows.length,
  meanResearchInvestment: mean(rows.map((row) => row.investment)),
  meanProductivityIndex: mean(rows.map((row) => row.productivity))
};

fs.mkdirSync(new URL("../outputs/", import.meta.url), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify(summary, null, 2)}\n`);
