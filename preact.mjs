import { execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  copyFileSync,
  rmSync,
  mkdtempSync,
} from "node:fs";
import { join, dirname } from "node:path";

// Compile the same component sources against Preact's own JSX and event types.
const dir = mkdtempSync(".preact-");
try {
  for (const name of readdirSync("src", { recursive: true })) {
    // The DOM bindings have no framework variant.
    if (!/\.tsx?$/.test(name) || /^dom\b/.test(name)) continue;
    const target = join(dir, name);
    mkdirSync(dirname(target), { recursive: true });
    const code = readFileSync(join("src", name), "utf8")
      .replaceAll('from "react"', 'from "preact/compat"')
      .replaceAll('from "motion/react"', 'from "../lib/motion.js"');
    writeFileSync(target, code);
  }
  for (const name of ["motion", "rolling"])
    copyFileSync("adapters/" + name + ".tsx", join(dir, "lib", name + ".tsx"));
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify({
      extends: "../tsconfig.lib.json",
      include: ["**/*.ts", "**/*.tsx"],
      compilerOptions: { jsxImportSource: "preact", rootDir: ".", outDir: "../dist/preact" },
    }),
  );
  execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", dir], {
    stdio: "inherit",
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
