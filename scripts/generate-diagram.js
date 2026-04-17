#!/usr/bin/env node
'use strict';

const fs   = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');
const { validateSvg } = require('./validate-svg');

const RED   = '\x1b[31m';
const GREEN = '\x1b[32m';
const BLUE  = '\x1b[34m';
const RESET = '\x1b[0m';

const VALID_TYPES = new Set([
  'architecture','data-flow','flowchart','sequence','comparison','timeline',
  'mind-map','agent','memory','use-case','class','state-machine','er-diagram','network-topology',
]);

function exportPng(svgPath, pngPath, width = 1920) {
  const svgContent = fs.readFileSync(svgPath, 'utf8');
  const resvg = new Resvg(svgContent, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: true },
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();
  fs.writeFileSync(pngPath, pngBuffer);
  const kb = (pngBuffer.length / 1024).toFixed(1);
  console.log(`${GREEN}✓ PNG exported: ${pngPath} (${kb} KB)${RESET}`);
}

function run(options = {}) {
  const { type, style = '1', outputPath, width = 1920, noValidate = false } = options;

  if (!type) { console.error(`${RED}Error: Diagram type is required${RESET}`); process.exit(1); }
  if (!VALID_TYPES.has(type)) { console.error(`${RED}Error: Invalid type '${type}'. Valid: ${[...VALID_TYPES].join(', ')}${RESET}`); process.exit(1); }

  const baseName = outputPath || `${type}-style${style}`;
  const svgFile  = baseName.endsWith('.svg') ? baseName : `${baseName}.svg`;
  const pngFile  = svgFile.replace(/\.svg$/, '.png');

  if (!fs.existsSync(svgFile)) {
    console.log(`${RED}SVG file not found: ${svgFile}${RESET}`);
    console.log('Generate the SVG first with: node scripts/generate-from-template.js');
    process.exit(1);
  }

  console.log(`${BLUE}Processing ${type} diagram (style ${style})...${RESET}`);

  if (!noValidate) {
    const ok = validateSvg(svgFile);
    if (!ok) { console.error(`${RED}Validation failed — aborting PNG export${RESET}`); process.exit(1); }
  }

  exportPng(svgFile, pngFile, width);
  console.log(`${GREEN}Done${RESET}`);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '-t': case '--type':        opts.type        = args[++i]; break;
      case '-s': case '--style':       opts.style       = args[++i]; break;
      case '-o': case '--output':      opts.outputPath  = args[++i]; break;
      case '-w': case '--width':       opts.width       = parseInt(args[++i], 10); break;
      case '--no-validate':            opts.noValidate  = true; break;
    }
  }
  run(opts);
}

module.exports = { exportPng, run };
