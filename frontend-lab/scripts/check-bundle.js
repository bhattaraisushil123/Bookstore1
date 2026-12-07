
import fs from 'node:fs';
import path from 'node:path';

const assetsDir = 'dist/assets';
const MAX_SIZE = 250 * 1024;

const files = fs.readdirSync(assetsDir);

let failed = false;

for (const file of files) {
  if (!file.endsWith('.js')) continue;

  const filePath = path.join(assetsDir, file);
  const size = fs.statSync(filePath).size;

  console.log(
    `${file}: ${(size / 1024).toFixed(2)} KB`
  );

  if (size > MAX_SIZE) {
    console.error(`FAILED: ${file} exceeds 250 KB`);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log('All JavaScript chunks are within budget.');
