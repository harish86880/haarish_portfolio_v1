import re

path = r'c:\Users\haris\OneDrive\Desktop\harish-portfolio\public\games\spacerunner\index.html'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

start_idx = content.find('// LEVEL 3+ BOSS:')
end_idx = content.find('if (this.state === \'defeat\') {', start_idx)

if start_idx != -1 and end_idx != -1:
    before = content[:start_idx]
    block = content[start_idx:end_idx]
    after = content[end_idx:]

    # Add the variables
    vars_code = '''// LEVEL 3+ BOSS: VOID DREADNOUGHT — APOCALYPTIC TERROR
          let bossHex = '#b900ff';
          let bossRGB = '185,0,255';
          if (this.level === 4) {
            bossHex = '#00ffcc';
            bossRGB = '0,255,204';
          } else if (this.level >= 5) {
            bossHex = '#ff4400';
            bossRGB = '255,68,0';
          }
          
          //'''
    block = block.replace('// LEVEL 3+ BOSS:', vars_code, 1)

    # Replace hex
    block = block.replace(r"'#b900ff'", 'bossHex')

    # Replace rgb strings wrapped in single quotes: 'rgba(185,0,255,X)' -> gba(,X)
    block = re.sub(r"'rgba\(185,0,255,([^']+)\)'", r'gba(,\1)', block)
    
    # Replace rgb strings already in backticks: gba(185,0,255,X) -> gba(,X)
    block = block.replace('185,0,255', '')

    with open(path, 'w', encoding='utf-8') as f:
        f.write(before + block + after)
    print('Updated successfully.')
else:
    print('Could not find bounds')
