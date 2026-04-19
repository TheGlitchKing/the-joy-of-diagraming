#!/usr/bin/env node
// the-joy-of-diagraming SessionStart hook — update-nudge only.

import { runSessionStart } from "@theglitchking/claude-plugin-runtime";

await runSessionStart({
  packageName: "@theglitchking/the-joy-of-diagraming",
  pluginName: "the-joy-of-diagraming",
  configFile: "the-joy-of-diagraming.json",
});
