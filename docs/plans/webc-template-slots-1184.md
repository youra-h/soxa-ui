# Web Components named templates · #1184

Branch `fix/webc-template-slots-1184` in `D:/projects/soxa-c` from `4e150a6a8`.
Keep the public authoring API compatible. No protected setup, theme or other adapter edits.

- [x] Manager reserved soxa-c. Architect traced TLight.gather/distribute, ElementBase._flush and sampleKeys. Initial distribution retains obsolete nodes and removes samples.
- [x] Architect recommended a helper to avoid collisions on host classes. Manager selected setSlotTemplate(host, name, template | null) plus bindSlot(name, apply) for stable append and sample targets.
- [x] Runtime programmer added slot tracking and authoring exports. Regression programmer reproduced stale A in both append slots before the fix. Five initial tests passed with the fix. Manager added a typed README example.
- [x] Manager verified the patch changeset, compiled the README example and ran the installed Vite consumer in Chromium with both slot modes.
- [x] Tech lead independently reproduced and verified the fixes for shared target ordering and returning existing declarations. Both nested and host targets passed.

Acceptance on one connected ElementBase instance covers late declarations and A → B → fallback → C for header/footer append and item sample, current scoped data, stale binding disposal, stable focus and sibling DOM, no internal reprojection or loops, and clean reconnect.

Final local checks passed. Web Components ran 1,886 tests across 72 files, including nine new regression cases. The public API guard passed 223 tests. WebC type checking, changed-file ESLint and Prettier, and git diff --check passed. Next review the PR and CI on this branch. The owner merges and authorizes any release separately.
