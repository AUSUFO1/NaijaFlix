// Turns data/candidates.json into seed SQL for the best N classic films.
// Usage: node scripts/build-catalog.mjs [N]  -> writes seed/0002_catalog.sql and prints the picks
import { readFileSync, writeFileSync } from "node:fs";

const N = Number(process.argv[2] ?? 100);
const all = JSON.parse(readFileSync("data/candidates.json", "utf8"));
const have = new Set(["R7uHPy_HtuQ", ...[...readFileSync("seed/0001_first_films.sql", "utf8").matchAll(/'([A-Za-z0-9_-]{11})'/g)].map((m) => m[1])]);

// Known classic actors: title text -> proper name. Order matters (longer first).
const ACTORS = [
  ["patience ozokwor|mama g", "Patience Ozokwor"], ["pete edochie", "Pete Edochie"], ["chiwetalu agu|chinwetala agu", "Chiwetalu Agu"],
  ["sam loco", "Sam Loco Efe"], ["nkem owo|osuofia", "Nkem Owoh"], ["osita iheme|pawpaw|paw paw", "Osita Iheme"],
  ["chinedu ikedieze|aki", "Chinedu Ikedieze"], ["john okafor|mr ibu|mr\\. ibu", "John Okafor"], ["genevieve", "Genevieve Nnaji"],
  ["ramsey|ramson noah", "Ramsey Nouah"], ["omotola", "Omotola Jalade-Ekeinde"], ["rita dominic", "Rita Dominic"], ["rita edochie", "Rita Edochie"],
  ["kanayo", "Kanayo O. Kanayo"], ["zack orji", "Zack Orji"], ["olu jacob", "Olu Jacobs"], ["liz benson", "Liz Benson"],
  ["kenneth okonkwo", "Kenneth Okonkwo"], ["emeka ike", "Emeka Ike"], ["mercy johnson", "Mercy Johnson"], ["ini edo", "Ini Edo"],
  ["jim iyke", "Jim Iyke"], ["van vicker", "Van Vicker"], ["tonto dike", "Tonto Dikeh"], ["chioma chukwuka", "Chioma Chukwuka"],
  ["oge okoye", "Oge Okoye"], ["chika ike", "Chika Ike"], ["mike ezuruonye", "Mike Ezuruonye"], ["justus esiri", "Justus Esiri"],
  ["clem(s)? ohameze", "Clem Ohameze"], ["tony umez", "Tony Umez"], ["bob.?manuel", "Bob-Manuel Udokwu"], ["amaechi mu?onagor|ameachi muonagor", "Amaechi Muonagor"],
  ["kate hensh[ae]w", "Kate Henshaw"], ["sam dede", "Sam Dede"], ["majid michel", "Majid Michel"], ["uche jombo", "Uche Jombo"],
  ["dakore", "Dakore Egbuson"], ["alex usifo", "Alex Usifo"], ["stephnora|stepnora", "Stephnora Okereke"], ["yul edochie", "Yul Edochie"],
  ["charles inojie", "Charles Inojie"], ["zulu adigwe", "Zulu Adigwe"], ["ebube nwagbo", "Ebube Nwagbo"], ["ngozi ezeonu", "Ngozi Ezeonu"],
  ["francis duru", "Francis Duru"], ["bruno iwuoha", "Bruno Iwuoha"], ["victor osuagwu", "Victor Osuagwu"], ["eucharia anunobi", "Eucharia Anunobi"],
  ["hilda dokubo", "Hilda Dokubo"], ["chidi mokeme", "Chidi Mokeme"], ["charles okafor", "Charles Okafor"], ["ashley nwosu", "Ashley Nwosu"],
];
const GENRES = [
  ["Comedy", /comedy|laugh|aki|pawpaw|paw paw|osuofia|mr\.? ibu|sam loco|trouble|wahala|village rats|stubborn/i],
  ["Epic", /epic|kingdom|royal|palace|throne|gods|\bking|princess|prince|warrior|ojiugo/i],
  ["Romance", /\blove|lover|heart|marry|marriage|soulmate|wife|husband/i],
  ["Family", /mother|father|daughter|\bson\b|brother|sister|family|in.?law|orphan|child/i],
  ["Thriller", /blood money|ritual|evil|wicked|occult|witch|ghost|devil|revenge|kill|secret|dangerous/i],
];
const SKIP = /popular demand|go gaga|burst out|curiosity made|interview|ghanaian|en fran|part\s?1|pt\.?\s?1|\b1\s*$|lastest|latest|4k|\b2\b\s*\(|\s2\s*\(|dangerous beauty 2|desperate search 2/i;

const titleCase = (s) => s.toLowerCase().replace(/(^|[\s(\-:'"])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(And|Of|The|In|On|A|To|For|With|At|By|Is)\b(?!$)/g, (w, _1, i) => (i === 0 ? w : w.toLowerCase())).replace(/^./, (c) => c.toUpperCase());
function cleanTitle(raw) {
  let t = raw.replace(/\[.*?\]|\{.*?\}|#\S+/g, " ");
  t = t.split(/\s[|│]\s?|\s\|\||\s-|-\s|\s_|\(|\/\/|:(?=\s)|–/)[0].replace(/\s+starring\b.*$/i, "");
  t = t.replace(/\b(full movie|nollywood|classic|old nigerian|nigerian movie|african movies?)\b.*$/i, "");
  t = t.replace(/\s+/g, " ").trim();
  if (t.length < 3 || /^(best of|don'?t|please|no one|this|you will|enjoy|an interesting|make sure|nkem owoh movie|patience ozokwor$|kenneth okonkwo in)/i.test(t)) return null;
  return titleCase(t).replace(/'S\b/g, "'s").replace(/\bDidnt\b/g, "Didn't").replace(/\bDont\b/g, "Don't").replace(/\bInlaw\b/g, "In-Law");
}
const slugify = (t) => t.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = (s) => (s == null ? "NULL" : `'${String(s).replace(/'/g, "''")}'`);

const NEW = /202[3-6]|latest|new movie|trending|exclusive|just released/i;
const OLD = /\bold\b|classic|throwback|vintage|legend|\b(19[89]\d|200\d|201[0-2])\b|nostalg/i;
const picks = [];
const seenTitle = new Set();
for (const c of all) {
  if (picks.length >= N) break;
  if (have.has(c.youtube_id) || NEW.test(c.title) || SKIP.test(c.title)) continue;
  if (!(OLD.test(c.title) || OLD.test(c.description.slice(0, 300)) || c.published < "2019")) continue;
  const title = cleanTitle(c.title);
  if (!title || seenTitle.has(title.toLowerCase())) continue;
  const hay = `${c.title} ${c.tags.join(" ")}`;
  const cast = [];
  for (const [re, name] of ACTORS) if (new RegExp(`\\b(${re})\\b`, "i").test(hay) && !cast.includes(name)) cast.push(name);
  if (!cast.length) continue; // only films we can credit to real classic actors
  let genres = GENRES.filter(([, re]) => re.test(c.title)).map(([g]) => g).slice(0, 2);
  if (!genres.length) genres = ["Drama"];
  const year = c.title.match(/\b(19[89]\d|200\d|201[0-2])\b/)?.[1];
  seenTitle.add(title.toLowerCase());
  picks.push({ ...c, title, cast: cast.slice(0, 5), genres, year: year ? +year : null });
}

const slugs = new Set(["cross-and-die", "okwu-na-uka", "my-ogas-daughter-is-a-green-snake", "ukwa-achi-na-aka"]);
const sql = ["-- First catalog import from the YouTube Data API (scripts/collect-films.mjs + build-catalog.mjs).", "-- Embeddable, public, 60+ minutes, credited to the uploading channel."];
for (const p of picks) {
  let slug = slugify(p.title);
  while (slugs.has(slug)) slug += "-" + p.youtube_id.slice(0, 4).toLowerCase();
  slugs.add(slug);
  p.slug = slug;
  sql.push(`INSERT OR IGNORE INTO movies (slug, title, year, minutes, youtube_id, channel_name, channel_url, featured) VALUES (${q(slug)}, ${q(p.title)}, ${p.year ?? "NULL"}, ${p.minutes}, ${q(p.youtube_id)}, ${q(p.channel_name)}, ${q(`https://www.youtube.com/channel/${p.channel_id}`)}, 0);`);
  for (const g of p.genres) {
    sql.push(`INSERT OR IGNORE INTO genres (name) VALUES (${q(g)});`);
    sql.push(`INSERT OR IGNORE INTO movie_genres (movie_id, genre_id) VALUES ((SELECT id FROM movies WHERE slug = ${q(slug)}), (SELECT id FROM genres WHERE name = ${q(g)}));`);
  }
  p.cast.forEach((a, i) => {
    sql.push(`INSERT OR IGNORE INTO actors (name, slug) VALUES (${q(a)}, ${q(slugify(a))});`);
    sql.push(`INSERT OR IGNORE INTO movie_actors (movie_id, actor_id, position) VALUES ((SELECT id FROM movies WHERE slug = ${q(slug)}), (SELECT id FROM actors WHERE name = ${q(a)}), ${i});`);
  });
}
writeFileSync("seed/0002_catalog.sql", sql.join("\n") + "\n");
for (const p of picks) console.log(`${p.title} | ${p.genres.join("/")} | ${p.cast.join(", ")} | ${p.minutes}m | ${p.channel_name}`);
console.log(`\n${picks.length} films -> seed/0002_catalog.sql`);
