'use strict';

const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { dirname, join, resolve } = require('node:path');

const root = resolve(__dirname, '..');
const outputFile = join(root, 'dist', 'Unifilari-Locale.html');

function readSource(file) {
  return readFileSync(join(root, file), 'utf8');
}

function inlineAsset(tag, file) {
  const source = readSource(file);
  if (new RegExp(`</${tag}\\b`, 'i').test(source)) {
    throw new Error(`Il file ${file} contiene un tag di chiusura </${tag}>.`);
  }
  return `<${tag}>\n${source}\n</${tag}>`;
}

function buildLocal(destination = outputFile) {
  const html = readSource('index.html')
    .replace(/^[ \t]*<!-- web-only -->[\s\S]*?<!-- \/web-only -->\r?\n/gm, '')
    .replace('<title>Unifilari ATS</title>', [
      '<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'" />',
      '<title>Unifilari Locale</title>',
    ].join('\n    '))
    .replace(/<link rel="stylesheet" href="([\w.-]+\.css)(?:\?[^"]*)?"\s*\/>/g,
      (match, file) => inlineAsset('style', file))
    .replace(/<script src="([\w.-]+\.js)(?:\?[^"]*)?"><\/script>/g,
      (match, file) => inlineAsset('script', file));

  // La licenza accompagna il sorgente anche quando si condivide il file da solo.
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, html.replace('</body>', () => `<!--\n${readSource('LICENSE')}\n-->\n  </body>`));
  return destination;
}

if (require.main === module) console.log(buildLocal());

module.exports = { buildLocal };
