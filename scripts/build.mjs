import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildTokens } from "./build-tokens.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cssEntry = path.join(root, "code", "src", "css", "externali-ascii.css");
const dist = path.join(root, "code", "dist");
const distCss = path.join(dist, "css");
const distJs = path.join(dist, "js");
const distFonts = path.join(dist, "fonts");

async function ensureDirs() {
  for (const dir of [distCss, distJs, distFonts]) {
    await mkdir(dir, { recursive: true });
  }
}

async function inlineCss(file, seen = new Set()) {
  const absolute = path.resolve(file);
  if (seen.has(absolute)) return "";
  seen.add(absolute);

  const css = await readFile(absolute, "utf8");
  const dir = path.dirname(absolute);
  const pattern = /@import\s+url\((["']?)([^"')]+)\1\)\s*;/g;
  let output = "";
  let cursor = 0;

  for (const match of css.matchAll(pattern)) {
    output += css.slice(cursor, match.index);
    const target = path.resolve(dir, match[2]);
    output += await inlineCss(target, seen);
    cursor = match.index + match[0].length;
  }

  output += css.slice(cursor);
  return output;
}

async function minifyCss(css) {
  try {
    const { transform } = await import("lightningcss");
    const result = transform({
      filename: cssEntry,
      code: Buffer.from(css),
      minify: true,
    });
    return result.code.toString("utf8");
  } catch {
    console.warn("[css] minification skipped: lightningcss is not installed");
    return css;
  }
}

async function buildCss() {
  const source = await inlineCss(cssEntry);
  await writeFile(
    path.join(distCss, "externali-ascii.css"),
    source,
    "utf8",
  );
  const minified = await minifyCss(source);
  await writeFile(
    path.join(distCss, "externali-ascii.min.css"),
    minified,
    "utf8",
  );
  return { source, minified };
}

async function buildJs() {
  const sourceDir = path.join(root, "code", "src", "js");
  const files = ["externali-ascii-cursor.js", "externali-ascii-backdrop.js"];
  const outputs = [];

  for (const file of files) {
    const source = await readFile(path.join(sourceDir, file), "utf8");
    await writeFile(path.join(distJs, file), source, "utf8");
    outputs.push({ file, source });
  }

  try {
    const { build } = await import("esbuild");
    for (const file of files) {
      const minName = file.replace(/\.js$/, ".min.js");
      await build({
        entryPoints: [path.join(sourceDir, file)],
        outfile: path.join(distJs, minName),
        bundle: false,
        minify: true,
        format: "esm",
        target: ["es2020"],
        logLevel: "silent",
      });
    }
  } catch {
    console.warn("[js] minification skipped: esbuild is not installed");
    for (const { file, source } of outputs) {
      const minName = file.replace(/\.js$/, ".min.js");
      await writeFile(path.join(distJs, minName), source, "utf8");
    }
  }

  return outputs.map(({ file }) => file);
}

async function copyFonts() {
  const source = path.join(root, "assets", "fonts", "ascii-mono.woff2");
  try {
    await copyFile(source, path.join(distFonts, "ascii-mono.woff2"));
    await copyFile(
      path.join(root, "assets", "fonts", "LICENSE"),
      path.join(distFonts, "LICENSE"),
    );
  } catch {
    // The font is optional during early authoring. The check script reports it.
  }
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (
      entry.name === "node_modules" ||
      entry.name === "dist" ||
      entry.name === ".git" ||
      entry.name === ".generated" ||
      entry.name === ".astro"
    ) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

function parseFrontmatter(text) {
  if (!text.startsWith("---\n")) return null;
  const end = text.indexOf("\n---", 4);
  if (end === -1) return null;
  const block = text.slice(4, end);
  const data = {};
  for (const line of block.split("\n")) {
    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, raw] = match;
    let value = raw.trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
    data[key] = value;
  }
  return data;
}

async function buildManifest() {
  const version = (await readFile(path.join(root, "VERSION"), "utf8")).trim();
  const themePath = `assets/themes/ascii/v${version}`;

  const docs = [];
  for (const file of await walk(root)) {
    if (!file.endsWith(".md")) continue;
    const text = await readFile(file, "utf8");
    const data = parseFrontmatter(text);
    if (!data || !data.id) continue;
    docs.push({
      id: data.id,
      title: data.title || data.id,
      status: data.status || "draft",
      version: data.version || "0.0.0",
      summary_fr: data.summary_fr || "",
      path: path.relative(root, file).replaceAll("\\", "/"),
      examples: Array.isArray(data.examples) ? data.examples : [],
      tokens: Array.isArray(data.tokens) ? data.tokens : [],
    });
  }
  docs.sort((a, b) => a.id.localeCompare(b.id));

  const entrypoints = {
    css: `${themePath}/css/externali-ascii.min.css`,
    cursor: `${themePath}/js/externali-ascii-cursor.min.js`,
    backdrop: `${themePath}/js/externali-ascii-backdrop.min.js`,
    font: `${themePath}/fonts/ascii-mono.woff2`,
  };

  const integrity = {};
  const files = [];
  const distFiles = (await walk(dist))
    .map((file) => path.relative(dist, file).replaceAll("\\", "/"))
    .filter((relative) => relative !== "manifest.json")
    .sort();

  for (const relative of distFiles) {
    const buffer = await readFile(path.join(dist, relative));
    const hash = createHash("sha384").update(buffer).digest("base64");
    const sri = `sha384-${hash}`;
    const publicPath = `${themePath}/${relative}`;
    integrity[publicPath] = sri;
    files.push({ path: publicPath, bytes: buffer.byteLength, integrity: sri });
  }

  const manifest = {
    name: "externali-ascii",
    version,
    entrypoints,
    files,
    integrity,
    docs,
  };

  const json = `${JSON.stringify(manifest, null, 2)}\n`;
  await writeFile(path.join(root, "manifest.json"), json, "utf8");
  await writeFile(path.join(dist, "manifest.json"), json, "utf8");
}

async function main() {
  await ensureDirs();
  await buildTokens();
  const css = await buildCss();
  const js = await buildJs();
  await copyFonts();
  await buildManifest();

  const size = (text) => `${(Buffer.byteLength(text) / 1024).toFixed(1)} KB`;
  console.log(`css: ${size(css.source)} source, ${size(css.minified)} minified`);
  console.log(`js: ${js.join(", ")}`);
  console.log("manifest.json generated");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
