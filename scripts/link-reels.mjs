// Links reels to films when a film's title appears in the reel caption.
// Usage: node scripts/link-reels.mjs [--remote]   (default --local). Prints each match.
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";

const where = process.argv.includes("--remote") ? "--remote" : "--local";
const d1 = (args) => execFileSync(process.execPath, ["./node_modules/wrangler/bin/wrangler.js", "d1", "execute", "naijaflix", where, ...args], { encoding: "utf8" });
const rows = (sql) => JSON.parse(d1(["--json", "--command", sql]))[0].results;

const norm = (s) => ` ${s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()} `;
// Titles too generic to match safely on their own.
const GENERIC = new Set(["old school", "behold", "havoc", "house girl", "my vision", "the master", "no limit", "all my life", "cat and rat", "bad company", "double wahala"]);
const films = rows("SELECT id, title FROM movies WHERE status = 'active'")
  .map((f) => ({ ...f, key: norm(f.title) }))
  .filter((f) => f.key.trim().length >= 8 && !GENERIC.has(f.key.trim()))
  .sort((a, b) => b.key.length - a.key.length); // longest title wins
const reels = rows("SELECT id, caption FROM reels WHERE movie_id IS NULL AND caption IS NOT NULL");

const updates = [];
for (const r of reels) {
  const cap = norm(r.caption);
  const hit = films.find((f) => cap.includes(f.key));
  if (hit) { updates.push(`UPDATE reels SET movie_id = ${hit.id} WHERE id = ${r.id};`); console.log(`${r.caption.slice(0, 60)}  ->  ${hit.title}`); }
}
if (updates.length) {
  writeFileSync("seed/.link.tmp.sql", updates.join("\n"));
  d1(["--file", "seed/.link.tmp.sql"]);
  unlinkSync("seed/.link.tmp.sql");
}
console.log(`${updates.length} of ${reels.length} reels linked (${where.slice(2)}).`);
