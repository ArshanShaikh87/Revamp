#!/usr/bin/env bash
# Temporary, dev-only design tooling for Revamp. Run from the repo root.
# Installs Impeccable + selected Emil Kowalski skills + Taste Skill under .claude/
# Does NOT touch app code, package.json, lockfile, or .claude/settings.json (no hooks).
set -euo pipefail

[ -f package.json ] && [ -d src ] || { echo "Run from the Revamp repo root"; exit 1; }
BRANCH=design-tooling
git rev-parse --verify "$BRANCH" >/dev/null 2>&1 && git checkout "$BRANCH" || git checkout -b "$BRANCH"

IMP_SHA=900b47e87d306230cf36efdabb8324bc9a5eb68a
EMIL_SHA=f2a50de
TASTE_SHA=952435f
EMIL_SKILLS="emil-design-eng animate review-animations improve-animations find-animation-opportunities remove-animations choreograph animation-performance animation-vocabulary"

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
clone() { git clone -q https://github.com/$1.git "$T/$2" && git -C "$T/$2" checkout -q "$3"; git -C "$T/$2" rev-parse HEAD; }
IMP_FULL=$(clone pbakaus/impeccable imp "$IMP_SHA")
EMIL_FULL=$(clone emilkowalski/skills emil "$EMIL_SHA")
TASTE_FULL=$(clone Leonxlnx/taste-skill taste "$TASTE_SHA")

mkdir -p .claude/skills .claude/agents .claude/third-party-licenses .impeccable

# 1. Impeccable (primary). Skill + 3 review agents. Live-mode / asset agents and its settings.json (hooks) are NOT copied.
cp -RL "$T/imp/.claude/skills/impeccable" .claude/skills/
for a in impeccable-documenter impeccable-finish-reviewer impeccable-motion-reviewer; do cp "$T/imp/.claude/agents/$a.md" .claude/agents/; done
cp "$T/imp/LICENSE" .claude/third-party-licenses/impeccable-LICENSE
cp "$T/imp/NOTICE.md" .claude/third-party-licenses/impeccable-NOTICE.md
echo '{"telemetry": false}' > .impeccable/config.json

# 2. Emil Kowalski: animation/interaction skills only
for s in $EMIL_SKILLS; do cp -RL "$T/emil/skills/$s" .claude/skills/; done
cp "$T/emil/LICENSE" .claude/third-party-licenses/emilkowalski-skills-LICENSE

# 3. Taste Skill (guarded). Bulky marketing-site photo/3D sets are excluded (~18 MB).
cp -RL "$T/taste/skills/taste-skill" .claude/skills/design-taste-frontend
rm -rf .claude/skills/design-taste-frontend/assets/photos .claude/skills/design-taste-frontend/assets/objects
cp "$T/taste/LICENSE" .claude/third-party-licenses/taste-skill-LICENSE

# 4. Guardrails (temporary)
cat > .claude/CLAUDE.md <<'MD'
# TEMPORARY design tooling (remove after the Revamp redesign; see TEMP_TOOLING_MANIFEST.md)

- Scope: presentation layer only (JSX markup/classNames, CSS, motion). Never change API calls, routes, auth/session logic, state/business logic, or env handling.
- No new dependencies and no package.json / lockfile edits. Run Impeccable's detector via `npx`, never install it.
- Impeccable is the primary design authority. Emil skills are for motion/interaction review. `design-taste-frontend` is advisory only:
  do NOT let it replace the existing palette (CSS variables in src/index.css), fonts, or assets in public/, and do not run its asset/photo/font dealers.
- Hooks and Impeccable live mode are NOT enabled. Impeccable telemetry is off (.impeccable/config.json).
- Review diffs per component; run `npm run lint` and `npm run build` after changes.
MD

# 5. .gitignore: ephemeral Impeccable output only
cat >> .gitignore <<'GI'

# temp-design-tooling-start
**/.impeccable/*.png
**/.impeccable/review/
**/.impeccable/questions/
**/.impeccable/config.local.json
**/.impeccable/hook.*.json
# temp-design-tooling-end
GI

# 6. Manifest
cat > .claude/TEMP_TOOLING_MANIFEST.md <<MD
# Temporary design tooling manifest (dev-only)

| Tool | Source @ commit | License | Installed at |
|---|---|---|---|
| Impeccable (primary) | github.com/pbakaus/impeccable @ $IMP_FULL | Apache-2.0 (+NOTICE) | .claude/skills/impeccable, .claude/agents/impeccable-{documenter,finish-reviewer,motion-reviewer}.md |
| Emil Kowalski skills | github.com/emilkowalski/skills @ $EMIL_FULL | MIT | .claude/skills/{${EMIL_SKILLS// /,}} |
| Taste Skill (guarded) | github.com/Leonxlnx/taste-skill @ $TASTE_FULL | MIT | .claude/skills/design-taste-frontend (assets/photos and assets/objects excluded) |

License texts: .claude/third-party-licenses/. Guardrails: .claude/CLAUDE.md. Impeccable config (telemetry off): .impeccable/config.json.
Not installed: hooks (.claude/settings.json untouched), live mode, Impeccable live-edit/asset agents, other Emil skills.
Impeccable (Apache-2.0) is unmodified; no changes were made to any skill file.

## Safe removal
    git rm -r .claude .impeccable
    # then delete the block between "temp-design-tooling-start/end" in .gitignore
Optional: keep PRODUCT.md / DESIGN.md if Impeccable generated them (plain design docs).
App code, src/index.css, public/ assets and fonts are never touched by this tooling.
MD

# 7. Verification
echo "--- verify"
echo "symlinks: $(find .claude .impeccable -type l | wc -l) (must be 0)"
[ -x .claude/skills/impeccable/scripts/impeccable ] && echo "impeccable launcher executable: yes" || echo "impeccable launcher executable: NO"
for s in impeccable design-taste-frontend $EMIL_SKILLS; do [ -f .claude/skills/$s/SKILL.md ] || echo "MISSING SKILL.md: $s"; done
git diff --stat -- package.json package-lock.json src public vite.config.js index.html | tail -1; echo "(empty above = app files untouched)"
du -sh .claude | cut -f1 | sed 's/^/.claude size: /'
git add .claude .impeccable .gitignore
git status --short | sed -n '1,5p'; echo "staged files: $(git diff --cached --name-only | wc -l)"
echo "Done. Review, then: git commit -m 'chore: add temporary design tooling (dev-only)' && git push -u origin $BRANCH"