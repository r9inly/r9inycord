{
// Shared by news.html (R9inycord 2) and phoenix-news.html (Phoenix).
// Posts come from news.json, which scripts/update_news.py keeps up to date twice a day.
// Each page shows the posts for its version (body data-version) plus posts marked "both".
// On the R9inycord 2 page, a release published since the last update is shown straight from GitHub.
const VERSION = document.body.dataset.version || "r9inycord2";
const $ = id => document.getElementById(id), esc = R9.esc;
const LABEL = { release: "Release", announcement: "Announcement", plugins: "Plugins", update: "Tester build" };
const local = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const isNew = p => Date.now() - p.when < 3 * 864e5;
const pts = (p, max) => {
 const list = p.points || [];
 if (!list.length) return "";
 const shown = list.slice(0, max), rest = list.length - shown.length;
 return '<ul class="pts">' + shown.map(x => "<li>" + esc(x) + "</li>").join("") + (rest > 0 ? "<li>…and " + rest + " more</li>" : "") + "</ul>";
};
const meta = p => '<div class="meta"><span class="k ' + esc(p.kind) + '">' + (LABEL[p.kind] || "News") + "</span>" + (isNew(p) ? '<span class="k new">New</span>' : "") + "<time>" + esc(R9.date(p.when)) + "</time></div>";
const open = (p, cls) => p.link ? '<a class="card ' + cls + '" href="' + esc(p.link) + '">' : '<div class="card ' + cls + '">';
const close = p => (p.link ? '<span class="more">' + (p.kind === "release" ? "See the release →" : "Read more →") + "</span></a>" : "</div>");
const body = (p, max) => meta(p) + "<h2>" + esc(p.title) + "</h2><p>" + esc(p.text) + "</p>" + pts(p, max) + close(p);
const card = p => open(p, "n" + (p.important ? " pin" : "")) + body(p, 4);
const feat = p => open(p, "feat" + (p.important ? " pin" : "")) + body(p, 6);

let all = [], filter = "all";
const render = () => {
 const pinned = all.filter(p => p.important && Date.now() - p.when < 45 * 864e5);
 const latest = all.find(p => !pinned.includes(p));
 $("top").innerHTML = (latest ? feat(latest) : "") + pinned.map(card).join("");
 const rest = all.filter(p => p !== latest && !pinned.includes(p) && (filter === "all" || p.kind === filter));
 const months = [];
 for (const p of rest) {
  const m = p.when.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  if (!months.length || months[months.length - 1].m !== m) months.push({ m, items: [] });
  months[months.length - 1].items.push(p);
 }
 $("list").innerHTML = months.map(g => '<h3 class="month">' + esc(g.m) + '</h3><div class="nl">' + g.items.map(card).join("") + "</div>").join("");
 $("none").hidden = rest.length > 0 || (filter === "all" && latest);
 const n = all.filter(p => filter === "all" || p.kind === filter).length;
 $("count").textContent = n + (n === 1 ? " post" : " posts");
};
document.querySelectorAll(".news .chip").forEach(b => b.onclick = () => {
 filter = b.dataset.f;
 document.querySelectorAll(".news .chip").forEach(c => c.setAttribute("aria-pressed", c === b));
 render();
});

Promise.all([
 fetch("news.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : { posts: [] }).catch(() => ({ posts: [] })),
 VERSION === "r9inycord2" ? R9.releases() : Promise.resolve([])
]).then(([news, rel]) => {
 const seen = new Set((news.state && news.state.releases) || []);
 const fresh = (Array.isArray(rel) ? rel : []).filter(r => !r.draft && r.published_at && !seen.has(r.tag_name)).map(r => ({
  version: "r9inycord2", kind: "release", date: r.published_at.slice(0, 10), title: "R9inycord 2 " + r.tag_name + " is out",
  text: "A new version just came out. R9inycord 2 updates itself, or download it again from the website.", points: R9.bullets(r.body), link: r.html_url
 }));
 all = fresh.concat(news.posts || [])
  .filter(p => p.version === VERSION || p.version === "both")
  .map(p => ({ ...p, when: local(p.date) }));
 // The same release can have an automatic post and a written one: keep the fuller one.
 const best = new Map();
 for (const p of all) {
  const key = p.link && /\/releases\/tag\//.test(p.link) ? p.link : Symbol();
  const score = q => (q.points || []).length + (/ is out$/.test(q.title) ? 0 : 100);
  if (!best.has(key) || score(p) > score(best.get(key))) best.set(key, p);
 }
 // Newest first; on the same day, the higher version first.
 const ver = p => ((p.title + " " + (p.link || "")).match(/v?(\d+)\.(\d+)\.(\d+)/) || [0, 0, 0, 0]).slice(1).map(Number);
 const byVer = (a, b) => { const x = ver(a), y = ver(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; };
 all = [...best.values()].sort((a, b) => b.when - a.when || byVer(a, b));
 render();
});
}
