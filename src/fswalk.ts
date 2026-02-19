import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_EXCLUDES = new Set(['node_modules', '.git', 'dist', 'build', '.next']);

export async function walkFiles(root: string): Promise<string[]> {
  const out: string[] = [];

  async function walk(dir: string) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (DEFAULT_EXCLUDES.has(e.name)) continue;
        await walk(full);
      } else if (e.isFile()) {
        out.push(full);
      }
    }
  }

  await walk(root);
  return out;
}
