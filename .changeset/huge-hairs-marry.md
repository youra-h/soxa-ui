---
'@soxa-ui/vue': patch
---

Release server-side Vue subscriptions after rendering so external controllers and collection engines no longer notify completed renders. Restore the original collection owner after SSR.
