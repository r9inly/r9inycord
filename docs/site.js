{
// Shared menu, footer and download links for every page of the site.
// To add a Discord server to the Community menu, put its invite link here.
const DISCORD = "https://discord.gg/uW4RAu6JWV";

const REPO = "https://github.com/r9inly/r9inycord-2";
const DL = REPO + "/releases/latest/download/";
const WIN = DL + "R9inycord2.Installer.exe", MAC = DL + "R9inycord2.Installer.Mac.zip";
const ua = navigator.userAgent || "", plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
const isMac = /mac/i.test(plat) || (/Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua));

const ic = {
 down: '<path d="M6 9l6 6 6-6"/>',
 plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
 css: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A5.7 5.7 0 0 0 22 9.7C22 5.5 17.5 2 12 2z"/>',
 star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>',
 dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
 book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
 gh: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
 chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z"/>',
 menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
 news: '<path d="M4 22h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
 bird: '<path d="M12 2c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.5.7-2.6 1.5-3.5C9.8 8.3 11 9 11 9c0-3 1-5 1-7z"/><path d="M8 14c-2 1-4 3-4 7h16c0-4-2-6-4-7"/>'
};
const svg = (k, sw) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic[k] + '</svg>';
const item = (href, k, t, s, ext) => '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + svg(k, 1.8) + '<b>' + t + '</b><span>' + s + '</span></a>';
const dd = (name, items) => '<div class="dd"><button type="button" aria-expanded="false">' + name + svg("down", 2.4) + '</button><div class="panel">' + items.join("") + '</div></div>';

const community = [item(REPO, "gh", "GitHub", "Source code, releases and issues", 1)];
if (DISCORD) community.unshift(item(DISCORD, "chat", "Discord", "Join the R9inycord 2 server", 1));

const page = document.body.dataset.page || "";
const top = (href, t, p) => '<a href="' + href + '"' + (page === p ? ' class="on" aria-current="page"' : '') + '>' + t + '</a>';

const nav = document.createElement("header");
nav.id = "nav";
nav.innerHTML = '<div class="wrap"><a class="brand" href="./"><img src="logo.png" alt=""><span>R9inycord 2</span></a><div class="menu">' +
 dd("Discover", [item("plugins.html", "plug", "Plugins", "Every plugin in R9inycord 2"), item("docs.html#css", "css", "Themes &amp; CSS", "Make Discord look how you want"), item("./#new", "star", "What's new", "Changes in the latest version"), item("phoenix.html", "star", "Phoenix (testing)", "R9inycord 2 for Discord Phoenix")]) +
 dd("Resources", [item("./#install", "dl", "Download", "Get the R9inycord 2 installer"), item("docs.html", "book", "Documentation", "Learn how to use R9inycord 2"), item(REPO, "code", "Source code", "View the R9inycord 2 repository", 1)]) +
 dd("Community", community) +
 dd("News", [item("news.html", "news", "R9inycord 2 news", "Releases and announcements"), item("phoenix-news.html", "bird", "Phoenix news", "Plugin progress and tester builds")]) + top("team.html", "Team", "team") + top("docs.html", "Docs", "docs") +
 '</div><a class="btn main sm navdl" href="./#install">' + svg("dl", 2.2) + 'Download</a><button class="burger" type="button" aria-label="Menu" aria-expanded="false">' + svg("menu") + '</button></div>';
document.body.prepend(nav);

const dds = [...nav.querySelectorAll(".dd")];
const closeAll = except => dds.forEach(d => { if (d !== except) { d.classList.remove("open"); d.firstChild.setAttribute("aria-expanded", "false"); } });
dds.forEach(d => d.firstChild.addEventListener("click", e => { e.stopPropagation(); const o = !d.classList.contains("open"); closeAll(d); d.classList.toggle("open", o); d.firstChild.setAttribute("aria-expanded", o); }));
document.addEventListener("click", e => { if (!nav.contains(e.target)) closeAll(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
const burger = nav.querySelector(".burger");
burger.addEventListener("click", () => { const o = nav.classList.toggle("mopen"); burger.setAttribute("aria-expanded", o); });
nav.querySelectorAll(".panel a, .menu>a").forEach(a => a.addEventListener("click", () => { closeAll(); nav.classList.remove("mopen"); }));

const foot = document.createElement("footer");
foot.innerHTML = '<div class="wrap"><span>R9inycord 2 is open source under GPL-3.0. Not affiliated with Discord.</span><nav><a href="plugins.html">Plugins</a><a href="phoenix.html">Phoenix</a><a href="news.html">News</a><a href="phoenix-news.html">Phoenix news</a><a href="team.html">Team</a><a href="docs.html">Docs</a><a href="' + DISCORD + '" target="_blank" rel="noopener">Support server</a><a href="' + REPO + '">Source code</a></nav></div>';
document.body.append(foot);

// Glow under the pointer on cards, a shadow on the menu once you scroll, and sections that ease in.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.addEventListener("pointermove", e => {
 const c = e.target.closest && e.target.closest(".glow");
 if (!c) return;
 const r = c.getBoundingClientRect();
 c.style.setProperty("--mx", (e.clientX - r.left) + "px");
 c.style.setProperty("--my", (e.clientY - r.top) + "px");
}, { passive: true });
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const reveal = root => {
 const els = [...(root || document).querySelectorAll(".rv:not(.in)")];
 if (still || !("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
 const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
 els.forEach(el => io.observe(el));
};
document.addEventListener("DOMContentLoaded", () => reveal());
if (document.readyState !== "loading") reveal();
// Lists the pages draw later (plugins, news) get the glow as well.
new MutationObserver(() => document.querySelectorAll(".card:not(.glow), .n:not(.glow)").forEach(el => el.classList.add("glow"))).observe(document.body, { childList: true, subtree: true });
document.querySelectorAll(".card, .n").forEach(el => el.classList.add("glow"));

let rel = null;
window.R9 = {
 REPO, WIN, MAC, isMac, svg, reveal, still, DISCORD,
 esc: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
 date: d => new Date(d).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }),
 releases: () => rel || (rel = fetch("https://api.github.com/repos/r9inly/r9inycord-2/releases?per_page=30").then(r => r.ok ? r.json() : []).catch(() => [])),
 bullets: body => String(body || "").split(/\r?\n/).map(l => l.trim()).filter(l => /^[-*] /.test(l)).map(l => l.slice(2).replace(/\*\*/g, ""))
};
}
