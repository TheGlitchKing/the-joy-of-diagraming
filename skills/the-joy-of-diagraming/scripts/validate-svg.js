#!/usr/bin/env node
'use strict';

const fs = require('fs');
const { XMLValidator } = require('fast-xml-parser');

const RED    = '\x1b[31m';
const GREEN  = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RESET  = '\x1b[0m';

function pass(msg)  { console.log(`${GREEN}✓ Pass${RESET}  ${msg}`); }
function fail(msg)  { console.log(`${RED}✗ Fail${RESET}  ${msg}`); }
function warn(msg)  { console.log(`${YELLOW}⚠ Warn${RESET}  ${msg}`); }

function validateSvg(svgPath) {
  if (!fs.existsSync(svgPath)) {
    console.error(`${RED}Error: File not found: ${svgPath}${RESET}`);
    process.exit(1);
  }

  console.log(`Validating SVG: ${svgPath}`);
  console.log('----------------------------------------');

  const content = fs.readFileSync(svgPath, 'utf8');
  let failures = 0;

  // 1. XML well-formedness via fast-xml-parser
  process.stdout.write('Checking XML syntax... ');
  const result = XMLValidator.validate(content, { allowBooleanAttributes: true });
  if (result === true) {
    pass('');
  } else {
    fail(result.err ? result.err.msg : 'Invalid XML');
    failures++;
  }

  // 2. Tag balance (open vs close)
  process.stdout.write('Checking tag balance... ');
  const openTags  = (content.match(/<[A-Za-z][A-Za-z0-9:-]*/g) || []).filter(t => !t.startsWith('</')).length;
  const selfClose = (content.match(/\/>/g) || []).length;
  const closeTags = (content.match(/<\/[A-Za-z][A-Za-z0-9:-]*>/g) || []).length;
  const totalClose = selfClose + closeTags;
  if (openTags === totalClose) {
    pass(`${openTags} tags`);
  } else {
    fail(`${openTags} open, ${totalClose} close`);
    failures++;
  }

  // 3. Attribute quotes
  process.stdout.write('Checking attribute quotes... ');
  const unquoted = (content.match(/[a-z-]+=[^"'> ]/g) || []).length;
  if (unquoted === 0) {
    pass('');
  } else {
    fail(`${unquoted} unquoted attributes`);
    failures++;
  }

  // 4. Unescaped entities in text content
  process.stdout.write('Checking text entities... ');
  const textChunks = content.match(/>([^<]*)</g) || [];
  let entityIssues = 0;
  for (const chunk of textChunks) {
    const inner = chunk.slice(1, -1).replace(/&(amp|lt|gt|quot|apos);/g, '');
    if (inner.includes('&')) entityIssues++;
  }
  if (entityIssues === 0) pass('');
  else warn(`${entityIssues} potential unescaped entities`);

  // 5. Marker references
  process.stdout.write('Checking marker references... ');
  const markerRefs  = [...content.matchAll(/marker-end="url\(#([^)]+)\)"/g)].map(m => m[1]);
  const markerDefs  = new Set([...content.matchAll(/<marker id="([^"]+)"/g)].map(m => m[1]));
  const missing     = [...new Set(markerRefs)].filter(ref => !markerDefs.has(ref));
  if (missing.length === 0) {
    pass('');
  } else {
    fail(`Missing markers: ${missing.join(', ')}`);
    failures++;
  }

  // 6. Closing </svg> tag
  process.stdout.write('Checking closing tag... ');
  if (content.includes('</svg>')) pass('');
  else { fail('missing </svg>'); failures++; }

  // 7. @import check (breaks resvg-js)
  process.stdout.write('Checking for @import... ');
  if (content.includes('@import')) {
    fail('@import found — will break resvg-js rendering');
    failures++;
  } else {
    pass('');
  }

  console.log('----------------------------------------');
  if (failures === 0) {
    console.log('Validation complete');
    return true;
  }
  console.log(`${RED}Validation failed (${failures} error(s))${RESET}`);
  return false;
}

if (require.main === module) {
  const svgPath = process.argv[2];
  if (!svgPath) {
    console.error('Usage: node validate-svg.js <svg-file>');
    process.exit(1);
  }
  const ok = validateSvg(svgPath);
  process.exit(ok ? 0 : 1);
}

module.exports = { validateSvg };
