# Shared adapter authoring for external packages

Stage 2 of the Pro adapter removal plan. Work in soxa-a on feat/adapter-authoring
from 09cd7fcd4. Pro is read-only. No release or protected setup changes.

- 2.1 Programmer, verified. The Svelte authoring export uses the existing serializer.
  The built consumer compares chart styles in SSR, including an empty style map.
- 2.2 Programmer, verified. Angular shares the surface renderer with external builds.
  Regenerating 100 built-in surfaces left their files unchanged. Strict AOT consumers
  cover inputs, outputs, slots, boolean transforms and a collection facade. The Node
  test loads the Angular compiler before the partially compiled authoring entry.
- 2.3 Manager and programmer, verified. The Web Components consumer binds a legend
  before inserting the copy. The package suite passed 1,853 tests, including
  Table getters, disabled rows, label and width updates, text and CSS safety.
  The designer verified node identity and focus in Chromium with Oren, 5 tests passed.
- 2.4 Manager, verified against the contracts above. Updated setup and patterns,
  adapter guides and the repository responsibility for external authoring.

The architect recommended shared Angular rendering and binding copies before insertion.
The technical review identified independent row and column changes, chart palette
variables and the Node compiler prerequisite. All four were addressed and rechecked.
The core event contract and the lifetime of static samples are unchanged.
All three adapter builds passed. The public API suite passed 223 tests.

Next, owner review and merge. Stage 2.5 requires separate release authorization.
After publication, verify the released entries before starting Pro migration.
