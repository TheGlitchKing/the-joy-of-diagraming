# template-ai-workspace

A batteries-included template for Claude Code AI workspaces. Clone it, run one script, and get a fully configured environment with planning, documentation, project mapping, semantic search, and skill authoring out of the box.

## Prerequisites

- **Node.js** >= 20
- **Python** >= 3.8
- **Git**
- **Claude Code** CLI installed

## Installation

```bash
# Create a new repo from the template
gh repo create my-project --template TheGlitchKing/template-ai-workspace --private --clone

# Enter the project
cd my-project

# Install all plugins and dependencies
bash .claude/scripts/setup.sh
```

## What gets installed

| Plugin | Type | What it does |
|---|---|---|
| **persistent-planning** | Skill + command | Structured planning system with persistent markdown files. Run `/start-planning "task"` to initialize. |
| **babel-fish** | Skill + rules + hooks | Auto-generates a project map of routes, models, imports, and vocabulary. Regenerates on every commit. |
| **hit-em-with-the-docs** | npm CLI | Self-managing documentation system with 15 domains, pattern discovery, and hierarchical structure. |
| **semantic-pages** | MCP server | Semantic search + knowledge graph over markdown files. 21 tools for search, CRUD, tagging, and graph traversal. |
| **skill-creator** | Claude Code plugin | Create, modify, and evaluate Claude Code skills. |
| **statusline** | Built-in (no install) | Displays model, git branch, and context usage in the Claude Code status bar. |

## Directory structure

```
.claude/
├── CLAUDE.md              # Project instructions for Claude
├── settings.json          # Claude Code config (statusline, permissions)
├── .vault/                # Semantic-pages markdown vault
├── commands/              # Custom slash commands
├── hooks/                 # Hook scripts
├── memory/                # Session memory (gitignored contents)
├── rules/                 # Auto-loaded rules for Claude
├── scripts/
│   ├── setup.sh           # One-time setup script
│   └── statusline.sh      # Status bar script
└── skills/                # Skill definitions
.mcp.json                  # MCP server configuration (semantic-pages)
package.json               # npm dependencies
```

## Available commands

After setup, these commands are available in Claude Code:

- `/start-planning "task name"` — initialize a persistent plan
- `/docs load <domain>` — load documentation for a domain
- `/docs list` — list all documentation domains
- `/docs search <query>` — search across docs
- `/docs stats` — documentation health stats
- `/docs maintain` — run documentation maintenance
- `/docs integrate <file>` — integrate a document
- `/discover patterns` — discover coding patterns
- `/discover anti-patterns` — detect anti-patterns
- `/discover standards` — extract coding standards
- `/skill-creator` — create a new skill

## Configuration

- **Semantic-pages vault**: change the `--notes` path in `.mcp.json`
- **Permissions**: edit `.claude/settings.json` (use `settings.local.json` for local overrides)
- **Rules**: add `.md` files to `.claude/rules/` — auto-loaded by Claude Code
- **Babel-fish**: regenerate manually with `python3 .claude/project-map/generate.py --force`

## License

MIT
