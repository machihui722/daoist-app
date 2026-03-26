const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  'src/pages/Meditation.tsx',
  'src/pages/Wisdom.tsx',
  'src/pages/Profile.tsx'
];

const replacements = [
  { from: /text-primary/g, to: 'text-gilded' },
  { from: /bg-primary/g, to: 'bg-gilded' },
  { from: /border-primary/g, to: 'border-gilded' },
  { from: /font-display/g, to: 'font-clerical' },
  { from: /text-emerald/g, to: 'text-warm-gold' },
  { from: /bg-emerald/g, to: 'bg-warm-gold' },
  { from: /border-emerald/g, to: 'border-warm-gold' },
  { from: /text-cinnabar/g, to: 'text-dark-red' },
  { from: /bg-cinnabar/g, to: 'bg-dark-red' },
  { from: /border-cinnabar/g, to: 'border-dark-red' },
  { from: /bg-white\/40/g, to: 'bg-black/20' },
  { from: /bg-white\/20/g, to: 'bg-black/30' },
  { from: /bg-white\/10/g, to: 'bg-black/20' },
  { from: /dark:bg-black\/20/g, to: '' },
  { from: /dark:bg-black\/30/g, to: '' },
  { from: /dark:text-slate-400/g, to: 'text-warm-gold/60' },
  { from: /text-slate-500/g, to: 'text-warm-gold/60' },
  { from: /text-slate-600/g, to: 'text-warm-gold/80' },
  { from: /text-slate-400/g, to: 'text-warm-gold/40' },
  { from: /text-slate-300/g, to: 'text-warm-gold/20' },
  { from: /text-slate-200/g, to: 'text-warm-gold/10' },
  { from: /bg-slate-100/g, to: 'bg-gilded/5' },
  { from: /bg-slate-800/g, to: 'bg-gilded/10' },
  { from: /bg-slate-900/g, to: 'bg-gilded/20' },
  { from: /border-slate-200/g, to: 'border-gilded/10' },
  { from: /border-slate-700/g, to: 'border-gilded/20' },
  { from: /border-slate-800/g, to: 'border-gilded/30' },
];

filesToUpdate.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    replacements.forEach(r => {
      content = content.replace(r.from, r.to);
    });
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
