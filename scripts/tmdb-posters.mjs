// Finds TMDB posters for films in the local D1 database and saves the poster path.
// Usage: node scripts/tmdb-posters.mjs [--remote]
// Needs TMDB_API_KEY in .env.local (v3 key or v4 read token). The key is never printed.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const key = env.TMDB_API_KEY;
if (!key) { console.error("TMDB_API_KEY is missing from .env.local"); process.exit(1); }
const where = process.argv.includes("--remote") ? "--remote" : "--local";
const isToken = key.length > 40;

function d1(args) {
  return execFileSync(process.execPath, ["./node_modules/wrangler/bin/wrangler.js", "d1", "execute", "naijaflix", where, ...args], { encoding: "utf8" });
}

async function tmdb(path, params) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  for (const [k, v] of Object.entries(params)) if (v != null) url.searchParams.set(k, String(v));
  const headers = { accept: "application/json" };
  if (isToken) headers.authorization = `Bearer ${key}`; else url.searchParams.set("api_key", key);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

const rows = JSON.parse(d1(["--json", "--command", "SELECT id, title, year FROM movies WHERE poster IS NULL"]))[0].results;
const updates = [];
for (const m of rows) {
  let hit = (await tmdb("/search/movie", { query: m.title, year: m.year })).results?.find((r) => r.poster_path);
  if (!hit && m.year) hit = (await tmdb("/search/movie", { query: m.title })).results?.find((r) => r.poster_path);
  console.log(`${hit ? "found  " : "missing"}  ${m.title}${hit ? `  -> ${hit.title} (${hit.release_date?.slice(0, 4) ?? "?"})` : ""}`);
  if (hit) updates.push(`UPDATE movies SET poster = '${hit.poster_path.replace(/'/g, "")}' WHERE id = ${m.id};`);
}
if (updates.length) {
  writeFileSync("seed/.posters.tmp.sql", updates.join("\n") + "\n");
  d1(["--file", "seed/.posters.tmp.sql"]);
}
console.log(`${updates.length} of ${rows.length} posters saved (${where.slice(2)}).`);
