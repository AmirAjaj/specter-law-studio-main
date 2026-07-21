import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const config = JSON.parse(
  await readFile(new URL("../vercel.json", import.meta.url), "utf8"),
);

const expectedSource = "/:path((?!api(?:/|$)|.*\\.[^/]+$).*)";
const spaRewrite = config.rewrites?.find(
  ({ destination }) => destination === "/index.html",
);

assert.ok(spaRewrite, "vercel.json must rewrite SPA routes to /index.html");
assert.equal(
  spaRewrite.source,
  expectedSource,
  "the SPA fallback must remain generic while excluding API and file requests",
);

// This mirrors the path constraint in expectedSource. The samples describe route
// categories rather than today's React routes, so future nested routes stay covered.
const spaPath = /^(?!api(?:\/|$)|.*\.[^/]+$).*$/;

for (const path of ["", "future-route", "future/nested/route", "company/team/member"]) {
  assert.match(path, spaPath, `expected SPA route to use the fallback: /${path}`);
}

for (const path of [
  "api",
  "api/health",
  "assets/app.js",
  "images/logo.svg",
  "missing/file.json",
]) {
  assert.doesNotMatch(path, spaPath, `expected non-SPA request to bypass the fallback: /${path}`);
}

console.log("SPA routing contract verified");
