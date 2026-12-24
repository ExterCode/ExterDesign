import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const DEFAULT_SKIP = new Set(["node_modules", ".git", "dist", ".generated", ".astro"]);

export async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

export async function walk(dir, skip = DEFAULT_SKIP) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full, skip)));
    else files.push(full);
  }
  return files;
}

export function parseFrontmatter(text) {
  const normalised = text.replaceAll("\r\n", "\n");
  if (!normalised.startsWith("---\n")) return null;
  const end = normalised.indexOf("\n---", 4);
  if (end === -1) return null;
  const block = normalised.slice(4, end);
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

export async function readVersion(root) {
  const raw = await readFile(path.join(root, "VERSION"), "utf8");
  const version = raw.trim();
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`VERSION is not semantic versioning: ${version}`);
  }
  return version;
}
