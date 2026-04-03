import { readFileSync, writeFileSync, existsSync } from 'node:fs';

function read(path) {
  if (!existsSync(path)) throw new Error(`Expected CSS file not found: ${path}`);
  return readFileSync(path, 'utf8');
}

const animate = read('dist/animate.min.css');
const banner  = read('dist/components/Banner/Banner.module.css');
const popout  = read('dist/components/Popout/Popout.module.css');
const slideIn = read('dist/components/SlideIn/SlideIn.module.css');

writeFileSync('dist/Banner.css',  animate + '\n' + banner);
writeFileSync('dist/Popout.css',  animate + '\n' + popout);
writeFileSync('dist/SlideIn.css', animate + '\n' + slideIn);
writeFileSync('dist/style.css',   animate + '\n' + banner + '\n' + popout + '\n' + slideIn);

console.log('CSS bundles written: Banner.css, Popout.css, SlideIn.css, style.css');
