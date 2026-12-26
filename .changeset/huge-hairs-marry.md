---
'@soxa-ui/core': patch
'@soxa-ui/vue': patch
---

Release Vue subscriptions after server rendering so external controllers and engines stop notifying completed renders. When a collection mount replaces an external engine owner, restore that owner after the last mount leaves unless the application changed it.
