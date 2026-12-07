# TEMPORARY design tooling (remove after the Revamp redesign; see TEMP_TOOLING_MANIFEST.md)

- Scope: presentation layer only (JSX markup/classNames, CSS, motion). Never change API calls, routes, auth/session logic, state/business logic, or env handling.
- No new dependencies and no package.json / lockfile edits. Run Impeccable's detector via `npx`, never install it.
- Impeccable is the primary design authority. Emil skills are for motion/interaction review. `design-taste-frontend` is advisory only:
  do NOT let it replace the existing palette (CSS variables in src/index.css), fonts, or assets in public/, and do not run its asset/photo/font dealers.
- Hooks and Impeccable live mode are NOT enabled. Impeccable telemetry is off (.impeccable/config.json).
- Review diffs per component; run `npm run lint` and `npm run build` after changes.
