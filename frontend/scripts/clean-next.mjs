import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const targets = [".next", ".turbo"];

for (const name of targets) {
  const dir = path.join(root, name);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(`Removed ${name}/`);
  } catch (e) {
    console.warn(`Could not remove ${name}/:`, e.message);
  }
}