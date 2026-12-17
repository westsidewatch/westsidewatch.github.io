'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.join(__dirname, 'fonts');
const ttf = path.join(root, 'ZhuqueFangsong-Regular.ttf');
const hashes = require('./fonts/zhuque-sha256.json');

function prepare(destination = root) {
  const target = path.resolve(destination);
  for (const [name, expected] of Object.entries(hashes)) {
    const file = path.join(root, name);
    const data = fs.readFileSync(file);
    if (createHash('sha256').update(data).digest('hex') !== expected) {
      throw new Error('Zhuque v0.212 checksum mismatch: ' + file);
    }
    if (target !== root) {
      const output = path.join(target, name);
      fs.mkdirSync(path.dirname(output), {recursive: true});
      fs.writeFileSync(output, data);
    }
  }
  return path.join(target, path.basename(ttf));
}
module.exports = {ttf, prepare};
if (require.main === module) console.log(prepare());
