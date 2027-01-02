---
'@soxa-ui/svelte': patch
'@soxa-ui/angular': patch
'@soxa-ui/webc': patch
---

Expose toStyleText for Svelte and generateAngularSurface with its runtime dependencies for Angular through the authoring entries. Web Components slot samples now support scalar text, attribute and style bindings that update in place. External templates can use bindSample from the Web Components authoring entry.

Angular Accordion item templates now receive the section instance as `item`. Existing projected content and header bindings continue to work.
