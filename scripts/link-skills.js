#!/usr/bin/env node
// Postinstall — delegates to @theglitchking/claude-plugin-runtime.
// Symlinks skills/the-joy-of-diagraming/ (which contains SKILL.md plus
// its supporting scripts/, references/, templates/, fixtures/, assets/)
// into <project>/.claude/skills/ so Claude Code discovers the skill.

import { runPostinstall } from "@theglitchking/claude-plugin-runtime";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

try {
  runPostinstall({
    packageName: "@theglitchking/the-joy-of-diagraming",
    pluginName: "the-joy-of-diagraming",
    configFile: "the-joy-of-diagraming.json",
    skillsDir: "skills",
    packageRoot,
    hookCommand:
      "node ./node_modules/@theglitchking/the-joy-of-diagraming/hooks/session-start.js",
  });
} catch (err) {
  console.warn(`[the-joy-of-diagraming] postinstall failed: ${err?.message || err}`);
}
