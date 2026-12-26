import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SLUG = "boost-x-daily-20261225-2000";
const PATTERN = /^https:\/\/x\.com\/yyxzzhope\/status\/\d+$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

try {
  const botDir: string = process.env.MAKEFUN_BOT_DIR ?? ".";
  const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
  const sourcePath: string = join(botDir, "POSTS.json");

  let raw: string;
  try {
    raw = readFileSync(sourcePath, "utf8");
  } catch {
    fail(`cannot read ${sourcePath}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw!);
  } catch {
    fail("POSTS.json is not valid JSON");
  }

  const posts: unknown = Array.isArray(parsed)
    ? parsed
    : (parsed as { posts?: unknown } | null)?.posts;

  if (!Array.isArray(posts)) fail("posts must be an array");
  if (posts.length < 1 || posts.length > 4) fail("posts must contain 1-4 entries");
  for (const post of posts) {
    if (typeof post !== "string" || !PATTERN.test(post)) {
      fail(`invalid post URL: ${String(post)}`);
    }
  }
  if (new Set(posts).size !== posts.length) fail("posts must be unique");

  mkdirSync(outDir, { recursive: true });
  copyFileSync(sourcePath, join(outDir, "POSTS.json"));
  writeFileSync(
    join(outDir, "summary.json"),
    JSON.stringify({ bounty: SLUG, count: posts.length, posts }, null, 2) + "\n",
    "utf8",
  );

  console.log(`ready: ${SLUG} validated ${posts.length} post(s), output written`);
  process.exit(0);
} catch (err) {
  console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
