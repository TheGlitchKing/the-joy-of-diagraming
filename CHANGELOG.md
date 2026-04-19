# Changelog

## [2.0.0] — 2026-04-19

First release distributed as a Claude Code marketplace plugin. This is
a restructure — the skill content has moved into a standard
`skills/the-joy-of-diagraming/` subdirectory so Claude Code's plugin
loader can auto-discover it.

### Breaking changes

- **Skill files moved** from repo root to `skills/the-joy-of-diagraming/`:
  - `SKILL.md` → `skills/the-joy-of-diagraming/SKILL.md`
  - `scripts/` → `skills/the-joy-of-diagraming/scripts/`
  - `references/` → `skills/the-joy-of-diagraming/references/`
  - `templates/` → `skills/the-joy-of-diagraming/templates/`
  - `fixtures/` → `skills/the-joy-of-diagraming/fixtures/`
  - `assets/` → `skills/the-joy-of-diagraming/assets/`
- **Package is now ESM** (`"type": "module"`) and requires Node >= 20.
- **`main` field** repoints to the new skill location:
  `skills/the-joy-of-diagraming/SKILL.md`.
- **npm test/validate/generate/export scripts** updated to use the new
  paths.

### Migration

If you previously ran the skill's helper scripts directly with paths
like `node scripts/generate-diagram.js`, update to
`node skills/the-joy-of-diagraming/scripts/generate-diagram.js` — or,
from the skill's own directory, just `node scripts/generate-diagram.js`
continues to work.

For users who install via `npx skills add the-glitch-king/the-joy-of-diagraming`:
the skills CLI finds `SKILL.md` anywhere in the tarball, so existing
install commands keep working.

For users who want the Claude Code marketplace plugin path (new in
2.0.0):

```
/plugin marketplace add TheGlitchKing/the-joy-of-diagraming
/plugin install the-joy-of-diagraming@the-joy-of-diagraming-marketplace
```

Or install as a project-level npm dep:

```bash
npm install --save-dev @theglitchking/the-joy-of-diagraming
```

### Added

- `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` —
  this plugin is now installable from the Claude Code plugin
  marketplace, not just the skills CLI or raw npm.
- Adopts `@theglitchking/claude-plugin-runtime@^0.1.0` for standardized
  update-policy management across all Glitch Kingdom plugins.
- Postinstall (`scripts/link-skills.js`) symlinks
  `skills/the-joy-of-diagraming/` into `<project>/.claude/skills/` so
  Claude Code picks it up automatically when installed as a project
  dep, and registers a SessionStart hook (with plugin-vs-npm dedup).
- SessionStart hook checks npm for a newer version at session start
  (policy-aware: `off` / `nudge` / `auto`, 3s budget, 6h cache,
  CI-skip).
- Slash + CLI subcommands:
  - `/the-joy-of-diagraming:update` / CLI `update`
  - `/the-joy-of-diagraming:policy [auto|nudge|off]` / CLI `policy`
  - `/the-joy-of-diagraming:status` / CLI `status`
  - `/the-joy-of-diagraming:relink` / CLI `relink`
- Added to the
  [`glitch-kingdom-of-plugins`](https://github.com/TheGlitchKing/glitch-kingdom-of-plugins)
  marketplace catalog.

### Env-var opt-outs

| Variable | Effect |
|---|---|
| `THE_JOY_OF_DIAGRAMING_UPDATE_POLICY` | One-shot policy override |
| `THE_JOY_OF_DIAGRAMING_SKIP_LINK=1` | Skip skill symlinking in postinstall |
| `THE_JOY_OF_DIAGRAMING_SKIP_HOOK_REGISTER=1` | Skip writing the SessionStart hook into `.claude/settings.json` |

---

## [1.0.4] and earlier

See git history:
https://github.com/TheGlitchKing/the-joy-of-diagraming/commits/main
