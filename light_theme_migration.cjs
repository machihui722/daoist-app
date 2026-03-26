const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');
const componentsDir = path.join(__dirname, 'src', 'components');

const replaceRules = [
  // Backgrounds
  { from: /bg-ink-black/g, to: 'bg-off-white' },
  { from: /bg-deep-brown\/90/g, to: 'bg-white/90' },
  { from: /bg-deep-brown\/80/g, to: 'bg-white/80' },
  { from: /bg-deep-brown\/60/g, to: 'bg-white/60' },
  { from: /bg-deep-brown\/40/g, to: 'bg-white/40' },
  { from: /bg-deep-brown\/20/g, to: 'bg-white/20' },
  { from: /bg-deep-brown/g, to: 'bg-paper' },
  { from: /bg-black\/80/g, to: 'bg-black/40' },
  { from: /bg-black\/60/g, to: 'bg-black/30' },
  { from: /bg-black\/40/g, to: 'bg-white/60' },
  { from: /bg-black\/30/g, to: 'bg-white/50' },
  { from: /bg-black\/20/g, to: 'bg-white/40' },
  { from: /bg-black\/10/g, to: 'bg-white/20' },
  
  // Text colors
  { from: /text-gilded\/80/g, to: 'text-deep-brown/80' },
  { from: /text-gilded\/60/g, to: 'text-deep-brown/60' },
  { from: /text-gilded\/40/g, to: 'text-deep-brown/40' },
  { from: /text-gilded\/30/g, to: 'text-deep-brown/30' },
  { from: /text-gilded\/20/g, to: 'text-deep-brown/20' },
  { from: /text-gilded/g, to: 'text-deep-brown' },
  
  { from: /text-warm-gold\/80/g, to: 'text-deep-brown/70' },
  { from: /text-warm-gold\/60/g, to: 'text-deep-brown/60' },
  { from: /text-warm-gold\/40/g, to: 'text-deep-brown/50' },
  { from: /text-warm-gold\/30/g, to: 'text-deep-brown/40' },
  { from: /text-warm-gold\/20/g, to: 'text-deep-brown/30' },
  { from: /text-warm-gold/g, to: 'text-deep-brown/80' },
  
  { from: /text-off-white/g, to: 'text-ink-black' },
  
  // Borders
  { from: /border-gilded\/40/g, to: 'border-deep-brown/20' },
  { from: /border-gilded\/30/g, to: 'border-deep-brown/15' },
  { from: /border-gilded\/20/g, to: 'border-deep-brown/10' },
  { from: /border-gilded\/10/g, to: 'border-deep-brown/5' },
  { from: /border-gilded/g, to: 'border-deep-brown/30' },
  
  // Gradients
  { from: /from-ink-black/g, to: 'from-off-white' },
  { from: /to-ink-black/g, to: 'to-off-white' },
  { from: /via-ink-black/g, to: 'via-off-white' },
];

function processDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf-8');
      let originalContent = content;
      for (const rule of replaceRules) {
        content = content.replace(rule.from, rule.to);
      }
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf-8');
        console.log(`Updated ${file}`);
      }
    }
  }
}

processDir(pagesDir);
processDir(componentsDir);
