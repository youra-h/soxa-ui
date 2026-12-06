---
'@soxa-ui/setup': patch
'@soxa-ui/vue': patch
'@soxa-ui/react': patch
'@soxa-ui/solid': patch
'@soxa-ui/svelte': patch
'@soxa-ui/angular': patch
'@soxa-ui/webc': patch
---

Export the setup, base and template layers of Button, Accordion and AccordionItem from each adapter's ./authoring entry, so authors can combine a Soxa setup with own markup or own setup with the Soxa markup.

Accordion authors can supply collection adapter extensions through the setup options on every adapter. The setup installs them after the built-ins and supplies the framework elevator.
