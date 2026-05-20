import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const standalone = path.join(root, '.next', 'standalone');

function copyIfExists(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
}

copyIfExists(path.join(root, 'public'), path.join(standalone, 'public'));
copyIfExists(path.join(root, '.next', 'static'), path.join(standalone, '.next', 'static'));
console.log('CloudBase standalone assets copied.');
