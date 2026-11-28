const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
}

const targetDir = path.resolve(__dirname, '../node_modules/html2canvas');
if (fs.existsSync(targetDir)) {
  const allJsFiles = walk(targetDir);
  let patchedCount = 0;

  allJsFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;

    // 1. Prevent unsupported color function throws
    if (content.includes('unsupported color function')) {
      content = content.replace(/throw new Error\(\s*\"Attempting to parse an unsupported color function[^\n\r;]+;/g, 'return 0;');
      content = content.replace(/throw new Error\(\s*'Attempting to parse an unsupported color function[^\n\r;]+;/g, 'return 0;');
      modified = true;
    }

    // 2. Prevent opaque black box shadow defaults
    if (content.includes('color: 0x000000ff')) {
      content = content.replace(/color:\s*0x000000ff/g, 'color: 0x00000000');
      modified = true;
    }

    // 3. Support 4-digit and 8-digit hex colors in HASH_TOKEN
    if (content.includes('value.type === 5 /* HASH_TOKEN */') && !content.includes('value.value.length === 4')) {
      const addition = `if (value.value.length === 4) {
                    var r = value.value.substring(0, 1);
                    var g = value.value.substring(1, 2);
                    var b = value.value.substring(2, 3);
                    var a = value.value.substring(3, 4);
                    return pack(parseInt(r + r, 16), parseInt(g + g, 16), parseInt(b + b, 16), parseInt(a + a, 16) / 255);
                }
                if (value.value.length === 8) {
                    var r = value.value.substring(0, 2);
                    var g = value.value.substring(2, 4);
                    var b = value.value.substring(4, 6);
                    var a = value.value.substring(6, 8);
                    return pack(parseInt(r, 16), parseInt(g, 16), parseInt(b, 16), parseInt(a, 16) / 255);
                }
                if (value.value.length === 6) {`;
      content = content.replace('if (value.value.length === 6) {', addition);
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(file, content, 'utf8');
      patchedCount++;
    }
  });

  console.log(`[patch-html2canvas] Patched ${patchedCount} files in html2canvas`);
}
