import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const url = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, directory);
      return entry.isDirectory() ? sourceFiles(url) : [url];
    }),
  );

  return files.flat().filter((file) => /\.tsx?$/.test(file.pathname));
}

const files = await sourceFiles(new URL("../src/", import.meta.url));
const publicSource = (
  await Promise.all(files.map(async (file) => `${file.pathname}\n${await readFile(file, "utf8")}`))
).join("\n");

assert.doesNotMatch(
  publicSource,
  /250\+?[^.\n]{0,48}\b(?:clients|organizations|users)\b/i,
  "outdated 250-user adoption copy must not return",
);
assert.doesNotMatch(
  publicSource,
  /(?:500\+|more than 500)\s+(?:paying\s+)?(?:clients|organizations)\b/i,
  "the 500+ adoption metric must describe users, not clients or organizations",
);
assert.match(
  publicSource,
  /(?:500\+ users|more than 500 users)/i,
  "public adoption copy must describe the current 500+ user metric",
);

console.log("Social-proof copy contract verified");
