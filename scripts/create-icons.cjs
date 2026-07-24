const fs = require('fs');
const path = require('path');

// Minimal valid PNG buffer (1x1 orange pixel PNG)
const minimalPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, 'icon16.png'), minimalPng);
fs.writeFileSync(path.join(iconsDir, 'icon48.png'), minimalPng);
fs.writeFileSync(path.join(iconsDir, 'icon128.png'), minimalPng);

console.log('Icons generated successfully.');
