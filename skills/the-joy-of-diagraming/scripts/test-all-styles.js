#!/usr/bin/env node
'use strict';

const fs   = require('fs');
const path = require('path');
const { buildSvg }    = require('./generate-from-template');
const { validateSvg } = require('./validate-svg');
const { exportPng }   = require('./generate-diagram');

const RED    = '\x1b[31m';
const GREEN  = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BLUE   = '\x1b[34m';
const RESET  = '\x1b[0m';

const SKILL_DIR   = path.join(__dirname, '..');
const FIXTURES_DIR = path.join(SKILL_DIR, 'fixtures');
const TEST_DIR    = path.join(SKILL_DIR, 'test-output');

const STYLE_NAMES = {
  1: 'Flat Icon', 2: 'Dark Terminal', 3: 'Blueprint',
  4: 'Notion Clean', 5: 'Glassmorphism', 6: 'Claude Official', 7: 'OpenAI Official',
};

function run() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.mkdirSync(TEST_DIR, { recursive: true });

  console.log(`${BLUE}=== the-joy-of-diagraming — Batch Test ===${RESET}`);
  console.log(`Test directory: ${TEST_DIR}`);
  console.log(`Timestamp: ${timestamp}\n`);

  const fixtures = fs.readdirSync(FIXTURES_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => ({ file: path.join(FIXTURES_DIR, f), data: JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, f), 'utf8')) }));

  let total = 0, passed = 0, failed = 0;

  for (let style = 1; style <= 7; style++) {
    const styleName = STYLE_NAMES[style];
    console.log(`\n${YELLOW}Style ${style}: ${styleName}${RESET}`);

    const matching = fixtures.filter(f => f.data.style === style);
    if (!matching.length) {
      console.log(`  ${YELLOW}⚠ No fixtures for style ${style}${RESET}`);
      continue;
    }

    for (const { file, data } of matching) {
      const baseName  = path.basename(file, '.json');
      const svgFile   = path.join(TEST_DIR, `${baseName}_${timestamp}.svg`);
      const pngFile   = svgFile.replace('.svg', '.png');
      const tplType   = data.template_type || 'architecture';
      total++;

      process.stdout.write(`  Rendering ${baseName}... `);
      try {
        const svg = buildSvg(tplType, data);
        fs.writeFileSync(svgFile, svg, 'utf8');

        const valid = validateSvgQuiet(svgFile);
        if (!valid) throw new Error('SVG validation failed');

        exportPng(svgFile, pngFile, 1920);
        const kb = (fs.statSync(pngFile).size / 1024).toFixed(1);
        console.log(`${GREEN}✓ Pass${RESET} (${kb} KB)`);
        passed++;
      } catch (err) {
        console.log(`${RED}✗ Fail${RESET} — ${err.message}`);
        failed++;
      }
    }
  }

  console.log('\n========================================');
  console.log(`${BLUE}Test Summary${RESET}`);
  console.log('----------------------------------------');
  console.log(`Total:  ${total}`);
  console.log(`${GREEN}Passed: ${passed}${RESET}`);
  console.log(`${RED}Failed: ${failed}${RESET}`);

  if (failed === 0) { console.log(`\n${GREEN}✓ All tests passed!${RESET}`); }
  else              { console.log(`\n${RED}✗ Some tests failed${RESET}`); process.exit(1); }
}

function validateSvgQuiet(svgPath) {
  const content = fs.readFileSync(svgPath, 'utf8');
  const { XMLValidator } = require('fast-xml-parser');
  const result = XMLValidator.validate(content, { allowBooleanAttributes: true });
  if (result !== true) return false;
  if (!content.includes('</svg>')) return false;
  const refs  = [...content.matchAll(/marker-end="url\(#([^)]+)\)"/g)].map(m => m[1]);
  const defs  = new Set([...content.matchAll(/<marker id="([^"]+)"/g)].map(m => m[1]));
  return refs.every(r => defs.has(r));
}

run();
