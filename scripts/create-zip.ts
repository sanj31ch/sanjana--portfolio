import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  'data',
  'uploads',
  'downloads',
  'build',
  '.next',
  '.vercel',
]);

const IGNORED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  '.DS_Store',
]);

function walkDirectory(dirPath: string, rootDir: string, zip: JSZip) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    if (entry.name.startsWith('.env') && entry.name !== '.env.example') continue;
    if (IGNORED_FILES.has(entry.name)) continue;

    const fullPath = path.join(dirPath, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

    // Never include attached PDF briefs or temporary downloads in the source ZIP
    if (relPath.startsWith('public/assets/aistudio') || relPath.startsWith('public/downloads')) {
      continue;
    }

    if (entry.isDirectory()) {
      walkDirectory(fullPath, rootDir, zip);
    } else if (entry.isFile()) {
      const content = fs.readFileSync(fullPath);
      zip.file(relPath, content);
    }
  }
}

export async function generateProjectZipBuffer(rootDir = process.cwd()): Promise<Buffer> {
  const zip = new JSZip();
  walkDirectory(rootDir, rootDir, zip);
  return zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
}

// Allow running directly via `npm run export-zip`
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith('create-zip.ts');

if (isDirectRun) {
  (async () => {
    const rootDir = process.cwd();
    const outDir = path.join(rootDir, 'public', 'downloads');
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, 'sanjana-chinta-portfolio.zip');
    const buffer = await generateProjectZipBuffer(rootDir);
    fs.writeFileSync(outPath, buffer);
    console.log(`Generated downloadable ZIP archive at: ${outPath} (${buffer.byteLength} bytes)`);
  })();
}
