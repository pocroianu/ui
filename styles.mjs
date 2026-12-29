import { readFileSync, writeFileSync } from "node:fs";
writeFileSync(
  "dist/styles.css",
  ["tokens", "components"]
    .map((name) => readFileSync("src/styles/" + name + ".css", "utf8"))
    .join("\n"),
);
writeFileSync("dist/tokens.css", readFileSync("src/styles/tokens.css"));
