import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import yauzl from 'yauzl';
import * as tar from 'tar';

export type PreparedInput = {
  kind: 'dir' | 'tempdir';
  root: string;
  cleanup?: () => Promise<void>;
};

async function mkTempDir(prefix: string) {
  return await fs.mkdtemp(path.join(os.tmpdir(), prefix));
}

function isWithin(baseDir: string, entryPath: string): boolean {
  const resolved = path.resolve(baseDir, entryPath);
  const base = path.resolve(baseDir) + path.sep;
  return resolved.startsWith(base);
}

export async function prepareInput(inputPath: string): Promise<PreparedInput> {
  const st = await fs.stat(inputPath);
  if (st.isDirectory()) return { kind: 'dir', root: inputPath };

  const lower = inputPath.toLowerCase();
  const tmp = await mkTempDir('agent-skill-scan-');

  if (lower.endsWith('.tgz') || lower.endsWith('.tar.gz') || lower.endsWith('.tar')) {
    await tar.extract({
      file: inputPath,
      cwd: tmp,
      strict: true,
      filter: (p) => isWithin(tmp, p),
    });
    // npm pack tarballs usually contain a top-level "package/" folder
    const pkgDir = path.join(tmp, 'package');
    try {
      const pkgSt = await fs.stat(pkgDir);
      if (pkgSt.isDirectory()) {
        return { kind: 'tempdir', root: pkgDir, cleanup: () => fs.rm(tmp, { recursive: true, force: true }) };
      }
    } catch {
      // ignore
    }
    return { kind: 'tempdir', root: tmp, cleanup: () => fs.rm(tmp, { recursive: true, force: true }) };
  }

  if (lower.endsWith('.zip')) {
    await unzip(inputPath, tmp);
    return { kind: 'tempdir', root: tmp, cleanup: () => fs.rm(tmp, { recursive: true, force: true }) };
  }

  // Unknown file type: treat as error
  await fs.rm(tmp, { recursive: true, force: true });
  throw new Error(`Unsupported input type: ${inputPath}`);
}

function unzip(zipPath: string, outDir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    yauzl.open(zipPath, { lazyEntries: true }, (err: any, zip: any) => {
      if (err || !zip) return reject(err);
      zip.readEntry();
      zip.on('entry', (entry: any) => {
        const p = entry.fileName.replace(/\\/g, '/');
        if (!isWithin(outDir, p)) {
          zip.readEntry();
          return;
        }

        const dest = path.join(outDir, p);
        if (/\/$/.test(p)) {
          fs.mkdir(dest, { recursive: true }).then(() => zip.readEntry(), reject);
          return;
        }

        fs.mkdir(path.dirname(dest), { recursive: true })
          .then(
            () =>
              new Promise<void>((res, rej) => {
                zip.openReadStream(entry, (e: any, stream: any) => {
                  if (e || !stream) return rej(e);
                  const chunks: Buffer[] = [];
                  stream.on('data', (c: any) => chunks.push(c));
                  stream.on('end', () => {
                    fs.writeFile(dest, Buffer.concat(chunks)).then(res, rej);
                  });
                  stream.on('error', rej);
                });
              }),
          )
          .then(() => zip.readEntry())
          .catch(reject);
      });
      zip.on('end', () => resolve());
      zip.on('error', reject);
    });
  });
}
