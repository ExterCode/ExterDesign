#!/usr/bin/env node
/**
 * Verifies the built static guide in guide/dist/ before deployment.
 * Run `npm run build` first, then `npm run check`.
 */

import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const GUIDE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(GUIDE_ROOT, "dist");
const DATA_FILE = path.join(GUIDE_ROOT, ".generated", "site-data.json");
const SITE = "https://design.externa.li";
const FRENCH_ACCENT =
  /[\u00e0\u00e2\u00e4\u00e7\u00e8\u00e9\u00ea\u00eb\u00ee\u00ef\u00f4\u00f6\u00f9\u00fb\u00fc\u00ff\u0153\u00e6]/i;
const LEGACY_HOST = /(?:assets|cdn)\.externa\.li|externa\.li\/design/i;
const errors = [];
const warnings = [];
let checksRun = 0;

function error(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function check(condition, message) {
  checksRun += 1;
  if (!condition) error(message);
  return condition;
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

async function listFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await listFiles(path.join(directory, entry.name), relative)));
    } else {
      files.push(relative);
    }
  }
  return files;
}

function posix(relative) {
  return relative.replaceAll("\\", "/");
}

function routeToFile(route) {
  if (route === "/") return "index.html";
  const clean = route.replace(/^\/+|\/+$/g, "");
  return `${clean}/index.html`;
}

function stripQueryHash(value) {
  return value.split("#")[0].split("?")[0];
}

function fileForInternalHref(href) {
  let clean = stripQueryHash(href);
  try {
    clean = decodeURIComponent(clean);
  } catch {
    return null;
  }
  if (!clean.startsWith("/")) return null;
  if (clean === "/") return "index.html";
  const relative = clean.replace(/^\/+/, "");
  if (clean.endsWith("/")) return `${relative}index.html`;
  return relative;
}

function extractAttr(tag, name) {
  const pattern = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const match = tag.match(pattern);
  return match ? (match[1] ?? match[2] ?? "") : null;
}

