import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";

const root = resolve("dist");
const domain = "https://artivalaboral.com";
const files = (dir) => readdirSync(dir).flatMap(name => statSync(join(dir,name)).isDirectory() ? files(join(dir,name)) : [join(dir,name)]);
const htmlFiles = files(root).filter(file => file.endsWith(".html"));
const decode = value => value.replaceAll("&amp;","&").replaceAll("&quot;",'"');
const attr = (tag, key) => decode(tag.match(new RegExp(`\\b${key}="([^"]*)"`, "i"))?.[1] || "");
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(x=>x[0]);
function disk(url) {
  const pathname = decodeURIComponent(new URL(url,domain).pathname);
  const path = resolve(root, `.${pathname}`);
  assert(!relative(root,path).startsWith(".."), `Outside dist: ${pathname}`);
  if (existsSync(path) && statSync(path).isFile()) return path;
  if (existsSync(join(path,"index.html"))) return join(path,"index.html");
  if (existsSync(`${path}.html`)) return `${path}.html`;
  return null;
}
const pages = new Map();
let internalLinks = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file,"utf8");
  const rel = relative(root,file).replaceAll("\\","/");
  assert.equal((html.match(/<h1\b/gi)||[]).length,1,`H1 count: ${rel}`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(ids).size,ids.length,`Duplicate IDs: ${rel}`);
  const canonical = tags(html,"link").find(tag=>attr(tag,"rel")==="canonical");
  if (rel === "404.html") continue;
  assert(canonical,`Missing canonical: ${rel}`);
  const url = attr(canonical,"href");
  assert.equal(disk(url),file,`Canonical does not resolve to its own page: ${rel}`);
  assert.equal(new URL(url).origin,domain,`Wrong canonical host: ${rel}`);
  assert(!url.endsWith(".html"),`Non-clean canonical: ${rel}`);
  const description = tags(html,"meta").find(tag=>attr(tag,"name")==="description");
  assert(attr(description||"","content").length > 0,`Missing description: ${rel}`);
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1]));
  assert.equal(data.length,1,`Missing/duplicate schema: ${rel}`);
  assert(data[0]["@graph"].some(x=>x["@type"]==="Organization"),`Missing organisation: ${rel}`);
  const alternates = tags(html,"link").filter(tag=>attr(tag,"rel")==="alternate");
  pages.set(url,{file,html,alternates});
  for (const tag of [...tags(html,"a"),...tags(html,"link"),...tags(html,"script")]) {
    const href = attr(tag,tag.startsWith("<script")?"src":"href");
    if (!href) continue;
    const target = new URL(href,url);
    if (target.origin !== domain) continue;
    const targetFile = disk(target.href);
    assert(targetFile,`Broken internal URL ${href} from ${rel}`);
    if (target.hash) {
      const targetHtml = readFileSync(targetFile,"utf8");
      assert(targetHtml.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`),`Missing fragment ${href} from ${rel}`);
    }
    internalLinks++;
  }
}
for (const [url,page] of pages) {
  const lang = attr(tags(page.html,"html")[0],"lang");
  assert(page.alternates.some(tag=>attr(tag,"hreflang")===lang && attr(tag,"href")===url),`Missing self hreflang: ${url}`);
  for (const tag of page.alternates) {
    if (attr(tag,"hreflang")==="x-default") continue;
    const target = pages.get(attr(tag,"href"));
    assert(target,`Unpublished language target: ${url}`);
    assert(target.alternates.some(t=>attr(t,"href")===url && attr(t,"hreflang")===lang),`No return hreflang: ${url}`);
  }
}
const sitemap = readFileSync(join(root,"sitemap.xml"),"utf8");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
assert.equal(listed.length,47,"Expected 39 existing plus 8 new sitemap URLs");
assert.equal(new Set(listed).size,listed.length,"Duplicate sitemap URLs");
for (const url of listed) {
  assert(pages.has(url),`Unpublished sitemap URL: ${url}`);
  assert(!pages.get(url).html.includes('content="noindex'),`noindex in sitemap: ${url}`);
}
for (const [url,page] of pages) {
  if (url.endsWith("/gracias")) assert(page.html.includes('content="noindex, follow"'),`Thank-you indexed: ${url}`);
  else assert(listed.includes(url),`Indexable page missing from sitemap: ${url}`);
}
for (const lang of ["es","ca","en"]) {
  const prefix = lang === "es" ? "" : `${lang}/`;
  const html = readFileSync(join(root,prefix,"recurso-periodo-prueba-2026.html"),"utf8");
  assert(html.includes(lang==="en"?"19 November 2026":"19 de novembre de 2026") || (lang==="es" && html.includes("19 de noviembre de 2026")),`Missing November update: ${lang}`);
  assert(!/does not apply through Chapter II|no opera por esa vía|no opera per aquesta via/.test(html),`Obsolete scope: ${lang}`);
}
console.log(`Verified ${htmlFiles.length} HTML files, ${listed.length} sitemap URLs, ${internalLinks} internal links and reciprocal language references.`);
