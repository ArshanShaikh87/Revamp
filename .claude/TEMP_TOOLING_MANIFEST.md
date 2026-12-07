# Temporary design tooling manifest (dev-only)

| Tool | Source @ commit | License | Installed at |
|---|---|---|---|
| Impeccable (primary) | github.com/pbakaus/impeccable @ 900b47e87d306230cf36efdabb8324bc9a5eb68a | Apache-2.0 (+NOTICE) | .claude/skills/impeccable, .claude/agents/impeccable-{documenter,finish-reviewer,motion-reviewer}.md |
| Emil Kowalski skills | github.com/emilkowalski/skills @ f2a50de0df80919bea4a498af1c7d2b38bce5ebf | MIT | .claude/skills/{emil-design-eng,animate,review-animations,improve-animations,find-animation-opportunities,remove-animations,choreograph,animation-performance,animation-vocabulary} |
| Taste Skill (guarded) | github.com/Leonxlnx/taste-skill @ 952435f63acece7d2fcb4b4d3c1786c1c43603e0 | MIT | .claude/skills/design-taste-frontend (assets/photos and assets/objects excluded) |

License texts: .claude/third-party-licenses/. Guardrails: .claude/CLAUDE.md. Impeccable config (telemetry off): .impeccable/config.json.
Not installed: hooks (.claude/settings.json untouched), live mode, Impeccable live-edit/asset agents, other Emil skills.
Impeccable (Apache-2.0) is unmodified; no changes were made to any skill file.

## Safe removal
    git rm -r .claude .impeccable
    # then delete the block between "temp-design-tooling-start/end" in .gitignore
Optional: keep PRODUCT.md / DESIGN.md if Impeccable generated them (plain design docs).
App code, src/index.css, public/ assets and fonts are never touched by this tooling.