function extractTags(html, tagName) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>`, "gi");
  return Array.from(html.matchAll(pattern), (match) => match[0]);
}

function sha384(contents) {
  return `sha384-${createHash("sha384").update(contents).digest("base64")}`;
}

async function main() {
  if (!(await exists(DIST))) {
    console.error("guide/dist is missing. Run `npm run build` in guide/ first.");
    process.exit(1);
  }
  if (!(await exists(DATA_FILE))) {
    console.error("guide/.generated/site-data.json is missing. Run `npm run generate`.");
    process.exit(1);
  }

  const data = JSON.parse(await readFile(DATA_FILE, "utf8"));
  const site = data;
  const themePrefix = `/${site.assetPrefix}`;
  const pages = data.pages;
  const pageRoutes = new Set(pages.map((page) => page.route));
  check(
    site.assetPrefix.startsWith("assets/themes/ascii/v"),
    `assetPrefix must be assets/themes/ascii/v<version> (found ${site.assetPrefix})`,
  );
  check(!(await exists(path.join(DIST, "themes"))), "legacy /themes asset directory must not be emitted");
  check(site.name === "ExterDesign", `site name must be ExterDesign (found ${site.name})`);
  check(
    pages.every((page) => typeof page.summaryEn === "string" && page.summaryEn.trim().length > 0),
    "every page must have an English summary",
  );
  check(
    pages.every((page) => !Object.prototype.hasOwnProperty.call(page, "summaryFr")),
    "French summaries must not be emitted in site data",
  );

  const htmlCache = new Map();
  async function getHtml(relative) {
    if (htmlCache.has(relative)) return htmlCache.get(relative);
    const file = path.join(DIST, relative);
    let text = null;
    if (await exists(file)) text = await readFile(file, "utf8");
    htmlCache.set(relative, text);
    return text;
  }

  /* ---------------------------------------------------------------------- */
  /* Hosting files                                                          */
  /* ---------------------------------------------------------------------- */

  check(
    (await readFile(path.join(DIST, "CNAME"), "utf8").catch(() => "")).trim() ===
      "design.externa.li",
    "dist/CNAME must contain design.externa.li",
  );
  check(await exists(path.join(DIST, ".nojekyll")), "dist/.nojekyll is missing");
  if (await exists(path.join(DIST, ".nojekyll"))) {
    check((await stat(path.join(DIST, ".nojekyll"))).size === 0, "dist/.nojekyll must be empty");
  }
  check(await exists(path.join(DIST, "404.html")), "dist/404.html is missing");
  for (const file of [
    "sitemap.xml",
    "robots.txt",
    "search-index.json",
    "brand/externali-favicon.svg",
    "brand/externali-apple-touch-icon.png",
    "brand/externali-og-ascii.png",
    "styles/externali-guide.css",
    "scripts/externali-guide.js",
    `${site.assetPrefix}/css/externali-ascii.min.css`,
    `${site.assetPrefix}/js/externali-ascii-cursor.min.js`,
    `${site.assetPrefix}/js/externali-ascii-backdrop.min.js`,
    `${site.assetPrefix}/fonts/ascii-mono.woff2`,
  ]) {
    check(await exists(path.join(DIST, file)), `dist/${file} is missing`);
  }

  /* ---------------------------------------------------------------------- */
  /* Asset integrity                                                        */
  /* ---------------------------------------------------------------------- */

  const themeFiles = new Map();
  async function integrityOf(relative) {
    if (!themeFiles.has(relative)) {
      const file = path.join(DIST, relative);
      themeFiles.set(relative, (await exists(file)) ? await readFile(file) : null);
    }
    const contents = themeFiles.get(relative);
    return contents ? sha384(contents) : null;
  }
  const cssHash = await integrityOf(`${site.assetPrefix}/css/externali-ascii.min.css`);
  const cursorHash = await integrityOf(`${site.assetPrefix}/js/externali-ascii-cursor.min.js`);
  const backdropHash = await integrityOf(`${site.assetPrefix}/js/externali-ascii-backdrop.min.js`);
  const fontHash = await integrityOf(`${site.assetPrefix}/fonts/ascii-mono.woff2`);
  check(cssHash === site.sri.css, "theme CSS does not match the CSS SRI in site data");
  check(cursorHash === site.sri.cursor, "cursor JS does not match its SRI");
  check(backdropHash === site.sri.backdrop, "backdrop JS does not match its SRI");
  check(fontHash === site.sri.font, "font does not match its SRI");

  /* ---------------------------------------------------------------------- */
  /* Routes                                                                 */
  /* ---------------------------------------------------------------------- */

  for (const page of pages) {
    const relative = routeToFile(page.route);
    const html = await getHtml(relative);
    if (!check(html !== null, `missing route ${page.route} (${relative})`)) continue;

    const label = page.route;
    const isHome = page.route === "/";

    check(/<html\b[^>]*\blang="en"/.test(html), `${label}: missing lang="en"`);
    check(
      /<html\b[^>]*\bdata-ext-theme="ascii"/.test(html),
      `${label}: missing data-ext-theme="ascii"`,
    );
    check(
      (html.match(/<h1\b/gi) || []).length === 1,
      `${label}: expected exactly one h1`,
    );
    check(/<main\b[^>]*\bid="main"/.test(html) || /<main\b[^>]*\bid='main'/.test(html), `${label}: missing main#main`);
    check(
      /class="ext-skip-link"[^>]*href="#main"/.test(html),
      `${label}: missing skip link to #main`,
    );
    check(
      /<header\b[^>]*class="ext-header ext-guide-header"/.test(html),
      `${label}: missing guide header`,
    );
    check(
      /<footer\b[^>]*class="ext-footer ext-guide-footer"/.test(html),
      `${label}: missing guide footer`,
    );
    check(
      html.includes('<span class="ext-brand__mark">design.externa.li</span>'),
      `${label}: missing design.externa.li header brand`,
    );
    check(html.includes("(c) ExterDesign"), `${label}: missing ExterDesign footer branding`);
    check(!html.includes('lang="fr"'), `${label}: French language markup found`);
    check(!FRENCH_ACCENT.test(html), `${label}: French accented text found`);
    check(!LEGACY_HOST.test(html), `${label}: legacy host or header mention found`);

    const cspTags = extractTags(html, "meta").filter(
      (tag) => extractAttr(tag, "http-equiv")?.toLowerCase() === "content-security-policy",
    );
    if (check(cspTags.length === 1, `${label}: expected exactly one CSP meta tag`)) {
      const content = extractAttr(cspTags[0], "content");
      check(content === site.csp, `${label}: CSP meta does not match the target policy`);
      check(content?.includes("script-src 'self'"), `${label}: CSP script-src must be 'self'`);
      check(!content?.includes("cdn.externa.li"), `${label}: cdn.externa.li must not be in CSP`);
      check(!content?.includes("assets.externa.li"), `${label}: assets.externa.li must not be in CSP`);
      check(!content?.includes("unsafe-eval"), `${label}: CSP must not use unsafe-eval`);
    }
    check(!/http-equiv="refresh"/i.test(html), `${label}: no meta refresh allowed`);

    /* Scripts and stylesheets */
    const scriptTags = Array.from(
      html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi),
      (match) => ({ attrs: match[1], body: match[2], tag: `<script ${match[1]}>` }),
    );
    for (const script of scriptTags) {
      const src = extractAttr(script.tag, "src");
      check(Boolean(src), `${label}: inline script without src is forbidden`);
      check(script.body.trim() === "", `${label}: script body must be empty`);
      if (src) {
        check(src.startsWith("/"), `${label}: script must be self-hosted (${src})`);
        const relative = fileForInternalHref(src);
        if (relative) {
          check(
            (await exists(path.join(DIST, relative))),
            `${label}: script target missing (${src})`,
          );
        }
      }
    }

    const linkTags = extractTags(html, "link");
    const stylesheets = linkTags.filter((tag) => extractAttr(tag, "rel") === "stylesheet");
    const themeCss = stylesheets.find((tag) =>
      (extractAttr(tag, "href") || "").endsWith("/css/externali-ascii.min.css"),
    );
    if (check(Boolean(themeCss), `${label}: missing theme stylesheet`)) {
      check(
        extractAttr(themeCss, "href") === `${themePrefix}/css/externali-ascii.min.css`,
        `${label}: theme stylesheet path must be versioned`,
      );
      check(
        extractAttr(themeCss, "integrity") === site.sri.css,
        `${label}: theme stylesheet missing valid integrity hash`,
      );
    }
    const guideCss = stylesheets.find(
      (tag) => extractAttr(tag, "href") === "/styles/externali-guide.css",
    );
    check(Boolean(guideCss), `${label}: missing guide stylesheet`);
    for (const tag of stylesheets) {
      const href = extractAttr(tag, "href") || "";
      check(href.startsWith("/"), `${label}: stylesheet must be self-hosted (${href})`);
    }

    const fontPreload = linkTags.find((tag) => extractAttr(tag, "rel") === "preload" && extractAttr(tag, "as") === "font");
    check(
      Boolean(fontPreload) &&
        extractAttr(fontPreload, "href") === `${themePrefix}/fonts/ascii-mono.woff2`,
      `${label}: missing versioned font preload`,
    );

    const cursorScript = scriptTags.find((script) =>
      (extractAttr(script.tag, "src") || "").includes("externali-ascii-cursor.min.js"),
    );
    if (check(Boolean(cursorScript), `${label}: missing cursor module`)) {
      check(
        extractAttr(cursorScript.tag, "src") === `${themePrefix}/js/externali-ascii-cursor.min.js`,
        `${label}: cursor module must be versioned`,
      );
      check(
        extractAttr(cursorScript.tag, "integrity") === site.sri.cursor,
        `${label}: cursor module missing valid integrity hash`,
      );
    }
    const guideScript = scriptTags.find(
      (script) => extractAttr(script.tag, "src") === "/scripts/externali-guide.js",
    );
    check(Boolean(guideScript), `${label}: missing guide script`);

    const backdropScript = scriptTags.find((script) =>
      (extractAttr(script.tag, "src") || "").includes("externali-ascii-backdrop.min.js"),
    );
    if (isHome) {
      if (check(Boolean(backdropScript), `${label}: home page must load the backdrop module`)) {
        check(
          extractAttr(backdropScript.tag, "integrity") === site.sri.backdrop,
          `${label}: backdrop module missing valid integrity hash`,
        );
      }
      check(/data-ext-backdrop="ambient"/.test(html), `${label}: home must include the ambient backdrop`);
    } else {
      check(!backdropScript, `${label}: backdrop module must load only on the home page`);
      check(!/data-ext-backdrop="ambient"/.test(html), `${label}: ambient backdrop is home-only`);
    }

    /* Metadata */
    const titleMatch = html.match(/<title>([^<]*)<\/title>/);
    const title = titleMatch ? titleMatch[1].trim() : "";
    check(title.length > 0 && title.includes("ExterDesign"), `${label}: missing or invalid title`);
    const description = extractAttr(
      extractTags(html, "meta").find((tag) => extractAttr(tag, "name") === "description") || "",
      "content",
    );
    check(Boolean(description && description.length >= 20), `${label}: missing meta description`);
    check(description === page.description, `${label}: meta description does not match site data`);

    const canonical = linkTags.find((tag) => extractAttr(tag, "rel") === "canonical");
    const canonicalHref = canonical ? extractAttr(canonical, "href") : null;
    check(
      canonicalHref === `${SITE}${page.route}`,
      `${label}: canonical must be ${SITE}${page.route} (found ${canonicalHref})`,
    );
    check(canonicalHref?.endsWith("/") === true, `${label}: canonical must end with a slash`);

    const robots = extractAttr(
      extractTags(html, "meta").find((tag) => extractAttr(tag, "name") === "robots") || "",
      "content",
    );
    if (page.noindex) {
      check(robots === "noindex", `${label}: expected noindex robots meta`);
    } else {
      check(robots !== "noindex", `${label}: unexpected noindex on indexable page`);
    }

    const ogUrl = extractAttr(
      extractTags(html, "meta").find((tag) => extractAttr(tag, "property") === "og:url") || "",
      "content",
    );
    check(ogUrl === `${SITE}${page.route}`, `${label}: og:url must match canonical`);
    const ogImage = extractAttr(
      extractTags(html, "meta").find((tag) => extractAttr(tag, "property") === "og:image") || "",
      "content",
    );
    check(
      ogImage === `${SITE}${site.brand.ogImage}`,
      `${label}: og:image must be the local OG image`,
    );
    check(
      Boolean(
        extractAttr(
          extractTags(html, "meta").find((tag) => extractAttr(tag, "property") === "og:title") || "",
          "content",
        ),
      ),
      `${label}: missing og:title`,
    );
    check(
      Boolean(
        extractAttr(
          extractTags(html, "meta").find((tag) => extractAttr(tag, "name") === "twitter:card") || "",
          "content",
        ),
      ),
      `${label}: missing twitter:card`,
    );

    /* Live example */
    if (page.example) {
      const iframes = extractTags(html, "iframe");
      const frame = iframes.find((tag) => extractAttr(tag, "src") === page.example.url);
      if (check(Boolean(frame), `${label}: missing live example iframe for ${page.example.url}`)) {
        check(Boolean(extractAttr(frame, "title")?.trim()), `${label}: iframe missing title`);
        check(extractAttr(frame, "loading") === "lazy", `${label}: iframe should be lazy-loaded`);
      }
      check(
        html.includes(page.example.sourceUrl),
        `${label}: missing link to example source ${page.example.sourceUrl}`,
      );
    }

    /* Token swatches and tables */
    const classNames = Array.from(html.matchAll(/\bclass="([^"]*)"/g), (match) => match[1]);
    check(
      !/\bexterna-[a-z0-9_-]+/i.test(classNames.join(" ")),
      `${label}: externa- prefix found in class names`,
    );
    check(!/\b(?:Lorem ipsum|TODO)\b/i.test(html), `${label}: placeholder text found`);
  }

  /* 404 page */
  const notFoundHtml = await getHtml("404.html");
  if (check(notFoundHtml !== null, "404.html is missing")) {
    check(/<html\b[^>]*\blang="en"/.test(notFoundHtml), "404: missing lang");
    check((notFoundHtml.match(/<h1\b/gi) || []).length === 1, "404: expected one h1");
    check(notFoundHtml.includes("404 / NOT FOUND"), "404: missing 404 / NOT FOUND heading");
    check(notFoundHtml.includes("<title>404 — ExterDesign</title>"), "404: title must use ExterDesign");
    check(notFoundHtml.includes("EXTERDESIGN / ERROR"), "404: eyebrow must use ExterDesign");
    check(notFoundHtml.includes('<span class="ext-brand__mark">design.externa.li</span>'), "404: missing design.externa.li brand");
    check(!notFoundHtml.includes('lang="fr"'), "404: French language markup found");
    check(!FRENCH_ACCENT.test(notFoundHtml), "404: French accented text found");
    check(!LEGACY_HOST.test(notFoundHtml), "404: legacy host or header mention found");
    check(
      /<meta\b[^>]*name="robots"[^>]*content="noindex"/.test(notFoundHtml),
      "404: missing noindex robots meta",
    );
    check(!/<link\b[^>]*rel="canonical"/.test(notFoundHtml), "404: must not declare a canonical URL");
    check(!/http-equiv="refresh"/i.test(notFoundHtml), "404: auto-redirect is forbidden");
    check(
      /<a\b[^>]*class="ext-button ext-button--primary"[^>]*href="\/"/.test(notFoundHtml),
      "404: missing home link",
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Examples                                                               */
  /* ---------------------------------------------------------------------- */

  const examplePages = pages.filter((page) => page.example);
  let checkedExamples = 0;
  for (const page of examplePages) {
    const relative = routeToFile(page.example.url);
    const html = await getHtml(relative);
    if (!check(html !== null, `example ${page.example.url} is missing`)) continue;
    checkedExamples += 1;
    check(/<html\b[^>]*\bdata-ext-theme="ascii"/.test(html), `${page.example.url}: missing theme attribute`);
    check(
      /<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*content="/.test(html),
      `${page.example.url}: missing CSP meta`,
    );
    check(
      extractTags(html, "meta").some(
        (tag) =>
          extractAttr(tag, "http-equiv")?.toLowerCase() === "content-security-policy" &&
          extractAttr(tag, "content") === site.csp,
      ),
      `${page.example.url}: example CSP does not match target policy`,
    );
    const exampleStylesheets = extractTags(html, "link").filter(
      (tag) => extractAttr(tag, "rel") === "stylesheet",
    );
    check(
      exampleStylesheets.some(
        (tag) =>
          extractAttr(tag, "href") === `${themePrefix}/css/externali-ascii.min.css` &&
          extractAttr(tag, "integrity") === site.sri.css,
      ),
      `${page.example.url}: missing versioned theme CSS with SRI`,
    );
    check(
      html.includes("/examples/assets/example.css"),
      `${page.example.url}: missing example stylesheet`,
    );
    check(
      !html.includes("externali-guide.js") && !html.includes("ext-guide-"),
      `${page.example.url}: example must not load guide layout code`,
    );
    const scripts = Array.from(
      html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi),
      (match) => ({ attrs: match[1], body: match[2], tag: `<script ${match[1]}>` }),
    );
    for (const script of scripts) {
      const src = extractAttr(script.tag, "src");
      check(Boolean(src), `${page.example.url}: inline script forbidden`);
      check(script.body.trim() === "", `${page.example.url}: script body must be empty`);
      if (src) {
        check(src.startsWith("/"), `${page.example.url}: example scripts must be local`);
        const file = fileForInternalHref(src);
        if (file) {
          check(
            await exists(path.join(DIST, file)),
            `${page.example.url}: missing script ${src}`,
          );
        }
      }
    }
    check(
      (html.match(/<h1\b/gi) || []).length === 1,
      `${page.example.url}: expected exactly one h1`,
    );
    check(!html.includes('lang="fr"'), `${page.example.url}: French language markup found`);
    check(!FRENCH_ACCENT.test(html), `${page.example.url}: French accented text found`);
    check(!LEGACY_HOST.test(html), `${page.example.url}: legacy host or header mention found`);
  }
  for (const asset of ["examples/assets/example.css", "examples/assets/example.js"]) {
    check(await exists(path.join(DIST, asset)), `dist/${asset} is missing`);
  }

  /* ---------------------------------------------------------------------- */
  /* Internal links, fragments, external rels                               */
  /* ---------------------------------------------------------------------- */

  const guideHtmlFiles = [
    ...new Set([...pages.map((page) => routeToFile(page.route)), "404.html"]),
  ];
  let internalLinks = 0;
  let externalLinks = 0;
  for (const relative of guideHtmlFiles) {
    const html = await readFile(path.join(DIST, relative), "utf8");
    const anchors = extractTags(html, "a");
    for (const anchor of anchors) {
      const href = extractAttr(anchor, "href");
      if (!href) {
        check(false, `${relative}: anchor without href`);
        continue;
      }
      if (href.startsWith("http://") || href.startsWith("https://")) {
        externalLinks += 1;
        if (!/\brel="[^"]*noreferrer/.test(anchor) && !/\brel="[^"]*noopener/.test(anchor)) {
          error(`${relative}: external link without rel="noreferrer": ${href}`);
        }
        continue;
      }
      if (href.startsWith("mailto:") || href.startsWith("tel:")) continue;
      if (href.startsWith("javascript:")) {
        error(`${relative}: javascript: URL is forbidden`);
        continue;
      }
      if (href.startsWith("#")) {
        const id = href.slice(1);
        if (id) check(html.includes(`id="${id}"`), `${relative}: missing fragment target ${href}`);
        continue;
      }
      if (!href.startsWith("/")) {
        error(`${relative}: unexpected relative link ${href}`);
        continue;
      }
      internalLinks += 1;
      const target = fileForInternalHref(href);
      if (!target) continue;
      const targetFile = path.join(DIST, target);
      const targetExists = (await exists(targetFile)) || (await exists(path.join(DIST, `${target}/index.html`)));
      check(Boolean(targetExists), `${relative}: broken internal link ${href}`);
      if (href.includes("#") && target.endsWith(".html")) {
        const fragment = href.split("#")[1];
        if (fragment && targetExists) {
          const targetHtml = await getHtml(posix(target));
          if (targetHtml) {
            let decoded = fragment;
            try {
              decoded = decodeURIComponent(fragment);
            } catch {
              /* keep raw */
            }
            check(targetHtml.includes(`id="${decoded}"`), `${relative}: missing anchor ${href}`);
          }
        }
      }
    }

    for (const tagName of ["link", "script", "img", "iframe"]) {
      const tags =
        tagName === "link"
          ? extractTags(html, "link")
          : tagName === "script"
            ? Array.from(html.matchAll(/<script\b[^>]*>/gi), (match) => match[0])
            : extractTags(html, tagName);
      for (const tag of tags) {
        const value = extractAttr(tag, tagName === "link" ? "href" : "src");
        if (!value || !value.startsWith("/")) continue;
        const target = fileForInternalHref(value);
        if (target) {
          check(
            await exists(path.join(DIST, target)),
            `${relative}: missing asset ${value}`,
          );
        }
      }
    }
  }

  /* SRI attributes anywhere in guide pages */
  for (const page of pages) {
    const html = await getHtml(routeToFile(page.route));
    if (!html) continue;
    for (const tag of [...extractTags(html, "link"), ...extractTags(html, "script")]) {
      const integrity = extractAttr(tag, "integrity");
      if (!integrity) continue;
      const src = extractAttr(tag, "href") || extractAttr(tag, "src") || "";
      const relative = src.replace(/^\//, "");
      const contents = await readFile(path.join(DIST, relative)).catch(() => null);
      if (contents) {
        check(
          sha384(contents) === integrity,
          `${page.route}: integrity mismatch for ${src}`,
        );
      }
    }
  }

  /* Theme stylesheet font references */
  const themeCssText = await readFile(
    path.join(DIST, `${site.assetPrefix}/css/externali-ascii.min.css`),
    "utf8",
  );
  check(!/https?:\/\//.test(themeCssText), "theme CSS must not reference remote URLs");
  check(
    themeCssText.includes("ascii-mono.woff2"),
    "theme CSS must reference the local Ascii Mono font",
  );

  /* ---------------------------------------------------------------------- */
  /* Search, sitemap, robots                                                */
  /* ---------------------------------------------------------------------- */

  const searchIndex = JSON.parse(await readFile(path.join(DIST, "search-index.json"), "utf8"));
  check(Array.isArray(searchIndex) && searchIndex.length > 0, "search-index.json must be a non-empty array");
  if (Array.isArray(searchIndex)) {
    const searchText = JSON.stringify(searchIndex);
    check(!FRENCH_ACCENT.test(searchText), "search-index.json contains French accented text");
    check(!LEGACY_HOST.test(searchText), "search-index.json contains legacy host or header mention");
    for (const item of searchIndex) {
      check(Boolean(item.title && item.url && item.section), "search entry missing title/url/section");
      check(Boolean(item.summary && item.summary.trim()), `search entry missing English summary: ${item.url}`);
      check(Boolean(await exists(path.join(DIST, routeToFile(item.url)))), `search index links to missing route ${item.url}`);
    }
    check(searchIndex.length === pages.length - 1, `search index should cover ${pages.length - 1} pages`);
  }

  const homeHtml = await getHtml("index.html");
  if (check(homeHtml !== null, "index.html is missing")) {
    check(homeHtml.includes("<title>ExterDesign — design system</title>"), "home: title must use ExterDesign");
    check(homeHtml.includes("EXTERDESIGN / DESIGN SYSTEM"), "home: eyebrow must use ExterDesign");
    check(homeHtml.includes(">ExterDesign — design system</span>"), "home: accessible wordmark name must use ExterDesign");
    check(homeHtml.includes(">design.externa.li</span>"), "home: header brand must be design.externa.li");
    check(homeHtml.includes("(c) ExterDesign"), "home: footer must use ExterDesign");
    check(
      homeHtml.includes("https://design.externa.li/assets/themes/ascii/v1.0.0/css/externali-ascii.min.css"),
      "home: quick start must use design.externa.li/assets/themes URL",
    );
    check(!FRENCH_ACCENT.test(homeHtml), "home: French accented text found");
    check(!LEGACY_HOST.test(homeHtml), "home: legacy host or header mention found");
  }

  const sourceRoot = path.join(DIST, "source");
  const sourceFiles = (await exists(sourceRoot)) ? await listFiles(sourceRoot) : [];
  check(sourceFiles.length > 0, "dist/source is empty");
  for (const relative of sourceFiles) {
    if (!/\.(md|html|js|css|json|txt)$/i.test(relative)) continue;
    const text = await readFile(path.join(sourceRoot, relative), "utf8");
    check(!FRENCH_ACCENT.test(text), `source/${relative}: French accented text found`);
    check(!/\*\*FR\b/.test(text), `source/${relative}: French summary block found`);
    check(!LEGACY_HOST.test(text), `source/${relative}: legacy host or header mention found`);
    if (relative.endsWith(".md")) {
      check(!/^summary_fr\s*:/m.test(text), `source/${relative}: summary_fr frontmatter found`);
    }
  }

  const allDistFiles = await listFiles(DIST);
  for (const relative of allDistFiles) {
    if (!/\.(html|json|md|txt|xml|js|css|svg)$/i.test(relative)) continue;
    const text = await readFile(path.join(DIST, relative), "utf8");
    check(!FRENCH_ACCENT.test(text), `dist/${relative}: French accented text found`);
    check(!LEGACY_HOST.test(text), `dist/${relative}: legacy host or header mention found`);
  }

  const sitemap = await readFile(path.join(DIST, "sitemap.xml"), "utf8");
  for (const page of pages) {
    if (page.noindex) {
      check(!sitemap.includes(`<loc>${SITE}${page.route}</loc>`), `noindex page must not be in sitemap: ${page.route}`);
    } else {
      check(sitemap.includes(`<loc>${SITE}${page.route}</loc>`), `sitemap missing ${page.route}`);
    }
  }
  check(!sitemap.includes("404"), "sitemap must not include 404");
  const robotsTxt = await readFile(path.join(DIST, "robots.txt"), "utf8");
  check(robotsTxt.includes(`Sitemap: ${SITE}/sitemap.xml`), "robots.txt missing sitemap URL");

  /* ---------------------------------------------------------------------- */
  /* Performance budgets and prefixes                                       */
  /* ---------------------------------------------------------------------- */

  const guideCssBytes = (await stat(path.join(DIST, "styles/externali-guide.css"))).size;
  check(guideCssBytes < 60 * 1024, `guide CSS is ${guideCssBytes} bytes (budget 60 KB)`);
  const guideJs = await readFile(path.join(DIST, "scripts/externali-guide.js"));
  const guideJsGzip = gzipSync(guideJs, { level: 9 }).length;
  check(guideJsGzip < 20 * 1024, `guide JS is ${guideJsGzip} bytes gzip (budget 20 KB)`);

  for (const relative of [
    "styles/externali-guide.css",
    "scripts/externali-guide.js",
  ]) {
    const text = await readFile(path.join(DIST, relative), "utf8");
    check(!/\bexterna-[a-z0-9_-]+/i.test(text), `${relative}: externa- prefix found`);
  }

  /* ---------------------------------------------------------------------- */
  /* Report                                                                 */
  /* ---------------------------------------------------------------------- */

  if (warnings.length) {
    console.log(`warnings: ${warnings.length}`);
    for (const message of warnings) console.log(`  ! ${message}`);
  }
  if (errors.length) {
    console.log(`errors: ${errors.length}`);
    for (const message of errors) console.log(`  x ${message}`);
    process.exit(1);
  }
  console.log(
    `ok: ${pages.length} pages, ${checkedExamples} examples, ${internalLinks} internal links, ${externalLinks} external links, ${guideHtmlFiles.length} HTML pages, ${checksRun} checks`,
  );
  console.log(
    `budgets: guide CSS ${(guideCssBytes / 1024).toFixed(1)} KB / 60 KB, guide JS ${(guideJsGzip / 1024).toFixed(1)} KB gzip / 20 KB`,
  );
}

main().catch((cause) => {
  console.error(cause);
  process.exit(1);
});
