const fs = require('fs');
const path = 'c:\\Users\\haris\\OneDrive\\Desktop\\harish-portfolio\\public\\games\\spacerunner\\index.html';
let content = fs.readFileSync(path, 'utf8');

const startIdx = content.indexOf('// LEVEL 3+ BOSS: VOID DREADNOUGHT');
const endIdx = content.indexOf('if (this.state === \'defeat\') {', startIdx);

if (startIdx !== -1 && endIdx !== -1) {
    const before = content.substring(0, startIdx);
    let block = content.substring(startIdx, endIdx);
    const after = content.substring(endIdx);

    const varsCode = // LEVEL 3+ BOSS: VOID DREADNOUGHT / QUANTUM ANNIHILATOR / OMEGA DESTROYER
          let bossHex = '#b900ff';
          let bossRGB = '185,0,255';
          if (this.level === 4) {
            bossHex = '#00ffcc';
            bossRGB = '0,255,204';
          } else if (this.level >= 5) {
            bossHex = '#ff4400';
            bossRGB = '255,68,0';
          };
          
    block = block.replace('// LEVEL 3+ BOSS: VOID DREADNOUGHT', varsCode);

    block = block.split(\'#b900ff'\).join('bossHex');
    block = block.replace(/'rgba\\(185,0,255,([^']+)\\)'/g, '\gba(\\,)\');
    block = block.split('185,0,255').join('\\');

    fs.writeFileSync(path, before + block + after, 'utf8');
    console.log('Updated successfully.');
} else {
    console.log('Could not find bounds');
}
