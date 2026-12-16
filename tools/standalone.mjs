// Bundle the demo and the exact implementation without an external build tool.
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const page = read('examples/pupil.html');
const observer = read('src/observer.mjs');
const marker = "import { steadyPupil } from '../src/observer.mjs';";
if (page.split(marker).length !== 2 || /<\/script/i.test(observer)) {
  throw new Error('Review the demo before inlining the observer');
}
process.stdout.write(page.replace(marker, () => observer));
