import {
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import MarkdownIt from "markdown-it";

const GUIDE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(GUIDE_ROOT, "..");
const GENERATED = path.join(GUIDE_ROOT, ".generated");
const GENERATED_PUBLIC = path.join(GENERATED, "public");

const SITE = "https://design.externa.li";
const SITE_NAME = "ExterDesign";
const REPO_URL = "https://github.com/ExterCode/ExterDesign";
const VERSION = (await readFile(path.join(ROOT, "VERSION"), "utf8")).trim();
const DESIGN_SYSTEM_VERSION = (await readFile(path.join(GUIDE_ROOT, "DESIGN_SYSTEM_VERSION"), "utf8")).trim();
if (DESIGN_SYSTEM_VERSION !== VERSION) {
  throw new Error(
    `guide/DESIGN_SYSTEM_VERSION (${DESIGN_SYSTEM_VERSION}) does not match VERSION (${VERSION})`,
  );
}
const ASSET_PREFIX = `assets/themes/ascii/v${VERSION}`;

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

const SECTION_LABELS = {
  overview: "Overview",
  foundations: "Foundations",
  components: "Components",
  patterns: "Patterns",
  resources: "Resources",
  rules: "Rules",
  content: "Content",
};

const FOUNDATION_ORDER = [
  "principles",
  "brand-and-voice",
  "color",
  "typography",
  "spacing-layout",
  "borders-surfaces",
  "ascii-glyphs",
  "motion",
  "accessibility",
];

const COMPONENT_CATEGORIES = [
  {
    id: "shell",
    title: "Shell",
    glyph: "[#]",
    ids: ["app-shell", "wordmark", "footer"],
  },
  {
    id: "actions",
    title: "Actions",
    glyph: "[>]",
    ids: ["button", "link"],
  },
  {
    id: "forms",
    title: "Forms",
    glyph: "[=]",
    ids: ["form-field", "input", "select", "checkbox-radio", "dropzone"],
  },
  {
    id: "data",
    title: "Data",
    glyph: "[::]",
    ids: ["table", "card", "badge", "progress", "file-preview"],
  },
  {
    id: "feedback",
    title: "Feedback",
    glyph: "[!]",
    ids: ["alert", "modal", "toast", "empty-state"],
  },
  {
    id: "navigation",
    title: "Navigation",
    glyph: "[<]",
    ids: ["navigation", "tabs", "breadcrumb", "pagination"],
  },
];

const COMPONENT_ORDER = COMPONENT_CATEGORIES.flatMap((category) => category.ids);
const PATTERN_ORDER = ["upload", "file-view", "gallery", "auth", "admin", "error-pages"];
const RULE_ORDER = ["must", "forbidden", "review-checklist"];
const CONTENT_ORDER = ["voice", "microcopy", "errors", "formats"];
const RESOURCE_SOURCES = [
  { source: "implementation/cdn.md", route: "/resources/cdn/", slug: "cdn" },
  { source: "implementation/csp.md", route: "/resources/csp/", slug: "csp" },
  {
    source: "implementation/deployment.md",
    route: "/resources/deployment/",
    slug: "deployment",
  },
  {
    source: "implementation/integration-share.md",
    route: "/resources/integration-share/",
    slug: "integration-share",
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function stripHtml(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function markdownToText(markdown) {
  return decodeEntities(
    String(markdown)
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^\s*>\s?/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/^\s*\d+\.\s+/gm, "")
      .replace(/[*_~]/g, "")
      .replace(/\s+/g, " "),
  ).trim();
}

function slugify(text) {
  return (
    String(text)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/['\u2019]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

function createSlugger() {
  const seen = new Map();
  return (text) => {
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

function normalizeNewlines(text) {
  return text.replace(/\r\n?/g, "\n");
}

function parseFrontmatter(raw) {
  const text = normalizeNewlines(raw);
  const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { data: {}, body: text };
  const data = {};
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!field) continue;
    const [, key, rawValue] = field;
    let value = rawValue.trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, "");
      data[key] = value;
    }
  }
  return { data, body: text.slice(match[0].length) };
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

async function copyFileToPublic(relativeSource, relativeTarget = relativeSource) {
  const from = path.join(ROOT, relativeSource);
  const to = path.join(GENERATED_PUBLIC, relativeTarget);
  await mkdir(path.dirname(to), { recursive: true });
  await cp(from, to, { recursive: true, force: true });
}

function englishOnlySource(raw) {
  const normalized = normalizeNewlines(raw);
  let frontmatter = "";
  let body = normalized;
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?/);
  if (match) {
    const kept = match[1]
      .split("\n")
      .filter((line) => !/^summary_fr\s*:/.test(line))
      .join("\n");
    frontmatter = `---\n${kept}\n---\n`;
    body = normalized.slice(match[0].length);
  }
  const lines = body.split("\n");
  const headingIndex = lines.findIndex((line) => /^#\s+/.test(line));
  if (headingIndex !== -1) {
    let index = headingIndex + 1;
    while (index < lines.length && !lines[index].trim()) index += 1;
    if (index < lines.length && /^>\s*\*\*FR\b/.test(lines[index])) {
      let end = index;
      while (end < lines.length && /^>/.test(lines[end])) end += 1;
      while (end < lines.length && !lines[end].trim()) end += 1;
      lines.splice(headingIndex + 1, end - (headingIndex + 1));
    }
  }
  return `${frontmatter}${lines.join("\n")}`;
}

async function copyEnglishSource(relativeSource, relativeTarget) {
  const raw = await readFile(path.join(ROOT, relativeSource), "utf8");
  const to = path.join(GENERATED_PUBLIC, relativeTarget);
  await mkdir(path.dirname(to), { recursive: true });
  await writeFile(to, englishOnlySource(raw), "utf8");
}

function englishManifest(raw) {
  const manifest = JSON.parse(raw);
  if (Array.isArray(manifest.docs)) {
    manifest.docs = manifest.docs.map((doc) => {
      const copy = { ...doc };
      delete copy.summary_fr;
      return copy;
    });
  }
  return manifest;
}

async function copyEnglishManifest(relativeSource, relativeTarget) {
  const raw = await readFile(path.join(ROOT, relativeSource), "utf8");
  const manifest = englishManifest(raw);
  const to = path.join(GENERATED_PUBLIC, relativeTarget);
  await mkdir(path.dirname(to), { recursive: true });
  await writeFile(to, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

function codeBlockHtml(code, lang = "text") {
  const cleanLang = String(lang).replace(/[^a-z0-9+#-]/gi, "").toLowerCase() || "text";
  return `<div class="ext-guide-code" data-ext-guide-code>
<div class="ext-guide-code__bar"><span class="ext-guide-code__lang">${escapeHtml(lang || "text")}</span><button class="ext-button ext-button--ghost ext-guide-copy" type="button" data-ext-guide-copy disabled>[ copy ]</button></div>
<pre class="ext-guide-code__pre" tabindex="0"><code class="language-${cleanLang}">${escapeHtml(String(code).replace(/\n+$/, ""))}</code></pre>
</div>`;
}

function stripInlineCode(value) {
  return String(value || "").replace(/`([^`]+)`/g, "$1");
}

function headingHtml(level, id, text) {
  const tag = `h${level}`;
  return `<${tag} id="${id}">${md.renderInline(String(text))}<a class="ext-guide-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a></${tag}>`;
}

// ---------------------------------------------------------------------------
// Load design-system data
// ---------------------------------------------------------------------------

const tokensRaw = JSON.parse(await readFile(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
const TOKENS = tokensRaw.tokens || {};
const manifest = JSON.parse(await readFile(path.join(ROOT, "manifest.json"), "utf8"));
const integrityFor = (relative) => {
  const value = manifest.integrity?.[`${ASSET_PREFIX}/${relative}`];
  if (!value) throw new Error(`Missing SRI hash for ${ASSET_PREFIX}/${relative}; run root npm run build first.`);
  return value;
};
const SRI = {
  css: integrityFor("css/externali-ascii.min.css"),
  cursor: integrityFor("js/externali-ascii-cursor.min.js"),
  backdrop: integrityFor("js/externali-ascii-backdrop.min.js"),
  font: integrityFor("fonts/ascii-mono.woff2"),
};

const BRAND_GLYPHS = {
  E: ["#####", "#    ", "#    ", "#### ", "#    ", "#    ", "#####"],
  x: ["     ", "#   #", " # # ", "  #  ", " # # ", "#   #", "     "],
  t: [" #   ", " #   ", "#####", " #   ", " #   ", " #  #", "  ## "],
  e: ["     ", " ### ", "#   #", "#####", "#    ", " ### ", "     "],
  r: ["     ", "# ## ", "##  #", "#    ", "#    ", "#    ", "     "],
  D: ["#### ", "#   #", "#   #", "#   #", "#   #", "#   #", "#### "],
  s: ["     ", " ####", "#    ", " ### ", "    #", "#### ", "     "],
  i: ["  #  ", "     ", "  #  ", "  #  ", "  #  ", "  #  ", "  #  "],
  g: ["     ", " ####", "#   #", "#   #", " ####", "    #", " ### "],
  n: ["     ", "# ## ", "##  #", "#   #", "#   #", "#   #", "#   #"],
};
function renderAsciiWordmark(text) {
  const glyphs = [...text].map((char) => {
    const glyph = BRAND_GLYPHS[char];
    if (!glyph) throw new Error(`Missing ASCII glyph for ${char}`);
    return glyph;
  });
  return Array.from({ length: 7 }, (_, row) =>
    glyphs
      .map((glyph) => glyph[row])
      .join(" ")
      .replace(/\s+$/, ""),
  ).join("\n");
}
const wideWordmark = renderAsciiWordmark("ExterDesign");
const stackedWordmark = `${renderAsciiWordmark("Exter")}\n\n${renderAsciiWordmark("Design")}`;
const wordmarkMetrics = {
  wideCols: Math.max(...wideWordmark.split("\n").map((line) => line.length)),
  wideRows: wideWordmark.split("\n").length,
  stackedCols: Math.max(...stackedWordmark.split("\n").map((line) => line.length)),
  stackedRows: stackedWordmark.split("\n").length,
};

// ---------------------------------------------------------------------------
// Discover canonical documents
// ---------------------------------------------------------------------------

const docs = new Map();
const allPages = [];

async function markdownFiles(directory) {
  const entries = await readdir(path.join(ROOT, directory), { withFileTypes: true });
  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".md") &&
        !entry.name.startsWith("_"),
    )
    .map((entry) => `${directory}/${entry.name}`)
    .sort();
}

function orderBy(files, order) {
  const map = new Map(files.map((file) => [path.basename(file, ".md"), file]));
  const ordered = [];
  for (const id of order) {
    if (!map.has(id)) throw new Error(`Missing ordered document: ${id}`);
    ordered.push(map.get(id));
    map.delete(id);
  }
  for (const rest of [...map.values()].sort()) ordered.push(rest);
  return ordered;
}

function registerRawDoc(spec, rawText) {
  const { data, body } = parseFrontmatter(rawText);
  const source = spec.source;
  const slug = spec.slug || path.basename(source, ".md");
  const title = spec.title || data.title || slug;
  const page = {
    route: spec.route,
    routeKey: spec.route.replace(/^\/|\/$/g, ""),
    kind: spec.kind,
    sectionKey: spec.sectionKey,
    sectionTitle: SECTION_LABELS[spec.sectionKey],
    slug,
    source,
    id: data.id || spec.id || `${spec.kind}/${slug}`,
    title,
    navTitle: spec.navTitle || title,
    status: data.status || "stable",
    version: data.version || VERSION,
    summaryEn: stripInlineCode(spec.summaryEn || data.summary_en || ""),
    description: "",
    eyebrow: spec.eyebrow || `${SECTION_LABELS[spec.sectionKey].toUpperCase()} / ${title.toUpperCase()}`,
    rawBody: body,
    rawFrontmatter: data,
    tokens: Array.isArray(data.tokens) ? data.tokens : [],
    examples: Array.isArray(data.examples) ? data.examples : [],
    noindex: false,
  };
  docs.set(source, page);
  return page;
}

const loadedDocs = [];

function addDocs(sectionKey, kind, directory, order) {
  return (async () => {
    const files = orderBy(await markdownFiles(directory), order);
    for (const source of files) {
      const raw = await readFile(path.join(ROOT, source), "utf8");
      const routeBase = sectionKey === "content" ? "/content" : `/${sectionKey}`;
      const page = registerRawDoc(
        {
          source,
          kind,
          sectionKey,
          route: `${routeBase}/${path.basename(source, ".md")}/`,
        },
        raw,
      );
      loadedDocs.push(page);
    }
  })();
}

await addDocs("foundations", "foundation", "foundations", FOUNDATION_ORDER);
await addDocs("components", "component", "components", COMPONENT_ORDER);
await addDocs("patterns", "pattern", "patterns", PATTERN_ORDER);
await addDocs("rules", "rule", "rules", RULE_ORDER);
await addDocs("content", "content", "content", CONTENT_ORDER);

for (const resource of RESOURCE_SOURCES) {
  const raw = await readFile(path.join(ROOT, resource.source), "utf8");
  loadedDocs.push(
    registerRawDoc(
      {
        ...resource,
        kind: "resource",
        sectionKey: "resources",
        eyebrow: `RESOURCES / ${resource.slug.replaceAll("-", " ").toUpperCase()}`,
      },
      raw,
    ),
  );
}

const changelogRaw = await readFile(path.join(ROOT, "CHANGELOG.md"), "utf8");
loadedDocs.push(
  registerRawDoc(
    {
      source: "CHANGELOG.md",
      kind: "changelog",
      sectionKey: "resources",
      route: "/resources/changelog/",
      slug: "changelog",
      title: "Changelog",
      eyebrow: "RESOURCES / CHANGELOG",
      summaryEn: "Release history for the externali ascii design system.",
    },
    changelogRaw,
  ),
);

// Rule id map for links to definitions in rules/must.md and rules/forbidden.md.
const ruleMap = new Map();
for (const page of loadedDocs) {
  if (page.kind !== "rule") continue;
  for (const match of page.rawBody.matchAll(/^\s*-\s+\*\*([MR]-[A-Z]+-\d{3})\*\*/gm)) {
    ruleMap.set(match[1], {
      url: `${page.route}#${slugify(match[1])}`,
      route: page.route,
      source: page.source,
    });
  }
}

// ---------------------------------------------------------------------------
// Markdown rendering
// ---------------------------------------------------------------------------

const md = new MarkdownIt({ html: false, linkify: false, typographer: false, breaks: false });

function resolveLink(href, source, kind) {
  const value = String(href || "").trim();
  if (!value) return { url: value, external: false };
  if (/^(?:https?:)?\/\//i.test(value) || /^(?:mailto|tel):/i.test(value) || value.startsWith("#") || value.startsWith("/")) {
    return { url: value, external: /^https?:\/\//i.test(value) };
  }
  const [rawPath, hash = ""] = value.split("#");
  const [pathname] = rawPath.split("?");
  const resolved = path.resolve(ROOT, path.posix.dirname(source), pathname);
  const relative = path.relative(ROOT, resolved).split(path.sep).join("/");
  const suffix = hash ? `#${hash}` : "";

  if (docs.has(relative)) return { url: `${docs.get(relative).route}${suffix}`, external: false };
  if (relative.startsWith("code/examples/") && relative.endsWith(".html")) {
    const id = path.basename(relative, ".html");
    return { url: (id === "index" ? "/" : `/examples/${id}/`) + suffix, external: false };
  }
  if (relative.startsWith("assets/brand/")) {
    return { url: `/brand/${relative.slice("assets/brand/".length)}${suffix}`, external: false };
  }
  if (kind === "image" && relative.startsWith("code/examples/assets/")) {
    return { url: `/examples/assets/${relative.slice("code/examples/assets/".length)}`, external: false };
  }
  return { url: `/source/${relative}${suffix}`, external: false };
}

md.renderer.rules.heading_open = (tokens, index, options, env) => {
  const token = tokens[index];
  const level = Number(token.tag.slice(1));
  const inline = tokens[index + 1];
  const text = markdownToText(inline?.content || "");
  const id = env.slugs(text);
  token.attrSet("id", id);
  env.headingStack.push({ level, id });
  if (level === 2 || level === 3) env.toc.push({ level, text, id });
  return md.renderer.renderToken(tokens, index, options);
};

md.renderer.rules.heading_close = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const header = env.headingStack.pop();
  const level = Number(token.tag.slice(1));
  const anchor =
    (level === 2 || level === 3) && header?.id
      ? `<a class="ext-guide-anchor" href="#${header.id}" aria-hidden="true" tabindex="-1">#</a>`
      : "";
  return `${anchor}${self.renderToken(tokens, index, options)}`;
};

md.renderer.rules.fence = (tokens, index) => {
  const token = tokens[index];
  const lang = String(token.info || "").trim().split(/\s+/)[0] || "text";
  return codeBlockHtml(token.content, lang);
};

md.renderer.rules.code_block = (tokens, index) => codeBlockHtml(tokens[index].content, "text");

md.renderer.rules.th_open = (tokens, index, options) => {
  const token = tokens[index];
  if (!token.attrGet("scope")) token.attrSet("scope", "col");
  return md.renderer.renderToken(tokens, index, options);
};

md.renderer.rules.table_open = (tokens, index, options, env) => {
  env.tableCount = (env.tableCount || 0) + 1;
  return `<div class="ext-table-wrap" role="region" aria-label="Table ${env.tableCount}" tabindex="0"><table class="ext-table ext-guide-table">`;
};
md.renderer.rules.table_close = () => "</table></div>";

md.renderer.rules.link_open = (tokens, index, options, env) => {
  const token = tokens[index];
  const href = token.attrGet("href") || "";
  const resolved = resolveLink(href, env.source, "link");
  token.attrSet("href", resolved.url);
  if (resolved.external) token.attrSet("rel", "noreferrer");
  return md.renderer.renderToken(tokens, index, options);
};

md.renderer.rules.image = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const src = token.attrGet("src") || "";
  const resolved = resolveLink(src, env.source, "image");
  token.attrSet("src", resolved.url);
  return self.renderToken(tokens, index, options);
};

function createEnv(source) {
  const toc = [];
  return {
    source,
    toc,
    slugs: createSlugger(),
    headingStack: [],
    tableCount: 0,
  };
}

function linkRuleIds(html, isDefinitionPage) {
  let output = html;
  if (isDefinitionPage) {
    output = output.replace(/<strong>([MR]-[A-Z]+-\d{3})<\/strong>/g, (whole, id) => {
      if (!ruleMap.has(id)) return whole;
      return `<strong id="${slugify(id)}" class="ext-guide-rule-id">${id}</strong>`;
    });
  }
  const parts = output.split(/(<[^>]+>)/g);
  let inPre = false;
  let inAnchor = false;
  let skipStrong = false;
  const result = [];
  for (const part of parts) {
    if (part.startsWith("<")) {
      const tag = part.toLowerCase();
      if (tag.startsWith("<pre")) inPre = true;
      else if (tag.startsWith("</pre")) inPre = false;
      else if (tag.startsWith("<a ") || tag === "<a>") inAnchor = true;
      else if (tag.startsWith("</a")) inAnchor = false;
      else if (tag.startsWith("<strong ") && tag.includes("ext-guide-rule-id")) skipStrong = true;
      else if (tag.startsWith("</strong") && skipStrong) skipStrong = false;
      result.push(part);
      continue;
    }
    if (inPre || inAnchor || skipStrong) {
      result.push(part);
      continue;
    }
    result.push(
      part.replace(/\b([MR]-[A-Z]+-\d{3})\b/g, (whole, id) => {
        const target = ruleMap.get(id);
        if (!target) return whole;
        return `<a class="ext-guide-rule-link" href="${target.url}">${id}</a>`;
      }),
    );
  }
  return result.join("");
}

function splitDocumentSections(body) {
  const lines = normalizeNewlines(body).split("\n");
  const sections = [];
  let current = { heading: null, lines: [] };
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    const heading = !inFence ? line.match(/^##\s+(.+?)\s*$/) : null;
    if (heading) {
      sections.push(current);
      current = { heading: heading[1], lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  sections.push(current);
  return sections.map((section) => ({ ...section, body: section.lines.join("\n").trim() }));
}

function stripLeadingTitle(body) {
  const lines = normalizeNewlines(body).split("\n");
  let index = 0;
  while (index < lines.length && !lines[index].trim()) index += 1;
  if (index < lines.length && /^#\s+/.test(lines[index])) {
    index += 1;
    while (index < lines.length && !lines[index].trim()) index += 1;
  }
  if (index < lines.length && /^>\s?/.test(lines[index])) {
    while (index < lines.length && /^>\s?/.test(lines[index])) index += 1;
    while (index < lines.length && !lines[index].trim()) index += 1;
  }
  return lines.slice(index).join("\n").trim();
}

function firstParagraph(markdown) {
  const lines = normalizeNewlines(markdown).split("\n");
  let inFence = false;
  const buffer = [];
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      if (buffer.length) break;
      continue;
    }
    if (inFence) continue;
    const trimmed = line.trim();
    if (!trimmed) {
      if (buffer.length) break;
      continue;
    }
    if (/^(#|>|\||[-*+]\s|\d+\.\s|<)/.test(trimmed)) {
      if (buffer.length) break;
      continue;
    }
    buffer.push(trimmed);
  }
  if (!buffer.length) return "";
  return markdownToText(buffer.join(" "));
}

function leadingParagraph(markdown) {
  const lines = normalizeNewlines(markdown).split("\n");
  let index = 0;
  while (index < lines.length && !lines[index].trim()) index += 1;
  if (index >= lines.length) return "";
  if (/^(#|>|\||[-*+]\s|\d+\.\s|<|```|---)/.test(lines[index].trim())) return "";
  const buffer = [];
  while (index < lines.length && lines[index].trim()) {
    buffer.push(lines[index].trim());
    index += 1;
  }
  return markdownToText(buffer.join(" "));
}

function clip(text, max = 320) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max - 1).trimEnd()}…`;
}

function extractSummaryEn(page, sections, preamble) {
  const fromPreamble = leadingParagraph(preamble);
  if (fromPreamble) return fromPreamble;
  if (page.kind === "component") {
    const intent = sections.find((section) => /^intent$/i.test(section.heading || ""));
    if (intent) {
      const text = leadingParagraph(intent.body);
      if (text) return text;
    }
  }
  return "";
}

function decorateColorTable(html) {
  return html.replace(/<td><code>(--ext-[a-z0-9-]+)<\/code><\/td>/g, (whole, token) => {
    if (TOKENS[token]?.type !== "color") return whole;
    return `<td><span class="ext-guide-color-cell"><span class="ext-guide-swatch ext-guide-swatch--${token.slice(2)}" aria-hidden="true"></span><code>${token}</code></span></td>`;
  });
}

function renderRuleDoc(page) {
  const sections = splitDocumentSections(stripLeadingTitle(page.rawBody));
  const env = createEnv(page.source);
  let html = "";
  for (const section of sections) {
    if (section.heading) {
      const headingText = markdownToText(section.heading);
      const id = env.slugs(headingText);
      env.toc.push({ level: 2, text: headingText, id });
      html += `<section class="ext-guide-section" aria-labelledby="${id}">${headingHtml(2, id, section.heading)}<div class="ext-guide-prose">${md.render(section.body, env)}</div></section>`;
    } else if (section.body) {
      html += `<div class="ext-guide-prose">${md.render(section.body, env)}</div>`;
    }
  }
  return { html: linkRuleIds(html, true), toc: env.toc };
}

function renderDoDont(doSection, dontSection, env) {
  const blocks = [];
  if (doSection) blocks.push({ kind: "do", label: "Do", glyph: "[ok]", section: doSection });
  if (dontSection) blocks.push({ kind: "dont", label: "Don't", glyph: "[!]", section: dontSection });
  if (!blocks.length) return "";
  let html = '<div class="ext-guide-dodont">';
  for (const block of blocks) {
    const id = env.slugs(block.label);
    env.toc.push({ level: 2, text: block.label, id });
    html += `<section class="ext-panel ext-guide-dodont__panel ext-guide-dodont__panel--${block.kind}" aria-labelledby="${id}">
<header class="ext-panel__header"><span class="ext-panel__glyph" aria-hidden="true">${block.glyph}</span><h2 class="ext-panel__title" id="${id}">${block.label}</h2></header>
<div class="ext-panel__body ext-guide-prose">${md.render(block.section.body, env)}</div>
</section>`;
  }
  html += "</div>";
  return html;
}

async function renderStandardDoc(page) {
  const body = stripLeadingTitle(page.rawBody);
  const sections = splitDocumentSections(body);
  const preamble = sections.find((section) => !section.heading)?.body || "";
  const pageSections = sections.filter((section) => section.heading);
  const summaryEn = page.summaryEn || extractSummaryEn(page, pageSections, preamble);
  page.summaryEn = summaryEn;
  page.description = clip(
    summaryEn || `${page.title} reference for the externali ascii design system.`,
    158,
  );

  const doSection = pageSections.find((section) => /^do$/i.test(section.heading.trim()));
  const dontSection = pageSections.find((section) => /^(don't|dont|do not)$/i.test(section.heading.trim()));
  const env = createEnv(page.source);
  let html = "";

  if (preamble) html += `<div class="ext-guide-prose ext-guide-preamble">${md.render(preamble, env)}</div>`;

  let doDontRendered = false;
  for (const section of pageSections) {
    const normalized = section.heading.trim().toLowerCase();
    const isDo = normalized === "do";
    const isDont = normalized === "don't" || normalized === "dont" || normalized === "do not";
    if (isDo || isDont) {
      if (!doDontRendered) {
        html += renderDoDont(doSection, dontSection, env);
        doDontRendered = true;
      }
      continue;
    }
    const headingText = markdownToText(section.heading);
    const id = env.slugs(headingText);
    env.toc.push({ level: 2, text: headingText, id });
    html += `<section class="ext-guide-section" aria-labelledby="${id}">${headingHtml(2, id, section.heading)}<div class="ext-guide-prose">${md.render(section.body, env)}</div></section>`;
  }

  if (page.id === "foundation/color") html = decorateColorTable(html);
  html = linkRuleIds(html, false);
  page.html = html;
  page.toc = env.toc;
  page.example = null;

  if (page.kind === "component") {
    const exampleFile = path.join(ROOT, "code", "examples", `${page.slug}.html`);
    if (await exists(exampleFile)) {
      page.example = {
        id: page.slug,
        url: `/examples/${page.slug}/`,
        sourceUrl: `/source/code/examples/${page.slug}.html`,
        title: page.title,
      };
    }
  }
}

for (const page of loadedDocs) {
  if (page.route === "/resources/changelog/") {
    page.summaryEn = "Release history for the externali ascii design system.";
    page.description = page.summaryEn;
    await renderStandardDoc(page);
  } else if (page.kind === "rule") {
    const result = renderRuleDoc(page);
    page.html = result.html;
    page.toc = result.toc;
    page.summaryEn = page.summaryEn || `${page.title} for the externali ascii design system.`;
    page.description = clip(page.summaryEn, 158);
  } else {
    await renderStandardDoc(page);
  }
  if (!page.summaryEn) {
    page.summaryEn = `${page.title} reference for the externali ascii design system.`;
  }
  allPages.push(page);
}

// ---------------------------------------------------------------------------
// Generated pages
// ---------------------------------------------------------------------------

function baseGeneratedPage(overrides) {
  return {
    kind: "generated",
    sectionKey: "overview",
    sectionTitle: "Overview",
    status: "stable",
    version: VERSION,
    summaryEn: "",
    description: "",
    eyebrow: "",
    html: "",
    toc: [],
    tokens: [],
    noindex: false,
    ...overrides,
  };
}

function generatedSection(id, title, innerHtml, toc, level = 2) {
  toc.push({ level, text: title, id });
  return `<section class="ext-guide-section" aria-labelledby="${id}">${headingHtml(level, id, title)}<div class="ext-guide-prose">${innerHtml}</div></section>`;
}

function manualSection(id, title, innerHtml, toc) {
  toc.push({ level: 2, text: title, id });
  return `<section class="ext-guide-section" aria-labelledby="${id}"><h2 id="${id}">${escapeHtml(title)}<a class="ext-guide-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a></h2>${innerHtml}</section>`;
}

function tokensUsedList(page) {
  if (!page.tokens?.length) return "";
  const items = page.tokens
    .map((token) => {
      const id = `token-${token.replace(/^--/, "")}`;
      return `<li><a class="ext-link" href="/resources/tokens/#${id}"><code>${escapeHtml(token)}</code></a></li>`;
    })
    .join("");
  return `<div class="ext-guide-used-tokens"><span class="ext-guide-label">Tokens used</span><ul class="ext-guide-inline-list">${items}</ul></div>`;
}

function tokenRowHtml(name) {
  const token = TOKENS[name];
  const id = `token-${name.replace(/^--/, "")}`;
  const swatchClass = token.type === "color" ? `ext-guide-swatch--${name.replace(/^--/, "")}` : "";
  const swatch =
    token.type === "color"
      ? `<span class="ext-guide-swatch ${swatchClass}" aria-hidden="true"></span>`
      : "";
  return `<tr id="${id}"><th scope="row"><a class="ext-guide-token-name" href="#${id}"><code>${escapeHtml(name)}</code></a></th><td class="ext-guide-token-value">${swatch}<code>${escapeHtml(String(token.value))}</code></td><td>${escapeHtml(token.description || "")}</td><td class="ext-guide-token-action"><button class="ext-button ext-button--ghost ext-guide-copy" type="button" data-ext-guide-copy data-ext-guide-copy-value="${escapeHtml(name)}" aria-label="Copy token ${escapeHtml(name)}" disabled>[ copy ]</button></td></tr>`;
}

function tokenTableHtml(names, label = "Design tokens") {
  const rows = names.map(tokenRowHtml).join("");
  return `<div class="ext-table-wrap" role="region" aria-label="${escapeHtml(label)}" tabindex="0"><table class="ext-table ext-guide-table ext-guide-token-table"><thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Usage</th><th scope="col">Copy</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function componentCardHtml(page) {
  const category = COMPONENT_CATEGORIES.find((item) => item.ids.includes(page.slug));
  return `<article class="ext-panel ext-guide-card" data-ext-guide-card data-ext-guide-category="${category.id}">
<a class="ext-guide-card__thumb" href="${page.route}" tabindex="-1" aria-hidden="true"><span class="ext-guide-card__glyph">${category.glyph}</span><span class="ext-guide-card__thumb-label">${escapeHtml(page.title.toUpperCase())}</span></a>
<div class="ext-guide-card__body">
<p class="ext-guide-card__meta"><span class="ext-badge">${escapeHtml(category.title)}</span><span class="ext-badge ext-badge--status"><span aria-hidden="true">[ok]</span> ${escapeHtml(page.status)}</span></p>
<h2 class="ext-guide-card__title"><a href="${page.route}">${escapeHtml(page.title)}</a></h2>
<p class="ext-guide-card__summary">${escapeHtml(clip(page.summaryEn, 150))}</p>
</div>
</article>`;
}

function docCardHtml(page) {
  return `<article class="ext-panel ext-guide-card ext-guide-card--doc"><div class="ext-guide-card__body">
<p class="ext-guide-card__meta"><span class="ext-badge">${escapeHtml(page.sectionTitle)}</span><span class="ext-badge ext-badge--status"><span aria-hidden="true">[ok]</span> v${escapeHtml(page.version)}</span></p>
<h2 class="ext-guide-card__title"><a href="${page.route}">${escapeHtml(page.title)}</a></h2>
<p class="ext-guide-card__summary">${escapeHtml(clip(page.summaryEn, 190))}</p>
</div></article>`;
}

function docsOf(kind, ordered = null) {
  const pages = loadedDocs.filter((page) => page.kind === kind);
  if (!ordered) return pages;
  return pages.sort((a, b) => ordered.indexOf(a.slug) - ordered.indexOf(b.slug));
}

// Foundations index
{
  const toc = [];
  const foundations = docsOf("foundation", FOUNDATION_ORDER);
  const previewNames = [
    "--ext-bg",
    "--ext-fg",
    "--ext-fg-muted",
    "--ext-line",
    "--ext-space-5",
    "--ext-font-size-md",
    "--ext-duration-base",
  ];
  const html =
    generatedSection(
      "foundation-pages",
      "Foundation pages",
      `<div class="ext-guide-card-grid">${foundations.map(docCardHtml).join("")}</div>`,
      toc,
    ) +
    generatedSection(
      "token-preview",
      "Token preview",
      `<p>Every value comes from <a class="ext-link" href="/source/tokens/tokens.json"><code>tokens/tokens.json</code></a>. The complete list, with copy buttons, lives in the <a class="ext-link" href="/resources/tokens/">token viewer</a>.</p>${tokenTableHtml(previewNames)}`,
      toc,
    );
  allPages.push(
    baseGeneratedPage({
      route: "/foundations/",
      routeKey: "foundations",
      kind: "index",
      sectionKey: "foundations",
      sectionTitle: "Foundations",
      slug: "index",
      label: "Foundations",
      title: "Foundations",
      eyebrow: "FOUNDATIONS",
      summaryEn: "The rules behind the externali ascii language: monochrome color, one typeface, token spacing, ASCII glyphs, restrained motion, and accessibility.",
      description: "Foundations of the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Components index
{
  const toc = [];
  const components = docsOf("component", COMPONENT_ORDER);
  const filters = COMPONENT_CATEGORIES.map(
    (category) => `<label class="ext-check ext-guide-filter"><input class="ext-check__input" type="checkbox" name="category" value="${category.id}" data-ext-guide-filter /><span class="ext-check__box" aria-hidden="true"></span><span class="ext-check__label">${escapeHtml(category.title)} <span class="ext-subtle">(${category.ids.length})</span></span></label>`,
  ).join("");
  const html =
    generatedSection(
      "component-filters",
      "Filter by category",
      `<form class="ext-guide-filters" data-ext-guide-filters aria-label="Filter components by category" hidden>
<fieldset class="ext-guide-filters__set"><legend class="ext-guide-label">Categories <span class="ext-subtle">(none selected = all)</span></legend><div class="ext-guide-filters__options">${filters}</div></fieldset>
<p class="ext-guide-filters__status" role="status" aria-live="polite"><span data-ext-guide-filter-count>${components.length} components</span></p>
</form>`,
      toc,
    ) +
    `<div class="ext-guide-card-grid" data-ext-guide-card-list>${components.map(componentCardHtml).join("")}</div>
<p class="ext-guide-filters__empty" data-ext-guide-filter-empty hidden><span aria-hidden="true">[!]</span> No components match these filters. <button class="ext-button ext-button--ghost" type="button" data-ext-guide-filter-reset>[ clear filters ]</button></p>`;
  allPages.push(
    baseGeneratedPage({
      route: "/components/",
      routeKey: "components",
      kind: "index",
      sectionKey: "components",
      sectionTitle: "Components",
      slug: "index",
      label: "Components",
      title: "Components",
      eyebrow: "COMPONENTS",
      summaryEn: "Twenty-three text-first components built on native HTML elements. Each component page includes a live isolated example, markup, states, do/don't panels, and accessibility notes.",
      description: "Component index of the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Patterns index
{
  const toc = [];
  const patterns = docsOf("pattern", PATTERN_ORDER);
  const cards = patterns
    .map((page) => {
      const wireframeMatch = page.rawBody.match(/```(?:text|txt)?\n([\s\S]*?)```/);
      const wireframe = wireframeMatch ? wireframeMatch[1].trimEnd() : `[ ${page.slug} ]`;
      return `<article class="ext-panel ext-guide-pattern-card">
<pre class="ext-guide-wireframe" aria-hidden="true">${escapeHtml(wireframe)}</pre>
<div class="ext-guide-card__body">
<p class="ext-guide-card__meta"><span class="ext-badge">Pattern</span><span class="ext-badge ext-badge--status"><span aria-hidden="true">[ok]</span> v${escapeHtml(page.version)}</span></p>
<h2 class="ext-guide-card__title"><a href="${page.route}">${escapeHtml(page.title)}</a></h2>
<p class="ext-guide-card__summary">${escapeHtml(clip(page.summaryEn, 170))}</p>
<p class="ext-guide-pattern-card__link"><a class="ext-link" href="${page.route}">Open pattern <span aria-hidden="true">-&gt;</span></a></p>
</div>
</article>`;
    })
    .join("");
  const html = generatedSection("pattern-cards", "Page patterns", `<div class="ext-guide-pattern-grid">${cards}</div>`, toc);
  allPages.push(
    baseGeneratedPage({
      route: "/patterns/",
      routeKey: "patterns",
      kind: "index",
      sectionKey: "patterns",
      sectionTitle: "Patterns",
      slug: "index",
      label: "Patterns",
      title: "Patterns",
      eyebrow: "PATTERNS",
      summaryEn: "Composed page flows for upload, file view, gallery, auth, admin, and error pages, assembled from the component vocabulary.",
      description: "Page patterns of the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Resources index
{
  const toc = [];
  const resources = [
    ...RESOURCE_SOURCES.map((resource) => docs.get(resource.source)),
    docs.get("CHANGELOG.md"),
  ];
  const html =
    generatedSection(
      "resource-pages",
      "Guidance and references",
      `<div class="ext-guide-card-grid">${resources.map(docCardHtml).join("")}</div>`,
      toc,
    ) +
    generatedSection(
      "resource-viewer",
      "Token viewer",
      `<p>Inspect every token, its exact value, and its intended usage. Each token name can be copied for CSS or documentation.</p><p><a class="ext-button ext-button--primary" href="/resources/tokens/">[ open token viewer ]</a></p>`,
      toc,
    );
  allPages.push(
    baseGeneratedPage({
      route: "/resources/",
      routeKey: "resources",
      kind: "index",
      sectionKey: "resources",
      sectionTitle: "Resources",
      slug: "index",
      label: "Resources",
      title: "Resources",
      eyebrow: "RESOURCES",
      summaryEn: "Versioned assets, CSP and SRI, deployment, the share integration guide, the complete token viewer, and the changelog.",
      description: "Resources and references for the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Rules index
{
  const toc = [];
  const rules = [docs.get("rules/must.md"), docs.get("rules/forbidden.md"), docs.get("rules/review-checklist.md")];
  const html = generatedSection(
    "rule-pages",
    "Rule definitions",
    `<div class="ext-guide-card-grid">${rules.map(docCardHtml).join("")}</div>`,
    toc,
  );
  allPages.push(
    baseGeneratedPage({
      route: "/rules/",
      routeKey: "rules",
      kind: "index",
      sectionKey: "rules",
      sectionTitle: "Rules",
      slug: "index",
      label: "Rules",
      title: "Rules",
      eyebrow: "RULES",
      summaryEn: "Stable rule identifiers used by the design system. Every rule mention in the guide links back to its definition here.",
      description: "Rule definitions for the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Content index
{
  const toc = [];
  const content = docsOf("content", CONTENT_ORDER);
  const html = generatedSection(
    "content-pages",
    "Voice and formats",
    `<div class="ext-guide-card-grid">${content.map(docCardHtml).join("")}</div>`,
    toc,
  );
  allPages.push(
    baseGeneratedPage({
      route: "/content/",
      routeKey: "content",
      kind: "index",
      sectionKey: "content",
      sectionTitle: "Content",
      slug: "index",
      label: "Content",
      title: "Content",
      eyebrow: "CONTENT",
      summaryEn: "Voice, microcopy, error messages, and formatting rules for every externa.li surface.",
      description: "Content rules for the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Token viewer
{
  const toc = [];
  const groupLabels = {
    color: "Color",
    typography: "Typography",
    space: "Spacing",
    layout: "Layout",
    border: "Border",
    motion: "Motion",
    z: "Z-index",
    effect: "Effect",
  };
  const grouped = new Map();
  for (const [name, token] of Object.entries(TOKENS)) {
    const group = token.group || "other";
    if (!grouped.has(group)) grouped.set(group, []);
    grouped.get(group).push(name);
  }
  const groupOrder = ["color", "typography", "space", "layout", "border", "motion", "effect", "z"];
  const html = [...grouped.keys()]
    .sort((a, b) => {
      const ai = groupOrder.indexOf(a);
      const bi = groupOrder.indexOf(b);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi) || a.localeCompare(b);
    })
    .map((group) => {
      const label = groupLabels[group] || group;
      const id = `tokens-${slugify(group)}`;
      toc.push({ level: 2, text: label, id });
      return `<section class="ext-guide-section" aria-labelledby="${id}"><h2 id="${id}">${escapeHtml(label)}<a class="ext-guide-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a></h2><div class="ext-guide-prose">${tokenTableHtml(grouped.get(group), `${label} tokens`)}</div></section>`;
    })
    .join("");
  allPages.push(
    baseGeneratedPage({
      route: "/resources/tokens/",
      routeKey: "resources/tokens",
      kind: "tokens",
      sectionKey: "resources",
      sectionTitle: "Resources",
      slug: "tokens",
      label: "Tokens",
      navTitle: "Token viewer",
      title: "Token viewer",
      eyebrow: "RESOURCES / TOKENS",
      summaryEn: "Every design token generated from tokens.json, grouped by purpose, with its exact value, usage note, and copy action.",
      description: "Complete token reference for the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// AI usage page
{
  const toc = [];
  const contextRows = [
    ["Build <code>design.externa.li</code>", '<a class="ext-link" href="/source/guide-site/BRIEF.md"><code>guide-site/BRIEF.md</code></a>, <a class="ext-link" href="/source/guide-site/PAGES.md"><code>PAGES.md</code></a>, <a class="ext-link" href="/source/guide-site/FEATURES.md"><code>FEATURES.md</code></a>, <a class="ext-link" href="/source/guide-site/ACCEPTANCE.md"><code>ACCEPTANCE.md</code></a>'],
    ["Implement a component", '<a class="ext-link" href="/components/"><code>components/_template.md</code></a>, the target component page, <a class="ext-link" href="/rules/must/"><code>rules/must.md</code></a>'],
    ["Review a page", '<a class="ext-link" href="/rules/review-checklist/"><code>rules/review-checklist.md</code></a>, <a class="ext-link" href="/foundations/accessibility/"><code>foundations/accessibility.md</code></a>'],
    ["Migrate a <code>share</code> page", '<a class="ext-link" href="/patterns/"><code>patterns/*.md</code></a>, <a class="ext-link" href="/resources/integration-share/"><code>implementation/integration-share.md</code></a>'],
    ["Publish assets", '<a class="ext-link" href="/resources/cdn/"><code>implementation/cdn.md</code></a>, <a class="ext-link" href="/resources/deployment/"><code>implementation/deployment.md</code></a>'],
    ["Change a token", '<a class="ext-link" href="/source/tokens/tokens.json"><code>tokens/tokens.json</code></a>, <a class="ext-link" href="/foundations/color/"><code>foundations/color.md</code></a> or <a class="ext-link" href="/foundations/typography/"><code>typography.md</code></a>'],
  ]
    .map(([task, reads]) => `<tr><th scope="row">${task}</th><td>${reads}</td></tr>`)
    .join("");

  const prompt = `You are working on an externa.li surface that uses the externali ascii design system.

Read, in this order:
1. AGENTS.md
2. AI-CONTEXT.md
3. tokens/tokens.json
4. rules/forbidden.md
5. rules/must.md
6. The task-specific document.

Hard constraints:
- Use ext-* classes, --ext-* tokens, data-ext-* attributes, and externali-* files.
- Use only black, white, and neutral grays from tokens/tokens.json.
- One font: Ascii Mono at weight 400. No radius, shadow, gradient, glow, blur, or emoji.
- Use semantic HTML, visible focus, keyboard access, reduced motion, forced colors, and a no-JavaScript baseline.
- Never invent a token or component. If something is missing, stop and ask.
- Run npm run check before claiming the work is complete.`;

  const readOrder = [
    ["AGENTS.md", "/source/AGENTS.md", "Agent contract, hard constraints, source-of-truth order."],
    ["AI-CONTEXT.md", "/source/AI-CONTEXT.md", "Compact context and context recipes."],
    ["tokens/tokens.json", "/source/tokens/tokens.json", "Canonical token values."],
    ["rules/forbidden.md", "/rules/forbidden/", "Hard prohibitions."],
    ["rules/must.md", "/rules/must/", "Mandatory rules."],
    ["manifest.json", "/source/manifest.json", "Version, entrypoints, SRI hashes, and document index."],
  ]
    .map(([label, href, note]) => `<li><a class="ext-link" href="${href}"><code>${label}</code></a> — ${note}</li>`)
    .join("");

  const html =
    generatedSection(
      "read-order",
      "Read order",
      `<p>Load the contract before touching code or copy. The canonical files are published next to this page so an agent can fetch them directly.</p><ol class="ext-guide-readorder">${readOrder}</ol>`,
      toc,
    ) +
    generatedSection(
      "context-recipes",
      "Context recipes",
      `<div class="ext-table-wrap" role="region" aria-label="Context recipes table" tabindex="0"><table class="ext-table ext-guide-table"><thead><tr><th scope="col">Task</th><th scope="col">Read</th></tr></thead><tbody>${contextRows}</tbody></table></div>`,
      toc,
    ) +
    generatedSection(
      "copy-paste-prompt",
      "Copy-paste prompt",
      `<p>Paste this block at the start of an agent session. Replace only the final task-specific step.</p>${codeBlockHtml(prompt, "text")}`,
      toc,
    ) +
    generatedSection(
      "do-not-invent",
      "Do not invent",
      `<div class="ext-alert ext-alert--warning" role="note"><span class="ext-alert__glyph" aria-hidden="true">[!]</span><div class="ext-alert__body"><p class="ext-alert__title">Missing value or component</p><p>Stop and ask. Do not infer a color, spacing value, font size, duration, z-index, or component variant that is absent from <a class="ext-link" href="/source/tokens/tokens.json"><code>tokens.json</code></a> and the component specifications.</p></div></div>`,
      toc,
    );
  allPages.push(
    baseGeneratedPage({
      route: "/ai/",
      routeKey: "ai",
      kind: "ai",
      sectionKey: "overview",
      sectionTitle: "Overview",
      slug: "ai",
      label: "AI usage",
      title: "AI usage",
      eyebrow: "OVERVIEW / AI USAGE",
      summaryEn: "How to use the externali ascii design system with an AI agent: read order, context recipes, a copyable prompt, and the do-not-invent contract.",
      description: "Guide for AI agents using the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// About page
{
  const toc = [];
  const html =
    generatedSection(
      "brand-architecture",
      "Brand architecture",
      `<p><code>externa.li</code> is the parent brand. <code>share.externa.li</code> is the file sharing product. <code>design.externa.li</code> is this documentation guide. Versioned code assets are published under <code>https://design.externa.li/assets/themes/</code>; user media belongs on a separate media origin.</p><p>The public design-system identifiers use <code>ext-*</code>, <code>--ext-*</code>, <code>data-ext-*</code>, and <code>externali-*</code>. The prefix <code>externa-*</code> is reserved outside the system and forbidden for design-system identifiers.</p><p>Read the full <a class="ext-link" href="/foundations/brand-and-voice/">brand and voice foundation</a>.</p>`,
      toc,
    ) +
    generatedSection(
      "license",
      "License",
      `<p>The code in this repository is part of the externa.li project. The embedded font is IBM Plex Mono under the SIL Open Font License; see <a class="ext-link" href="/source/assets/fonts/LICENSE"><code>assets/fonts/LICENSE</code></a>.</p>`,
      toc,
    ) +
    generatedSection(
      "contributing",
      "Contributing",
      `<p>This folder is the source of truth. Change tokens in <a class="ext-link" href="/source/tokens/tokens.json"><code>tokens/tokens.json</code></a>, regenerate <code>tokens.css</code> and <code>code/dist/</code> with <code>npm run build</code>, and run <code>npm run check</code> before committing. Never hand-edit generated files.</p><p>Documentation changes keep one concept per file, use YAML frontmatter, RFC 2119 keywords, a copy-paste example, and a short accessibility note.</p>`,
      toc,
    ) +
    generatedSection(
      "contact",
      "Contact",
      `<p>Source, issues, and contributions live in the <a class="ext-link" href="${REPO_URL}" rel="noreferrer">ExterCode/ExterDesign repository</a>. Version ${escapeHtml(VERSION)} is the current reference.</p>`,
      toc,
    );
  allPages.push(
    baseGeneratedPage({
      route: "/about/",
      routeKey: "about",
      kind: "about",
      sectionKey: "overview",
      sectionTitle: "Overview",
      slug: "about",
      label: "About",
      title: "About",
      eyebrow: "OVERVIEW / ABOUT",
      summaryEn: "Brand architecture, license, contributing rules, and contact for the externali ascii design system.",
      description: "About the externali ascii design system.",
      html,
      toc,
    }),
  );
}

// Search fallback page (noindex; static list works without JavaScript)
{
  const toc = [];
  const groups = [
    ["Overview", [allPages.find((page) => page.route === "/"), allPages.find((page) => page.route === "/ai/"), allPages.find((page) => page.route === "/about/")]],
    ["Foundations", [allPages.find((page) => page.route === "/foundations/"), ...docsOf("foundation", FOUNDATION_ORDER)]],
    ["Components", [allPages.find((page) => page.route === "/components/"), ...docsOf("component", COMPONENT_ORDER)]],
    ["Patterns", [allPages.find((page) => page.route === "/patterns/"), ...docsOf("pattern", PATTERN_ORDER)]],
    ["Resources", [allPages.find((page) => page.route === "/resources/"), ...RESOURCE_SOURCES.map((resource) => docs.get(resource.source)), allPages.find((page) => page.route === "/resources/tokens/"), docs.get("CHANGELOG.md")]],
    ["Rules", [allPages.find((page) => page.route === "/rules/"), docs.get("rules/must.md"), docs.get("rules/forbidden.md"), docs.get("rules/review-checklist.md")]],
    ["Content", [allPages.find((page) => page.route === "/content/"), ...docsOf("content", CONTENT_ORDER)]],
  ];
  const html = `<p class="ext-guide-search-fallback__note">The interactive search runs in the header on every page. Without JavaScript, use this complete index.</p>` +
    groups
      .filter(([, pages]) => pages.every(Boolean))
      .map(([title, pages], index) => {
        const id = `search-${slugify(title)}`;
        return manualSection(
          id,
          title,
          `<ul class="ext-guide-search-index">${pages.map((page) => `<li><a class="ext-link" href="${page.route}">${escapeHtml(page.title)}</a><span class="ext-subtle"> — ${escapeHtml(clip(page.summaryEn, 110))}</span></li>`).join("")}</ul>`,
          toc,
        );
      })
      .join("");
  allPages.push(
    baseGeneratedPage({
      route: "/search/",
      routeKey: "search",
      kind: "search",
      sectionKey: "overview",
      sectionTitle: "Overview",
      slug: "search",
      label: "Search",
      title: "Search",
      eyebrow: "OVERVIEW / SEARCH",
      summaryEn: "Search titles, headings, and body text across the guide. Press / anywhere to open the search dialog.",
      description: "Search the externali ascii guide.",
      html,
      toc,
      noindex: true,
    }),
  );
}

// ---------------------------------------------------------------------------
// Navigation, prev/next, and ordering
// ---------------------------------------------------------------------------

allPages.sort((a, b) => {
  const routeA = a.route;
  const routeB = b.route;
  if (routeA === "/") return -1;
  if (routeB === "/") return 1;
  return 0;
});

const homePage = baseGeneratedPage({
  route: "/",
  routeKey: "",
  kind: "home",
  sectionKey: "overview",
  sectionTitle: "Overview",
  slug: "home",
  label: "Overview",
  title: "Overview",
  eyebrow: "EXTERDESIGN / DESIGN SYSTEM",
  summaryEn: "Portable, monochrome, terminal-derived design system for every externa.li service.",
  description: "ExterDesign - monochrome terminal-derived design system for externa.li services.",
  noindex: false,
  html: "",
  toc: [],
});

const navigation = [
  {
    title: "Overview",
    items: [
      { title: "Overview", href: "/" },
      { title: "AI usage", href: "/ai/" },
      { title: "About", href: "/about/" },
    ],
  },
  {
    title: "Foundations",
    items: [
      { title: "Foundations index", href: "/foundations/" },
      ...docsOf("foundation", FOUNDATION_ORDER).map((page) => ({ title: page.title, href: page.route })),
    ],
  },
  {
    title: "Components",
    items: [
      { title: "Components index", href: "/components/" },
      ...docsOf("component", COMPONENT_ORDER).map((page) => ({ title: page.title, href: page.route })),
    ],
  },
  {
    title: "Patterns",
    items: [
      { title: "Patterns index", href: "/patterns/" },
      ...docsOf("pattern", PATTERN_ORDER).map((page) => ({ title: page.title, href: page.route })),
    ],
  },
  {
    title: "Resources",
    items: [
      { title: "Resources index", href: "/resources/" },
      { title: "Asset layout", href: "/resources/cdn/" },
      { title: "CSP and SRI", href: "/resources/csp/" },
      { title: "Deployment", href: "/resources/deployment/" },
      { title: "Share integration", href: "/resources/integration-share/" },
      { title: "Token viewer", href: "/resources/tokens/" },
      { title: "Changelog", href: "/resources/changelog/" },
    ],
  },
  {
    title: "Rules",
    items: [
      { title: "Rules index", href: "/rules/" },
      ...RULE_ORDER.map((id) => {
        const page = docs.get(`rules/${id}.md`);
        return { title: page.title, href: page.route };
      }),
    ],
  },
  {
    title: "Content",
    items: [
      { title: "Content index", href: "/content/" },
      ...docsOf("content", CONTENT_ORDER).map((page) => ({ title: page.title, href: page.route })),
    ],
  },
];

// Prev / next within each document family.
const pagerSets = [
  docsOf("foundation", FOUNDATION_ORDER),
  docsOf("component", COMPONENT_ORDER),
  docsOf("pattern", PATTERN_ORDER),
  RESOURCE_SOURCES.map((resource) => docs.get(resource.source)).concat([docs.get("CHANGELOG.md")]),
  RULE_ORDER.map((id) => docs.get(`rules/${id}.md`)),
  docsOf("content", CONTENT_ORDER),
];
for (const set of pagerSets) {
  set.forEach((page, index) => {
    page.prev = index > 0 ? { title: set[index - 1].title, href: set[index - 1].route } : null;
    page.next = index < set.length - 1 ? { title: set[index + 1].title, href: set[index + 1].route } : null;
  });
}

const allContentPages = [homePage, ...allPages];
for (const page of allContentPages) {
  // Absolute source for detail pages, section label, and description fallback.
  if (page.source) page.sourceUrl = `/source/${page.source}`;
  if (!page.description) page.description = clip(page.summaryEn, 158);
  if (page.kind === "component") page.tokensHtml = tokensUsedList(page);
  page.statusLabel = page.status;
}

// ---------------------------------------------------------------------------
// Home data
// ---------------------------------------------------------------------------

const assetCssUrl = `${SITE}/${ASSET_PREFIX}/css/externali-ascii.min.css`;
const assetCursorUrl = `${SITE}/${ASSET_PREFIX}/js/externali-ascii-cursor.min.js`;
const quickStartHtml = `<!doctype html>
<html lang="en" data-ext-theme="ascii">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link
      rel="stylesheet"
      href="${assetCssUrl}"
      integrity="${SRI.css}"
      crossorigin="anonymous"
    />
  </head>
  <body>
    <main id="main" class="ext-container">...</main>
    <script
      type="module"
      src="${assetCursorUrl}"
      integrity="${SRI.cursor}"
      crossorigin="anonymous"
    ></script>
  </body>
</html>`;
const localBuildCommands = `npm ci
npm run build
npm run check
npm run serve`;

const home = {
  wordmark: wideWordmark,
  wordmarkStacked: stackedWordmark,
  wordmarkCols: wordmarkMetrics.wideCols,
  wordmarkRows: wordmarkMetrics.wideRows,
  wordmarkStackedCols: wordmarkMetrics.stackedCols,
  wordmarkStackedRows: wordmarkMetrics.stackedRows,
  mission: "A portable, strictly monochrome, terminal-derived design system for every externa.li service. Text first, native HTML, token-driven, and accessible without JavaScript.",
  quickStartHtml: codeBlockHtml(quickStartHtml, "html"),
  localBuildHtml: codeBlockHtml(localBuildCommands, "sh"),
  cards: [
    {
      title: "Foundations",
      href: "/foundations/",
      glyph: "[##]",
      count: `${docsOf("foundation").length} pages`,
      summary: "Color, typography, spacing, borders, ASCII glyphs, motion, and accessibility.",
    },
    {
      title: "Components",
      href: "/components/",
      glyph: "[>_]",
      count: `${docsOf("component").length} components`,
      summary: "Copy-ready markup, CSS, states, live examples, do/don't panels, and a11y notes.",
    },
    {
      title: "Patterns",
      href: "/patterns/",
      glyph: "[===]",
      count: `${docsOf("pattern").length} patterns`,
      summary: "Upload, file view, gallery, auth, admin, and error pages composed from components.",
    },
  ],
  readOrder: [
    ["AGENTS.md", "/source/AGENTS.md"],
    ["AI-CONTEXT.md", "/source/AI-CONTEXT.md"],
    ["tokens.json", "/resources/tokens/"],
    ["forbidden.md", "/rules/forbidden/"],
    ["must.md", "/rules/must/"],
  ],
  stats: {
    foundations: docsOf("foundation").length,
    components: docsOf("component").length,
    patterns: docsOf("pattern").length,
    tokens: Object.keys(TOKENS).length,
  },
};

// ---------------------------------------------------------------------------
// Search index
// ---------------------------------------------------------------------------

const searchIndex = allContentPages
  .filter((page) => !page.noindex && page.kind !== "notfound")
  .map((page) => {
    const text =
      page.kind === "home"
        ? [home.mission, ...home.cards.map((card) => card.summary), ...home.readOrder.map(([label]) => label), home.quickStartHtml].join(" ")
        : stripHtml(page.html);
    return {
      url: page.route,
      title: page.title,
      section: page.sectionTitle,
      summary: clip(page.summaryEn, 220),
      headings: (page.toc || []).map((item) => item.text),
      text: stripHtml(text).slice(0, 5000),
    };
  });

// ---------------------------------------------------------------------------
// Generated public files: assets, examples, source copies, sitemap, robots
// ---------------------------------------------------------------------------

await rm(GENERATED, { recursive: true, force: true });
await mkdir(GENERATED_PUBLIC, { recursive: true });
// Tracked guide static files (CNAME, .nojekyll, guide CSS, guide JS).
await cp(path.join(GUIDE_ROOT, "public"), GENERATED_PUBLIC, { recursive: true, force: true });

// Built design-system assets at the versioned theme path.
await cp(
  path.join(ROOT, "code", "dist"),
  path.join(GENERATED_PUBLIC, ASSET_PREFIX),
  { recursive: true, force: true },
);
for (const manifestFile of [
  path.join(GENERATED_PUBLIC, ASSET_PREFIX, "manifest.json"),
  path.join(GENERATED_PUBLIC, "source", "manifest.json"),
]) {
  if (await exists(manifestFile)) {
    const clean = englishManifest(await readFile(manifestFile, "utf8"));
    await writeFile(manifestFile, `${JSON.stringify(clean, null, 2)}\n`, "utf8");
  }
}

for (const file of [
  "externali-favicon.svg",
  "externali-apple-touch-icon.png",
  "externali-og-ascii.png",
  "externali-wordmark-wide.txt",
  "externali-wordmark-stacked.txt",
]) {
  await copyFileToPublic(`assets/brand/${file}`, `brand/${file}`);
}

// Examples: standalone pages, rewritten to self-hosted versioned assets.
const examplesSourceDir = path.join(ROOT, "code", "examples");
const exampleFiles = (await readdir(examplesSourceDir, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith(".html") && entry.name !== "index.html")
  .map((entry) => entry.name)
  .sort();

await mkdir(path.join(GENERATED_PUBLIC, "examples", "assets"), { recursive: true });
await cp(path.join(examplesSourceDir, "example.css"), path.join(GENERATED_PUBLIC, "examples", "assets", "example.css"), { force: true });
await cp(path.join(examplesSourceDir, "example.js"), path.join(GENERATED_PUBLIC, "examples", "assets", "example.js"), { force: true });
await cp(path.join(examplesSourceDir, "assets"), path.join(GENERATED_PUBLIC, "examples", "assets"), { recursive: true, force: true });

for (const file of exampleFiles) {
  const id = file.replace(/\.html$/, "");
  let html = await readFile(path.join(examplesSourceDir, file), "utf8");
  html = html.replaceAll("../../assets/brand/", "/brand/");
  html = html.replaceAll(
    '<link rel="stylesheet" href="../src/css/externali-ascii.css" />',
    `<link rel="stylesheet" href="/${ASSET_PREFIX}/css/externali-ascii.min.css" integrity="${SRI.css}" />`,
  );
  html = html.replaceAll(
    '<script type="module" src="../src/js/externali-ascii-cursor.js"></script>',
    `<script type="module" src="/${ASSET_PREFIX}/js/externali-ascii-cursor.min.js" integrity="${SRI.cursor}"></script>`,
  );
  html = html.replaceAll(
    '<script type="module" src="../src/js/externali-ascii-backdrop.js"></script>',
    `<script type="module" src="/${ASSET_PREFIX}/js/externali-ascii-backdrop.min.js" integrity="${SRI.backdrop}"></script>`,
  );
  html = html.replaceAll('href="example.css"', 'href="/examples/assets/example.css"');
  html = html.replaceAll('src="example.js"', 'src="/examples/assets/example.js"');
  html = html.replaceAll('src="assets/', 'src="/examples/assets/');
  html = html.replace(
    '<meta name="color-scheme" content="dark" />',
    `<meta name="color-scheme" content="dark" />\n    <meta name="robots" content="noindex" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
  );
  const dir = path.join(GENERATED_PUBLIC, "examples", id);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), html, "utf8");
}

// Raw sources and reference files for agents and documentation links.
const rawFilesToCopy = new Set([
  "AGENTS.md",
  "AI-CONTEXT.md",
  "README.md",
  "CHANGELOG.md",
  "VERSION",
  "manifest.json",
  "tokens/tokens.json",
  "assets/fonts/LICENSE",
  ...loadedDocs.map((page) => page.source),
  ...(await readdir(path.join(ROOT, "guide-site"))).filter((file) => file.endsWith(".md")).map((file) => `guide-site/${file}`),
]);
for (const relative of [...rawFilesToCopy].sort()) {
  if (!(await exists(path.join(ROOT, relative)))) continue;
  if (relative === "manifest.json") {
    await copyEnglishManifest(relative, `source/${relative}`);
  } else if (relative.endsWith(".md")) {
    await copyEnglishSource(relative, `source/${relative}`);
  } else {
    await copyFileToPublic(relative, `source/${relative}`);
  }
}
await cp(path.join(ROOT, "code", "examples"), path.join(GENERATED_PUBLIC, "source", "code", "examples"), { recursive: true, force: true });
await cp(path.join(ROOT, "tokens", "tokens.json"), path.join(GENERATED_PUBLIC, "source", "tokens", "tokens.json"), { force: true });

// Sitemap, robots, search index, and content map data.
const sitemapRoutes = allContentPages
  .filter((page) => !page.noindex && page.kind !== "notfound" && page.route !== "/search/")
  .map((page) => page.route);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapRoutes
  .map((route) => `  <url><loc>${escapeHtml(`${SITE}${route}`)}</loc></url>`)
  .join("\n")}\n</urlset>\n`;
await writeFile(path.join(GENERATED_PUBLIC, "sitemap.xml"), sitemap, "utf8");
await writeFile(
  path.join(GENERATED_PUBLIC, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
  "utf8",
);
await writeFile(path.join(GENERATED_PUBLIC, "search-index.json"), JSON.stringify(searchIndex), "utf8");

const siteData = {
  site: SITE,
  name: SITE_NAME,
  version: VERSION,
  csp: CSP,
  repoUrl: REPO_URL,
  assetPrefix: ASSET_PREFIX,
  sri: SRI,
  brand: {
    favicon: "/brand/externali-favicon.svg",
    appleTouchIcon: "/brand/externali-apple-touch-icon.png",
    ogImage: "/brand/externali-og-ascii.png",
    ogWidth: 1200,
    ogHeight: 630,
    wordmarkWide: wideWordmark,
    wordmarkStacked: stackedWordmark,
  },
  navigation,
  home,
  pages: allContentPages.map((page) => ({
    route: page.route,
    routeKey: page.routeKey ?? "",
    kind: page.kind,
    sectionKey: page.sectionKey,
    sectionTitle: page.sectionTitle,
    title: page.title,
    navTitle: page.navTitle || page.title,
    eyebrow: page.eyebrow,
    summaryEn: page.summaryEn,
    description: page.description,
    status: page.status,
    statusLabel: page.statusLabel || page.status,
    version: page.version,
    html: page.html,
    toc: page.toc || [],
    tokens: page.tokens || [],
    tokensHtml: page.tokensHtml || "",
    example: page.example || null,
    sourceUrl: page.sourceUrl || null,
    prev: page.prev || null,
    next: page.next || null,
    noindex: Boolean(page.noindex),
    label: page.label || page.title,
  })),
  counts: {
    pages: allContentPages.length,
    docs: loadedDocs.length,
    foundations: docsOf("foundation").length,
    components: docsOf("component").length,
    patterns: docsOf("pattern").length,
    tokens: Object.keys(TOKENS).length,
    examples: exampleFiles.length,
  },
  notFound: {
    summaryEn: "The requested route does not exist. Use the links below to return to the guide.",
    wordmark: stackedWordmark,
    wordmarkCols: wordmarkMetrics.stackedCols,
    wordmarkRows: wordmarkMetrics.stackedRows,
  },
};

await writeFile(path.join(GENERATED, "site-data.json"), JSON.stringify(siteData, null, 2), "utf8");

console.log(
  `guide data: ${siteData.counts.pages} pages, ${exampleFiles.length} examples, ${searchIndex.length} search entries, ${Object.keys(TOKENS).length} tokens`,
);
