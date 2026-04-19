# Dependency Research: the-joy-of-diagraming

#research #dependencies #packages

## Goal
Replace system-level deps (rsvg-convert, xmllint, python3 scripts) with npm packages optimized for **LLM programmatic use** — no system binaries required, pure Node.js API.

---

## Current Deps & Problems

| Current | Problem |
|---------|---------|
| `rsvg-convert` (system binary) | Must be installed by user, breaks in CI, not cross-platform |
| `xmllint` (system binary) | Optional but same issue — skipped silently if missing |
| `python3 generate-from-template.py` | Subprocess call, 1,500-line Python file, hard for LLM to modify inline |
| `bash` scripts | Shell subprocess overhead, platform-specific |

---

## Recommended Replacements

### 1. SVG → PNG: `@resvg/resvg-js`

- **What**: Rust-based SVG renderer via napi-rs, pre-compiled native binaries per platform
- **Why over `rsvg-convert`**: Zero system deps, pure npm install, correct SVG spec compliance, cross-platform (macOS Apple Silicon, Linux x64/arm64, Windows)
- **Why over `sharp`**: sharp has 43M weekly downloads but is a general image processor — SVG rendering via libvips has known limitations. resvg-js is purpose-built for SVG → PNG at spec-correct fidelity
- **Performance**: ~12 ops/s (resvg-js) vs ~9 ops/s (sharp) for SVG-specific workloads
- **API**: Simple — `const { Resvg } = require('@resvg/resvg-js'); const png = new Resvg(svgString).render().asPng()`
- **Downloads**: ~827K/week, actively maintained
- **Install**: `npm install @resvg/resvg-js`

### 2. XML/SVG Validation: `fast-xml-parser`

- **What**: Pure JS XML validator/parser, no C bindings, no system deps
- **Why**: Replaces `xmllint` entirely. 4,000+ dependents, v5.6.0 last published ~15hrs ago (extremely active), fastest pure-JS XML implementation
- **API**: `const { XMLParser, XMLValidator } = require('fast-xml-parser'); XMLValidator.validate(svgString)`
- **Install**: `npm install fast-xml-parser`

### 3. Python SVG Generator: Keep or Port?

- **Option A — Keep Python**: Python3 is universally available; 1,500-line generator is complex logic
- **Option B — Port to JS**: Better for LLM (can generate/patch inline), no subprocess, faster for programmatic use
- **Recommendation**: Port the core `build_svg()` logic to a JS module. LLMs can call `require('./scripts/generate-from-template.js')` directly without shell exec overhead.

### 4. Considered & Rejected

| Package | Reason rejected |
|---------|----------------|
| `satori` (Vercel) | Converts HTML/CSS → SVG; we generate SVG directly, not relevant |
| `svg2png-wasm` | Deprecated; author redirects to resvg-js |
| `@resvg/resvg-wasm` | WASM variant, last published 2 years ago; use native resvg-js instead |
| `convert-svg-to-png` | Uses headless Chromium/Puppeteer — massive overhead for LLM use |
| `sharp` | General image processor; SVG rendering is secondary, not spec-complete |

---

## Proposed `package.json` deps

```json
{
  "dependencies": {
    "@resvg/resvg-js": "^2.6.2",
    "fast-xml-parser": "^5.6.0"
  }
}
```

No system packages required. Node >=14, Python optional (if keeping generator as Python).

---

## Sources

- https://www.npmjs.com/package/@resvg/resvg-js
- https://github.com/thx/resvg-js
- https://github.com/NaturalIntelligence/fast-xml-parser
- https://www.npmjs.com/package/fast-xml-parser
- https://sharp.pixelplumbing.com/
- https://github.com/privatenumber/sharp-vs-resvgjs
