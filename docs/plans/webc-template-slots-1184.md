# Web Components named templates · #1184

Branch `fix/webc-template-slots-1184` in `D:/projects/soxa-c` from `4e150a6a8`.
Keep the public authoring API compatible. No protected setup, theme or other adapter edits.

- [x] Manager reserved soxa-c. Architect traced TLight.gather/distribute, ElementBase._flush and sampleKeys. Initial distribution retains obsolete nodes and removes samples.
- [x] Architect recommended a helper to avoid collisions on host classes. Manager selected setSlotTemplate(host, name, template | null) plus bindSlot(name, apply) for stable append and sample targets.
- [x] Runtime programmer added slot tracking and authoring exports. Regression programmer reproduced stale A in both append slots before the fix. Five initial tests passed with the fix. Manager added a typed README example.
- [x] Manager verified the patch changeset, compiled the README example and ran the installed Vite consumer in Chromium with both slot modes.
- [x] Tech lead independently reproduced and verified the fixes for shared target ordering and returning existing declarations. Both nested and host targets passed.

Acceptance on one connected ElementBase instance covers late declarations and A → B → fallback → C for header/footer append and item sample, current scoped data, stale binding disposal, stable focus and sibling DOM, no internal reprojection or loops, and clean reconnect.

Initial local checks passed. Web Components ran 1,886 tests across 72 files, including nine new regression cases. The public API guard passed 223 tests. WebC type checking, changed-file ESLint and Prettier, and git diff --check passed. The owner merges and authorizes any release separately.

## PR #1185 compatibility follow-up

- [x] Manager reproduced the build failure on ff72e951a. The release checker reported an optional slot field on ITemplateBinding against WebC 1.5.0. A consumer could already use that field for unrelated metadata.
- [x] Runtime programmer restored ITemplateBinding and moved registration into a private WeakMap. Regression programmer verified string and numeric slot metadata on ordinary bindings.
- [x] Tech lead verified the restored type and metadata regression. Manager rebuilt WebC and confirmed zero compatibility review errors, 1,887 WebC tests, 223 API checks and the installed Chromium consumer. Next monitor CI on the updated PR before owner merge.
